# Snalfiann Rentbike

Website penyewaan motor premium di Tangerang dengan katalog dan status ketersediaan unit dalam Bahasa Indonesia dan English.

## Progres saat ini

- Beranda dengan galeri foto unit yang berganti otomatis setiap lima detik. Galeri berhenti saat diarahkan mouse, mendapat fokus keyboard, tab tersembunyi, atau pengguna mengaktifkan reduced motion.
- Pilihan Bahasa Indonesia dan English tersimpan di browser.
- Halaman Unit Tersedia dengan pencarian, filter kategori/status, harga, dan pembaruan data setiap 30 detik saat halaman aktif.
- Filter kategori berupa dropdown yang bisa dicari, dengan daftar yang bisa di-scroll agar kategori tidak memenuhi halaman. Pilihan mengikuti kategori unit yang tersimpan.
- Skeleton mengikuti bentuk galeri, kartu unit, detail, form edit, referensi model, peta, dan pemeriksaan akses admin saat data dimuat. Pembaruan daftar mempertahankan hasil yang sudah ada; animasi skeleton mengikuti reduced motion.
- Detail motor, foto utama, carousel, dan tombol WhatsApp dengan pesan nama serta kode unit.
- Tambah/edit katalog dan upload foto khusus admin, dilindungi pada halaman dan API.
- Autofill merek, kategori, CC, dan nama awal dari referensi model motor; varian dan tahun tetap dapat disesuaikan.
- Status aktif publik: Tersedia (AVAILABLE), Disewa (RENTED), dan Dalam Perawatan (MAINTENANCE), dengan garis kartu hijau, kuning gelap, dan merah berdasarkan status setiap unit.
- Unit Tersedia selalu diurutkan lebih dahulu pada daftar, hasil pencarian, beranda, dan Katalog Serupa. Urutan menyesuaikan data terbaru; unit Disewa/Dalam Perawatan tetap dapat dicari dan ditampilkan di bawahnya.
- BOOKED dan INACTIVE tetap dipertahankan pada enum/database, tetapi tidak ditampilkan di katalog publik. Pengelola meninjaunya lewat Kelola Semua Unit (`/motor/manage`) dan memilih status aktif secara manual setelah mengonfirmasi kondisi unit.
- Area pemakaian ditampilkan sebagai Tangerang – Jakarta. Teks area lama pada unit dinormalisasi saat ditampilkan; nilai database tidak ditulis ulang otomatis. Lokasi penelitian Bumi Indah dan alamat cabang tetap berbeda dari area pemakaian.
- Informasi persyaratan, deposit, ketentuan sewa, layanan, dan WhatsApp admin.
- Pengantaran gratis hingga 10 km; jarak lebih jauh serta pemakaian di luar Tangerang – Jakarta dikenakan biaya tambahan yang dikonfirmasi melalui admin. Ketentuan ditampilkan pada Informasi dan detail unit.
- Halaman Lokasi dan Informasi dengan alamat, peta, salin koordinat, jam operasional, dan ketentuan sewa.
- Validasi API, transaksi penyimpanan katalog/foto, dan kode unit unik.

Pelanggan melihat katalog dan status unit tanpa akun. Pemesanan dan perpanjangan dikonfirmasi melalui admin WhatsApp. Rute booking lama diarahkan ke Unit Tersedia; website belum menyediakan transaksi booking atau pembayaran online.

Checkpoint 30 November 2026 mencakup panel halaman, dropdown kategori, skeleton, tiga status aktif, peninjauan status lama, urutan unit Tersedia di atas, template WhatsApp, serta ketentuan pengantaran. Pemeriksaan browser oleh pemilik pada 19 November berlaku untuk tahap tersebut; perubahan berikutnya memiliki batas verifikasi yang dicatat pada laporan pemeriksaan. Persiapan deployment dan verifikasi browser terbaru menjadi tahap berikutnya.

## Stack

Frontend berupa Single Page Application (SPA) memakai React, TypeScript, Vite, React Router, dan Tailwind CSS. Backend memakai Express, Prisma, PostgreSQL, dan Multer.

## Menjalankan lokal

Gunakan Node.js yang kompatibel dengan dependency pada masing-masing package.json dan PostgreSQL. Pengembangan terakhir menggunakan Node.js 24.

Backend

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Isi DATABASE_URL pada backend/.env menggunakan database lokal, lalu jalankan

```powershell
npm run prisma:generate
npx prisma migrate deploy
npm run db:seed-models
npm run admin:create
npm run dev
```

Frontend dijalankan dari terminal lain

```powershell
cd frontend
npm ci
npm run dev
```

Frontend tersedia pada http://localhost:5173 dan backend pada http://localhost:5000. Alamat backend dapat diatur melalui VITE_API_BASE_URL pada environment frontend.

## Pemeriksaan

```powershell
cd frontend
npm run build
npm run lint
npm test
```

```powershell
cd backend
npm run prisma:validate
npm test
```

Tes integrasi backend memerlukan koneksi PostgreSQL dan izin membuat schema uji terpisah.

Tes integrasi menyalin struktur database yang dikonfigurasi ke schema sementara, memakai sequence uji tersendiri, lalu membersihkannya. Tes tidak menjalankan migration. Database tujuan harus sudah memiliki tabel aplikasi. Verifikasi perubahan status/area/kartu pada 27 November 2026 dicatat di [laporan pemeriksaan](docs/verification/2026-11-27-status-area-cards.md).

Pemeriksaan otomatis mencakup build dan lint frontend, empat tes frontend, serta tiga tes backend. Tes mencakup dua bahasa, autofill model, tiga status aktif dan peninjauan legacy, pencarian kode, urutan ketersediaan, warna kartu, template WhatsApp beserta karakter khusus, ketentuan delivery, penyimpanan katalog/foto, rollback transaksi, login admin, kewajiban ganti password awal, pembatasan API, rotasi/kedaluwarsa sesi, logout, dan pembatasan percobaan login. Schema uji backend terpisah dari data bisnis.

Seluruh pemeriksaan otomatis tersebut lulus ulang pada 30 November 2026 sebelum commit checkpoint ini.

Pemeriksaan fungsi/render tidak menggantikan pengujian visual desktop/ponsel, interaksi polling di browser, atau pengukuran durasi pelanggan. Belum ada hasil yang membuktikan target P1 kurang dari 120 detik maupun rata-rata durasi WhatsApp.

## Dokumentasi basis data dan penelitian

- [Sumber ERD Mermaid](docs/erd/snalfian-erd.mmd), [SVG](docs/erd/snalfian-erd.svg), dan [PNG 600 dpi](docs/erd/snalfian-erd.png).
- [Kode DBML untuk dbdiagram.io](docs/erd/snalfian-dbdiagram.dbml).
- [Kamus data](docs/erd/snalfian-data-dictionary.md), [dasar narasi Bab 3.1.4](docs/erd/bab-3.1.4-basis-data.md), dan [verifikasi skema](docs/erd/verification.md).

Dokumentasi ERD merekam skema fisik yang diperiksa pada 26 November 2026, termasuk lima nilai enum dan tabel pendukung. Pembatasan menjadi tiga status aktif diterapkan pada aplikasi tanpa menghapus nilai enum atau mengubah data lama. Dokumen tersebut merupakan dasar revisi laporan, bukan hasil pengukuran penelitian.

## Data lokal

Kredensial environment, database PostgreSQL, dan foto hasil upload di backend/uploads dikelola terpisah dari Git. Salin foto upload dan pulihkan database secara terpisah untuk mereproduksi data katalog yang sudah diisi.

Perintah db:seed berisi katalog contoh yang dapat menimpa katalog dengan kode unit yang sama. Gunakan pada database contoh yang memang ingin diisi ulang.

`npm run db:seed-models` mengisi tabel referensi `MotorcycleModel` untuk autofill Katalog Baru. Aman dijalankan ulang dan tidak mengubah unit sewa. Daftar sumber pabrikan, alias, tanggal pemeriksaan, dan catatan generasi ada di `backend/prisma/motorcycle-models.json`. Endpoint: `GET /api/motorcycles/models`.

Referensi mencakup sport fairing, naked, superbike, beberapa model lama/impor, serta skutik yang sudah didukung. Daftar ini berkembang, bukan daftar pasti seluruh model/tahun yang beredar di Indonesia atau jaminan ketersediaan resmi Indonesia. CC adalah nilai katalog bilangan bulat (misalnya 250 untuk 249,8 cc); varian dan tahun unit tetap perlu diperiksa. Nama ambigu menampilkan pilihan, bukan langsung menentukan spesifikasi.

Catatan pengembangan tersedia dalam folder script. Materi profil perusahaan tersimpan dalam folder reference.

## Akses admin

Katalog dan status unit dapat dilihat tanpa login. Menambah atau mengedit unit memerlukan akun admin; API menolak permintaan tanpa sesi sebelum menangani upload foto.

Setelah migrasi, buat akun awal sekali dari folder backend:

```powershell
npm run admin:create
```

Perintah ini membuat username `admin` dengan password acak. Buka `backend/.admin-initial.local` di komputer sendiri untuk melihat password, lalu masuk melalui `http://localhost:5173/admin/login`. Password wajib diganti sebelum mengelola katalog. Setelah diganti, hapus file kredensial awal tersebut. File ini diabaikan Git. Menjalankan perintah lagi tidak menimpa akun yang sudah ada.

Pada instalasi yang sudah memiliki akun admin, lewati `admin:create` dan gunakan akun yang ada. Tautan Login admin tersedia di footer. Pelanggan tidak memerlukan akun.

Sesi disimpan di PostgreSQL dan berakhir setelah delapan jam. Logout mencabut sesi; ganti password mencabut sesi lain dan mengganti token sesi aktif. Frontend menyimpan sesi melalui cookie HttpOnly, bukan localStorage. Hash password menggunakan [scrypt bawaan Node.js](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback).

`FRONTEND_ORIGIN` pada backend berisi alamat frontend yang diizinkan, default `http://localhost:5173`; beberapa origin dapat dipisahkan koma. Saat deployment, isi origin HTTPS yang sebenarnya dan gunakan `NODE_ENV=production` untuk cookie Secure. Konfigurasi CORS harus mengikuti alamat pada `VITE_API_BASE_URL`. Pola cookie mengacu pada [panduan keamanan Express](https://expressjs.com/advanced/best-practice-security/).

## Tahap berikutnya

- Siapkan environment production, domain/HTTPS, dan konfigurasi frontend/backend.
- Jalankan migrasi pada database tujuan, isi referensi model, dan buat akun admin jika belum ada.
- Siapkan penyimpanan persisten serta backup database dan foto upload.
- Verifikasi akses publik, login/logout admin, tambah/edit katalog, peta, dan WhatsApp pada alamat deployment.
