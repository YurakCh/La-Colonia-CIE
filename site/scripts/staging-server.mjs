import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const STAGING_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  'Pragma': 'no-cache',
  'Expires': '0',
  'Surrogate-Control': 'no-store',
  'CDN-Cache-Control': 'no-store',
  'Cloudflare-CDN-Cache-Control': 'no-store',
};

export function createStagingServer(distDir) {
  const root = path.resolve(distDir);

  const server = http.createServer((req, res) => {
    // 1. Mandatory staging security and zero-cache headers on all responses
    for (const [key, value] of Object.entries(STAGING_HEADERS)) {
      res.setHeader(key, value);
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(parsedUrl.pathname);

    // 2. Dynamic robots.txt
    if (pathname === '/robots.txt') {
      const robotsContent = 'User-agent: *\nDisallow: /\n';
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(robotsContent);
      return;
    }

    // 3. 301 Redirect for legacy /outdoor-store
    if (pathname === '/outdoor-store' || pathname === '/outdoor-store/') {
      res.writeHead(301, { Location: '/tienda-escalada-quito' });
      res.end();
      return;
    }

    // 4. Resolve file path in distDir
    let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
    let filePath = path.join(root, safePath);

    try {
      if (fs.existsSync(filePath)) {
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }
      } else if (!path.extname(filePath)) {
        const indexCandidate = path.join(filePath, 'index.html');
        const htmlCandidate = `${filePath}.html`;
        if (fs.existsSync(indexCandidate)) {
          filePath = indexCandidate;
        } else if (fs.existsSync(htmlCandidate)) {
          filePath = htmlCandidate;
        }
      }
    } catch {
      // ignore
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const notFoundPath = path.join(root, '404.html');
      if (fs.existsSync(notFoundPath)) {
        let notFoundHtml = fs.readFileSync(notFoundPath, 'utf-8');
        notFoundHtml = injectRobotsMeta(notFoundHtml);
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(notFoundHtml);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    // 5. In-flight meta robots tag injection for HTML responses
    if (ext === '.html') {
      let html = fs.readFileSync(filePath, 'utf-8');
      html = injectRobotsMeta(html);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(html);
      return;
    }

    // Static asset response directly from disk
    const stat = fs.statSync(filePath);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
    });
    fs.createReadStream(filePath).pipe(res);
  });

  return server;
}

function injectRobotsMeta(html) {
  const robotsMeta = '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">';
  if (/<head\b[^>]*>/i.test(html)) {
    return html.replace(/<head\b[^>]*>/i, `$&\n    ${robotsMeta}`);
  }
  return `${robotsMeta}\n${html}`;
}

const currentFile = fileURLToPath(import.meta.url);
const executedFile = process.argv[1] ? path.resolve(process.argv[1]) : '';

if (executedFile === currentFile) {
  const distDir = path.resolve(path.dirname(currentFile), '../dist');
  const port = parseInt(process.env.PORT || '8787', 10);
  const host = process.env.HOST || '0.0.0.0';

  if (!fs.existsSync(distDir)) {
    console.error(`[staging-server] Error: dist directory not found at ${distDir}`);
    console.error(`[staging-server] Please run 'npm run build' before starting the staging server.`);
    process.exit(1);
  }

  const server = createStagingServer(distDir);
  server.listen(port, host, () => {
    console.log(`[staging-server] Staging preview server running at http://${host}:${port}`);
    console.log(`[staging-server] Serving: ${distDir}`);
    console.log(`[staging-server] Governance active: X-Robots-Tag: noindex, zero-cache headers, dynamic /robots.txt`);
  });
}
