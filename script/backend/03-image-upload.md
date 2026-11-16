# Backend Script: Image Upload

Upload gambar digunakan untuk fitur New Catalog dan Edit Catalog.

## Folder Upload

File upload dari form website disimpan di:

```txt
backend/uploads/motorcycles/
```

URL yang disimpan ke database:

```txt
/uploads/motorcycles/nama-file.jpg
```

## Foto Lama Dari Public

Beberapa data lama seperti XMAX mungkin masih memiliki URL:

```txt
/images/catalog/XMAX/nama-file.jpg
```

Path ini berasal dari file manual di frontend dan hanya dianggap data transisi.

Target ke depan:

```txt
Semua catalog memakai foto hasil upload dari website:
/uploads/motorcycles/nama-file.jpg
```

Jika foto lama hilang, buka Edit Catalog lalu upload ulang foto motor tersebut.
Saat update disimpan, data gambar lama akan diganti dengan path upload backend.

## Catatan Penting

Database tidak menyimpan file gambar asli.

Database hanya menyimpan path/URL gambar.

Artinya:

- Jika path ada di database tapi file tidak ada di folder, gambar tidak tampil.
- Jika file ada tapi namanya beda, gambar tidak tampil.
- Nama file harus cocok dengan path yang tersimpan.

Untuk memperbaiki gambar hilang:

1. Buka halaman `/motor`.
2. Klik Edit pada catalog yang fotonya hilang.
3. Hapus foto lama yang path-nya sudah tidak valid jika diperlukan.
4. Upload satu atau beberapa foto baru.
5. Pilih cover dari foto lama atau foto baru jika diperlukan.
6. Klik Update Catalog.

Untuk mengganti foto:

1. Buka Edit Catalog.
2. Hapus foto lama.
3. Upload foto baru.
4. Klik Update Catalog.

Setelah itu database akan memakai path `/uploads/motorcycles/...`.

## Multiple Image

Satu motor bisa punya banyak gambar melalui model:

```txt
MotorcycleImage
```

Field penting:

- motorcycleId
- imageUrl
- isCover
- sortOrder

Gambar cover:

- gambar pertama bisa otomatis menjadi cover,
- `imageUrl` di Motorcycle boleh mengarah ke gambar cover.

## Frontend Display

Jika gambar lebih dari satu:

- tampilkan carousel,
- tombol previous,
- tombol next,
- dots indicator.

Jika gambar hanya satu:

- tampilkan gambar normal tanpa tombol carousel.
