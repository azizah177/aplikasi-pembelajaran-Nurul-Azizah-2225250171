# Miko's Math Adventure

Aplikasi pembelajaran **Barisan dan Deret Aritmetika** untuk siswa SMP, dibuat untuk mata kuliah Algoritma dan Pemrograman.

**Nurul Azizah · 2225250171**

**Coba aplikasinya:** https://aplikasi-pembelajaran-nurul-azizah-2225250171.netlify.app

Aplikasi bisa dibuka di laptop maupun HP tanpa login.

## Alur aplikasi

1. **Pembuka:** Miko menyapa dengan suara, *"Selamat datang di Miko's Math Adventure…"*.
2. **Identitas:** siswa mengisi nama lengkap, nama panggilan, dan kelas.
3. **Menu:** Miko menyapa dengan nama panggilan siswa, lalu siswa memilih menu.

## Fitur

| Menu | Isi |
|---|---|
| Materi | 5 kartu singkat. Contoh soal dibuka langkah demi langkah. Warna: hitam = penjelasan, merah = rumus, biru = pengerjaan. |
| Lab 3D | Kolom kubus 3D (three.js) menggambarkan suku-suku barisan. Nilai a, b, dan n bisa digeser untuk melihat Uₙ dan Sₙ. |
| Kalkulator | Menghitung Uₙ dan Sₙ dari a, b, n beserta langkah pengerjaannya. |
| Latihan | Soal mudah sampai sulit. Siswa memilih rumus dulu, baru menghitung. Jawaban benar disambut tepuk tangan, jawaban salah berbunyi bom. Tersedia soal variasi acak. |
| Tes Literasi Matematika | 4 soal cerita sesuai 4 indikator Mathematical Literacy, dinilai per tahap (skor maksimal 24). Informasi penting pada soal diberi tanda. |
| Tanya Miko (AI) | Siswa bertanya soal barisan dan deret kepada Miko. Miko tidak memberi jawaban akhir, tetapi membimbing langkah demi langkah dengan model *Rigorous Mathematical Thinking*, memakai bahasa sederhana untuk siswa SMP kelas VIII. |
| Progres dan Rekap Nilai | Riwayat skor tiap siswa dan rekap nilai semua siswa untuk guru atau dosen. |

Miko, maskot aplikasi, menemani di setiap halaman dan memberi arahan.

## Isi repository

| File / folder | Keterangan |
|---|---|
| `index.html` | Aplikasi lengkap dalam satu file (HTML, CSS, JavaScript). File ini yang dipasang di Netlify. |
| `supabase-setup.sql` | Perintah SQL untuk membuat tabel `siswa` dan `skor` di Supabase. |
| `versi-python/` | Versi awal aplikasi dengan backend Python (Flask) dan database SQLite atau Supabase. |
| `tanya-ai-rmt/` | Fitur **Tanya AI**: Miko sebagai pembimbing berpikir berbasis AI (model *Rigorous Mathematical Thinking*). |

## Tanya AI (Miko sebagai pembimbing berpikir)

Siswa bisa bertanya soal barisan dan deret aritmetika kepada Miko. Miko **tidak memberi jawaban akhir**, tetapi membimbing langkah demi langkah mengikuti 3 fase *Rigorous Mathematical Thinking* (pahami soal → temukan pola → coba sendiri).

- Bahasa disesuaikan untuk siswa SMP kelas VIII: kalimat pendek, satu pertanyaan konkret per pesan, tanpa istilah sulit.
- Tombol bantuan: **Bantu pahami soal**, **Minta petunjuk** (tingkat bantuan 0–4), **Cek jawabanku**, **Soal serupa**, serta pilihan beban **Ringan / Sedang / Berat** untuk mengelola *cognitive load*.
- AI diakses lewat OpenRouter (model gratis NVIDIA Nemotron, dengan model cadangan otomatis bila sibuk).
- Rumus ditampilkan sebagai teks biasa (Sₙ, Uₙ, ×), bukan kode LaTeX.

**Menjalankan** (butuh Node.js 18+ dan API key OpenRouter):

```bash
cd tanya-ai-rmt
copy .env.example .env
```

Isi `DEEPSEEK_API_KEY`, `AI_BASE_URL=https://openrouter.ai/api/v1`, dan `AI_MODEL` di file `.env`, lalu:

```bash
node server.js
```

Buka http://localhost:3000/tanya-ai.html. File `.env` berisi API key dan tidak di-upload ke GitHub.

## Teknologi

- **Frontend:** HTML, CSS, JavaScript, dan three.js untuk tampilan 3D
- **Suara:** Web Speech API untuk suara Miko, Web Audio API untuk musik dan efek suara
- **Database:** Supabase (PostgreSQL) untuk menyimpan identitas dan nilai siswa
- **Hosting:** Netlify
- **Versi Python:** Flask

## Menjalankan di laptop

**Versi web:** buka `index.html` di Google Chrome atau Microsoft Edge. Suara bahasa Indonesia membutuhkan koneksi internet.

**Versi Python:**

```bash
cd versi-python
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Lalu buka http://127.0.0.1:5000.
