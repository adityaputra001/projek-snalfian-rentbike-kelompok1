# Project Summary

Project: SNALFIAN RENT BIKE

Stack saat ini:

- Frontend: React, Vite, TypeScript, Tailwind, shadcn-style UI.
- Routing: React Router.
- Backend: Node.js, Express.js.
- Database: PostgreSQL.
- ORM: Prisma.
- Upload gambar: Multer.

## Struktur Utama

```txt
project-root/
├── frontend/
├── backend/
└── script/
```

## Frontend

Frontend sudah menggunakan sistem SPA.

Entry utama:

- `frontend/src/App.tsx`
- `frontend/src/routes/AppRoutes.tsx`
- `frontend/src/components/layout/MainLayout.tsx`

Route yang tersedia:

- `/` -> Dashboard
- `/motor` -> Motor Catalog
- `/booking` -> Booking
- `/booking-status` -> Status Booking
- `/location` -> Lokasi
- `/information` -> Informasi

## Backend

Backend berjalan di port dari `.env`, default:

```txt
PORT=5000
```

Endpoint yang tersedia:

- `GET /api/health`
- `GET /api/motorcycles`
- `POST /api/motorcycles`
- `PUT /api/motorcycles/:id`

## Database

Database project:

```txt
snalfian_rent_bike
```

Model inti:

- Location
- Motorcycle
- MotorcycleImage
- Customer
- Booking

## Fokus Terakhir

Fokus terakhir adalah halaman Motor:

- Menampilkan catalog dari database.
- Menambahkan catalog baru dari form website.
- Mengedit catalog yang sudah ada.
- Upload lebih dari satu gambar.
- Gambar bisa digeser kanan/kiri di card.
- Category filter otomatis berdasarkan data catalog.
- Ukuran gambar card dibuat konsisten dengan aspect ratio 4:3 dan jangan diubah untuk sementara.
