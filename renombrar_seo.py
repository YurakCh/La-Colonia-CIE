import base64
import io
import json
import re
import unicodedata
import uuid
from pathlib import Path

import requests
from PIL import Image

# === CONFIGURACIÓN ===
CARPETA_WEBP = Path(r"C:\Users\yurak\Documents\Proyectos\La-Colonia\img")
MANIFEST_PATH = CARPETA_WEBP / "manifest.json"

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "qwen3-vl:4b-instruct-q4_K_M"
PREFIJO = "la-colonia"

PROMPT_SEO = """Eres un especialista SEO de "La Colonia", Centro Integral de Escalada en Quito, Ecuador.
Analiza la imagen y clasifícala en UNA de estas categorías exactas:
- "muro-interior": escalada o boulder dentro del gimnasio (bajo techo).
- "muro-exterior": escalada en el muro fijo al aire libre ubicado en el local.
- "muro-movil": muro portátil/móvil montado en parques, colegios, ferias o eventos externos.
- "escalada-en-roca": salidas de campo y escalada en piedra o montaña real (naturaleza).
- "danza-aerea": acrobacia o danza aérea en telas, aros o trapecio.
- "comunidad": fotos grupales, niños, medallas, clases o ambiente general.

Responde ÚNICAMENTE un JSON válido con 3 claves en español estándar (sin spanglish, sin faltas de ortografía como "vertikal" o "grafites"):
1. "categoria": una de las 6 opciones exactas de arriba.
2. "slug": 3 a 5 palabras descriptivas en minúsculas separadas por guiones, sin tildes ni la frase "la-colonia" (ej: "muro-movil-evento-ninos", "danza-aerea-telas-interior", "escalada-roca-salida-campo").
3. "alt": texto alternativo SEO natural en español de máximo 14 palabras que describa la escena e incluya "La Colonia" o "Quito"."""


def limpiar_slug(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode("ascii")
    texto = re.sub(r"[^a-zA-Z0-9\s-]", "", texto.lower())
    texto = re.sub(r"[\s_-]+", "-", texto).strip("-")
    palabras = [p for p in texto.split("-") if p not in {"la", "colonia"}][:5]
    return "-".join(palabras) or "escalada"


def analizar_con_ollama(ruta_webp: Path) -> tuple[str, str, str]:
    with Image.open(ruta_webp) as im:
        im = im.convert("RGB")
        im.thumbnail((512, 512))
        buf = io.BytesIO()
        im.save(buf, format="JPEG", quality=80)
        b64 = base64.b64encode(buf.getvalue()).decode("utf-8")

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": PROMPT_SEO,
        "images": [b64],
        "format": "json",
        "stream": False,
        "options": {
            "num_ctx": 1536,
            "num_predict": 110,
            "temperature": 0.15,
        },
    }

    resp = requests.post(OLLAMA_URL, json=payload, timeout=120)
    resp.raise_for_status()
    data = json.loads(resp.json()["response"])

    categoria = limpiar_slug(data.get("categoria", "comunidad"))
    slug = limpiar_slug(data.get("slug", categoria))
    alt = data.get("alt", "Centro Integral de Escalada La Colonia en Quito").strip()
    return categoria, slug, alt


def main():
    # Carga el manifest previo si existe para conservar el nombre del archivo original
    mapa_originales = {}
    if MANIFEST_PATH.exists():
        with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
            for item in json.load(f):
                mapa_originales[item["webp"]] = item.get("original", item["webp"])

    archivos = sorted(p for p in CARPETA_WEBP.iterdir() if p.is_file() and p.suffix.lower() == ".webp")
    if not archivos:
        print("No se encontraron archivos .webp en la carpeta.")
        return

    print(f"Re-etiquetando {len(archivos)} imágenes WebP con contexto de La Colonia...\n")
    plan_renombrado = []
    nombres_usados = set()

    for idx, ruta in enumerate(archivos, 1):
        try:
            categoria, slug, alt = analizar_con_ollama(ruta)
        except Exception as e:
            print(f"  [!] Error en {ruta.name}: {e}")
            categoria, slug, alt = "comunidad", f"escalada-{idx}", "Centro de escalada La Colonia en Quito"

        nombre_base = f"{PREFIJO}-{slug}"
        nombre_final = f"{nombre_base}.webp"
        contador = 2
        while nombre_final in nombres_usados:
            nombre_final = f"{nombre_base}-{contador}.webp"
            contador += 1
        nombres_usados.add(nombre_final)

        plan_renombrado.append({
            "ruta_actual": ruta,
            "nombre_final": nombre_final,
            "original": mapa_originales.get(ruta.name, ruta.name),
            "categoria": categoria,
            "alt": alt,
        })
        print(f"  [{idx}/{len(archivos)}] [{categoria}] {ruta.name} -> {nombre_final}")

    # Renombrado en 2 pasos (temp -> final) para evitar colisiones con nombres existentes
    for item in plan_renombrado:
        tmp = CARPETA_WEBP / f"__tmp_{uuid.uuid4().hex}.webp"
        item["ruta_actual"].rename(tmp)
        item["ruta_tmp"] = tmp

    nuevo_manifest = []
    for item in plan_renombrado:
        destino = CARPETA_WEBP / item["nombre_final"]
        item["ruta_tmp"].rename(destino)
        nuevo_manifest.append({
            "original": item["original"],
            "webp": item["nombre_final"],
            "categoria": item["categoria"],
            "alt": item["alt"],
        })

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(nuevo_manifest, f, ensure_ascii=False, indent=2)

    print(f"\nListo. {len(nuevo_manifest)} archivos renombrados y manifest.json actualizado.")


if __name__ == "__main__":
    main()