import base64
import io
import json
import re
import shutil
import unicodedata
from pathlib import Path

import cv2
import numpy as np
import requests
from PIL import Image, ImageOps
from sentence_transformers import SentenceTransformer, util

# === CONFIGURACIÓN ===
CARPETA_ORIGEN = Path(r"C:\Users\yurak\Documents\Proyectos\La-Colonia\img")
CARPETA_SALIDA = Path(r"C:\Users\yurak\Documents\Proyectos\La-Colonia\img-webp")
CARPETA_DESCARTADAS = Path(r"C:\Users\yurak\Documents\Proyectos\La-Colonia\img-similares")

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "qwen3-vl:4b-instruct-q4_K_M"

PREFIJO = "la-colonia"
UMBRAL_SIMILITUD = 0.88   # 0.92+ solo casi idénticas | 0.85–0.88 agrupa ángulos parecidos
MAX_ANCHO_WEB = 1600      # Ancho máximo final en píxeles para los WebP
CALIDAD_WEBP = 82
EXTENSIONES = {".jpg", ".jpeg", ".png"}


def limpiar_slug(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode("ascii")
    texto = re.sub(r"[^a-zA-Z0-9\s-]", "", texto.lower())
    texto = re.sub(r"[\s_-]+", "-", texto).strip("-")
    palabras = texto.split("-")[:6]  # Máximo 6 palabras para mantener SEO limpio
    return "-".join(palabras) or "escalada"


def puntaje_calidad(ruta: Path) -> float:
    """Combina resolución y nitidez (varianza de Laplaciano) para elegir la mejor foto del grupo."""
    img = cv2.imdecode(np.fromfile(str(ruta), dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    if img is None:
        return 0.0
    h, w = img.shape
    nitidez = cv2.Laplacian(img, cv2.CV_64F).var()
    return nitidez * np.log1p(w * h)


def agrupar_similares(archivos: list[Path]):
    print(f"[1/3] Analizando similitud de {len(archivos)} imágenes con CLIP (CPU)...")
    modelo = SentenceTransformer("clip-ViT-B-32", device="cpu")

    imagenes_pil = []
    rutas_validas = []
    for ruta in archivos:
        try:
            with Image.open(ruta) as im:
                imagenes_pil.append(ImageOps.exif_transpose(im).convert("RGB"))
                rutas_validas.append(ruta)
        except Exception as e:
            print(f"  [!] No se pudo abrir {ruta.name}: {e}")

    embeddings = modelo.encode(imagenes_pil, batch_size=16, convert_to_tensor=True, show_progress_bar=True)
    matriz = util.cos_sim(embeddings, embeddings).cpu().numpy()

    visitados = set()
    ganadoras = []
    descartadas = []

    for i in range(len(rutas_validas)):
        if i in visitados:
            continue
        grupo = [i]
        visitados.add(i)
        for j in range(i + 1, len(rutas_validas)):
            if j not in visitados and matriz[i][j] >= UMBRAL_SIMILITUD:
                grupo.append(j)
                visitados.add(j)

        rutas_grupo = [rutas_validas[idx] for idx in grupo]
        mejor = max(rutas_grupo, key=puntaje_calidad)
        ganadoras.append(mejor)

        for r in rutas_grupo:
            if r != mejor:
                descartadas.append((r, mejor.name))

    del modelo  # Libera RAM antes de llamar a Ollama
    return ganadoras, descartadas


def obtener_seo_ollama(ruta: Path) -> tuple[str, str]:
    """Envía miniatura JPEG de 512px a Ollama y devuelve (slug, alt)."""
    with Image.open(ruta) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((512, 512))
        buf = io.BytesIO()
        im.save(buf, format="JPEG", quality=80)
        b64 = base64.b64encode(buf.getvalue()).decode("utf-8")

    prompt = (
        "Eres un especialista SEO para un gimnasio de escalada llamado La Colonia. "
        "Analiza la imagen y responde ÚNICAMENTE un JSON válido con dos claves en español: "
        '"slug" (3 a 5 palabras descriptivas separadas por guiones, sin tildes ni la frase la-colonia, ej: "escalador-muro-exterior-presas") '
        'y "alt" (texto alternativo SEO natural de máximo 12 palabras).'
    )

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "images": [b64],
        "format": "json",
        "stream": False,
        "options": {
            "num_ctx": 1024,
            "num_predict": 80,
            "temperature": 0.2,
        },
    }

    resp = requests.post(OLLAMA_URL, json=payload, timeout=120)
    resp.raise_for_status()
    data = json.loads(resp.json()["response"])
    slug = limpiar_slug(data.get("slug", "escalada"))
    alt = data.get("alt", "Centro de escalada La Colonia").strip()
    return slug, alt


def guardar_webp(ruta_origen: Path, ruta_destino: Path):
    with Image.open(ruta_origen) as im:
        im = ImageOps.exif_transpose(im)
        if im.width > MAX_ANCHO_WEB:
            ratio = MAX_ANCHO_WEB / im.width
            im = im.resize((MAX_ANCHO_WEB, int(im.height * ratio)), Image.Resampling.LANCZOS)
        im.save(ruta_destino, format="WEBP", quality=CALIDAD_WEBP, method=6)


def main():
    CARPETA_SALIDA.mkdir(parents=True, exist_ok=True)
    CARPETA_DESCARTADAS.mkdir(parents=True, exist_ok=True)

    archivos = sorted(p for p in CARPETA_ORIGEN.iterdir() if p.is_file() and p.suffix.lower() in EXTENSIONES)
    if not archivos:
        print("No se encontraron imágenes en la carpeta.")
        return

    ganadoras, descartadas = agrupar_similares(archivos)
    print(f"-> Resultado: {len(ganadoras)} imágenes únicas | {len(descartadas)} similares apartadas.\n")

    for ruta_desc, reemplazo in descartadas:
        shutil.copy2(ruta_desc, CARPETA_DESCARTADAS / ruta_desc.name)

    print(f"[2/3 y 3/3] Generando nombres SEO con Ollama y exportando WebP...")
    nombres_usados = set()
    manifest = []

    for idx, ruta in enumerate(ganadoras, 1):
        try:
            slug, alt = obtener_seo_ollama(ruta)
        except Exception as e:
            print(f"  [!] Error con Ollama en {ruta.name}: {e}")
            slug, alt = f"foto-{idx}", "Centro de escalada La Colonia"

        nombre_base = f"{PREFIJO}-{slug}"
        nombre_final = f"{nombre_base}.webp"
        contador = 2
        while nombre_final in nombres_usados:
            nombre_final = f"{nombre_base}-{contador}.webp"
            contador += 1
        nombres_usados.add(nombre_final)

        destino = CARPETA_SALIDA / nombre_final
        guardar_webp(ruta, destino)

        manifest.append({
            "original": ruta.name,
            "webp": nombre_final,
            "alt": alt,
        })
        print(f"  [{idx}/{len(ganadoras)}] {ruta.name} -> {nombre_final}")

    with open(CARPETA_SALIDA / "manifest.json", "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nListo. WebP y manifest.json guardados en: {CARPETA_SALIDA}")
    print(f"Copia de similares apartadas para revisión en: {CARPETA_DESCARTADAS}")


if __name__ == "__main__":
    main()