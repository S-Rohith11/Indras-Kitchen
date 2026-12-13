'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8090;

const ALLOWED_ROOT_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/app.js', 'app.js'],
  ['/data.js', 'data.js'],
  ['/region.js', 'region.js'],
  ['/robots.txt', 'robots.txt']
]);

const SAFE_IMAGE_PATH_RE = /^\/assets\/images\/(?:dishes\/)?([a-z0-9][a-z0-9._-]*\.(?:png|jpg|jpeg|webp|svg))$/i;

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
});

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join('; ');

const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy': CSP_HEADER,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-DNS-Prefetch-Control': 'off'
});

// Simple bounded sliding-window rate limiter (120 req / 10s per IP)
const rateBuckets = new Map();
const RATE_WINDOW_MS = 10_000;
const RATE_MAX_REQ = 120;

function isRateLimited(ip) {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (now - v.start > RATE_WINDOW_MS) rateBuckets.delete(k);
    }
  }
  const entry = rateBuckets.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQ;
}

function resolveAllowedFile(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.length > 512) {
    return { status: 414 };
  }

  let pathname;
  try {
    const qIdx = rawUrl.indexOf('?');
    const pathPart = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
    pathname = decodeURIComponent(pathPart);
  } catch {
    return { status: 400 };
  }

  if (
    pathname.includes('\0') ||
    pathname.includes('\\') ||
    pathname.includes('..') ||
    pathname.startsWith('/.')
  ) {
    return { status: 403 };
  }

  if (ALLOWED_ROOT_FILES.has(pathname)) {
    const rel = ALLOWED_ROOT_FILES.get(pathname);
    return { status: 200, fullPath: path.join(ROOT, rel) };
  }

  const imgMatch = SAFE_IMAGE_PATH_RE.exec(pathname);
  if (imgMatch) {
    const rel = pathname.slice(1);
    const fullPath = path.resolve(ROOT, rel);
    const assetsRoot = path.resolve(ROOT, 'assets', 'images');
    if (!fullPath.startsWith(assetsRoot + path.sep)) {
      return { status: 403 };
    }
    return { status: 200, fullPath };
  }

  return { status: 404 };
}

function sendError(res, status, message, extraHeaders = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(message);
}

function createAppServer() {
  const server = http.createServer((req, res) => {
    const ip = req.socket.remoteAddress || 'unknown';
    if (isRateLimited(ip)) {
      return sendError(res, 429, 'Too Many Requests', { 'Retry-After': '10' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendError(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    }

    const resolved = resolveAllowedFile(req.url || '/');
    if (resolved.status !== 200) {
      const msg = resolved.status === 414 ? 'URI Too Long' : resolved.status === 400 ? 'Bad Request' : 'Not Found';
      return sendError(res, resolved.status, msg);
    }

    fs.stat(resolved.fullPath, (err, stat) => {
      if (err || !stat.isFile()) {
        return sendError(res, 404, 'Not Found');
      }

      const ext = path.extname(resolved.fullPath).toLowerCase();
      const isImage = ['.png', '.jpg', '.jpeg', '.webp', '.svg'].includes(ext);

      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': isImage ? 'public, max-age=3600' : 'no-cache'
      });

      if (req.method === 'HEAD') {
        return res.end();
      }

      const stream = fs.createReadStream(resolved.fullPath);
      stream.on('error', () => {
        if (!res.headersSent) sendError(res, 500, 'Internal Server Error');
        else res.destroy();
      });
      stream.pipe(res);
    });
  });

  server.requestTimeout = 10_000;
  server.headersTimeout = 5_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

if (require.main === module) {
  const server = createAppServer();
  server.listen(PORT, () => {
    console.log(`Indra's Kitchen hardened server running on http://localhost:${PORT}`);
  });
}

module.exports = { createAppServer, resolveAllowedFile };
