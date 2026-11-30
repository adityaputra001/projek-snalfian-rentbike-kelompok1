# Verifikasi ERD

Tanggal: 26 November 2026. Pemeriksaan instalasi lokal; tanpa migration/seed/perubahan database.

- PASS: 9 model Prisma cocok dengan tabel aplikasi aktual.
- PASS: 68 kolom aplikasi cocok nama, tipe dasar, dan nullability dengan metadata PostgreSQL.
- PASS: total 11 tabel termasuk dua tabel teknis dan 84 kolom tercakup pada sumber Mermaid dan gambar.
- PASS: 5 FK sesuai sumber, dengan semua kolom anak NOT NULL, ON UPDATE CASCADE, dan tindakan ON DELETE yang benar.
- PASS: 4 unique index non-PK (kode unit, nama lokasi, email, slug) ditambah username admin: total 5; semuanya ditandai UK.
- PASS: CHECK engineCc > 0 pada MotorcycleModel dicatat meskipun tidak direpresentasikan pada Prisma.
- PASS: 4 migration selesai/tidak di-rollback, checksum identik dengan SQL lokal.
- PASS: SHA-256 schema/konfigurasi/koneksi/SQL sumber tidak berubah sejak pengambilan metadata.
- PASS: SVG dapat diparse sebagai XML; nama kolom tampil sebagai teks vektor.
- PASS: PNG asli 7015 × 4960 piksel, 600 dpi, latar putih; bukan file yang hanya diubah ekstensi.
- PASS: seluruh tabel, kolom, tipe lengkap, default, FK/PK/unique index dan enum dicatat dalam kamus data.

## Temuan khusus

Urutan fisik kolom Motorcycle berbeda dari urutan pada migration baseline, tetapi nama/tipe/nullability sama. Diagram mengikuti urutan fisik metadata. Tabel arsip berasal dari CREATE TABLE AS, tanpa PK/UNIQUE/FK dan seluruh kolom nullable; PK tabel asli tidak boleh disalin sebagai asumsi. Tidak ada data kredensial/baris bisnis di snapshot.

## Renderer dan keterbatasan

Mermaid menyimpan ERD yang dapat diedit. SVG/PNG dihasilkan Matplotlib dari metadata yang sama dengan tata letak manual A4 landscape dan notasi crow’s-foot. Tidak memakai mermaid-cli; tidak mengklaim layout Mermaid identik dengan gambar. PNG diperiksa ukurannya, format dan latarnya; preview visual diperiksa terpisah.

Bukti rinci: [schema-evidence.json](schema-evidence.json). Sumber beserta SHA-256 ada pada properti sources; daftar kolom/constraint/index merupakan metadata PostgreSQL. Tidak ada klaim pengujian server production atau pembacaan nilai baris lokasi.
