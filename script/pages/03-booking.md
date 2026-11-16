# Page Script: Booking

Route:

```txt
/booking
```

File utama:

```txt
frontend/src/pages/Booking.tsx
```

## Tujuan Page

Halaman Booking nantinya dipakai customer untuk mengajukan sewa motor.

Namun untuk tahap saat ini, page ini belum perlu dikembangkan menjadi booking real.

## Batasan Saat Ini

Jangan membuat dulu:

- Booking backend.
- Validasi tanggal rental.
- Hitung total harga.
- Upload KTP/SIM.
- Payment.
- Approval admin.
- Kalender availability.

## Rencana Field Nanti

Jika catalog sudah stabil, booking dapat memakai field:

- Nama customer.
- Nomor WhatsApp.
- Motor yang dipilih.
- Tanggal mulai.
- Tanggal selesai.
- Lokasi pickup.
- Catatan customer.

## Integrasi Nanti

Booking nanti mengambil data motor dari:

```txt
GET /api/motorcycles
```

Tetapi jangan buat integrasi booking sebelum flow catalog selesai.
