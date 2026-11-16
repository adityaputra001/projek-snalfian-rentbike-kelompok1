# Ketersediaan unit

Pembaruan: atas permintaan pengguna, halaman ketersediaan digabung ke `/motor`. Navbar hanya memiliki menu Motor/Motorcycles. Pencarian, filter kategori, filter status, foto, harga, dan badge status berada pada daftar yang sama. `/availability`, `/booking`, dan `/booking-status` sekarang diarahkan langsung ke `/motor`. Halaman Availability terpisah sudah dihapus; pengambilan data dan refresh otomatis berada pada hook `useMotorcycleCatalogs`. Rincian implementasi awal di bawah merupakan riwayat tahap sebelumnya.

Perubahan lingkup dari pengguna: tidak membuat pengajuan booking. Pelanggan cukup melihat apakah unit tersedia, sudah dipesan, atau sedang disewa.

## Implementasi

- Route baru `/availability`; navbar menampilkan Ketersediaan Unit / Unit Availability.
- Route lama `/booking` dan `/booking-status` diarahkan ke `/availability` untuk menjaga tautan lama.
- Status berasal dari field `Motorcycle.status` yang sudah ada: AVAILABLE, BOOKED, RENTED, MAINTENANCE, INACTIVE. Tidak memerlukan migration baru.
- Badge status ditampilkan pada kartu katalog, detail, dan motor pilihan beranda; tidak lagi menggunakan badge statis yang sama untuk semua unit.
- Halaman ketersediaan menyediakan pencarian nama/kode/merek/kategori, filter dan jumlah per status, tombol refresh, serta waktu pemeriksaan terakhir dalam WIB.
- Halaman mengambil ulang data setiap 30 detik saat terlihat dan ketika jendela kembali mendapat fokus. Request dibatalkan saat unmount; kegagalan refresh ditampilkan bersama peringatan data terakhir mungkin telah berubah.
- Status yang tidak dikenal tidak diasumsikan tersedia.
- Form pengelolaan katalog yang sudah ada memiliki pilihan status. Validasi API menolak status di luar enum. Edit tanpa field status mempertahankan nilai lama.
- Halaman ketersediaan pelanggan tidak memiliki tombol edit atau formulir pengajuan sewa.

## Batas tahap ini

- Status menunjukkan kondisi saat ini, bukan kalender ketersediaan untuk tanggal tertentu. Tidak menyimpan identitas penyewa, tanggal booking/sewa, atau estimasi kembali.
- Perubahan status dilakukan manual melalui edit katalog; tidak ada perubahan status otomatis berdasarkan tanggal.
- Login dan pembatasan akses pengelolaan katalog belum dibuat. Form edit dan endpoint mutasi yang sudah ada masih mengikuti kondisi prototipe sebelumnya; halaman status yang hanya menampilkan data bukan pembatasan akses API.
- Tidak mengubah status unit asli saat pengujian. Uji integrasi memakai schema PostgreSQL terpisah dan dibersihkan setelah tes.

## Verifikasi

- Tes backend: semua enum status bisa diperbarui dan terbaca kembali lewat GET; status tidak valid ditolak; edit tanpa status mempertahankan nilai sebelumnya.
- Tes frontend: mapping API dan badge untuk semua status serta status tidak dikenal, rendering halaman dan filter dalam Indonesia/English.
- Frontend build, lint, dan tes frontend/backend dijalankan.

## Pemeriksaan browser

1. Buka edit salah satu katalog, ubah status ke Sudah Dipesan, simpan.
2. Periksa badge pada kartu, detail, dan halaman Ketersediaan Unit.
3. Uji filter Sudah Dipesan, Sedang Disewa, Tersedia dan pencarian kode unit.
4. Kembalikan status sesuai kondisi unit sebenarnya.
5. Uji kedua bahasa serta refresh halaman. Tidak menggunakan tanggal booking atau pembayaran online.
