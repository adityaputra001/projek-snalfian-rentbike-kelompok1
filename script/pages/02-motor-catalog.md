# Page Script: Motor Catalog

Route:

```txt
/motor
/motor/:id
/motor/new
/motor/:id/edit
```

File utama:

```txt
frontend/src/pages/Motor.tsx
frontend/src/pages/CatalogDetailPage.tsx
frontend/src/pages/CatalogFormPage.tsx
frontend/src/components/catalog/CatalogSection.tsx
frontend/src/components/catalog/CatalogCard.tsx
frontend/src/components/catalog/NewCatalogForm.tsx
frontend/src/services/motorcycleApi.ts
```

## Tujuan Page

Halaman Motor adalah fokus utama saat ini.

Page ini digunakan untuk:

- Menampilkan catalog motor dari database.
- Menampilkan gambar catalog dalam carousel.
- Filter catalog berdasarkan category.
- Mencari kendaraan dari homepage atau halaman catalog.

Layout utama untuk customer tidak memakai sidebar.
Navigasi customer memakai top navbar agar terasa seperti website rental umum.

Form catalog dipisah ke page khusus agar halaman list tetap rapi.

Route:

```txt
/motor         -> list catalog
/motor/:id     -> detail catalog untuk customer
/motor/new     -> form tambah catalog
/motor/:id/edit -> form edit catalog
```

Page detail `/motor/:id` juga menampilkan `Katalog Serupa` di bawah detail utama.
Prioritasnya:

1. catalog dengan category yang sama,
2. jika masih kurang, tampilkan catalog lain.

## Field Catalog

Field catalog yang digunakan:

- Nama / Judul Motor
- Kode Unit
- Brand
- Model
- Category
- Tahun
- CC / Kapasitas Mesin
- Harga Senin sampai Kamis
- Harga Jumat sampai Minggu
- Deposit
- Mode / Kategori Penggunaan
- Area Pemakaian
- Deskripsi Motor
- Catatan Tambahan
- Foto Motor

## Category Filter

Category filter dibuat otomatis dari data catalog.

Contoh:

- Jika user membuat catalog dengan category `XMAX`, filter `XMAX` muncul.
- Jika user membuat catalog dengan category `DUCATI`, filter `DUCATI` muncul.

Jangan hardcode category satu per satu jika datanya bisa dibaca dari database.

## Catalog Card

Card harus mempertahankan style terakhir:

- Card putih.
- Border halus.
- Accent hijau.
- Badge category.
- Badge kode unit.
- Tombol `Lihat Detail`.
- Tombol edit kecil untuk pengelolaan catalog.
- Image area konsisten.

Catatan penting:

```txt
Ukuran gambar catalog sudah dibuat flat dengan aspect ratio 4:3.
Jangan mengubah ukuran ini kecuali memang diminta lagi.
```

## Carousel Gambar

Jika gambar lebih dari satu:

- Card list cukup menampilkan carousel ringkas.
- Page detail menampilkan foto besar dan thumbnail pilihan.

Jika gambar hanya satu:

- Tampilkan gambar normal.
- Tidak perlu tombol carousel.

## Detail Catalog

Flow:

```txt
User buka /motor
Cari kendaraan jika diperlukan
Klik Lihat Detail
Masuk ke /motor/:id
Melihat foto, harga, detail pemakaian, dan informasi unit
Melihat pilihan Katalog Serupa di bagian bawah
```

## Search Kendaraan

Halaman `/motor` memiliki search kendaraan.

Search mencakup:

- nama motor,
- brand,
- model,
- category,
- kode unit,
- CC.

Contoh pencarian:

```txt
XMAX
VBQ
Yamaha
250cc
```

## New Catalog

Tombol:

```txt
+ New Catalog
```

Flow:

```txt
User buka /motor
Klik + New Catalog
Masuk ke /motor/new
Isi data motor
Upload satu atau beberapa gambar
Preview gambar
Save Catalog
Data dikirim ke backend sebagai multipart/form-data
Backend simpan data ke PostgreSQL
Backend simpan file ke uploads/motorcycles
Catalog baru langsung muncul di /motor
```

## Edit Catalog

Setiap catalog harus bisa diedit.

Gunakan untuk:

- Memperbaiki typo.
- Mengubah harga sewa.
- Mengubah deskripsi.
- Mengubah category.
- Mengubah data teknis motor.
- Menambahkan/mengganti gambar jika diperlukan.

Edit berlaku untuk semua catalog, termasuk catalog XMAX dari seed/database.

Flow:

```txt
User buka /motor
Klik Edit Catalog pada card
Masuk ke /motor/:id/edit
Ubah data atau foto
Klik Update Catalog
Kembali ke /motor
```

Untuk foto:

- Jika tidak upload foto baru saat edit, foto lama tetap dipakai.
- Foto lama bisa dihapus satu per satu dari form edit.
- Foto baru bisa diupload saat edit untuk menambahkan atau mengganti foto lama.
- Foto cover bisa dipilih dari foto lama atau foto baru.
- Foto baru tersimpan di `backend/uploads/motorcycles/`.
- Ini dipakai untuk memperbaiki catalog yang fotonya hilang, termasuk XMAX.

Target ke depan:

```txt
Semua foto catalog sebaiknya berasal dari upload website/backend,
bukan dari file manual di frontend/public.
```

## Batasan

Jangan membuat dulu:

- Delete catalog jika belum diminta.
- Admin role.
- Authentication.
- Booking real.
- Payment.
- Review/rating.

Fokus tetap pada catalog motor.
