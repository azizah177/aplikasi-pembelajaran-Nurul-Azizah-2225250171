# 💬 Tanya AI (DeepSeek + RMT + Cognitive Load)

Fitur "Tanya AI" untuk website pembelajaran. AI berperan sebagai **pembimbing proses berpikir**
(model *Rigorous Mathematical Thinking*), bukan pemberi jawaban langsung.

## Isi folder

| File | Fungsi |
|---|---|
| `tanya-ai.html` | Halaman khusus Tanya AI (layar penuh) |
| `tanya-ai/tanya-ai.js` + `.css` | Tampilan chatbot (bisa dipasang di halaman mana saja) |
| `lib/rmt-prompt.js` | **Inti RMT**: 3 fase / 6 langkah, kriteria mediasi, Cognitive Load, tangga bantuan |
| `lib/ai.js` | Penghubung ke DeepSeek (API key dibaca dari `.env`) |
| `server.js` | Server lokal, tanpa `npm install` |
| `api/chat.js` | Backend untuk hosting gratis di Vercel |
| `.env.example` | Contoh tempat API key |
| `.gitignore` | Supaya `.env` **tidak ikut** ke GitHub |

## Langkah pasang

1. **Ekstrak zip ke folder proyek** (sejajar dengan `index.html` milikmu).
   Kalau sudah ada `.gitignore`, cukup tambahkan baris `.env` ke dalamnya.
2. **Buat API key**
   - DeepSeek resmi: daftar di https://platform.deepseek.com → menu *API Keys* → *Create new API key*.
   - Kalau saldo/kuota DeepSeek habis: pakai model DeepSeek gratis di https://openrouter.ai
     (daftar → *Keys* → *Create Key*) dan pakai "Pilihan B" di `.env.example`.
3. **Salin `.env.example` menjadi `.env`**, lalu isi `DEEPSEEK_API_KEY=...`.
4. **Jalankan** di terminal VS Code (butuh Node.js 18+, cek `node -v`):
   ```
   node server.js
   ```
   Buka http://localhost:3000/tanya-ai.html
   ⚠️ Jangan buka HTML dengan klik dua kali / Live Server — chat butuh `server.js`.

## Menambahkan tombol Tanya AI di halaman lain

Tempel sebelum `</body>` di `index.html` (atau halaman materi/kuis):

```html
<link rel="stylesheet" href="tanya-ai/tanya-ai.css">
<script src="tanya-ai/tanya-ai.js"
        data-materi="Menyederhanakan bentuk aljabar (kelas VIII SMP)"
        data-tokoh="Kak Jihan"></script>
```

Untuk aplikasi lain, ganti saja, misalnya
`data-materi="Volume balok (kelas VIII SMP)" data-tokoh="Ka Sofi"`.
Warna bisa diubah di bagian atas `tanya-ai/tanya-ai.css`.

## Cara RMT & Cognitive Load diterapkan

| Kebutuhan tugas | Wujud di aplikasi |
|---|---|
| Tahapan RMT | Prompt memuat Fase I (orientasi data/alat berpikir), Fase II (bahasa sehari-hari → bahasa matematika, menemukan pola, alat matematis), Fase III (latihan mandiri + refleksi). Fase aktif tampil di bagian atas chat. |
| Kriteria mediasi (MLE) | Intensionalitas–resiprositas, makna, transendensi |
| Tidak memberi jawaban akhir | Aturan utama di prompt + tombol **Cek jawabanku** (AI memeriksa, bukan mengerjakan) |
| Petunjuk sesuai kesulitan | Tombol **Minta petunjuk** menaikkan *tangga bantuan* 0–4 (pertanyaan pemantik → petunjuk arah → strategi → contoh serupa → langkah pertama bersama) |
| Intrinsic load | Soal dipecah, satu konsep per pesan; jika siswa memilih **😣 Berat**, langkah diperkecil |
| Extraneous load | Pesan pendek (±80 kata), tanpa info tidak perlu, tampilan sederhana |
| Germane load | Pertanyaan pemantik, minta siswa menjelaskan, tombol **Soal serupa** (transendensi) |
| Mathematical Literacy | Merumuskan → menggunakan → menafsirkan kembali ke konteks |

**Penting:** buka `lib/rmt-prompt.js`, cari bagian **TEMUAN DARI WAWANCARA & UJI COBA SISWA**,
lalu isi dengan hasil wawancara Cognitive Load dan uji coba soalmu. Ini yang diminta dosen:
fitur harus berdasar kebutuhan siswa yang diteliti.

## Online (GitHub Pages tidak bisa menyimpan API key)

GitHub Pages hanya untuk file statis, jadi backend-nya dipasang di **Vercel (gratis)**:
1. Login https://vercel.com pakai akun GitHub → *Add New Project* → pilih repository yang sama.
2. *Environment Variables*: isi `DEEPSEEK_API_KEY`, `AI_BASE_URL`, `AI_MODEL` (seperti di `.env`).
3. Deploy. Website + chat langsung jalan di `https://nama-proyek.vercel.app`.
4. Kalau tetap mau link GitHub Pages, tambahkan di tag script:
   `data-api="https://nama-proyek.vercel.app/api/chat"`.

## Commit ke repository lama

```
git add .
git commit -m "Tambah fitur Tanya AI (DeepSeek) dengan model RMT dan pengelolaan Cognitive Load"
git push
```
Sebelum push, pastikan `.env` **tidak** muncul di `git status`.
