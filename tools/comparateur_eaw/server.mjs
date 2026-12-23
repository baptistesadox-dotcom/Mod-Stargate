import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8789);

const REPO = 'C:\\Users\\baptiste\\Mod-Stargate';
const MOD = path.join(REPO, 'mod', 'SGR2_Lore_Overhaul');
const L2 = 'C:\\Users\\baptiste\\AppData\\Local\\sins2\\mods\\modio\\5762\\mods\\4286987';
const EAW_AUDIO = 'D:\\SteamLibrary\\steamapps\\workshop\\content\\32470\\1145741406\\Data\\Audio';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

function safeJoin(base, rel) {
  const clean = decodeURIComponent(rel).replace(/^\/+/, '').replace(/\.\./g, '');
  const full = path.resolve(base, clean);
  if (!full.toLowerCase().startsWith(path.resolve(base).toLowerCase())) return null;
  return full;
}

function streamFile(req, res, filePath) {
  if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const ctype = MIME[ext] || 'application/octet-stream';
  const range = req.headers.range;

  if (range) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    const start = m && m[1] ? parseInt(m[1], 10) : 0;
    const end = m && m[2] ? Math.min(parseInt(m[2], 10), stat.size - 1) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': ctype,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': ctype,
      'Accept-Ranges': 'bytes',
      'Cache-Control': ext === '.png' ? 'public, max-age=3600' : 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const review = url.pathname === '/api/review';
  const SELECTION_FILE = path.join(__dirname, review ? 'selection_catalogue.json' : 'selection_baptiste.json');
  const p = review ? '/api/selection' : url.pathname;
  if (p === '/library.js') return streamFile(req, res, path.join(__dirname, 'library.js'));

  if (p === '/api/selection' && req.method === 'GET') {
    if (fs.existsSync(SELECTION_FILE)) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(fs.readFileSync(SELECTION_FILE, 'utf8'));
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end('null');
    }
    return;
  }

  if (p === '/api/selection' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        fs.writeFileSync(SELECTION_FILE, JSON.stringify(parsed, null, 2), 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, savedTo: SELECTION_FILE }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: String(e) }));
      }
    });
    return;
  }

  if (p.startsWith('/api/eaw-audio/')) {
    return streamFile(req, res, safeJoin(EAW_AUDIO, p.slice('/api/eaw-audio/'.length)));
  }
  if (p.startsWith('/api/cur-audio/l1/')) {
    return streamFile(req, res, safeJoin(path.join(MOD, 'sounds'), p.slice('/api/cur-audio/l1/'.length)));
  }
  if (p.startsWith('/api/cur-audio/l2/')) {
    return streamFile(req, res, safeJoin(path.join(L2, 'sounds'), p.slice('/api/cur-audio/l2/'.length)));
  }
  if (p.startsWith('/api/tex/l1/')) {
    return streamFile(req, res, safeJoin(path.join(MOD, 'textures'), p.slice('/api/tex/l1/'.length)));
  }
  if (p.startsWith('/api/tex/l2/')) {
    return streamFile(req, res, safeJoin(path.join(L2, 'textures'), p.slice('/api/tex/l2/'.length)));
  }
  if (p.startsWith('/renders/')) {
    return streamFile(req, res, safeJoin(path.join(__dirname, 'renders'), p.slice('/renders/'.length)));
  }
  if (p === '/catalog.json') {
    return streamFile(req, res, path.join(__dirname, 'catalog.json'));
  }
  if (p === '/' || p === '/index.html') {
    return streamFile(req, res, path.join(__dirname, 'index.html'));
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Comparateur Stargate EAW vs SGR2 pret sur http://127.0.0.1:${PORT}`);
});
