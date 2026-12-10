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
| Tes Literasi Matematika | 5 soal dari instrumen penelitian (kisi-kisi Mathematical Literacy), dinilai per tahap sesuai rubrik (skor maksimal 30). Informasi penting pada soal diberi tanda. |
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
- AI diakses lewat **OpenRouter** (model gratis NVIDIA Nemotron, dengan model Nemotron lain dan Google Gemma sebagai cadangan otomatis bila sibuk). OpenRouter dipakai sebagai pengganti DeepSeek karena API DeepSeek berbayar.
- Rumus ditampilkan sebagai teks biasa (Sₙ, Uₙ, ×), bukan kode LaTeX.

**Keamanan API key:** API key tidak ada di kode frontend maupun di GitHub. Key disimpan sebagai variabel lingkungan di backend: file `.env` saat dijalankan di laptop (dikecualikan lewat `.gitignore`) dan *Environment Variables* Netlify untuk versi online. Halaman web hanya mengirim pertanyaan ke `/api/chat`; fungsi server (`tanya-ai-rmt/netlify/functions/chat.js`) yang menghubungi AI.

## Dasar penelitian: kebutuhan siswa S01

Fitur aplikasi dirancang dari hasil wawancara Cognitive Load dan uji coba soal Mathematical Literacy pada siswa yang sama (S01).

| Temuan | Asal | Wujud di aplikasi |
|---|---|---|
| Lebih mudah paham jika penjelasan singkat, tidak bertele-tele | Wawancara | Materi berupa kartu singkat; pesan Miko maksimal ±60 kata, satu langkah per pesan |
| Sering tertukar memilih rumus Uₙ dan Sₙ | Wawancara | Kartu materi "Uₙ atau Sₙ?"; di Latihan siswa memilih rumus dulu; Miko selalu menanyakan "satu suku atau jumlah semua suku?" |
| Terbantu jika contoh dibuka bertahap dan soal dari mudah ke sulit | Wawancara | Langkah contoh dibuka satu per satu; Latihan mudah → sedang → sulit; tangga bantuan Miko 0–4 |
| Terbantu jika informasi penting ditandai | Wawancara | Informasi penting pada soal cerita diberi warna; Miko menyebut ulang a, b, n dan yang ditanya |
| Langsung menghitung tanpa menyebut apa yang dibandingkan (soal 1) | Uji coba | Tahap 1 Tes Literasi menanyakan apa yang dibandingkan; Miko bertanya "Yang dibandingkan apa?" sebelum menghitung |
| Jarang menulis alasan mengapa situasi termasuk barisan aritmetika | Uji coba | Tahap "barisan aritmetika karena…" pada soal 2; Miko meminta alasan dengan kata sendiri |
| Sudah lancar menulis a, b, n dan memakai rumus | Uji coba | Miko memakai kemampuan ini sebagai pijakan dan tidak mengulang dari awal |
| Hasil uang ditulis tanpa satuan (contoh "136" untuk Rp136.000) | Uji coba | Miko mengingatkan menulis satuan dan menafsirkan hasil sesuai konteks |

## Penerapan RMT dan pengelolaan Cognitive Load

| Komponen | Penerapan di Tanya Miko |
|---|---|
| RMT Fase I: pengembangan kognitif (orientasi soal) | Tombol **Bantu pahami soal**; Miko meminta siswa menulis yang diketahui dan ditanyakan |
| RMT Fase II: konten sebagai proses (temukan pola) | Miko bertanya "Dari 2 ke 5, tambah berapa?" agar siswa menemukan beda dan rumus sendiri |
| RMT Fase III: latihan konstruksi konseptual | Tombol **Cek jawabanku** dan **Soal serupa**; siswa mengerjakan sendiri lalu menjelaskan alasannya |
| Tidak memberi jawaban akhir | Diminta jawaban langsung, Miko menolak dengan ramah dan mengajak berpikir satu langkah |
| Intrinsic load | Soal dipecah menjadi langkah kecil; tombol **Minta petunjuk** menaikkan bantuan bertahap (0–4) |
| Extraneous load | Pesan pendek, bahasa siswa SMP kelas VIII, tanpa istilah sulit dan tanpa kode LaTeX |
| Germane load | Pertanyaan pemantik, siswa menjelaskan dengan kata sendiri, soal serupa dalam konteks lain |
| Beban yang dirasakan siswa | Tombol **Ringan / Sedang / Berat**; jika "Berat", langkah diperkecil |
| Mathematical Literacy | Miko membimbing dari soal cerita ke model matematika, menghitung, lalu menafsirkan hasil kembali ke konteks soal |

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
- **AI:** OpenRouter (model gratis) lewat Netlify Functions; API key di variabel lingkungan backend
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
