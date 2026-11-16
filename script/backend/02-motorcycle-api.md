# Backend Script: Motorcycle API

File utama:

```txt
backend/src/app.js
backend/src/routes/motorcycleRoutes.js
backend/src/controllers/motorcycleController.js
backend/src/services/motorcycleService.js
```

## Endpoint

Health check:

```txt
GET /api/health
```

Catalog:

```txt
GET /api/motorcycles
POST /api/motorcycles
PUT /api/motorcycles/:id
```

## GET /api/motorcycles

Digunakan frontend untuk menampilkan catalog di halaman `/motor`.

Response harus menyertakan data gambar:

```txt
Motorcycle
└── images[]
```

## POST /api/motorcycles

Digunakan form `New Catalog`.

Request menggunakan:

```txt
multipart/form-data
```

Data yang dikirim:

- name
- code
- brand
- model
- category
- year
- engineCc
- pricePerDay
- weekendPrice
- deposit
- description
- usageMode
- serviceArea
- note
- images

## PUT /api/motorcycles/:id

Digunakan form edit catalog.

Tujuan:

- memperbaiki typo,
- mengubah harga,
- mengubah category,
- mengubah deskripsi,
- mengubah data catalog lain.

## Prinsip

Gunakan satu model utama:

```txt
Motorcycle
```

Jangan membuat model duplikat seperti:

- Motor
- Catalog
- MotorCatalog

Jika maksudnya sama-sama catalog motor, pakai `Motorcycle`.
