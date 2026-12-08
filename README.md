BacaKu — Aplikasi Membaca Inklusif
BacaKu adalah aplikasi web untuk membantu pengguna membaca buku cetak maupun digital dengan OCR, pembaca suara (Text-to-Speech), dan pelacakan telunjuk. Antarmuka dirancang agar nyaman digunakan melalui ponsel.
Fitur utama
- Registrasi, login, dan profil pengguna.
- Perpustakaan buku serta pengelolaan buku dan pengguna oleh admin.
- Membaca teks dengan suara, sorotan kata, pengaturan kecepatan, dan riwayat membaca.
- Scan halaman menggunakan kamera dan OCR.
- Unggah PDF, Word (.docx), TXT, serta foto JPG/PNG/WEBP untuk diubah menjadi teks.
- Pelacakan telunjuk melalui kamera; pengguna juga dapat mengetuk kotak kata pada layar sebagai alternatif.
Teknologi
Node.js, JavaScript, HTML/CSS, PostgreSQL (Supabase), MediaPipe Hands, Tesseract.js, PDF.js, Mammoth.js, dan Web Speech API.
Menjalankan secara lokal
1. Gunakan Node.js 20 atau lebih baru.
2. Salin .env.example menjadi .env, lalu isi DATABASE_URL, ADMIN_EMAIL, dan ADMIN_PASSWORD.
3. Jalankan npm install.
4. Jalankan npm start.
5. Buka http://localhost:3000.
Kamera memerlukan izin browser dan koneksi HTTPS saat diakses dari perangkat lain. Untuk pengujian di komputer, localhost dapat digunakan.
Deployment
- Database: Supabase PostgreSQL. Jalankan schema.sql di SQL Editor jika tabel belum tersedia.
- Hosting: Vercel Container. Atur environment variables DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, NODE_ENV=production, dan PORT=3000.
- Jangan commit file .env atau membagikan connection string/password.
Batas unggah
- Ukuran berkas di sisi pengguna maksimal 25 MB.
- Scan menyimpan hasil ekstraksi teks ke riwayat pengguna (bukan mengunggah file mentah ke database).
- PDF hasil scan dapat diproses dengan OCR untuk maksimal 10 halaman pertama.
- Untuk buku yang ditambahkan admin, PDF harus memiliki teks digital; DOCX dan TXT juga didukung.
- Batas isi buku mengikuti batas request aplikasi/Vercel. Dokumen yang sangat besar perlu diperkecil atau dibagi.
Tim pengembang
Isi bagian berikut sesuai data kelompok.
Nama anggota	NIM	Deskripsi kontribusi
[Nama anggota 1]	[NIM]	[Contoh: pengembangan antarmuka dan desain UI/UX]
[Nama anggota 2]	[NIM]	[Contoh: pengembangan backend dan database]
[Nama anggota 3]	[NIM]	[Contoh: integrasi OCR, text-to-speech, dan finger tracking]
[Nama anggota 4]	[NIM]	[Contoh: pengujian aplikasi dan dokumentasi]


Ganti nama, NIM, dan kontribusi contoh di atas dengan data anggota kelompok yang sebenarnya. Tambahkan atau hapus baris sesuai jumlah anggota.

Catatan penggunaan
Pastikan pencahayaan cukup, halaman buku rata, dan kamera tidak bergerak saat melakukan scan. Untuk pelacakan telunjuk, arahkan telunjuk ke kotak kata dan tahan sesaat. Akurasi dipengaruhi kamera, cahaya, jarak, posisi tangan, serta kemampuan perangkat; jika pelacakan kurang stabil, ketuk kotak kata pada layar.