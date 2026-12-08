# BacaKu
### Aplikasi Membaca Inklusif Berbasis Web

> **Membaca Lebih Mudah, Untuk Semua.**

BacaKu merupakan aplikasi web yang dirancang untuk membantu pengguna mengakses bahan bacaan melalui fitur pemindaian teks (OCR), pembaca suara (Text-to-Speech), dan pelacakan telunjuk (*finger tracking*). Aplikasi juga menyediakan perpustakaan digital, riwayat membaca, serta pengelolaan buku dan pengguna.

---

## 1. Identitas Proyek

| Keterangan | Informasi |
|---|---|
| Nama aplikasi | **BacaKu** |
| Judul proyek | **Pembaca Teks Cerdas Berbasis Computer Vision untuk Pembelajaran Inklusif Tunanetra dan Disleksia** |
| Mata kuliah | Visi Komputer B |
| Dosen pengampu | Ir. Irvanizam, S.Si., M.Sc. |
| Program studi | Informatika |
| Fakultas | Fakultas Matematika dan Ilmu Pengetahuan Alam |
| Perguruan tinggi | Universitas Syiah Kuala |
| Tahun | 2026 |
| Tautan aplikasi | https://baca-ku-viskom.vercel.app/ |


## 2. Tujuan Aplikasi

BacaKu dikembangkan untuk:

- Mempermudah pengguna mengakses bahan bacaan digital.
- Membantu pengguna membaca teks melalui keluaran suara.
- Mengubah teks pada halaman buku atau berkas menjadi teks digital menggunakan OCR.
- Menyediakan interaksi membaca melalui pelacakan telunjuk dan pilihan sentuh pada layar.

## 3. Fitur Utama

| No. | Fitur | Deskripsi |
|---:|---|---|
| 1 | Registrasi dan Login | Pengguna dapat membuat akun dan masuk ke aplikasi. |
| 2 | Perpustakaan Digital | Menampilkan koleksi buku, kategori, dan pencarian judul. |
| 3 | Text-to-Speech | Membacakan teks dengan suara serta menyediakan kontrol pembacaan. |
| 4 | Scan Buku (OCR) | Mengambil teks dari halaman buku menggunakan kamera. |
| 5 | Unggah Berkas | Memproses PDF, DOCX, TXT, serta gambar JPG, PNG, dan WEBP. |
| 6 | Finger Tracking | Mendeteksi gestur telunjuk untuk memilih kata pada hasil pemindaian. |
| 7 | Kontrol Sentuh | Pengguna dapat mengetuk kotak kata pada layar sebagai alternatif pelacakan telunjuk. |
| 8 | Riwayat Membaca | Menyimpan riwayat buku dan hasil pemindaian pengguna. |
| 9 | Dashboard Admin | Admin dapat mengelola buku dan pengguna serta melihat ringkasan data aplikasi. |

## 4. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| HTML, CSS, JavaScript | Antarmuka dan interaksi aplikasi. |
| Node.js | Menjalankan server dan API aplikasi. |
| Supabase PostgreSQL | Menyimpan data pengguna, buku, sesi, dan riwayat membaca. |
| Tesseract.js | Mengenali teks dari gambar melalui OCR. |
| MediaPipe Hands | Mendeteksi posisi dan gestur tangan. |
| PDF.js | Membaca dan mengekstrak teks dari PDF. |
| Mammoth.js | Mengekstrak teks dari dokumen DOCX. |
| Web Speech API | Mengubah teks menjadi suara. |
| Docker dan Vercel | Pengemasan aplikasi dan deployment. |

## 5. Format Berkas yang Didukung

| Kebutuhan | Format |
|---|---|
| Unggah untuk dibaca / dipindai | PDF, DOCX, TXT, JPG, PNG, WEBP |
| Menambahkan buku melalui Admin | PDF berbasis teks, DOCX, TXT |
| Ukuran maksimum berkas | 25 MB |

**Catatan:** PDF hasil pemindaian tanpa teks digital akan diproses dengan OCR hingga 10 halaman pertama. Untuk hasil OCR yang lebih baik, gunakan gambar atau halaman dengan tulisan yang jelas, tidak miring, dan memiliki pencahayaan cukup. Hasil unggahan diproses menjadi teks dan disimpan pada riwayat membaca, bukan sebagai berkas asli di database.

## 6. Struktur Proyek

| File / Folder | Fungsi |
|---|---|
| `server.js` | Server Node.js dan endpoint API. |
| `public/` | File antarmuka aplikasi, aset, dan pustaka pendukung. |
| `schema.sql` | Struktur tabel database PostgreSQL. |
| `Dockerfile.vercel` | Konfigurasi container untuk deployment Vercel. |
| `vercel.json` | Konfigurasi deployment Vercel. |
| `.env.example` | Contoh nama environment variables yang diperlukan. |

## 7. Konfigurasi Deployment

Aplikasi menggunakan **Vercel Container** untuk hosting dan **Supabase PostgreSQL** sebagai database.

Atur environment variables berikut pada pengaturan proyek Vercel:

| Key | Keterangan |
|---|---|
| `DATABASE_URL` | Connection string PostgreSQL dari Supabase. |
| `ADMIN_EMAIL` | Email akun administrator awal. |
| `ADMIN_PASSWORD` | Password akun administrator awal. |
| `NODE_ENV` | Isi dengan `production`. |
| `PORT` | Isi dengan `3000`. |

Jika tabel database belum tersedia, jalankan isi `schema.sql` melalui SQL Editor Supabase. Jangan mengunggah atau membagikan file `.env`, password, maupun connection string ke repository publik.

## 8. Tim Pengembang

| No. | Nama Lengkap | NIM | Peran dan Kontribusi |
|---:|---|---|---|
| 1 | Zanna Zikraana | 2408107010094 | Perancangan alur aplikasi, pengembangan antarmuka dan fitur pembacaan serta aksesibilitas, serta pengujian fungsionalitas dan validasi sistem. |
| 2 | Shara Sitta Safiruddin | 2408107010067 | Pengaturan penyimpanan data cloud dan konfigurasi deployment aplikasi, pengelolaan repositori, serta pengujian fitur dan penyusunan dokumentasi. |
| 3 | Cut Farah Salsabila | 2408107010100 | Pengembangan dan pengujian fitur computer vision, OCR, finger tracking, dan text-to-speech, serta evaluasi dan dokumentasi proyek. |


## 9. Catatan Penggunaan

- Gunakan browser yang mendukung kamera dan izinkan akses kamera saat fitur scan digunakan.
- Fitur kamera memerlukan koneksi HTTPS pada alamat deployment.
- Pastikan pencahayaan cukup dan halaman buku berada dalam posisi rata.
- Untuk *finger tracking*, arahkan telunjuk ke kotak kata dan tahan sesaat. Jika deteksi kurang stabil, ketuk kotak kata pada layar.
- Ketepatan OCR dan pelacakan telunjuk dapat dipengaruhi kualitas kamera, pencahayaan, jarak, serta posisi tangan.

---

**BacaKu — Membaca Lebih Mudah, Untuk Semua.**
