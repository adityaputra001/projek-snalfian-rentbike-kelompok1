# Script Development SNALFIAN RENT BIKE

Folder ini berisi catatan/script pengembangan project SNALFIAN RENT BIKE.

Tujuannya supaya setiap tahap dan setiap page punya arahan yang jelas. File ini bukan source code aplikasi, tapi dokumentasi kerja untuk melanjutkan project tanpa kehilangan konteks.

## Struktur Script

- `00-project-summary.md`  
  Ringkasan kondisi project terakhir.

- `01-run-and-check.md`  
  Command untuk menjalankan, build, dan cek koneksi frontend/backend/database.

- `pages/01-dashboard.md`  
  Fokus halaman Dashboard.

- `pages/02-motor-catalog.md`  
  Fokus halaman Motor dan catalog card.

- `pages/03-booking.md`  
  Fokus halaman Booking untuk tahap berikutnya.

- `pages/04-booking-status.md`  
  Fokus halaman Status Booking.

- `pages/05-location.md`  
  Fokus halaman Lokasi.

- `pages/06-information.md`  
  Fokus halaman Informasi.

- `backend/01-database-prisma.md`  
  Setup PostgreSQL + Prisma.

- `backend/02-motorcycle-api.md`  
  API catalog motor.

- `backend/03-image-upload.md`  
  Upload gambar catalog.

## Catatan Penting

Tahap terakhir yang sudah dibuat berfokus pada:

- SPA React + Vite.
- Layout sidebar dan topbar.
- Page Motor sebagai catalog utama.
- Data catalog dari database.
- New Catalog form.
- Edit Catalog form.
- Multiple image upload.
- Carousel gambar di card.
- Category filter otomatis dari data catalog.
- Backend Express + Prisma + PostgreSQL.

Jangan lanjut ke fitur besar seperti authentication, payment, atau booking logic sebelum catalog motor stabil.
