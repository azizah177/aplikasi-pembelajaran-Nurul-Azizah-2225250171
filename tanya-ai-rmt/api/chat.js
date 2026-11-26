// Endpoint untuk hosting Vercel (gratis): https://nama-proyek.vercel.app/api/chat
// API key diambil dari Environment Variables di dashboard Vercel.
const { handleChat } = require('../lib/ai');

module.exports = async (req, res) => {
  // Izinkan dipanggil dari GitHub Pages (beda domain)
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }

  const result = await handleChat(body, process.env);
  res.status(result.status).json(result.json);
};
