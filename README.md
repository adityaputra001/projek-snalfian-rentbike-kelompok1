# Snalfiann Rentbike

Website penyewaan motor premium di Tangerang dengan katalog dan status ketersediaan unit dalam Bahasa Indonesia dan English.

## Progres saat ini

- Beranda dan pilihan bahasa tersimpan di browser.
- Halaman Unit Tersedia dengan pencarian, filter kategori/status, harga, dan pembaruan data setiap 30 detik saat halaman aktif.
- Detail motor, foto utama, carousel, serta tambah/edit katalog dan upload foto.
- Status Tersedia, Sudah Dipesan, Sedang Disewa, Dalam Perawatan, dan Nonaktif.
- Informasi persyaratan, deposit, ketentuan sewa, layanan, dan WhatsApp admin.
- Halaman lokasi dengan alamat, peta, dan jam operasional.
- Validasi API, transaksi penyimpanan katalog/foto, dan kode unit unik.

Pengelolaan katalog masih dalam tahap prototipe. Login dan pembatasan akses admin belum tersedia.

## Stack

Frontend memakai React, TypeScript, Vite, dan Tailwind CSS. Backend memakai Express, Prisma, PostgreSQL, dan Multer.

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

## Data lokal

Kredensial environment, database PostgreSQL, dan foto hasil upload di backend/uploads dikelola terpisah dari Git. Salin foto upload dan pulihkan database secara terpisah untuk mereproduksi data katalog yang sudah diisi.

Perintah db:seed berisi katalog contoh yang dapat menimpa katalog dengan kode unit yang sama. Gunakan pada database contoh yang memang ingin diisi ulang.

Catatan pengembangan tersedia dalam folder script. Materi profil perusahaan tersimpan dalam folder reference.
