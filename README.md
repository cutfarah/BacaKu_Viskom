# BacaKu — Vercel Container + Supabase PostgreSQL

Versi ini mempertahankan frontend dan endpoint API BacaKu, tetapi mengganti penyimpanan lokal `data.json` menjadi PostgreSQL Supabase agar data tetap tersimpan ketika container Vercel berhenti atau dibuat ulang.

## Persiapan Supabase

1. Buat project Supabase.
2. Jalankan isi `schema.sql` di SQL Editor (tabel yang sama juga dibuat otomatis saat server pertama kali berjalan).
3. Ambil connection string dari **Connect → Direct → Session pooler → URI**. Gunakan host pooler IPv4 dan port `5432`.
4. Simpan connection string sebagai environment variable `DATABASE_URL`. Jangan letakkan di frontend atau commit ke Git.

## Environment variables di Vercel

Tambahkan pada Project → Settings → Environment Variables:

- `DATABASE_URL`: connection string Supabase Session Pooler (URI lengkap).
- `ADMIN_EMAIL`: email akun admin pertama, misalnya `admin@bacaku.local`.
- `ADMIN_PASSWORD`: password admin pertama, minimal 8 karakter dan kuat.
- `NODE_ENV`: `production`.
- `PORT`: `3000`.

Akun admin hanya dibuat saat email tersebut belum ada di database. Mengubah `ADMIN_PASSWORD` setelah akun dibuat tidak otomatis mengganti password akun yang sudah ada.

## Deploy ke Vercel

1. Unggah isi folder proyek ini ke repository GitHub (folder `bacaku` harus menjadi root repository).
2. Import repository di Vercel.
3. Pastikan Vercel mendeteksi `Dockerfile.vercel` sebagai Container runtime. Jika tidak, pilih Framework Preset **Container**.
4. Tambahkan environment variables di atas untuk Production (dan Preview bila diperlukan).
5. Deploy.
6. Uji `/healthz`, registrasi, login, admin, buku, scan, dan riwayat.

Container runtime Vercel masih beta dan mengikuti batas serta penagihan Vercel Functions. Lihat dokumentasi resmi Vercel sebelum dipakai untuk produksi.

## Catatan batas unggah

Endpoint unggah/tambah/edit buku menerima request body maksimal sekitar 4 MiB pada versi ini agar sesuai dengan batas request Vercel. Buku yang lebih besar perlu dipindahkan ke Supabase Storage/direct upload pada tahap berikutnya. Fitur scan membatasi teks riwayat hingga 100.000 karakter, sama seperti versi awal.

## Data lama

ZIP sumber yang diperiksa tidak menyertakan `data.json`, sehingga saat database masih kosong aplikasi membuat akun admin awal dan menambahkan delapan buku contoh. Jika folder lokal di komputer memiliki `data.json` yang berisi data penting, jangan hapus atau timpa file itu; data perlu diimpor terpisah.

## Pengujian lokal

1. Instal Node.js 20 atau lebih baru.
2. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD`.
3. Jalankan `npm install`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000/healthz` dan `http://localhost:3000`.

Jangan pernah mengunggah `.env` ke GitHub atau mengirim connection string kepada siapa pun.
