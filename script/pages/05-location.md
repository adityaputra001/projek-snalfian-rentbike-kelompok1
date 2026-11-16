# Page Script: Location

Route:

```txt
/location
```

File utama:

```txt
frontend/src/pages/Location.tsx
```

## Tujuan Page

Halaman Lokasi digunakan untuk menampilkan lokasi rental SNALFIAN RENT BIKE.

## Status Terbaru

Nama resmi: Snalfiann Rentbike. Alamat berikut telah dikonfirmasi langsung oleh pengguna:

Ruko Union Bumiindah Tahap 4 Blok RPR 04, Sukamantri, Kec. Ps. Kemis, Kabupaten Tangerang, Banten 15560, Indonesia.

Halaman sudah menampilkan alamat, jam 08.00–22.00 WIB, peta koordinat, tombol Google Maps, salin koordinat, dan WhatsApp admin. Data alamat, jam, dan kontak memakai `frontend/src/data/rentalInformation.ts`. Label mengikuti Indonesia/English; teks alamat dipertahankan sesuai alamat asli.

Koordinat dan tautan peta sebelumnya dipertahankan. Tidak menambahkan nama jalan yang belum terverifikasi. Bagian rencana di bawah merupakan catatan tahap awal dan sebagian sudah terealisasi.

Untuk tahap awal, data boleh sederhana dan statis.

## Data Lokasi

Model database sudah punya:

- Location
- name
- address

Tetapi integrasi lokasi ke UI belum menjadi prioritas.

## Batasan Saat Ini

Jangan membuat dulu:

- Maps real.
- Integrasi Google Maps API.
- Tracking lokasi.
- CRUD lokasi.

## Rencana Nanti

Setelah catalog stabil, halaman ini dapat menampilkan:

- Nama lokasi.
- Alamat.
- Jam operasional.
- Link WhatsApp.
- Link map eksternal.

Jika memakai map, cukup link keluar dulu sebelum integrasi API maps.
