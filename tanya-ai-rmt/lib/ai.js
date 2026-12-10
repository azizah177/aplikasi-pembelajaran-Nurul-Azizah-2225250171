// =============================================================
//  Logika backend bersama (dipakai server.js & api/chat.js)
//  API KEY hanya dibaca di sini dari environment variable,
//  TIDAK PERNAH dikirim ke browser.
// =============================================================
const { buildSystemPrompt } = require('./rmt-prompt');

const MAX_HISTORY = 12;      // pesan terakhir yang dikirim ke AI
const MAX_CHARS = 1500;      // panjang maksimal satu pesan siswa
const BEBAN_VALID = ['ringan', 'sedang', 'berat'];

function cleanText(s, max) {
  return String(s || '').replace(/\u0000/g, '').slice(0, max);
}

async function handleChat(body, env) {
  const apiKey = env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return { status: 500, json: { error: 'API key belum diatur. Isi DEEPSEEK_API_KEY di file .env (lokal) atau Environment Variables (Vercel).' } };
  }
  const baseUrl = (env.AI_BASE_URL || 'https://api.deepseek.com').replace(/\/+$/, '');
  const model = env.AI_MODEL || 'deepseek-flash';

  body = body || {};
  const history = Array.isArray(body.messages) ? body.messages : [];
  const messages = history
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && m.content)
    .slice(-MAX_HISTORY)
    .map(m => ({ role: m.role, content: cleanText(m.content, MAX_CHARS) }));

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return { status: 400, json: { error: 'Pesan siswa kosong.' } };
  }

  const materi = cleanText(body.materi || 'Matematika SMP kelas VIII', 200);
  const tokoh = cleanText(body.tokoh || 'Kak Pembimbing', 60);
  const hintLevel = Math.max(0, Math.min(4, parseInt(body.hintLevel, 10) || 0));
  const beban = BEBAN_VALID.includes(body.beban) ? body.beban : 'belum diisi';

  const sessionNote =
    `Info sesi dari aplikasi: tingkat bantuan saat ini = ${hintLevel} (skala 0-4). ` +
    `Beban yang dirasakan siswa: ${beban}. Patuhi tangga bantuan sesuai tingkat ini.`;

  // Model utama + model cadangan (AI_MODEL_CADANGAN, boleh lebih dari satu, pisahkan dengan koma).
  // Model gratis kadang sibuk atau lambat, jadi permintaan dicoba ulang otomatis.
  const cadangan = String(env.AI_MODEL_CADANGAN || '').split(',').map(s => s.trim()).filter(Boolean);
  const daftarModel = [...new Set([model, ...cadangan])];
  const percobaan = [...daftarModel, ...daftarModel];   // putaran kedua dipakai kalau waktu masih cukup
  const isiPermintaan = (namaModel) => JSON.stringify({
    model: namaModel,
    messages: [
      { role: 'system', content: buildSystemPrompt({ materi, tokoh }) },
      { role: 'system', content: sessionNote },
      ...messages,
    ],
    temperature: 0.5,
    max_tokens: 900,      // cukup longgar supaya balasan tidak terpotong
    stream: false,
    // Model NVIDIA "berpikir" dulu sekitar 15 detik; dimatikan supaya siswa tidak menunggu lama.
    ...(namaModel.startsWith('nvidia/') ? { reasoning: { enabled: false } } : {}),
  });

  // Batas waktu total (ms). Di laptop longgar; di Netlify Functions gratis harus < 10 detik,
  // jadi diatur lewat AI_BATAS_WAKTU_MS (misal 9000).
  const batasTotal = parseInt(env.AI_BATAS_WAKTU_MS, 10) || 150000;
  const mulai = Date.now();
  const sisaWaktu = () => batasTotal - (Date.now() - mulai);
  // Kalau waktunya sempit (Netlify), satu model tidak boleh menghabiskan semua waktu model cadangan.
  const batasPerCoba = batasTotal <= 10000 ? 5500 : 60000;

  let reply = '', statusTerakhir = 0, perluJeda = false;
  for (let i = 0; i < percobaan.length && !reply; i++) {
    // Model sibuk (429) langsung pindah ke model berikutnya; jeda singkat hanya setelah gangguan jaringan
    // atau saat mulai putaran kedua.
    if (perluJeda || i === daftarModel.length) await new Promise(r => setTimeout(r, Math.min(1000, Math.max(0, sisaWaktu() - 2500))));
    perluJeda = false;
    if (sisaWaktu() < 2500) break;            // waktu hampir habis: jangan mulai percobaan baru
    try {
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: isiPermintaan(percobaan[i]),
        signal: AbortSignal.timeout(Math.min(batasPerCoba, sisaWaktu())),
      });
      statusTerakhir = resp.status;
      if (!resp.ok) {
        const detail = await resp.text().catch(() => '');
        console.error(`AI error (${percobaan[i]})`, resp.status, detail.slice(0, 200));
        if (resp.status === 401 || resp.status === 402) break;   // key salah / saldo habis: tidak perlu dicoba ulang
        if (resp.status >= 500) perluJeda = true;
        continue;
      }
      const data = await resp.json();
      reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
      if (!reply) console.error(`AI (${percobaan[i]}) membalas kosong, dicoba lagi`);
    } catch (e) {
      const habisWaktu = e.name === 'TimeoutError';
      statusTerakhir = habisWaktu ? 'lambat' : 0;
      perluJeda = !habisWaktu;
      console.error(`Gagal terhubung ke AI (${percobaan[i]}):`, habisWaktu ? 'terlalu lama, waktu habis' : e.message);
    }
  }

  if (!reply) {
    const pesan = {
      0: 'Miko belum bisa tersambung. Cek internet, lalu kirim lagi pesanmu.',
      lambat: 'Miko sedang sibuk berpikir. Tunggu sebentar, lalu kirim lagi pesanmu.',
      401: 'API key salah atau tidak berlaku. Cek lagi DEEPSEEK_API_KEY.',
      402: 'Saldo/kuota API habis. Isi saldo DeepSeek atau pakai model gratis OpenRouter (lihat README).',
      429: 'Miko sedang ramai dipakai. Tunggu sebentar, lalu kirim lagi pesanmu.',
    }[statusTerakhir] || 'Miko sedang sibuk. Tunggu sebentar, lalu kirim lagi pesanmu.';
    return { status: 502, json: { error: pesan } };
  }

  // Ambil penanda fase RMT, lalu hapus dari teks
  let fase = null;
  const m = reply.match(/\[\[\s*FASE\s*:\s*([123])\s*\]\]/i);
  if (m) fase = Number(m[1]);
  reply = hapusLatex(reply.replace(/\[\[\s*FASE\s*:\s*[123]\s*\]\]/gi, '')).trim();

  return { status: 200, json: { reply, fase } };
}

// -------------------------------------------------------------
//  Pengaman: ubah notasi LaTeX ($a$, U_n, \times, \frac{a}{b})
//  menjadi teks biasa, karena halaman chat tidak bisa menampilkan LaTeX.
// -------------------------------------------------------------
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', n: 'ₙ' };
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ' };
const ubah = (teks, peta) => [...teks].map(c => peta[c] || c).join('');
const sederhana = s => /^[\w.,]+$/.test(s.trim());

function hapusLatex(t) {
  return t
    .replace(/\\\[|\\\]|\\\(|\\\)/g, '')                       // \[ \] \( \)
    .replace(/\${1,2}/g, '')                                    // $...$ dan $$...$$
    .replace(/\\left|\\right/g, '')
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) =>
      sederhana(a) && sederhana(b) ? `${a}/${b}` : `(${a})/(${b})`)
    .replace(/\\(?:text|mathrm|mathbf|textbf)\{([^{}]*)\}/g, '$1')
    .replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, ':')
    .replace(/\\leq?\b/g, '≤').replace(/\\geq?\b/g, '≥').replace(/\\neq?\b/g, '≠')
    .replace(/\\ldots|\\dots|\\cdots/g, '…')
    .replace(/_\{([0-9n]+)\}|_([0-9n])\b/g, (_, a, b) => ubah(a || b, SUB))
    .replace(/\^\{([0-9n]+)\}|\^([0-9n])\b/g, (_, a, b) => ubah(a || b, SUP))
    .replace(/\\[,;!:]|\\quad|\\qquad/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, '$1')                           // perintah lain: buang garis miring
    .replace(/[{}]/g, '');
}

module.exports = { handleChat, hapusLatex };
