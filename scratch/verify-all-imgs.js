const fs = require('fs');
const path = require('path');
const dist = 'C:/Users/yurak/Documents/Proyectos/La-Colonia/site/dist';

let totalImgs = 0;
let missing = 0;

function checkHtml(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      checkHtml(p);
    } else if (p.endsWith('.html')) {
      const html = fs.readFileSync(p, 'utf8');
      const regex = /<img\s+[^>]*src=["']([^"']+)["']/gi;
      let m;
      while ((m = regex.exec(html)) !== null) {
        totalImgs++;
        const src = m[1];
        if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
          continue;
        }
        const cleanSrc = src.split('?')[0].split('#')[0];
        const localTarget = path.join(dist, cleanSrc.replace(/^\//, ''));
        if (!fs.existsSync(localTarget)) {
          console.error(`MISSING IMAGE in ${path.relative(dist, p)}: ${src} -> ${localTarget}`);
          missing++;
        }
      }
    }
  }
}

checkHtml(dist);
console.log(`Audited ${totalImgs} img tags. Total missing: ${missing}`);
