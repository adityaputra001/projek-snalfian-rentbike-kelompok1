# Kamus Data Snalfian Rent Bike

Tanggal pemeriksaan: **26 November 2026**. Lingkup: instalasi database lokal yang ditunjuk konfigurasi backend, bukan klaim verifikasi server production.

## 1. Sumber skema dan metode

Aplikasi memakai PostgreSQL melalui Prisma Client dan adapter `@prisma/adapter-pg`. Konfigurasi CLI menunjuk `backend/prisma/schema.prisma` dan direktori migration; koneksi runtime memakai `DATABASE_URL` tanpa menampilkan nilainya. Tidak ada `@@map`/`@map`: nama model dan kolom aplikasi sama dengan objek database pada schema `public`.

Sumber acuan berurutan: metadata PostgreSQL aktual untuk constraint fisik; SQL migration untuk asal pembentukan dan CHECK; schema Prisma untuk pemetaan ORM; kode service/validasi untuk perilaku aplikasi. Metadata diperiksa dalam transaksi `REPEATABLE READ READ ONLY` dengan koneksi yang mengaktifkan `default_transaction_read_only=on`. Tidak membaca baris pelanggan, akun, sesi, atau nilai kredensial, serta tidak menjalankan migration, seed, atau perubahan database.

Hasil: **9 tabel aplikasi, 2 tabel teknis, 84 kolom, 5 FK, 2 enum, 1 CHECK bisnis**, dan 17 indeks (termasuk indeks PK). Tidak ditemukan trigger pada schema aplikasi. Empat migration tercatat selesai dan tidak di-rollback; checksum semuanya cocok dengan berkas migration lokal. Urutan fisik beberapa kolom unit berbeda dari baseline SQL, tetapi himpunan nama, tipe, nullability, dan constraint aplikasi sesuai temuan. Daftar aktual lengkap disimpan dalam [schema-evidence.json](schema-evidence.json).

| Sumber | Bukti |
| --- | --- |
| Schema ORM | [schema.prisma](../../backend/prisma/schema.prisma) |
| Konfigurasi CLI | [prisma.config.ts](../../backend/prisma.config.ts) |
| Koneksi runtime | [prisma.js](../../backend/src/lib/prisma.js) |
| SQL pembentukan | [migration awal](../../backend/prisma/migrations/20260923000000_init_database/migration.sql) |
| Kode unit unik | [migration unique code](../../backend/prisma/migrations/20261115000000_unique_motorcycle_code/migration.sql) |
| Model referensi dan CHECK | [migration model](../../backend/prisma/migrations/20261118000000_motorcycle_models/migration.sql) |
| Tabel autentikasi | [migration admin](../../backend/prisma/migrations/20261118010000_admin_auth/migration.sql) |
| Transaksi unit/foto | [motorcycleService.js](../../backend/src/services/motorcycleService.js) |
| Validasi API | [catalogValidation.js](../../backend/src/lib/catalogValidation.js) |
| Rute aktif | [app.js](../../backend/src/app.js), [motorcycleRoutes.js](../../backend/src/routes/motorcycleRoutes.js), [adminRoutes.js](../../backend/src/routes/adminRoutes.js) |

## 2. Notasi dan cakupan

`PK`: primary key; `FK`: foreign key; `UK`: unik melalui unique index. `Nullable = Ya` berarti database mengizinkan NULL. PK juga NOT NULL dan unik; tidak ditandai UK ulang. Constraint NOT NULL dicatat pada kolom Nullable; nama constraint NOT NULL yang dilaporkan PostgreSQL tercantum lengkap pada snapshot metadata. `SERIAL` diwujudkan sebagai kolom INTEGER dengan default `nextval(...)` dan sequence, bukan tipe penyimpanan tersendiri. `NUMERIC(12,2)` setara dengan `DECIMAL(12,2)` pada migration. DateTime biasa dipetakan menjadi TIMESTAMP(3) WITHOUT TIME ZONE.

Tabel inti penelitian: Motorcycle, didukung Location dan MotorcycleImage. MotorcycleModel serta tabel autentikasi mendukung operasi aplikasi. Customer dan Booking tetap dicantumkan karena benar-benar ada, walaupun bukan fokus evaluasi dan belum dipakai alur booking API aktif. Dua tabel riwayat dicantumkan sebagai infrastruktur, bukan entitas domain.

## 3.1. public.Location

Lokasi penempatan unit. Mendukung informasi lokasi; struktur mengizinkan banyak lokasi, sedangkan batas penelitian adalah Bumi Indah.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"Location_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `name` | `TEXT` | UK | Tidak | `Tidak ada` | Nama lokasi unik melalui unique index, bukan nama kolom peran/cabang petugas. |
| `address` | `TEXT` | — | Tidak | `Tidak ada` | Alamat lokasi dalam teks; tidak ada latitude/longitude pada tabel. |
| `createdAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `CURRENT_TIMESTAMP` | Waktu pembuatan; default CURRENT_TIMESTAMP pada database. |
| `updatedAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Diisi/diperbarui oleh Prisma melalui @updatedAt; tidak memiliki default atau trigger database. |

Constraint/indeks fisik:

- `Location_pkey`: `PRIMARY KEY (id)`.
- `Location_name_key`: `CREATE UNIQUE INDEX "Location_name_key" ON public."Location" USING btree (name)`.

## 3.2. public.Motorcycle

Satu baris untuk satu unit fisik; pusat informasi kode unit, status, spesifikasi, tarif, dan lokasi.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"Motorcycle_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `name` | `TEXT` | — | Tidak | `Tidak ada` | Nama tampilan unit; boleh sama antarunit, tidak memiliki unique index. |
| `brand` | `TEXT` | — | Tidak | `Tidak ada` | Merek unit berupa teks; bukan FK ke tabel merek. |
| `model` | `TEXT` | — | Tidak | `Tidak ada` | Nama model berupa teks; bukan FK ke MotorcycleModel. |
| `engineCc` | `INTEGER` | — | Tidak | `Tidak ada` | Kapasitas mesin. Batas positif diterapkan API, tanpa CHECK pada tabel ini. |
| `pricePerDay` | `NUMERIC(12,2)` | — | Tidak | `Tidak ada` | Tarif dasar/harian. API mensyaratkan positif; database membatasi presisi, bukan nilai positif. |
| `description` | `TEXT` | — | Ya | `Tidak ada` | Deskripsi unit berupa teks. |
| `imageUrl` | `TEXT` | — | Ya | `Tidak ada` | URL sampul/kompatibilitas lama. Bukan FK ke MotorcycleImage.imageUrl. |
| `status` | `MotorcycleStatus` | — | Tidak | `'AVAILABLE'::"MotorcycleStatus"` | Enum MotorcycleStatus; bukan status Booking dan tidak tersinkron otomatis dari tabel Booking. |
| `locationId` | `INTEGER` | FK | Tidak | `Tidak ada` | FK wajib ke Location.id; API create memilih Main Location, API update tidak memutakhirkan kolom ini. |
| `createdAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `CURRENT_TIMESTAMP` | Waktu pembuatan; default CURRENT_TIMESTAMP pada database. |
| `updatedAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Diisi/diperbarui oleh Prisma melalui @updatedAt; tidak memiliki default atau trigger database. |
| `code` | `TEXT` | UK | Ya | `Tidak ada` | Kode unit unik jika terisi. Database masih menerima NULL; API mewajibkan string yang tidak kosong. |
| `deposit` | `NUMERIC(12,2)` | — | Ya | `Tidak ada` | Nominal deposit uang opsional; API menerima nol. Tidak menyimpan kendaraan jaminan atau jenis deposit. |
| `note` | `TEXT` | — | Ya | `Tidak ada` | Catatan tambahan berupa teks. |
| `serviceArea` | `TEXT` | — | Ya | `Tidak ada` | Keterangan area penggunaan; berbeda dengan FK lokasi penempatan unit. |
| `usageMode` | `TEXT` | — | Ya | `Tidak ada` | Keterangan kategori pemakaian berupa teks bebas. |
| `weekendPrice` | `NUMERIC(12,2)` | — | Ya | `Tidak ada` | Tarif akhir pekan. Nullable di database, diwajibkan positif oleh API; respons membaca fallback ke pricePerDay jika NULL. |
| `year` | `INTEGER` | — | Ya | `Tidak ada` | Tahun unit opsional; API membatasi bilangan bulat positif sampai 9999. |
| `category` | `TEXT` | — | Ya | `Tidak ada` | Kategori berupa teks bebas, tidak ada tabel Category/FK; API mewajibkan dan mengubahnya menjadi huruf kapital. |

Constraint/indeks fisik:

- `Motorcycle_locationId_fkey`: `FOREIGN KEY ("locationId") REFERENCES "Location"(id) ON UPDATE CASCADE ON DELETE RESTRICT`.
- `Motorcycle_pkey`: `PRIMARY KEY (id)`.
- `Motorcycle_code_key`: `CREATE UNIQUE INDEX "Motorcycle_code_key" ON public."Motorcycle" USING btree (code)`.

## 3.3. public.MotorcycleImage

Metadata foto milik unit, urutan tampilan, dan penanda foto sampul. Berkas gambar berada di filesystem.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"MotorcycleImage_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `motorcycleId` | `INTEGER` | FK | Tidak | `Tidak ada` | FK wajib ke Motorcycle.id; foto ikut terhapus jika unit dihapus. |
| `imageUrl` | `TEXT` | — | Tidak | `Tidak ada` | Path/URL gambar. Tidak ada unique index pada URL. |
| `isCover` | `BOOLEAN` | — | Tidak | `false` | Penanda sampul; tepat satu sampul dipertahankan oleh service, tanpa unique partial index atau CHECK lintas baris. |
| `sortOrder` | `INTEGER` | — | Tidak | `0` | Urutan tampilan; tidak memiliki UNIQUE gabungan atau CHECK nonnegatif. |
| `createdAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `CURRENT_TIMESTAMP` | Waktu pembuatan; default CURRENT_TIMESTAMP pada database. |

Constraint/indeks fisik:

- `MotorcycleImage_motorcycleId_fkey`: `FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"(id) ON UPDATE CASCADE ON DELETE CASCADE`.
- `MotorcycleImage_pkey`: `PRIMARY KEY (id)`.

## 3.4. public.Customer

Data pelanggan untuk struktur pemesanan. Tabel tersedia, tetapi alur pemesanan pelanggan tidak diekspos pada API aktif.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"Customer_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `fullName` | `TEXT` | — | Tidak | `Tidak ada` | Nama lengkap pelanggan. |
| `phone` | `TEXT` | — | Tidak | `Tidak ada` | Nomor kontak berupa teks; tidak unik. |
| `email` | `TEXT` | UK | Ya | `Tidak ada` | Email opsional, unique index untuk nilai non-NULL; tidak ada validasi format email pada constraint. |
| `birthDate` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Ya | `Tidak ada` | Tanggal lahir disimpan sebagai timestamp, bukan DATE. |
| `createdAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `CURRENT_TIMESTAMP` | Waktu pembuatan; default CURRENT_TIMESTAMP pada database. |
| `updatedAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Diisi/diperbarui oleh Prisma melalui @updatedAt; tidak memiliki default atau trigger database. |

Constraint/indeks fisik:

- `Customer_pkey`: `PRIMARY KEY (id)`.
- `Customer_email_key`: `CREATE UNIQUE INDEX "Customer_email_key" ON public."Customer" USING btree (email)`.

## 3.5. public.Booking

Relasi pelanggan dengan unit pada rentang tanggal tertentu. Merupakan struktur pendukung yang tetap ada di database.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"Booking_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `customerId` | `INTEGER` | FK | Tidak | `Tidak ada` | FK wajib ke Customer.id. |
| `motorcycleId` | `INTEGER` | FK | Tidak | `Tidak ada` | FK wajib ke Motorcycle.id. |
| `startDate` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Awal rentang pemesanan; tidak ada CHECK hubungan dengan endDate. |
| `endDate` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Akhir rentang pemesanan; tidak ada constraint pencegah tanggal terbalik/tumpang tindih. |
| `status` | `BookingStatus` | — | Tidak | `'PENDING'::"BookingStatus"` | Enum BookingStatus; berdiri sendiri dari Motorcycle.status. |
| `totalPrice` | `NUMERIC(12,2)` | — | Tidak | `Tidak ada` | Nominal total; tidak ada CHECK positif atau perhitungan otomatis database. |
| `createdAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `CURRENT_TIMESTAMP` | Waktu pembuatan; default CURRENT_TIMESTAMP pada database. |
| `updatedAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Diisi/diperbarui oleh Prisma melalui @updatedAt; tidak memiliki default atau trigger database. |

Constraint/indeks fisik:

- `Booking_customerId_fkey`: `FOREIGN KEY ("customerId") REFERENCES "Customer"(id) ON UPDATE CASCADE ON DELETE RESTRICT`.
- `Booking_motorcycleId_fkey`: `FOREIGN KEY ("motorcycleId") REFERENCES "Motorcycle"(id) ON UPDATE CASCADE ON DELETE RESTRICT`.
- `Booking_pkey`: `PRIMARY KEY (id)`.

## 3.6. public.MotorcycleModel

Referensi merek/model/CC untuk autofill. Tidak memiliki FK ke unit fisik.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"MotorcycleModel_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `slug` | `TEXT` | UK | Tidak | `Tidak ada` | Kunci referensi unik yang dipakai saat upsert seed referensi. |
| `brand` | `TEXT` | — | Tidak | `Tidak ada` | Merek referensi; bagian indeks gabungan nonunik (brand, model). |
| `model` | `TEXT` | — | Tidak | `Tidak ada` | Nama model referensi; bagian indeks gabungan nonunik (brand, model). |
| `category` | `TEXT` | — | Tidak | `Tidak ada` | Kategori yang disarankan untuk autofill; tetap berupa teks. |
| `engineCc` | `INTEGER` | — | Tidak | `Tidak ada` | CHECK database engineCc > 0, ditambahkan migration SQL, tidak dinyatakan dalam schema Prisma. |
| `aliases` | `TEXT[]` | — | Tidak | `Tidak ada` | Array teks alias; NOT NULL pada migration dan database aktual, tidak dinormalisasi ke tabel alias. |
| `variantNote` | `TEXT` | — | Tidak | `''::text` | Catatan varian/generasi; default string kosong. |
| `sourceUrl` | `TEXT` | — | Tidak | `Tidak ada` | URL sumber referensi; database tidak memvalidasi format URL. |
| `checkedAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Waktu pemeriksaan referensi; wajib diisi, tanpa default. |

Constraint/indeks fisik:

- `MotorcycleModel_engineCc_check`: `CHECK ("engineCc" > 0)`.
- `MotorcycleModel_pkey`: `PRIMARY KEY (id)`.
- `MotorcycleModel_brand_model_idx`: `CREATE INDEX "MotorcycleModel_brand_model_idx" ON public."MotorcycleModel" USING btree (brand, model)`.
- `MotorcycleModel_slug_key`: `CREATE UNIQUE INDEX "MotorcycleModel_slug_key" ON public."MotorcycleModel" USING btree (slug)`.

## 3.7. public.AdminUser

Akun petugas pengelola katalog; menyimpan hash kata sandi tanpa kolom peran atau lokasi tugas.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `INTEGER` | PK | Tidak | `nextval('"AdminUser_id_seq"'::regclass)` | Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL). |
| `username` | `TEXT` | UK | Tidak | `Tidak ada` | Nama login dengan unique index peka huruf besar/kecil; normalisasi ke huruf kecil dilakukan aplikasi saat login. |
| `passwordHash` | `TEXT` | — | Tidak | `Tidak ada` | Hash scrypt yang dibuat aplikasi; tidak ada kolom kata sandi plaintext. |
| `mustChangePassword` | `BOOLEAN` | — | Tidak | `false` | Flag kewajiban penggantian kata sandi; default database false, script pembuatan akun awal mengisi true. |
| `createdAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `CURRENT_TIMESTAMP` | Waktu pembuatan; default CURRENT_TIMESTAMP pada database. |

Constraint/indeks fisik:

- `AdminUser_pkey`: `PRIMARY KEY (id)`.
- `AdminUser_username_key`: `CREATE UNIQUE INDEX "AdminUser_username_key" ON public."AdminUser" USING btree (username)`.

## 3.8. public.AdminSession

Sesi autentikasi admin dengan hash token dan masa berlaku.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `tokenHash` | `TEXT` | PK | Tidak | `Tidak ada` | PK berupa SHA-256 token sesi; token mentah tidak disimpan pada tabel. |
| `userId` | `INTEGER` | FK | Tidak | `Tidak ada` | FK wajib ke AdminUser.id; tidak unik sehingga satu akun dapat memiliki banyak sesi. |
| `expiresAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Batas sesi dengan indeks nonunik. Pemeriksaan kedaluwarsa dan pembersihan dilakukan aplikasi, bukan TTL database. |

Constraint/indeks fisik:

- `AdminSession_pkey`: `PRIMARY KEY ("tokenHash")`.
- `AdminSession_userId_fkey`: `FOREIGN KEY ("userId") REFERENCES "AdminUser"(id) ON UPDATE CASCADE ON DELETE CASCADE`.
- `AdminSession_expiresAt_idx`: `CREATE INDEX "AdminSession_expiresAt_idx" ON public."AdminSession" USING btree ("expiresAt")`.

## 3.9. public.AdminLoginThrottle

Penghitung percobaan login berdasarkan kunci hash alamat IP, tanpa FK ke akun.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `key` | `TEXT` | PK | Tidak | `Tidak ada` | PK hash SHA-256 dari req.ip, bukan FK ke username atau userId. |
| `attempts` | `INTEGER` | — | Tidak | `Tidak ada` | Jumlah percobaan login. Tidak ada CHECK nonnegatif atau batas 10 pada database. |
| `expiresAt` | `TIMESTAMP(3) WITHOUT TIME ZONE` | — | Tidak | `Tidak ada` | Batas jendela pembatasan percobaan; tanpa indeks tambahan atau TTL database. |

Constraint/indeks fisik:

- `AdminLoginThrottle_pkey`: `PRIMARY KEY (key)`.

## 3.10. public._prisma_migrations

Metadata internal Prisma untuk riwayat penerapan migrasi; bukan entitas proses bisnis.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `VARCHAR(36)` | PK | Tidak | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `checksum` | `VARCHAR(64)` | — | Tidak | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `finished_at` | `TIMESTAMP(6) WITH TIME ZONE` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `migration_name` | `VARCHAR(255)` | — | Tidak | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `logs` | `TEXT` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `rolled_back_at` | `TIMESTAMP(6) WITH TIME ZONE` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `started_at` | `TIMESTAMP(6) WITH TIME ZONE` | — | Tidak | `now()` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `applied_steps_count` | `INTEGER` | — | Tidak | `0` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |

Constraint/indeks fisik:

- `_prisma_migrations_pkey`: `PRIMARY KEY (id)`.

## 3.11. migration_history_archive._prisma_migrations_archive_20261115

Salinan riwayat migrasi lama pada schema terpisah; tidak dipakai oleh model Prisma aplikasi dan tidak memiliki PK/FK/UK.

| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `id` | `VARCHAR(36)` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `checksum` | `VARCHAR(64)` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `finished_at` | `TIMESTAMP(6) WITH TIME ZONE` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `migration_name` | `VARCHAR(255)` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `logs` | `TEXT` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `rolled_back_at` | `TIMESTAMP(6) WITH TIME ZONE` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `started_at` | `TIMESTAMP(6) WITH TIME ZONE` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |
| `applied_steps_count` | `INTEGER` | — | Ya | `Tidak ada` | Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi. |

Constraint/indeks fisik:

- Tidak memiliki PK, FK, UK, CHECK, atau indeks; kolom seluruhnya nullable dan tanpa default.

## 4. Enum database

| Enum | Nilai tersimpan | Default pemakaian |
| --- | --- | --- |
| `MotorcycleStatus` | `AVAILABLE`, `RENTED`, `BOOKED`, `MAINTENANCE`, `INACTIVE` | `Motorcycle.status = AVAILABLE` |
| `BookingStatus` | `PENDING`, `APPROVED`, `REJECTED`, `ONGOING`, `COMPLETED`, `CANCELLED` | `Booking.status = PENDING` |

MotorcycleStatus pada tampilan diterjemahkan menjadi Tersedia, Disewa/Sedang Disewa, Sudah Dipesan, Dalam Perawatan, dan Nonaktif. Enum membatasi nilai yang sah, tetapi tidak mengatur urutan transisi status.

## 5. Relasi fisik dan kardinalitas

| Parent → anak | FK pada anak | Kardinalitas | ON DELETE | ON UPDATE |
| --- | --- | --- | --- | --- |
| `Location.id` → `Motorcycle` | `Motorcycle.locationId` NOT NULL | Parent 1 → 0..N anak; setiap anak tepat 1 parent | RESTRICT | CASCADE |
| `Motorcycle.id` → `MotorcycleImage` | `MotorcycleImage.motorcycleId` NOT NULL | Parent 1 → 0..N anak; setiap anak tepat 1 parent | CASCADE | CASCADE |
| `Customer.id` → `Booking` | `Booking.customerId` NOT NULL | Parent 1 → 0..N anak; setiap anak tepat 1 parent | RESTRICT | CASCADE |
| `Motorcycle.id` → `Booking` | `Booking.motorcycleId` NOT NULL | Parent 1 → 0..N anak; setiap anak tepat 1 parent | RESTRICT | CASCADE |
| `AdminUser.id` → `AdminSession` | `AdminSession.userId` NOT NULL | Parent 1 → 0..N anak; setiap anak tepat 1 parent | CASCADE | CASCADE |

Keberadaan FK wajib pada anak tidak mewajibkan parent sudah memiliki anak. Database mengizinkan lokasi tanpa unit, unit tanpa foto/pemesanan, pelanggan tanpa pemesanan, dan akun tanpa sesi. Batas satu sampai delapan foto yang dipakai API tidak mengubah kardinalitas fisik 0..N.

## 6. Hubungan logis yang bukan FK

- `MotorcycleModel` membantu mengisi teks `Motorcycle.brand`, `model`, `category`, dan angka `engineCc` melalui frontend. Tidak ada `motorcycleModelId`/`modelId`, UNIQUE gabungan penghubung, atau FK ke tabel referensi. Karena itu tidak digambar sebagai garis relasi fisik; perubahan referensi tidak otomatis memperbarui unit.
- `Motorcycle.imageUrl` menyimpan URL sampul yang secara aplikasi diselaraskan dengan salah satu `MotorcycleImage.imageUrl`, tanpa FK dan tanpa UNIQUE pada URL.
- `Motorcycle.category` bukan referensi ke tabel kategori; pilihan filter diturunkan dari unit. `serviceArea` adalah teks area pemakaian dan tidak menggantikan FK `locationId`.
- Kunci `AdminLoginThrottle.key` merupakan hash IP. Tidak ada relasi ke akun meskipun dipakai oleh proses login.
- Riwayat migrasi dan arsipnya tidak berelasi dengan tabel bisnis maupun akun.

## 7. Integritas database dibanding validasi aplikasi

| Aturan | Diterapkan database | Diterapkan aplikasi / batas temuan |
| --- | --- | --- |
| Kode unit | Unique index `Motorcycle_code_key`; NULL diizinkan dan dapat berulang | API trim dan mewajibkan kode tidak kosong; tidak ada normalisasi kode ke huruf besar atau unique case-insensitive |
| Status | Enum dan default AVAILABLE/PENDING | API memvalidasi status unit; tidak ada tabel histori, pencatat petugas, atau sinkronisasi booking otomatis |
| Lokasi unit | FK locationId NOT NULL; parent harus ada | Create memakai upsert Main Location di transaksi; update tidak menerima perubahan locationId |
| Foto | FK, default isCover=false/sortOrder=0; delete cascade | Minimal 1, maksimal 8, ukuran 5 MiB/foto, MIME diizinkan, pilihan foto milik unit, satu sampul dikelola service; tidak ada CHECK/UNIQUE yang menjamin aturan jumlah/sampul |
| Angka/tarif | Tipe INTEGER/NUMERIC dan presisi; CHECK engineCc > 0 hanya pada MotorcycleModel | API unit memvalidasi CC/tahun/harga dan deposit nonnegatif; tidak ada CHECK positif pada tarif unit |
| Waktu pemutakhiran | createdAt umumnya default CURRENT_TIMESTAMP | updatedAt diisi ORM; tidak ada trigger aktual untuk otomatis mengisi saat SQL langsung |
| Pemesanan | Dua FK wajib, enum dan NUMERIC | Tidak ada API booking aktif, CHECK startDate < endDate, exclusion constraint untuk bentrok, atau aturan totalPrice positif |
| Akun/sesi | Username unik, hash wajib, FK sesi dan delete cascade | Scrypt, token SHA-256, umur sesi 8 jam, kewajiban ganti password, pembatasan login 10 percobaan/15 menit di kode |
| Pembatasan wilayah penelitian | Tidak ada CHECK bahwa Location adalah Bumi Indah | Bumi Indah adalah batas penelitian, bukan pembatasan struktural pada database |

Tidak ditemukan constraint yang menjamin minimal satu unit per lokasi, satu foto sampul per unit, atau peran pusat/staf. Unique index teks biasa tidak menyamakan variasi huruf besar/kecil. Pernyataan aman tentang kode adalah: setiap kode non-NULL harus unik menurut perbandingan PostgreSQL yang digunakan, sedangkan kewajiban pengisian berasal dari API.

## 8. Pemeriksaan asumsi laporan

| Asumsi | Hasil | Bukti implementasi |
| --- | --- | --- |
| Kode unit unik | Sesuai dengan catatan: nullable di database, wajib melalui API | Motorcycle.code @unique; migration unique code; validateCatalog |
| Status hanya Tersedia, Disewa, Dalam Perawatan | Tidak lengkap | Enum juga BOOKED dan INACTIVE |
| Satu lokasi memiliki banyak unit | Sesuai secara struktur, minimum 0 unit | FK Motorcycle.locationId; belum ada alur pindah lokasi pada update |
| Satu unit memiliki banyak foto | Sesuai secara struktur | FK MotorcycleImage.motorcycleId; DB 0..N, API 1..8 |
| Peran admin pusat dan staf lokasi | Belum diterapkan | AdminUser tidak memiliki role/locationId, tidak ada tabel Role/Staff |
| Perubahan status dan lokasi menggunakan transaksi | Sebagian sesuai | Status pada edit katalog ikut transaksi Serializable dengan foto; create lokasi/unit/foto atomik; update tidak mengubah locationId. Tidak ada transaksi perpindahan lokasi yang dapat diklaim |

## 9. Batas implementasi yang relevan dengan Bab 3

Alamat/koordinat peta halaman Lokasi saat ini berasal dari frontend (`frontend/src/data/rentalInformation.ts` dan `frontend/src/pages/Location.tsx`), bukan hasil pembacaan baris Location untuk peta. Tabel Location hanya memiliki name dan address, tanpa koordinat. Service create memakai nama/alamat default; pemeriksaan ini tidak membaca isi baris Location sehingga tidak menyatakan alamat default tersebut sebagai isi baris aktual.

Status terkini yang ditampilkan berasal dari Motorcycle.status melalui GET katalog; hook frontend meminta ulang tiap 30 detik saat tab aktif serta ketika fokus kembali. Mekanisme ini polling, bukan WebSocket/push atau jaminan waktu nyata tanpa jeda. Database belum menyediakan tabel pengukuran durasi perolehan informasi; durasi tersebut adalah metrik evaluasi penelitian, bukan kolom yang boleh ditambahkan pada ERD.

Script contoh `backend/prisma/seed.js` melakukan sejumlah operasi unit/foto terpisah tanpa pembungkus transaksi keseluruhan; tidak boleh digeneralisasi sebagai semua operasi selalu transaksional. Script itu hanya dibaca, tidak dijalankan.

## 10. Penggunaan gambar dan reproduksi

Gunakan [SVG](snalfian-erd.svg) untuk laporan agar teks tetap vektor; [PNG](snalfian-erd.png) berlatar putih disediakan pada 600 dpi dengan kanvas A4 landscape. Tempatkan pada halaman landscape tersendiri dengan lebar maksimal area cetak; gunakan kamus data untuk rincian tipe/default agar gambar tidak perlu diperkecil ke halaman portrait. PK/FK/UK, nullability, dan seluruh kolom ditampilkan; enum/CHECK dirinci dalam legenda dan dokumen ini.

Sumber [Mermaid](snalfian-erd.mmd) dan gambar menggunakan metadata yang sama. Gambar dirender dengan Matplotlib memakai tata letak manual dan notasi crow’s-foot agar kelompok inti, pendukung, dan infrastruktur terbaca; gambar bukan keluaran mermaid-cli dan posisi visualnya tidak harus sama dengan renderer Mermaid. Semua objek dan relasinya diverifikasi pada [verification.md](verification.md).

Reproduksi dari snapshot yang sudah disanitasi: `python docs/erd/_tools/build-artifacts.py`. Pemeriksaan metadata ulang (baca saja) jika diperlukan: `node docs/erd/_tools/inspect-database.cjs`. Python memerlukan Matplotlib dan Pillow yang sudah tersedia pada lingkungan pemeriksaan. Narasi bab disunting sebagai dokumen tersendiri dan tidak ditimpa generator.
