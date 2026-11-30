# 3.1.4 Perancangan Basis Data

Basis data pada website Snalfian Rent Bike dirancang untuk menyimpan informasi unit kendaraan secara terstruktur sehingga pelanggan dapat memperoleh informasi ketersediaan unit berdasarkan kode unit. Dalam penelitian ini, evaluasi difokuskan pada durasi yang diperlukan pelanggan untuk memperoleh informasi ketersediaan tersebut. Informasi lokasi berfungsi sebagai informasi pendukung, dengan lingkup penelitian dibatasi pada Bumi Indah. Pembatasan wilayah penelitian tersebut merupakan batas kajian, bukan pembatasan jumlah lokasi pada struktur basis data.

Uraian ini disusun berdasarkan pemeriksaan implementasi pada 26 November 2026. Aplikasi menggunakan PostgreSQL dengan Prisma sebagai pemetaan objek relasional. Pemeriksaan meliputi berkas `backend/prisma/schema.prisma`, SQL migration, konfigurasi Prisma, kode akses basis data pada backend, serta metadata basis data lokal yang digunakan konfigurasi aplikasi. Pemeriksaan metadata dilakukan dalam transaksi baca saja, tanpa mengubah skema atau data. Dengan demikian, uraian berikut menjelaskan implementasi yang ditemukan, bukan rancangan fitur yang belum dibuat.

## A. Gambaran Struktur Basis Data

Basis data memiliki sembilan tabel aplikasi, yaitu `Location`, `Motorcycle`, `MotorcycleImage`, `Customer`, `Booking`, `MotorcycleModel`, `AdminUser`, `AdminSession`, dan `AdminLoginThrottle`. Selain itu, ditemukan tabel teknis `public._prisma_migrations` dan `migration_history_archive._prisma_migrations_archive_20261115`. Kedua tabel teknis tersebut menyimpan metadata pengelolaan migrasi dan tidak menjadi entitas proses penyewaan. Seluruh tabel tetap dicantumkan pada ERD agar gambaran basis data sesuai dengan implementasi aktual.

Tabel utama yang berkaitan langsung dengan fokus penelitian adalah `Motorcycle`. Tabel `Location` dan `MotorcycleImage` mendukung penyajian informasi unit. Tabel `MotorcycleModel` mendukung pengisian katalog, sedangkan tabel autentikasi mendukung pengelolaan oleh petugas. Tabel `Customer` dan `Booking` merupakan struktur pendukung pemesanan yang telah tersedia pada basis data. Namun, backend yang diperiksa belum menyediakan rute API booking pelanggan. Oleh karena itu, keberadaan kedua tabel tersebut tidak dapat dijadikan dasar untuk menyatakan bahwa proses pemesanan daring telah diterapkan sepenuhnya.

**Gambar 3.x. Entity Relationship Diagram Basis Data Snalfian Rent Bike**

![ERD Snalfian Rent Bike](snalfian-erd.png)

Sumber: hasil pemeriksaan schema Prisma, SQL migration, dan metadata PostgreSQL, 26 November 2026. Nomor gambar perlu disesuaikan dengan urutan gambar pada laporan. Gunakan berkas SVG untuk penyisipan vektor pada halaman A4 landscape; rincian atribut terdapat pada kamus data pendamping.

## B. Fungsi Setiap Tabel

| Tabel | Fungsi pada implementasi |
| --- | --- |
| `Location` | Menyimpan identitas, nama unik, dan alamat lokasi penempatan unit. Tabel ini menyediakan referensi lokasi untuk setiap unit kendaraan. |
| `Motorcycle` | Menyimpan satu unit fisik beserta kode unit, nama, merek, model, kategori, tahun, kapasitas mesin, tarif, deposit, status ketersediaan, lokasi, dan keterangan pendukung. |
| `MotorcycleImage` | Menyimpan URL/path foto, identitas unit pemilik foto, penanda foto sampul, urutan tampilan, dan waktu pembuatan metadata foto. |
| `Customer` | Menyimpan nama lengkap, nomor telepon, email opsional, dan tanggal lahir opsional pelanggan untuk struktur pemesanan. |
| `Booking` | Menyimpan hubungan pelanggan dengan unit, tanggal awal dan akhir pemesanan, status pemesanan, serta total harga. |
| `MotorcycleModel` | Menyimpan referensi merek, model, kategori, kapasitas mesin, alias, catatan varian, URL sumber, dan waktu pemeriksaan referensi untuk autofill katalog. |
| `AdminUser` | Menyimpan akun pengelola berupa username unik, hash kata sandi, penanda kewajiban penggantian kata sandi, dan waktu pembuatan akun. |
| `AdminSession` | Menyimpan hash token sesi, identitas akun admin yang terkait, dan waktu kedaluwarsa sesi autentikasi. |
| `AdminLoginThrottle` | Menyimpan kunci hash alamat IP, jumlah percobaan login, dan waktu berakhirnya jendela pembatasan login. |
| `public._prisma_migrations` | Mencatat penerapan migration yang dikelola Prisma, termasuk nama migration, checksum, dan waktu pelaksanaannya. |
| `migration_history_archive._prisma_migrations_archive_20261115` | Menyimpan salinan riwayat migration lama secara terpisah. Tabel arsip ini tidak memiliki primary key, foreign key, atau unique index. |

Primary key tabel aplikasi pada umumnya berupa `id` bertipe integer dengan sequence PostgreSQL. Pengecualiannya adalah `AdminSession`, yang menggunakan `tokenHash`, dan `AdminLoginThrottle`, yang menggunakan `key`, keduanya bertipe teks. Primary key menjamin identitas baris tidak NULL dan tidak berulang.

## C. Hubungan Antartabel

Hubungan `Location` dengan `Motorcycle` adalah satu ke banyak. Kolom `Motorcycle.locationId` merupakan foreign key wajib yang mengacu pada `Location.id`. Setiap unit harus merujuk tepat satu lokasi yang valid, sedangkan satu lokasi dapat memiliki nol atau lebih unit. Struktur ini mendukung penyimpanan beberapa lokasi, meskipun pembahasan dan pengambilan data penelitian dibatasi pada Bumi Indah.

Hubungan `Motorcycle` dengan `MotorcycleImage` juga satu ke banyak melalui `MotorcycleImage.motorcycleId`. Setiap baris foto wajib terkait dengan tepat satu unit. Pada tingkat basis data, suatu unit dapat memiliki nol atau lebih foto. Aturan aplikasi yang mewajibkan sekurang-kurangnya satu dan membatasi maksimal delapan foto merupakan validasi API, sehingga tidak mengubah kardinalitas fisik ERD menjadi satu hingga delapan.

Tabel `Booking` memiliki dua foreign key wajib, yaitu `customerId` yang mengacu pada `Customer.id` dan `motorcycleId` yang mengacu pada `Motorcycle.id`. Setiap pemesanan terhubung dengan satu pelanggan dan satu unit, sedangkan pelanggan maupun unit dapat memiliki nol atau lebih pemesanan. Struktur tersebut tidak otomatis menjamin bahwa jadwal pemesanan tidak saling bertabrakan karena tidak ditemukan constraint pembatas bentrok rentang tanggal.

Hubungan `AdminUser` dengan `AdminSession` adalah satu ke banyak melalui `AdminSession.userId`. Satu akun dapat memiliki nol atau lebih sesi, dan setiap sesi harus merujuk satu akun. Tabel `MotorcycleModel`, `AdminLoginThrottle`, serta dua tabel riwayat tidak memiliki hubungan foreign key dengan tabel lain.

Walaupun `MotorcycleModel` dipakai untuk mengisi informasi unit, kolom merek, model, kategori, dan kapasitas mesin pada `Motorcycle` disimpan sebagai nilai tersendiri. Tidak ditemukan kolom `modelId` atau `motorcycleModelId`. Oleh sebab itu, pemakaian referensi model merupakan hubungan logis pada aplikasi, bukan hubungan referensial yang dijamin oleh basis data. Perubahan pada referensi model tidak secara otomatis mengubah data unit yang telah disimpan.

## D. Identifikasi Unit dengan Model yang Sama

Model kendaraan tidak digunakan sebagai identitas unik unit fisik. Beberapa unit dapat memiliki nilai `name`, `brand`, dan `model` yang sama. Perbedaan unit ditentukan oleh primary key `Motorcycle.id` dan kode unit pada `Motorcycle.code`. Sebagai ilustrasi, dua kendaraan dengan model yang sama dapat memiliki kode `UNIT-A` dan `UNIT-B`; contoh tersebut hanya menjelaskan mekanisme identifikasi dan bukan hasil pembacaan data unit aktual.

Kolom `code` memiliki unique index `Motorcycle_code_key`, sehingga kode non-NULL yang sama tidak dapat disimpan pada dua baris berbeda. Namun, kolom tersebut masih nullable pada skema fisik. PostgreSQL tetap mengizinkan beberapa baris dengan kode NULL. Kewajiban pengisian kode yang tidak kosong diterapkan oleh validasi API saat penambahan dan pengubahan katalog. Dengan demikian, pernyataan bahwa kode unit wajib dan unik perlu dijelaskan melalui dua lapis aturan: pengisian wajib oleh aplikasi serta keunikan oleh database. Tidak ditemukan aturan database yang menyamakan kode dengan perbedaan huruf besar dan kecil.

Kode unit menjadi atribut penting dalam konteks penelitian karena pelanggan perlu mengetahui ketersediaan kendaraan tertentu, bukan hanya ketersediaan suatu model secara umum. Meski demikian, basis data belum menyediakan tabel khusus pencatatan durasi perolehan informasi. Durasi tersebut merupakan ukuran evaluasi penelitian yang harus diperoleh melalui prosedur pengujian penelitian, bukan dianggap sebagai atribut yang telah tersedia pada skema.

## E. Penyimpanan Status, Lokasi, Foto, dan Akun Petugas

Status ketersediaan disimpan pada kolom `Motorcycle.status` menggunakan enum `MotorcycleStatus`. Nilai yang diizinkan adalah `AVAILABLE`, `RENTED`, `BOOKED`, `MAINTENANCE`, dan `INACTIVE`, dengan nilai awal `AVAILABLE`. Nilai tersebut ditampilkan sebagai Tersedia, Disewa atau Sedang Disewa, Sudah Dipesan, Dalam Perawatan, dan Nonaktif. Dengan demikian, penyebutan hanya tiga status dalam laporan belum mencakup seluruh implementasi. Enum membatasi nilai status yang dapat disimpan, tetapi tidak mengatur urutan perpindahan status atau menyediakan riwayat perubahan.

Status pada tabel `Booking` menggunakan enum lain, yaitu `BookingStatus`, yang berisi `PENDING`, `APPROVED`, `REJECTED`, `ONGOING`, `COMPLETED`, dan `CANCELLED`. Status pemesanan dan status ketersediaan unit adalah atribut yang berbeda. Tidak ditemukan trigger atau proses API aktif yang secara otomatis menyinkronkan keduanya.

Lokasi penempatan unit disimpan melalui foreign key `locationId`. Sementara itu, `Motorcycle.serviceArea` menyimpan keterangan area pemakaian berupa teks dan bukan referensi lokasi penempatan. Tabel `Location` tidak memiliki kolom koordinat. Alamat serta koordinat peta yang ditampilkan pada halaman Lokasi saat ini ditentukan pada berkas frontend, bukan dibaca langsung dari tabel `Location` untuk menampilkan peta. Karena pemeriksaan ini tidak membaca isi baris lokasi, alamat pada frontend tidak dinyatakan sebagai bukti bahwa nilai yang sama telah tersimpan pada seluruh baris lokasi database.

Berkas foto kendaraan disimpan pada filesystem upload, sedangkan tabel `MotorcycleImage` menyimpan metadata dan URL/path-nya. Kolom `isCover` menandai sampul dan `sortOrder` menentukan urutan tampilan. Kolom `Motorcycle.imageUrl` tetap tersedia sebagai URL sampul/kompatibilitas. Keselarasan antara URL tersebut dan foto sampul dikelola oleh service aplikasi, tanpa foreign key antara kedua kolom URL.

Akun petugas tersedia pada tabel `AdminUser`, dengan kata sandi yang diolah menjadi hash scrypt oleh aplikasi. Sesi disimpan sebagai hash token pada `AdminSession`. Akan tetapi, tabel akun tidak memiliki kolom `role` atau `locationId`, serta tidak ditemukan tabel peran maupun staf lokasi. Oleh karena itu, implementasi belum mendukung pembedaan hak akses admin pusat dan staf lokasi yang terikat pada lokasi tertentu. Penyebutan kedua peran tersebut dalam laporan harus dihapus dari uraian implementasi aktual atau dinyatakan sebagai pengembangan selanjutnya.

Informasi ketersediaan diambil dari API katalog dan dimuat ulang oleh frontend setiap 30 detik ketika tab aktif, serta ketika halaman memperoleh fokus kembali. Mekanisme tersebut merupakan polling berkala. Istilah “informasi terkini” pada laporan perlu dipahami sebagai informasi sesuai pembaruan data dan hasil permintaan terakhir, bukan pembaruan tanpa jeda melalui mekanisme push waktu nyata.

## F. Aturan Integritas dan Penggunaan Transaksi

Integritas entitas diterapkan melalui primary key pada tabel aplikasi. Integritas referensial diterapkan melalui lima foreign key yang seluruh kolom anaknya bersifat NOT NULL. Seluruh foreign key memiliki aturan `ON UPDATE CASCADE`. Penghapusan lokasi yang masih memiliki unit ditolak melalui `ON DELETE RESTRICT`. Penghapusan pelanggan atau unit yang masih dirujuk oleh pemesanan juga ditolak. Sebaliknya, metadata foto mengikuti penghapusan unit melalui `ON DELETE CASCADE`, dan sesi mengikuti penghapusan akun admin dengan aturan yang sama. Penghapusan cascade foto pada database tidak dengan sendirinya menghapus berkas fisik pada filesystem.

Keunikan diterapkan pada nama lokasi, kode unit, email pelanggan, slug referensi model, serta username admin. Email dan kode unit tetap nullable. Nilai uang menggunakan `NUMERIC(12,2)`, sementara kolom tanggal pada tabel aplikasi menggunakan `TIMESTAMP(3) WITHOUT TIME ZONE`. Tabel `MotorcycleModel` memiliki CHECK `engineCc > 0` yang ditambahkan pada SQL migration. Aturan tersebut ditemukan pada database walaupun tidak dinyatakan langsung sebagai CHECK pada schema Prisma.

Validasi wajib isi, tarif positif, rentang tahun, jumlah dan ukuran foto, serta pemilihan foto sampul dilakukan pada lapisan aplikasi. Tidak ditemukan constraint database yang mewajibkan satu foto sampul, membatasi jumlah foto menjadi delapan, menjamin harga unit positif, memastikan tanggal akhir booking sesudah tanggal awal, atau mencegah booking bertumpang tindih. Kolom `updatedAt` diperbarui melalui perilaku `@updatedAt` Prisma dan bukan melalui trigger database. Oleh sebab itu, perilaku ORM tersebut tidak boleh dijelaskan sebagai pembaruan otomatis yang berlaku untuk seluruh akses SQL langsung.

Pada penambahan katalog, service menggunakan transaksi untuk melakukan upsert lokasi bernama `Main Location`, menyimpan unit, dan menyimpan metadata foto secara atomik. Pada pengubahan katalog, pemutakhiran data unit, termasuk status jika dikirim, dan metadata foto dibungkus dalam transaksi dengan tingkat isolasi `Serializable`. Jika operasi database gagal, perubahan dalam transaksi tersebut tidak diterapkan sebagian. Penghapusan berkas foto yang tidak lagi dipakai dilakukan setelah transaksi database berhasil, sehingga operasi berkas fisik bukan bagian dari transaksi PostgreSQL.

Meskipun model memiliki `locationId`, fungsi pengubahan katalog yang diperiksa tidak menerima atau memperbarui kolom tersebut. Dengan demikian, implementasi mendukung transaksi penyimpanan katalog dan status beserta foto, tetapi belum membuktikan adanya transaksi pemindahan lokasi unit. Pernyataan “perubahan status dan lokasi menggunakan transaksi” hanya sesuai sebagian dan perlu direvisi. Selain itu, script seed contoh menjalankan sejumlah operasi unit dan foto secara terpisah, sehingga penggunaan transaksi tidak dapat digeneralisasi untuk seluruh jalur penulisan data.

## G. Batas Penyesuaian Laporan Berdasarkan Implementasi

Perancangan basis data dalam laporan perlu mempertahankan lingkup evaluasi pada durasi perolehan informasi ketersediaan unit berdasarkan kode di Bumi Indah. Keberadaan tabel yang lebih luas tetap dijelaskan sebagai bagian struktur aplikasi, tanpa menjadikannya seluruhnya sebagai objek evaluasi. Empat catatan utama untuk revisi adalah kelengkapan lima status unit, perbedaan kewajiban kode antara API dan database, belum adanya pembagian admin pusat/staf lokasi, serta belum adanya alur pemindahan lokasi pada fungsi edit katalog.

Dokumen ini merupakan dasar revisi berbasis bukti implementasi. Dokumen tidak menyatakan telah dilakukan pengukuran durasi, pengujian kegunaan, pengujian server production, atau perubahan sistem agar sesuai dengan asumsi penelitian.

## Bukti Sumber Implementasi

- [Schema Prisma](../../backend/prisma/schema.prisma): model, atribut, enum, relasi ORM, dan indeks.
- [Konfigurasi Prisma](../../backend/prisma.config.ts) dan [koneksi runtime](../../backend/src/lib/prisma.js): sumber pemetaan dan penggunaan PostgreSQL.
- [Migration awal](../../backend/prisma/migrations/20260923000000_init_database/migration.sql): tabel dasar dan aturan ON DELETE/ON UPDATE.
- [Migration keunikan kode](../../backend/prisma/migrations/20261115000000_unique_motorcycle_code/migration.sql).
- [Migration referensi model](../../backend/prisma/migrations/20261118000000_motorcycle_models/migration.sql): tabel referensi, indeks, dan CHECK.
- [Migration autentikasi](../../backend/prisma/migrations/20261118010000_admin_auth/migration.sql).
- [Service katalog](../../backend/src/services/motorcycleService.js) dan [validasi katalog](../../backend/src/lib/catalogValidation.js): transaksi, lokasi default, status, dan foto.
- [Rute aktif backend](../../backend/src/app.js), [rute unit](../../backend/src/routes/motorcycleRoutes.js), dan [rute admin](../../backend/src/routes/adminRoutes.js).
- [Informasi lokasi frontend](../../frontend/src/data/rentalInformation.ts), [halaman Lokasi](../../frontend/src/pages/Location.tsx), dan [polling katalog](../../frontend/src/hooks/useMotorcycleCatalogs.ts).
- [Snapshot metadata yang disanitasi](schema-evidence.json), [hasil verifikasi](verification.md), dan [kamus data lengkap](snalfian-data-dictionary.md).
