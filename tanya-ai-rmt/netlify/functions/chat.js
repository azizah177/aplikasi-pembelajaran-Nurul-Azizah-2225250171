// =============================================================
//  Endpoint Tanya AI untuk Netlify Functions:
//  https://aplikasi-pembelajaran-nurul-azizah-2225250171.netlify.app/api/chat
//  (diarahkan lewat file _redirects ke /.netlify/functions/chat)
//  API key diambil dari Environment Variables di dashboard Netlify,
//  TIDAK PERNAH dikirim ke browser.
// =============================================================
let ai;
try { ai = require('./lib/ai'); }            // susunan di dalam zip yang di-upload ke Netlify
catch (e) { ai = require('../../lib/ai'); }  // susunan di repository

const balas = (status, isi) => ({
  statusCode: status,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(isi),
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return balas(405, { error: 'Gunakan POST' });
  let body = {};
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '{}');
    body = JSON.parse(raw);
  } catch (e) { body = {}; }
  const hasil = await ai.handleChat(body, process.env);
  return balas(hasil.status, hasil.json);
};
