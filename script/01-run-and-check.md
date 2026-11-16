# Run and Check

Gunakan file ini untuk menjalankan project dan melakukan pengecekan dasar.

## Frontend

Masuk ke folder frontend:

```bash
cd frontend
```

Jalankan development server:

```bash
npm run dev
```

Build frontend:

```bash
npm run build
```

Lint frontend:

```bash
npm run lint
```

## Backend

Masuk ke folder backend:

```bash
cd backend
```

Jalankan development server:

```bash
npm run dev
```

Jalankan production server:

```bash
npm start
```

## Prisma

Validasi schema:

```bash
npm run prisma:validate
```

Jalankan migration:

```bash
npm run prisma:migrate
```

Seed database:

```bash
npm run db:seed
```

Buka Prisma Studio:

```bash
npm run prisma:studio
```

## Health Check

Pastikan backend menyala, lalu buka:

```txt
http://localhost:5000/api/health
```

Response yang benar:

```json
{
  "status": "ok",
  "service": "backend"
}
```

## Catalog API Check

Pastikan backend menyala, lalu buka:

```txt
http://localhost:5000/api/motorcycles
```

Jika database dan API benar, response berisi list catalog motor.

## Catatan Foto

Database hanya menyimpan path foto, bukan file foto asli.

Foto manual XMAX disimpan di:

```txt
frontend/public/images/catalog/XMAX/
```

Foto hasil upload form disimpan di:

```txt
backend/uploads/motorcycles/
```
