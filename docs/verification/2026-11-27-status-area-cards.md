# Verifikasi status, area pemakaian, dan kartu unit

Tanggal: 27 November 2026. Mode Anti-Slop During sesuai pilihan sesi. Arah desain mempertahankan kartu, foto asli, teks status, dan susunan responsif yang ada; warna sisi kartu menjelaskan status, bukan filter.

## Hasil implementasi

- `GET /api/motorcycles` hanya mengembalikan unit berkode dengan AVAILABLE, RENTED, atau MAINTENANCE. Filter Semua Status berarti seluruh tiga status aktif, bukan status tersimpan tambahan. Frontend juga menyaring secara defensif jika tersambung ke backend versi lama.
- Filter katalog dan formulir tambah/edit hanya menawarkan tiga status. RENTED berlabel Disewa / Rented. Validasi API menolak BOOKED, INACTIVE, ALL, dan nilai lain sebagai status baru. Edit aktif yang tidak mengirim status tetap mempertahankan status saat ini; edit unit lama wajib memilih status aktif secara eksplisit.
- Enum Prisma/PostgreSQL tetap berisi lima nilai. Tidak ada migration, penghapusan, atau konversi massal. `GET /api/motorcycles/manage` dilindungi sesi admin dan kewajiban ganti password awal. Halaman `/motor/manage` tersedia dari Kelola Semua Unit pada katalog untuk pengelola; mencakup unit lama dan unit tanpa kode. Status lama ditampilkan apa adanya, lalu ditinjau lewat form edit tanpa pilihan aktif bawaan yang dapat mengonversinya tanpa sadar.
- Kartu utama, hasil pencarian, beranda, dan Katalog Serupa memakai `CatalogCard` yang sama. Pemetaan label, badge, dan warna ada pada `motorcycleStatus.ts`. Border kiri 4 px menggunakan warna status unit sendiri dan tetap berwarna saat hover, mengikuti clipping sudut kartu. Label teks dipertahankan. Unknown/legacy menggunakan tampilan netral untuk peninjauan pengelola.
- Katalog dan detail memakai hook yang sama: pengambilan awal, polling 30 detik pada tab terlihat, saat fokus kembali, serta tombol Perbarui Status. Detail dan Katalog Serupa kini mengikuti pembaruan; error pada data lama diberi peringatan. Tidak mengklaim propagasi tanpa jeda atau capaian waktu P1 pelanggan.
- Area pemakaian statis di beranda, footer, Informasi, Lokasi, placeholder dan kedua bahasa memakai Tangerang – Jakarta. Formatter penyajian menangani JABODETABEK berbagai kapitalisasi serta variasi Jakarta - Tangerang/Tangerang - Jakarta pada `serviceArea`, deskripsi, mode pemakaian, dan catatan yang ditampilkan.
- Form tetap menyimpan nilai mentah pada state; normalisasi dilakukan pada properti tampilan input/textarea. Penyimpanan perubahan lain tidak otomatis mengubah teks area lama yang belum diedit. Alamat cabang, FK lokasi unit, kode unit, dan nama kendaraan tidak dinormalisasi.

## Sumber data lama dan jaminan tidak berubah

Pemeriksaan SELECT baca saja menemukan 11 unit: 10 AVAILABLE dan 1 RENTED; tidak ada BOOKED/INACTIVE aktual pada instalasi lokal saat pemeriksaan. Tidak ada JABODETABEK pada empat kolom teks unit yang diperiksa. Namun, **8 baris Motorcycle.serviceArea** menggunakan variasi penulisan area yang ditangani formatter; nilainya dipertahankan.

Fingerprint baris Motorcycle, MotorcycleImage, Location, serta riwayat migration dibandingkan sebelum dan setelah tes: **identik**. Nilai sequence schema sumber juga identik. Bukti: [sebelum](business-data-before.json) dan [sesudah](business-data-after.json). Bukti tidak memuat kredensial atau isi baris akun. Pemeriksaan enum tetap menunjukkan AVAILABLE, RENTED, BOOKED, MAINTENANCE, INACTIVE. Snapshot ini merujuk instalasi lokal, bukan klaim akses server production.

## Verifikasi

| Pemeriksaan | Metode | Hasil |
| --- | --- | --- |
| Tiga unit berkode dengan tiga status dapat dilihat publik | HTTP API nyata terhadap Prisma/PostgreSQL pada schema uji sementara | Lulus |
| Unit Disewa/Dalam Perawatan ditemukan berdasarkan kode dengan filter ALL | Fungsi pencarian frontend pada data uji | Lulus |
| Label dan border status tidak bergantung filter | Render kartu React untuk tiga status, dua bahasa | Lulus; hijau #15803d, kuning #a16207, merah #b91c1c |
| Perubahan status tersimpan dan terbaca lagi | PUT terautentikasi dan GET pada schema uji | Lulus |
| Label/warna berubah setelah pengambilan data berikutnya | Mock fetch frontend yang mengubah AVAILABLE menjadi RENTED, lalu mengambil ulang dan merender kartu | Lulus |
| BOOKED/INACTIVE ditolak untuk tambah/edit baru | HTTP POST/PUT pada schema uji | Lulus |
| Status lama tersembunyi publik, dapat ditinjau admin, tidak otomatis berubah | Fixture legacy pada schema uji; GET publik/admin, edit tanpa pilihan ditolak, edit eksplisit MAINTENANCE berhasil | Lulus |
| Peninjauan membutuhkan login | GET manage tanpa cookie | 401 |
| Form status lama tidak memilih AVAILABLE otomatis | Render formulir React pada fixture BOOKED | Lulus; placeholder kosong terpilih |
| Area lama menjadi Tangerang – Jakarta tanpa mutasi nilai mentah | Formatter, render form, pemeriksaan sumber data, fingerprint sebelum/sesudah | Lulus |
| Kontras garis terhadap putih | contrast-check.py | Hijau 5,02:1; kuning 4,92:1; merah 6,47:1, melampaui 3:1 nonteks |
| Pemeriksaan proyek | Build, lint, frontend tests, backend tests | Lulus; frontend 4 tes, backend 3 tes |

Tes backend membuat schema acak `catalog_test_...`, menyalin struktur yang ada tanpa menjalankan berkas migration, membuat enum/sequence dan FK milik schema uji, lalu menghapus schema serta upload uji. Fixture BOOKED/INACTIVE hanya dibuat di schema tersebut. Sequence sumber tidak dipakai.

## Berkas implementasi dan tes

- Backend: [status aktif](../../backend/src/lib/motorcycleStatus.js), [validasi](../../backend/src/lib/catalogValidation.js), [service](../../backend/src/services/motorcycleService.js), [controller](../../backend/src/controllers/motorcycleController.js), [rute](../../backend/src/routes/motorcycleRoutes.js).
- Frontend status/kartu: [pemetaan status](../../frontend/src/data/motorcycleStatus.ts), [badge](../../frontend/src/components/catalog/AvailabilityBadge.tsx), [kartu](../../frontend/src/components/catalog/CatalogCard.tsx).
- Peninjauan/data: [ManageCatalog](../../frontend/src/pages/ManageCatalog.tsx), [rute frontend](../../frontend/src/routes/AppRoutes.tsx), [API frontend](../../frontend/src/services/motorcycleApi.ts), [hook](../../frontend/src/hooks/useMotorcycleCatalogs.ts), [form](../../frontend/src/components/catalog/NewCatalogForm.tsx), [halaman form](../../frontend/src/pages/CatalogFormPage.tsx), [katalog](../../frontend/src/pages/Motor.tsx), [detail](../../frontend/src/pages/CatalogDetailPage.tsx), [judul halaman](../../frontend/src/components/layout/MainLayout.tsx).
- Area: [formatter](../../frontend/src/lib/serviceArea.ts), [informasi bisnis](../../frontend/src/data/rentalInformation.ts), [terjemahan](../../frontend/src/i18n/messages.ts), [beranda](../../frontend/src/pages/Dashboard.tsx), [footer](../../frontend/src/components/layout/CustomerNavbar.tsx).
- Tes: [integrasi backend](../../backend/test/catalog.integration.test.js), [bahasa](../../frontend/test/language.test.mjs), [status/warna/area](../../frontend/test/status-scope.test.mjs).

## Batas verifikasi

Interaksi form, polling selama 30 detik, tombol refresh, serta tampilan desktop/ponsel belum diamati ulang melalui browser pada tahap ini. Tes fungsi/render membuktikan pemetaan dan alur data yang digunakan, bukan pengujian visual browser atau pengukuran durasi pelanggan. Karena data bisnis tidak diubah, tampilan langsung tiga status dan peninjauan legacy diverifikasi pada fixture uji, bukan dengan mengubah unit asli. Tidak ada hasil durasi P1 atau rata-rata WhatsApp yang dibuat.
