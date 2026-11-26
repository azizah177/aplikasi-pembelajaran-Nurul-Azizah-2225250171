// =============================================================
//  Server lokal TANPA install apa pun (cukup Node.js versi 18+)
//  Jalankan:  node server.js   lalu buka http://localhost:3000
//  - Menyajikan file website kamu (index.html, dll.)
//  - Menyediakan endpoint /api/chat yang menyimpan API key dengan aman
// =============================================================
const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleChat } = require('./lib/ai');

// --- baca file .env sederhana ---
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !line.trim().startsWith('#')) {
      process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, '');
    }
  }
}

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json',
};
// File yang tidak boleh dibuka dari browser
const BLOCKED = new Set(['server.js', 'package.json', 'lib', 'api', 'node_modules']);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/chat') {
    if (req.method !== 'POST') { res.writeHead(405); return res.end(); }
    let raw = '';
    req.on('data', c => { raw += c; if (raw.length > 100000) req.destroy(); });
    req.on('end', async () => {
      let body = {};
      try { body = JSON.parse(raw || '{}'); } catch {}
      const result = await handleChat(body, process.env);
      res.writeHead(result.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(result.json));
    });
    return;
  }

  // --- file statis ---
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const parts = rel.split('/').filter(Boolean);
  if (parts.some(p => p.startsWith('.') || p === '..') || BLOCKED.has(parts[0])) {
    res.writeHead(403); return res.end('Forbidden');
  }
  const file = path.join(ROOT, ...parts);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Halaman tidak ditemukan'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`\n✅ Server jalan di http://localhost:${PORT}`);
  console.log(`   Halaman Tanya AI: http://localhost:${PORT}/tanya-ai.html`);
  if (!process.env.DEEPSEEK_API_KEY) console.log('⚠️  DEEPSEEK_API_KEY belum diisi di file .env');
});
