# Page Script: Status Booking

Route:

```txt
/booking-status
```

File utama:

```txt
frontend/src/pages/BookingStatus.tsx
```

## Tujuan Page

Halaman ini nantinya dipakai customer untuk melihat status booking.

Untuk sekarang cukup menjadi placeholder rapi.

## Status Yang Direncanakan

Status booking dari schema:

- PENDING
- APPROVED
- REJECTED
- ONGOING
- COMPLETED
- CANCELLED

## Batasan Saat Ini

Jangan membuat dulu:

- Tracking booking real.
- Search booking by phone.
- Token booking.
- Admin approval.
- Notification.

## Rencana Nanti

Page ini bisa dikembangkan setelah API booking dibuat.

Flow sederhana nanti:

```txt
Customer memasukkan kode booking / nomor WhatsApp
Frontend request status ke backend
Backend mengembalikan detail booking
Customer melihat status terbaru
```
