# Pemeriksaan UI/UX Snalfiann Rentbike

## Status terbaru: 19 November 2026

Catatan di bawah menyimpan hasil pemeriksaan tiap tahap. Implementasi terbaru menggantikan galeri statis dan kontrol slideshow yang disebut pada tahap awal: galeri beranda kini otomatis setiap lima detik tanpa tombol jeda, geser, atau penghitung, sesuai permintaan pemilik. Hover, fokus keyboard, tab tersembunyi, dan reduced motion tetap menghentikan pergantian foto.

Pemisahan akses pelanggan/admin sudah diterapkan pada halaman tambah/edit dan API, termasuk sesi database, cookie HttpOnly, kewajiban ganti password awal, logout, dan pembatasan percobaan login. Lokasi dan Informasi memakai hierarki judul, jarak, serta tindakan yang konsisten dengan katalog.

Build, lint, tiga tes frontend, dan tiga tes backend lulus ulang pada 19 November 2026. Tes integrasi memakai schema terisolasi dan tidak mengubah unit bisnis. Pemeriksaan visual terakhir oleh agen terhenti karena Computer Use tidak dapat memastikan URL browser Windows; setelah itu pemilik menyatakan sudah memeriksa semuanya dan berhasil. Konfirmasi pemilik ini dibedakan dari observasi browser agen pada tabel historis di bawah.

Mode Anti-Slop: During, pilihan pengguna dalam sesi ini.
Design Read: showroom rental untuk pelanggan Tangerang/JABODETABEK, foto unit asli, permukaan terang, ENERGY 2 / RHYTHM 2 / MOTION 1. Alasan desain ada di `DESIGN.md`.

## Perubahan

Beranda memakai foto statis dan pencarian berlabel, kemudian kartu unit dari data aktual. Navigasi mempertahankan empat tujuan yang ada. Katalog menampilkan filter dan hasil tanpa panel penjelasan berulang. Kartu unit memakai satu kode, status aktual, dua harga yang setara secara visual, dan penghitung foto. Form menjadi dua kolom pada tablet, satu kolom pada ponsel. Judul halaman, skip link, fokus keyboard, target sentuh, reduced motion, dan umpan balik salin koordinat diperbaiki. Perpindahan halaman kembali ke atas.

## Interaksi yang diamati di Microsoft Edge

| Pemeriksaan | Hasil yang diamati |
| --- | --- |
| Pencarian beranda, XMAX | Membuka `/motor?search=XMAX`, tiga unit sesuai pencarian |
| Filter status Booked dengan pencarian XMAX | Menampilkan pesan tidak ada unit sesuai dan jumlah nol |
| Reset filter | Pencarian kosong, Semua Status, daftar penuh kembali |
| Kategori XMAX | Menampilkan tiga unit XMAX |
| Foto berikutnya | Foto berubah, penghitung dari 1 / 4 menjadi 2 / 4 |
| Lihat Detail | Membuka `/motor/13` dengan data XMAX |
| Katalog Baru | Membuka `/motor/new` |
| Autofill ZX636 | Kawasaki, ZX6R, dan 636 CC terisi |
| Simpan form belum lengkap | Pesan `Kode unit wajib diisi.`, tanpa menambah unit |
| Batal | Kembali ke katalog |
| Menu mobile | Terbuka; Escape menutup menu |
| Pilihan bahasa | English dan Indonesia mengganti teks serta judul tab |
| Menu Lokasi | Membuka lokasi dan menampilkan peta |
| Salin koordinat | Pesan `Koordinat berhasil disalin.` |
| Menu Informasi | Membuka persyaratan dan ketentuan rental |
| Menu Beranda setelah scroll | Kembali ke bagian atas halaman |

Tampilan diperiksa pada desktop, katalog 400 dan 320 px, form 768 px, informasi 400 px, serta beranda 320 px. Header yang sempat sempit pada 400 px diperbaiki dan diperiksa kembali. Browser dikembalikan ke desktop dan English.

## Delivery Gate untuk cakupan perubahan

- PASS R-02, R-16: teks baru menggunakan tindakan konkret, tanpa klaim pemasaran atau em dash.
- PASS R-03: tampilan yang diperiksa membungkus filter dan menumpuk kolom; kontrol utama tidak terpotong pada 320, 400, 768 px dan desktop.
- PASS R-17, R-18, R-36, R-38: kartu dan status berasal dari API katalog; foto dan ketentuan dari data proyek, tanpa statistik atau ulasan rekaan.
- PASS R-23, R-24: memakai aset dan empat tujuan navigasi yang sudah ada; tidak menambah identitas atau ulasan baru.
- PASS R-25: pasangan utama diukur dengan contrast-check.py: putih pada #166534 = 7,13:1; #525252 pada #f5f5f5 = 7,17:1. Teks pendukung hasil katalog diperkuat menjadi neutral-600, batas input neutral-500.
- PASS R-26: alur pencarian, filter, reset, foto, detail, form, menu dan salin koordinat diamati sesuai tabel. Tautan WhatsApp tetap menuju nomor yang diberikan pemilik; pesan tidak dikirim.
- PASS R-27: beranda memiliki loading, kosong dan error/retry; katalog memiliki loading, error/retry dan hasil filter kosong. Hasil kosong dan validasi form diamati langsung.
- PASS R-28: tidak menambah FAQ.
- PASS R-32: fokus terlihat pada form; menu dapat ditutup dengan Escape; skip link dan kontrol native tersedia.
- PASS R-33: perubahan ditulis langsung di komponen dan stylesheet dengan apply_patch.
- PASS R-34: tidak menambah mode tema lain; arah terang mengikuti showroom dan foto kendaraan.
- PASS R-35: aplikasi dijalankan di browser; alur yang diperiksa tercatat di atas; build, lint dan tes frontend dijalankan.
- PASS R-37: arah, audiens, alasan visual dan tiga dial dicatat sebelum implementasi di DESIGN.md.
- PASS R-39: kontrol memakai elemen native, nama aksesibel, label, pointer dan reduced motion; field form mendapat ID unik.
- PASS R-40: foto utama memiliki prioritas tinggi dan dimensi; foto kartu, thumbnail dan iframe diberi dimensi atau rasio; tidak menambah skrip pihak ketiga.
- PASS Purpose-Gate: kartu konsisten dipakai untuk perbandingan unit; hijau menandai tindakan/status, bukan setiap panel; ikon dipertahankan untuk tindakan foto, cari dan edit. Alasan tipografi, warna, ritme dan tema ada di DESIGN.md.
- PASS Liveliness: dial 2/2/1, foto kendaraan asli sebagai motif, pencarian sebagai titik fokus; pengantar dan inventori memiliki kepadatan berbeda, tanpa slideshow otomatis.
- PASS Craftsmanship: informasi berulang dikurangi, status tetap aktual, harga tetap dari data unit, enam rute diuji dalam kedua bahasa dengan satu h1 per halaman.

## Pembaruan: slideshow beranda atas permintaan pemilik

Foto beranda kini berganti setiap lima detik, maksimal delapan foto pertama dari unit berbeda. Duplikasi URL dilewati. Arah motion di DESIGN.md disesuaikan; halaman lain tetap memakai animasi minimal.

- PASS R-19/R-39: putar otomatis memiliki tombol jeda/putar; hover, fokus keyboard, tab tersembunyi dan prefers-reduced-motion menghentikan autoplay. Efek tampil foto hanya 250 ms dan dinonaktifkan untuk reduced motion.
- PASS R-26/R-35: di Edge, penghitung bergerak otomatis dari foto 2 ke foto berikutnya; jeda menahan foto 8 setelah lebih dari lima detik dengan fokus di pencarian; Next membungkus 8 ke 1; Previous membungkus 1 ke 8; Play mengaktifkan autoplay kembali dan penghitung bergerak ke foto 3.
- PASS R-03/R-25/R-40: rasio foto tetap, kontrol berukuran 44 px di panel putih dengan teks gelap, dimensi gambar tersedia, foto pertama berprioritas tinggi. Foto gagal dilewati dan fallback menggunakan aset proyek yang sudah ada.
- PASS validasi: build, lint dan tiga tes frontend lulus. Reduced-motion, tab tersembunyi dan fallback diperiksa pada implementasi, bukan diklaim sebagai pengujian manual.

## Batas pemeriksaan keseluruhan

Ini bukan sertifikasi aksesibilitas menyeluruh. Perangkat fisik, keyboard layar ponsel, semua kombinasi pembesaran, dan pengukuran Core Web Vitals belum diuji. Tautan eksternal diperiksa tujuannya; tidak melakukan transaksi atau mengirim pesan. Operasi simpan/edit yang berhasil tidak diulang pada data bisnis karena perubahan ini berfokus pada tampilan.

Panel Console setelah dibersihkan menunjukkan nol pesan pada pengamatan berikutnya, tetapi tab Issues tetap mencatat kebijakan CSP yang memblokir eval dan rekomendasi field dari aktivitas sesi. ID/name field ditambahkan pada kontrol yang diperbaiki; asal peringatan CSP belum ditelusuri. Tidak mengubah kebijakan keamanan browser dan tidak menyimpulkan seluruh lingkungan bebas peringatan.
