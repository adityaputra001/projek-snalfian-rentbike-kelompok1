# Backend Script: Database Prisma

Folder backend:

```txt
backend/
```

Database:

```txt
snalfian_rent_bike
```

## Dependency

Dependency database:

- `prisma`
- `@prisma/client`
- `@prisma/adapter-pg`
- `pg`

## File Penting

```txt
backend/prisma/schema.prisma
backend/prisma/seed.js
backend/src/lib/prisma.js
backend/.env
backend/.env.example
```

## Environment

`.env` harus punya:

```txt
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/snalfian_rent_bike?schema=public"
PORT=5000
```

Jangan commit `.env`.

## Model Utama

Model inti:

- Location
- Motorcycle
- MotorcycleImage
- Customer
- Booking

Enum:

- MotorcycleStatus
- BookingStatus

## Command Penting

Validasi schema:

```bash
npm run prisma:validate
```

Migration:

```bash
npm run prisma:migrate
```

Seed:

```bash
npm run db:seed
```

Studio:

```bash
npm run prisma:studio
```

## Catatan Penting

Jangan membuat tabel manual lewat pgAdmin.

Gunakan Prisma migration agar schema database dan backend tetap sinkron.

pgAdmin hanya dipakai untuk:

- melihat database,
- melihat tabel,
- melihat isi data,
- membantu debug.
