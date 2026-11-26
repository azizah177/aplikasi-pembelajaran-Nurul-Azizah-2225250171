/* =============================================================
   TANYA AI — Asisten belajar berbasis RMT + Cognitive Load
   Cara pakai (tempel sebelum </body> di halaman mana saja):

   <link rel="stylesheet" href="tanya-ai/tanya-ai.css">
   <script src="tanya-ai/tanya-ai.js"
           data-materi="Menyederhanakan bentuk aljabar (kelas VIII SMP)"
           data-tokoh="Kak Jihan"></script>

   Atribut opsional:
   data-api   = alamat backend (default "/api/chat"). Jika website di GitHub Pages
                dan backend di Vercel: "https://nama-proyek.vercel.app/api/chat"
   data-mode  = "floating" (tombol melayang, default) atau "inline"
                (tampil penuh di dalam <div id="tanya-ai-root"></div>)
   ============================================================= */
(function () {
  const s = document.currentScript || {};
  const d = s.dataset || {};
  const CFG = {
    api: d.api || '/api/chat',
    materi: d.materi || 'Matematika SMP kelas VIII',
    tokoh: d.tokoh || 'Kak Pembimbing',
    mode: d.mode === 'inline' ? 'inline' : 'floating',
  };

  const FASE = [
    { n: 1, label: 'Fase I · Pahami Soal' },
    { n: 2, label: 'Fase II · Temukan Pola' },
    { n: 3, label: 'Fase III · Coba Sendiri' },
  ];

  const state = { messages: [], hintLevel: 0, beban: null, fase: 1, loading: false };

  // ---------- DOM ----------
  const root = document.createElement('div');
  root.className = `tai tai--${CFG.mode}`;
  root.innerHTML = `
    ${CFG.mode === 'floating' ? '<button class="tai-fab" type="button" aria-label="Buka Tanya AI">💬 Tanya AI</button>' : ''}
    <section class="tai-panel" role="dialog" aria-label="Tanya AI">
      <header class="tai-head">
        <div class="tai-ikon">📐</div>
        <div class="tai-judul"><b>Tanya ${esc(CFG.tokoh)}</b><small>Pembimbing berpikir matematis</small></div>
        <button type="button" data-aksi="baru" title="Mulai soal baru">↺ Soal baru</button>
        ${CFG.mode === 'floating' ? '<button type="button" data-aksi="tutup" aria-label="Tutup">✕</button>' : ''}
      </header>
      <div class="tai-fase">${FASE.map(f => `<div data-fase="${f.n}">${f.label}</div>`).join('')}</div>
      <div class="tai-isi" aria-live="polite"></div>
      <div class="tai-kontrol">
        <div class="tai-chips">
          <button type="button" data-chip="paham">🔍 Bantu pahami soal</button>
          <button type="button" data-chip="petunjuk">💡 Minta petunjuk</button>
          <button type="button" data-chip="cek">✅ Cek jawabanku</button>
          <button type="button" data-chip="latihan">🔁 Soal serupa</button>
        </div>
        <div class="tai-baris">
          <span class="tai-beban">Rasanya:
            <button type="button" data-beban="ringan">😊 Ringan</button>
            <button type="button" data-beban="sedang">😐 Sedang</button>
            <button type="button" data-beban="berat">😣 Berat</button>
          </span>
          <span title="Tingkat bantuan (naik setiap minta petunjuk)">Bantuan
            <span class="tai-tangga">${'<i></i>'.repeat(4)}</span></span>
        </div>
      </div>
      <form class="tai-form">
        <textarea rows="1" placeholder="Tulis soal atau pertanyaanmu..." aria-label="Pesan"></textarea>
        <button type="submit">Kirim</button>
      </form>
    </section>`;

  function mount() {
    const target = CFG.mode === 'inline' ? document.getElementById('tanya-ai-root') : null;
    (target || document.body).appendChild(root);
    sambutan();
    updateUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  const $ = sel => root.querySelector(sel);
  const isi = $('.tai-isi');
  const input = $('textarea');
  const tombolKirim = $('.tai-form button');

  // ---------- Event ----------
  root.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.classList.contains('tai-fab')) { root.classList.toggle('tai--open'); if (root.classList.contains('tai--open')) input.focus(); }
    if (t.dataset.aksi === 'tutup') root.classList.remove('tai--open');
    if (t.dataset.aksi === 'baru') soalBaru();
    if (t.dataset.beban) { state.beban = t.dataset.beban; updateUI(); }
    if (t.dataset.chip) chip(t.dataset.chip);
  });

  $('.tai-form').addEventListener('submit', e => { e.preventDefault(); kirim(input.value); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); kirim(input.value); }
  });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = input.scrollHeight + 'px'; });

  function chip(jenis) {
    if (jenis === 'petunjuk') {
      state.hintLevel = Math.min(4, state.hintLevel + 1);
      return kirim('Aku masih bingung, boleh minta petunjuk?');
    }
    if (jenis === 'paham') return kirim('Bantu aku memahami soal ini dulu: apa yang diketahui dan apa yang ditanyakan?');
    if (jenis === 'cek') { input.value = 'Jawabanku: '; input.focus(); return; }
    if (jenis === 'latihan') return kirim('Aku mau coba soal latihan serupa supaya makin paham.');
  }

  function soalBaru() {
    state.messages = []; state.hintLevel = 0; state.fase = 1;
    isi.innerHTML = '';
    sambutan(); updateUI(); input.focus();
  }

  function sambutan() {
    tambahPesan('ai',
      `Halo! Aku **${CFG.tokoh}** 👋\nAku tidak akan langsung memberi jawaban, tapi akan **membimbingmu berpikir** langkah demi langkah.\n\nTulis soal yang sedang kamu kerjakan. Apa yang sudah kamu coba?`);
  }

  // ---------- Kirim ke backend ----------
  async function kirim(teks) {
    teks = (teks || '').trim();
    if (!teks || state.loading) return;
    input.value = ''; input.style.height = 'auto';
    tambahPesan('siswa', teks);
    state.messages.push({ role: 'user', content: teks });

    state.loading = true; updateUI();
    const ketik = document.createElement('div');
    ketik.className = 'tai-mengetik';
    ketik.textContent = `${CFG.tokoh} sedang berpikir…`;
    isi.appendChild(ketik); gulir();

    try {
      const r = await fetch(CFG.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: state.messages,
          materi: CFG.materi, tokoh: CFG.tokoh,
          hintLevel: state.hintLevel, beban: state.beban,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || `Gagal (kode ${r.status})`);
      state.messages.push({ role: 'assistant', content: data.reply });
      if (data.fase) state.fase = data.fase;
      tambahPesan('ai', data.reply);
    } catch (err) {
      state.messages.pop(); // biar bisa dikirim ulang
      tambahPesan('error', '⚠️ ' + (err.message || 'Terjadi kesalahan.') +
        (location.protocol === 'file:' ? ' (Buka lewat "node server.js", bukan klik dua kali file HTML.)' : ''));
    } finally {
      ketik.remove();
      state.loading = false; updateUI();
    }
  }

  // ---------- Tampilan ----------
  function tambahPesan(jenis, teks) {
    const el = document.createElement('div');
    el.className = `tai-msg tai-msg--${jenis}`;
    el.innerHTML = format(teks);
    isi.appendChild(el); gulir();
  }
  function gulir() { isi.scrollTop = isi.scrollHeight; }

  function updateUI() {
    root.querySelectorAll('.tai-fase div').forEach(el => {
      const n = Number(el.dataset.fase);
      el.classList.toggle('aktif', n === state.fase);
      el.classList.toggle('lewat', n < state.fase);
    });
    root.querySelectorAll('[data-beban]').forEach(b => b.classList.toggle('pilih', b.dataset.beban === state.beban));
    root.querySelectorAll('.tai-tangga i').forEach((i, k) => i.classList.toggle('isi', k < state.hintLevel));
    tombolKirim.disabled = state.loading;
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function format(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/^\s*[-*]\s+/gm, '• ')
      .replace(/\n/g, '<br>');
  }
})();
