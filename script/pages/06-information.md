# Page Script: Information

Route:

```txt
/information
```

File utama:

```txt
frontend/src/pages/Information.tsx
```

## Tujuan Page

Halaman Informasi digunakan untuk menjelaskan aturan rental dan informasi penting untuk customer.

## Status Implementasi

Halaman sudah berisi informasi statis dalam Indonesia dan English berdasarkan aturan yang diberikan pemilik rental:

- Dokumen: KTP / KK / SIM C / NPWP; kelengkapan dikonfirmasikan kepada admin, tanpa menyatakan bahwa dokumen merupakan alternatif satu sama lain.
- Deposit: tergantung jenis motor, umumnya Rp1.000.000.
- Area: JABODETABEK; di luar area dikenakan biaya tambahan dengan nominal dikonfirmasikan ke admin.
- Jam operasional: 08.00–22.00 WIB. Tidak mencantumkan hari buka karena belum diberikan.
- WhatsApp: 085212003338, link `https://wa.me/6285212003338`.
- Pembatalan: H-1 sebelum jadwal penyewaan; tidak menambahkan kebijakan refund.
- Keterlambatan pengembalian: denda Rp50.000 per jam; tidak mengasumsikan aturan pembulatan jam atau masa toleransi.
- Perpanjangan: hubungi admin dahulu, bayar terlebih dahulu, lalu perpanjang sesuai hari atau minggu yang disepakati.

Nilai dan kontak disimpan di `frontend/src/data/rentalInformation.ts`. Teks kedua bahasa memakai `frontend/src/i18n/messages.ts`.

Verifikasi: frontend build dan lint lolos; tes rendering kedua bahasa memeriksa dokumen, nomor/link WhatsApp, jam operasional, area, deposit variabel, pembatalan H-1, serta denda per jam. Verifikasi visual berikutnya dilakukan pengguna di `/information`.

## Konten Yang Cocok

Nanti halaman ini bisa berisi:

- Syarat rental.
- Area pemakaian.
- Ketentuan deposit.
- Biaya luar area.
- Jam operasional.
- Kontak admin.

## Batasan Saat Ini

Jangan membuat dulu:

- CMS.
- Admin editor.
- Dynamic content dari database.
- FAQ kompleks.

## Rencana Nanti

Jika informasi sudah final, buat konten statis yang rapi.

Jangan masukkan informasi yang belum pasti agar tidak membingungkan customer.
