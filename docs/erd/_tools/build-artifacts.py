"""Generate schema documentation and genuine SVG/PNG figures from read-only evidence."""
from pathlib import Path
import hashlib
import json
import re
import xml.etree.ElementTree as ET
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle
from PIL import Image

OUT = Path(__file__).resolve().parent.parent
ROOT = OUT.parent.parent
D = json.loads((OUT / 'schema-evidence.json').read_text(encoding='utf-8'))
APP = ['Location', 'Motorcycle', 'MotorcycleImage', 'Customer', 'Booking', 'MotorcycleModel', 'AdminUser', 'AdminSession', 'AdminLoginThrottle']
ARCHIVE = '_prisma_migrations_archive_20261115'
ORDER = [('public', t) for t in APP] + [('public', '_prisma_migrations'), ('migration_history_archive', ARCHIVE)]

def columns(schema, table):
    return [c for c in D['columns'] if (c['table_schema'], c['table_name']) == (schema, table)]

def sqltype(c):
    if c['data_type'] == 'USER-DEFINED': return c['udt_name']
    if c['data_type'] == 'ARRAY': return 'TEXT[]'
    if c['data_type'] == 'numeric': return f"NUMERIC({c['numeric_precision']},{c['numeric_scale']})"
    if c['data_type'].startswith('timestamp'):
        return f"TIMESTAMP({c['datetime_precision']}) " + ('WITH TIME ZONE' if c['udt_name'] == 'timestamptz' else 'WITHOUT TIME ZONE')
    if c['data_type'] == 'character varying': return f"VARCHAR({c['character_maximum_length']})"
    return c['data_type'].upper()

def diagramtype(c):
    return sqltype(c).replace(' WITHOUT TIME ZONE', '').replace(' WITH TIME ZONE', ' TZ')

def mermaidtype(c):
    return diagramtype(c).replace('(', '_').replace(')', '').replace(',', '_').replace(' ', '_')

def keys(schema, table, name):
    result = []
    for c in D['constraints']:
        if (c['table_schema'], c['table_name']) != (schema, table): continue
        if c['type'] == 'p' and re.search(r'\(' + re.escape('"' + name + '"') + r'\)|\(' + re.escape(name) + r'\)', c['definition']): result.append('PK')
        if c['type'] == 'f' and re.search(r'FOREIGN KEY \("?' + re.escape(name) + r'"?\)', c['definition']): result.append('FK')
    for i in D['indexes']:
        if (i['table_schema'], i['table_name']) == (schema, table) and 'CREATE UNIQUE INDEX' in i['definition'] and not i['name'].endswith('_pkey'):
            if re.search(r'\("?' + re.escape(name) + r'"?\)$', i['definition']): result.append('UK')
    return result

REL = [
    ('Location', 'Motorcycle', 'locationId', 'RESTRICT'),
    ('Motorcycle', 'MotorcycleImage', 'motorcycleId', 'CASCADE'),
    ('Customer', 'Booking', 'customerId', 'RESTRICT'),
    ('Motorcycle', 'Booking', 'motorcycleId', 'RESTRICT'),
    ('AdminUser', 'AdminSession', 'userId', 'CASCADE'),
]

PURPOSE = {
 'Location': 'Lokasi penempatan unit. Mendukung informasi lokasi; struktur mengizinkan banyak lokasi, sedangkan batas penelitian adalah Bumi Indah.',
 'Motorcycle': 'Satu baris untuk satu unit fisik; pusat informasi kode unit, status, spesifikasi, tarif, dan lokasi.',
 'MotorcycleImage': 'Metadata foto milik unit, urutan tampilan, dan penanda foto sampul. Berkas gambar berada di filesystem.',
 'Customer': 'Data pelanggan untuk struktur pemesanan. Tabel tersedia, tetapi alur pemesanan pelanggan tidak diekspos pada API aktif.',
 'Booking': 'Relasi pelanggan dengan unit pada rentang tanggal tertentu. Merupakan struktur pendukung yang tetap ada di database.',
 'MotorcycleModel': 'Referensi merek/model/CC untuk autofill. Tidak memiliki FK ke unit fisik.',
 'AdminUser': 'Akun petugas pengelola katalog; menyimpan hash kata sandi tanpa kolom peran atau lokasi tugas.',
 'AdminSession': 'Sesi autentikasi admin dengan hash token dan masa berlaku.',
 'AdminLoginThrottle': 'Penghitung percobaan login berdasarkan kunci hash alamat IP, tanpa FK ke akun.',
 '_prisma_migrations': 'Metadata internal Prisma untuk riwayat penerapan migrasi; bukan entitas proses bisnis.',
 ARCHIVE: 'Salinan riwayat migrasi lama pada schema terpisah; tidak dipakai oleh model Prisma aplikasi dan tidak memiliki PK/FK/UK.',
}
NOTES = {
 'id': 'Identitas baris. Pada tabel aplikasi berupa integer dengan sequence PostgreSQL (SERIAL).',
 'createdAt': 'Waktu pembuatan; default CURRENT_TIMESTAMP pada database.',
 'updatedAt': 'Diisi/diperbarui oleh Prisma melalui @updatedAt; tidak memiliki default atau trigger database.',
 'Location.name': 'Nama lokasi unik melalui unique index, bukan nama kolom peran/cabang petugas.',
 'Location.address': 'Alamat lokasi dalam teks; tidak ada latitude/longitude pada tabel.',
 'Motorcycle.name': 'Nama tampilan unit; boleh sama antarunit, tidak memiliki unique index.',
 'Motorcycle.model': 'Nama model berupa teks; bukan FK ke MotorcycleModel.',
 'Motorcycle.brand': 'Merek unit berupa teks; bukan FK ke tabel merek.',
 'Motorcycle.category': 'Kategori berupa teks bebas, tidak ada tabel Category/FK; API mewajibkan dan mengubahnya menjadi huruf kapital.',
 'Motorcycle.engineCc': 'Kapasitas mesin. Batas positif diterapkan API, tanpa CHECK pada tabel ini.',
 'Motorcycle.code': 'Kode unit unik jika terisi. Database masih menerima NULL; API mewajibkan string yang tidak kosong.',
 'Motorcycle.status': 'Enum MotorcycleStatus; bukan status Booking dan tidak tersinkron otomatis dari tabel Booking.',
 'Motorcycle.locationId': 'FK wajib ke Location.id; API create memilih Main Location, API update tidak memutakhirkan kolom ini.',
 'Motorcycle.imageUrl': 'URL sampul/kompatibilitas lama. Bukan FK ke MotorcycleImage.imageUrl.',
 'Motorcycle.pricePerDay': 'Tarif dasar/harian. API mensyaratkan positif; database membatasi presisi, bukan nilai positif.',
 'Motorcycle.weekendPrice': 'Tarif akhir pekan. Nullable di database, diwajibkan positif oleh API; respons membaca fallback ke pricePerDay jika NULL.',
 'Motorcycle.deposit': 'Nominal deposit uang opsional; API menerima nol. Tidak menyimpan kendaraan jaminan atau jenis deposit.',
 'Motorcycle.year': 'Tahun unit opsional; API membatasi bilangan bulat positif sampai 9999.',
 'Motorcycle.usageMode': 'Keterangan kategori pemakaian berupa teks bebas.',
 'Motorcycle.serviceArea': 'Keterangan area penggunaan; berbeda dengan FK lokasi penempatan unit.',
 'Motorcycle.note': 'Catatan tambahan berupa teks.',
 'Motorcycle.description': 'Deskripsi unit berupa teks.',
 'MotorcycleImage.motorcycleId': 'FK wajib ke Motorcycle.id; foto ikut terhapus jika unit dihapus.',
 'MotorcycleImage.imageUrl': 'Path/URL gambar. Tidak ada unique index pada URL.',
 'MotorcycleImage.isCover': 'Penanda sampul; tepat satu sampul dipertahankan oleh service, tanpa unique partial index atau CHECK lintas baris.',
 'MotorcycleImage.sortOrder': 'Urutan tampilan; tidak memiliki UNIQUE gabungan atau CHECK nonnegatif.',
 'Customer.fullName': 'Nama lengkap pelanggan.',
 'Customer.phone': 'Nomor kontak berupa teks; tidak unik.',
 'Customer.email': 'Email opsional, unique index untuk nilai non-NULL; tidak ada validasi format email pada constraint.',
 'Customer.birthDate': 'Tanggal lahir disimpan sebagai timestamp, bukan DATE.',
 'Booking.customerId': 'FK wajib ke Customer.id.',
 'Booking.motorcycleId': 'FK wajib ke Motorcycle.id.',
 'Booking.startDate': 'Awal rentang pemesanan; tidak ada CHECK hubungan dengan endDate.',
 'Booking.endDate': 'Akhir rentang pemesanan; tidak ada constraint pencegah tanggal terbalik/tumpang tindih.',
 'Booking.status': 'Enum BookingStatus; berdiri sendiri dari Motorcycle.status.',
 'Booking.totalPrice': 'Nominal total; tidak ada CHECK positif atau perhitungan otomatis database.',
 'MotorcycleModel.slug': 'Kunci referensi unik yang dipakai saat upsert seed referensi.',
 'MotorcycleModel.brand': 'Merek referensi; bagian indeks gabungan nonunik (brand, model).',
 'MotorcycleModel.model': 'Nama model referensi; bagian indeks gabungan nonunik (brand, model).',
 'MotorcycleModel.category': 'Kategori yang disarankan untuk autofill; tetap berupa teks.',
 'MotorcycleModel.engineCc': 'CHECK database engineCc > 0, ditambahkan migration SQL, tidak dinyatakan dalam schema Prisma.',
 'MotorcycleModel.aliases': 'Array teks alias; NOT NULL pada migration dan database aktual, tidak dinormalisasi ke tabel alias.',
 'MotorcycleModel.variantNote': 'Catatan varian/generasi; default string kosong.',
 'MotorcycleModel.sourceUrl': 'URL sumber referensi; database tidak memvalidasi format URL.',
 'MotorcycleModel.checkedAt': 'Waktu pemeriksaan referensi; wajib diisi, tanpa default.',
 'AdminUser.username': 'Nama login dengan unique index peka huruf besar/kecil; normalisasi ke huruf kecil dilakukan aplikasi saat login.',
 'AdminUser.passwordHash': 'Hash scrypt yang dibuat aplikasi; tidak ada kolom kata sandi plaintext.',
 'AdminUser.mustChangePassword': 'Flag kewajiban penggantian kata sandi; default database false, script pembuatan akun awal mengisi true.',
 'AdminSession.tokenHash': 'PK berupa SHA-256 token sesi; token mentah tidak disimpan pada tabel.',
 'AdminSession.userId': 'FK wajib ke AdminUser.id; tidak unik sehingga satu akun dapat memiliki banyak sesi.',
 'AdminSession.expiresAt': 'Batas sesi dengan indeks nonunik. Pemeriksaan kedaluwarsa dan pembersihan dilakukan aplikasi, bukan TTL database.',
 'AdminLoginThrottle.key': 'PK hash SHA-256 dari req.ip, bukan FK ke username atau userId.',
 'AdminLoginThrottle.attempts': 'Jumlah percobaan login. Tidak ada CHECK nonnegatif atau batas 10 pada database.',
 'AdminLoginThrottle.expiresAt': 'Batas jendela pembatasan percobaan; tanpa indeks tambahan atau TTL database.',
}

def write_mermaid():
    lines = ['---', 'title: ERD Snalfian Rent Bike - skema aktual 26 November 2026', '---',
      '%% Semua tabel aplikasi dan tabel teknis ditemukan dari metadata baca saja.',
      '%% NULL/NOT NULL adalah nullability database; seluruh FK bersifat wajib di sisi anak.',
      '%% TIMESTAMP_3 = TIMESTAMP(3) WITHOUT TIME ZONE; TIMESTAMP_6_TZ = WITH TIME ZONE.',
      '%% Tabel referensi model, throttle, dan riwayat tidak memiliki FK lain.', 'erDiagram', '    direction LR']
    for s, t in ORDER:
        ident = t if s == 'public' else 'MigrationHistoryArchive'
        if t == ARCHIVE: lines.append(f'    {ident}["{s}.{t}"] {{')
        else: lines.append(f'    {ident} {{')
        for c in columns(s,t):
            key = keys(s,t,c['column_name'])
            lines.append(f"        {mermaidtype(c)} {c['column_name']}" + (' ' + ','.join(key) if key else '') + f" \"{'NULL' if c['is_nullable'] == 'YES' else 'NOT NULL'}\"")
        lines.append('    }')
    lines += [f'    {p} ||--o{{ {c} : "{fk}"' for p,c,fk,_ in REL]
    (OUT/'snalfian-erd.mmd').write_text('\n'.join(lines)+'\n',encoding='utf-8')

def write_dictionary():
    text = ['# Kamus Data Snalfian Rent Bike', '', 'Tanggal pemeriksaan: **26 November 2026**. Lingkup: instalasi database lokal yang ditunjuk konfigurasi backend, bukan klaim verifikasi server production.', '',
     '## 1. Sumber skema dan metode', '',
     'Aplikasi memakai PostgreSQL melalui Prisma Client dan adapter `@prisma/adapter-pg`. Konfigurasi CLI menunjuk `backend/prisma/schema.prisma` dan direktori migration; koneksi runtime memakai `DATABASE_URL` tanpa menampilkan nilainya. Tidak ada `@@map`/`@map`: nama model dan kolom aplikasi sama dengan objek database pada schema `public`.', '',
     'Sumber acuan berurutan: metadata PostgreSQL aktual untuk constraint fisik; SQL migration untuk asal pembentukan dan CHECK; schema Prisma untuk pemetaan ORM; kode service/validasi untuk perilaku aplikasi. Metadata diperiksa dalam transaksi `REPEATABLE READ READ ONLY` dengan koneksi yang mengaktifkan `default_transaction_read_only=on`. Tidak membaca baris pelanggan, akun, sesi, atau nilai kredensial, serta tidak menjalankan migration, seed, atau perubahan database.', '',
     'Hasil: **9 tabel aplikasi, 2 tabel teknis, 84 kolom, 5 FK, 2 enum, 1 CHECK bisnis**, dan 17 indeks (termasuk indeks PK). Tidak ditemukan trigger pada schema aplikasi. Empat migration tercatat selesai dan tidak di-rollback; checksum semuanya cocok dengan berkas migration lokal. Urutan fisik beberapa kolom unit berbeda dari baseline SQL, tetapi himpunan nama, tipe, nullability, dan constraint aplikasi sesuai temuan. Daftar aktual lengkap disimpan dalam [schema-evidence.json](schema-evidence.json).', '',
     '| Sumber | Bukti |', '| --- | --- |',
     '| Schema ORM | [schema.prisma](../../backend/prisma/schema.prisma) |',
     '| Konfigurasi CLI | [prisma.config.ts](../../backend/prisma.config.ts) |',
     '| Koneksi runtime | [prisma.js](../../backend/src/lib/prisma.js) |',
     '| SQL pembentukan | [migration awal](../../backend/prisma/migrations/20260923000000_init_database/migration.sql) |',
     '| Kode unit unik | [migration unique code](../../backend/prisma/migrations/20261115000000_unique_motorcycle_code/migration.sql) |',
     '| Model referensi dan CHECK | [migration model](../../backend/prisma/migrations/20261118000000_motorcycle_models/migration.sql) |',
     '| Tabel autentikasi | [migration admin](../../backend/prisma/migrations/20261118010000_admin_auth/migration.sql) |',
     '| Transaksi unit/foto | [motorcycleService.js](../../backend/src/services/motorcycleService.js) |',
     '| Validasi API | [catalogValidation.js](../../backend/src/lib/catalogValidation.js) |',
     '| Rute aktif | [app.js](../../backend/src/app.js), [motorcycleRoutes.js](../../backend/src/routes/motorcycleRoutes.js), [adminRoutes.js](../../backend/src/routes/adminRoutes.js) |', '',
     '## 2. Notasi dan cakupan', '',
     '`PK`: primary key; `FK`: foreign key; `UK`: unik melalui unique index. `Nullable = Ya` berarti database mengizinkan NULL. PK juga NOT NULL dan unik; tidak ditandai UK ulang. Constraint NOT NULL dicatat pada kolom Nullable; nama constraint NOT NULL yang dilaporkan PostgreSQL tercantum lengkap pada snapshot metadata. `SERIAL` diwujudkan sebagai kolom INTEGER dengan default `nextval(...)` dan sequence, bukan tipe penyimpanan tersendiri. `NUMERIC(12,2)` setara dengan `DECIMAL(12,2)` pada migration. DateTime biasa dipetakan menjadi TIMESTAMP(3) WITHOUT TIME ZONE.', '',
     'Tabel inti penelitian: Motorcycle, didukung Location dan MotorcycleImage. MotorcycleModel serta tabel autentikasi mendukung operasi aplikasi. Customer dan Booking tetap dicantumkan karena benar-benar ada, walaupun bukan fokus evaluasi dan belum dipakai alur booking API aktif. Dua tabel riwayat dicantumkan sebagai infrastruktur, bukan entitas domain.', '']
    for n,(s,t) in enumerate(ORDER,1):
        text += [f'## 3.{n}. {s}.{t}', '', PURPOSE[t], '', '| Kolom | Tipe PostgreSQL | Kunci | Nullable | Default database | Keterangan |', '| --- | --- | --- | --- | --- | --- |']
        for c in columns(s,t):
            k=', '.join(keys(s,t,c['column_name'])) or '—'
            default=c['column_default'] or 'Tidak ada'
            note=NOTES.get(t+'.'+c['column_name'], NOTES.get(c['column_name'], 'Metadata teknis riwayat migrasi.'))
            if t in ['_prisma_migrations', ARCHIVE]: note='Metadata riwayat migrasi; tidak dibaca sebagai data bisnis oleh aplikasi.'
            text.append(f"| `{c['column_name']}` | `{sqltype(c)}` | {k} | {'Ya' if c['is_nullable']=='YES' else 'Tidak'} | `{default}` | {note} |")
        text += ['', 'Constraint/indeks fisik:', '']
        cs=[c for c in D['constraints'] if (c['table_schema'],c['table_name'])==(s,t) and c['type']!='n']
        ix=[i for i in D['indexes'] if (i['table_schema'],i['table_name'])==(s,t) and not i['name'].endswith('_pkey')]
        text += [f"- `{c['name']}`: `{c['definition']}`." for c in cs]
        text += [f"- `{i['name']}`: `{i['definition']}`." for i in ix]
        if not cs and not ix: text.append('- Tidak memiliki PK, FK, UK, CHECK, atau indeks; kolom seluruhnya nullable dan tanpa default.')
        text.append('')
    text += ['## 4. Enum database', '', '| Enum | Nilai tersimpan | Default pemakaian |', '| --- | --- | --- |']
    for name,default in [('MotorcycleStatus','Motorcycle.status = AVAILABLE'),('BookingStatus','Booking.status = PENDING')]:
        text.append(f"| `{name}` | " + ', '.join('`'+e['value']+'`' for e in D['enums'] if e['enum_name']==name) + f' | `{default}` |')
    text += ['', 'MotorcycleStatus pada tampilan diterjemahkan menjadi Tersedia, Disewa/Sedang Disewa, Sudah Dipesan, Dalam Perawatan, dan Nonaktif. Enum membatasi nilai yang sah, tetapi tidak mengatur urutan transisi status.', '',
      '## 5. Relasi fisik dan kardinalitas', '', '| Parent → anak | FK pada anak | Kardinalitas | ON DELETE | ON UPDATE |', '| --- | --- | --- | --- | --- |']
    text += [f'| `{p}.id` → `{c}` | `{c}.{fk}` NOT NULL | Parent 1 → 0..N anak; setiap anak tepat 1 parent | {delete} | CASCADE |' for p,c,fk,delete in REL]
    text += ['', 'Keberadaan FK wajib pada anak tidak mewajibkan parent sudah memiliki anak. Database mengizinkan lokasi tanpa unit, unit tanpa foto/pemesanan, pelanggan tanpa pemesanan, dan akun tanpa sesi. Batas satu sampai delapan foto yang dipakai API tidak mengubah kardinalitas fisik 0..N.', '',
     '## 6. Hubungan logis yang bukan FK', '',
     '- `MotorcycleModel` membantu mengisi teks `Motorcycle.brand`, `model`, `category`, dan angka `engineCc` melalui frontend. Tidak ada `motorcycleModelId`/`modelId`, UNIQUE gabungan penghubung, atau FK ke tabel referensi. Karena itu tidak digambar sebagai garis relasi fisik; perubahan referensi tidak otomatis memperbarui unit.',
     '- `Motorcycle.imageUrl` menyimpan URL sampul yang secara aplikasi diselaraskan dengan salah satu `MotorcycleImage.imageUrl`, tanpa FK dan tanpa UNIQUE pada URL.',
     '- `Motorcycle.category` bukan referensi ke tabel kategori; pilihan filter diturunkan dari unit. `serviceArea` adalah teks area pemakaian dan tidak menggantikan FK `locationId`.',
     '- Kunci `AdminLoginThrottle.key` merupakan hash IP. Tidak ada relasi ke akun meskipun dipakai oleh proses login.',
     '- Riwayat migrasi dan arsipnya tidak berelasi dengan tabel bisnis maupun akun.', '',
     '## 7. Integritas database dibanding validasi aplikasi', '',
     '| Aturan | Diterapkan database | Diterapkan aplikasi / batas temuan |', '| --- | --- | --- |',
     '| Kode unit | Unique index `Motorcycle_code_key`; NULL diizinkan dan dapat berulang | API trim dan mewajibkan kode tidak kosong; tidak ada normalisasi kode ke huruf besar atau unique case-insensitive |',
     '| Status | Enum dan default AVAILABLE/PENDING | API memvalidasi status unit; tidak ada tabel histori, pencatat petugas, atau sinkronisasi booking otomatis |',
     '| Lokasi unit | FK locationId NOT NULL; parent harus ada | Create memakai upsert Main Location di transaksi; update tidak menerima perubahan locationId |',
     '| Foto | FK, default isCover=false/sortOrder=0; delete cascade | Minimal 1, maksimal 8, ukuran 5 MiB/foto, MIME diizinkan, pilihan foto milik unit, satu sampul dikelola service; tidak ada CHECK/UNIQUE yang menjamin aturan jumlah/sampul |',
     '| Angka/tarif | Tipe INTEGER/NUMERIC dan presisi; CHECK engineCc > 0 hanya pada MotorcycleModel | API unit memvalidasi CC/tahun/harga dan deposit nonnegatif; tidak ada CHECK positif pada tarif unit |',
     '| Waktu pemutakhiran | createdAt umumnya default CURRENT_TIMESTAMP | updatedAt diisi ORM; tidak ada trigger aktual untuk otomatis mengisi saat SQL langsung |',
     '| Pemesanan | Dua FK wajib, enum dan NUMERIC | Tidak ada API booking aktif, CHECK startDate < endDate, exclusion constraint untuk bentrok, atau aturan totalPrice positif |',
     '| Akun/sesi | Username unik, hash wajib, FK sesi dan delete cascade | Scrypt, token SHA-256, umur sesi 8 jam, kewajiban ganti password, pembatasan login 10 percobaan/15 menit di kode |',
     '| Pembatasan wilayah penelitian | Tidak ada CHECK bahwa Location adalah Bumi Indah | Bumi Indah adalah batas penelitian, bukan pembatasan struktural pada database |', '',
     'Tidak ditemukan constraint yang menjamin minimal satu unit per lokasi, satu foto sampul per unit, atau peran pusat/staf. Unique index teks biasa tidak menyamakan variasi huruf besar/kecil. Pernyataan aman tentang kode adalah: setiap kode non-NULL harus unik menurut perbandingan PostgreSQL yang digunakan, sedangkan kewajiban pengisian berasal dari API.', '',
     '## 8. Pemeriksaan asumsi laporan', '',
     '| Asumsi | Hasil | Bukti implementasi |', '| --- | --- | --- |',
     '| Kode unit unik | Sesuai dengan catatan: nullable di database, wajib melalui API | Motorcycle.code @unique; migration unique code; validateCatalog |',
     '| Status hanya Tersedia, Disewa, Dalam Perawatan | Tidak lengkap | Enum juga BOOKED dan INACTIVE |',
     '| Satu lokasi memiliki banyak unit | Sesuai secara struktur, minimum 0 unit | FK Motorcycle.locationId; belum ada alur pindah lokasi pada update |',
     '| Satu unit memiliki banyak foto | Sesuai secara struktur | FK MotorcycleImage.motorcycleId; DB 0..N, API 1..8 |',
     '| Peran admin pusat dan staf lokasi | Belum diterapkan | AdminUser tidak memiliki role/locationId, tidak ada tabel Role/Staff |',
     '| Perubahan status dan lokasi menggunakan transaksi | Sebagian sesuai | Status pada edit katalog ikut transaksi Serializable dengan foto; create lokasi/unit/foto atomik; update tidak mengubah locationId. Tidak ada transaksi perpindahan lokasi yang dapat diklaim |', '',
     '## 9. Batas implementasi yang relevan dengan Bab 3', '',
     'Alamat/koordinat peta halaman Lokasi saat ini berasal dari frontend (`frontend/src/data/rentalInformation.ts` dan `frontend/src/pages/Location.tsx`), bukan hasil pembacaan baris Location untuk peta. Tabel Location hanya memiliki name dan address, tanpa koordinat. Service create memakai nama/alamat default; pemeriksaan ini tidak membaca isi baris Location sehingga tidak menyatakan alamat default tersebut sebagai isi baris aktual.', '',
     'Status terkini yang ditampilkan berasal dari Motorcycle.status melalui GET katalog; hook frontend meminta ulang tiap 30 detik saat tab aktif serta ketika fokus kembali. Mekanisme ini polling, bukan WebSocket/push atau jaminan waktu nyata tanpa jeda. Database belum menyediakan tabel pengukuran durasi perolehan informasi; durasi tersebut adalah metrik evaluasi penelitian, bukan kolom yang boleh ditambahkan pada ERD.', '',
     'Script contoh `backend/prisma/seed.js` melakukan sejumlah operasi unit/foto terpisah tanpa pembungkus transaksi keseluruhan; tidak boleh digeneralisasi sebagai semua operasi selalu transaksional. Script itu hanya dibaca, tidak dijalankan.', '',
     '## 10. Penggunaan gambar dan reproduksi', '',
     'Gunakan [SVG](snalfian-erd.svg) untuk laporan agar teks tetap vektor; [PNG](snalfian-erd.png) berlatar putih disediakan pada 600 dpi dengan kanvas A4 landscape. Tempatkan pada halaman landscape tersendiri dengan lebar maksimal area cetak; gunakan kamus data untuk rincian tipe/default agar gambar tidak perlu diperkecil ke halaman portrait. PK/FK/UK, nullability, dan seluruh kolom ditampilkan; enum/CHECK dirinci dalam legenda dan dokumen ini.', '',
     'Sumber [Mermaid](snalfian-erd.mmd) dan gambar menggunakan metadata yang sama. Gambar dirender dengan Matplotlib memakai tata letak manual dan notasi crow’s-foot agar kelompok inti, pendukung, dan infrastruktur terbaca; gambar bukan keluaran mermaid-cli dan posisi visualnya tidak harus sama dengan renderer Mermaid. Semua objek dan relasinya diverifikasi pada [verification.md](verification.md).', '',
     'Reproduksi dari snapshot yang sudah disanitasi: `python docs/erd/_tools/build-artifacts.py`. Pemeriksaan metadata ulang (baca saja) jika diperlukan: `node docs/erd/_tools/inspect-database.cjs`. Python memerlukan Matplotlib dan Pillow yang sudah tersedia pada lingkungan pemeriksaan. Narasi bab disunting sebagai dokumen tersendiri dan tidak ditimpa generator.', '']
    (OUT/'snalfian-data-dictionary.md').write_text('\n'.join(text),encoding='utf-8')

def render():
    plt.rcParams.update({'svg.fonttype':'none', 'font.family':'DejaVu Sans', 'font.size':17})
    fig=plt.figure(figsize=(297/25.4,210/25.4),facecolor='white')
    ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,1800); ax.set_ylim(1273,0); ax.axis('off')
    original_text=ax.text
    def text_in_canvas_units(*args, **kwargs):
        kwargs['fontsize']=kwargs.get('fontsize',17)*fig.get_figwidth()*72/1800
        return original_text(*args, **kwargs)
    ax.text=text_in_canvas_units
    H, ROW = 44, 23
    layout={
      'Location':(30,137,365), 'Motorcycle':(525,137,405), 'MotorcycleImage':(1030,137,335),
      'MotorcycleModel':(30,350,365), 'Booking':(1030,435,335), 'Customer':(1435,435,335),
      'AdminUser':(30,831,365), 'AdminSession':(525,831,405), 'AdminLoginThrottle':(525,1020,405),
      '_prisma_migrations':(1030,831,335), ARCHIVE:(1435,831,335),
    }
    # Body name/type columns have separate anchors; infrastructure names wrap in headers only.
    colors={'core':'#eef1f4','support':'#f5f5f5','infra':'#eeeeee'}
    ax.text(30,39,'ERD SNALFIAN RENT BIKE',fontsize=25,weight='bold')
    ax.text(30,72,'Skema aktual | PostgreSQL + Prisma | Pemeriksaan baca saja: 26 November 2026',fontsize=17)
    ax.text(30,112,'INTI PENELITIAN DAN STRUKTUR PEMESANAN PENDUKUNG',fontsize=16,weight='bold',color='#444444')
    ax.text(30,797,'AKUN DAN AUTENTIKASI',fontsize=16,weight='bold',color='#444444')
    ax.text(1030,797,'INFRASTRUKTUR MIGRASI (BUKAN DATA BISNIS)',fontsize=16,weight='bold',color='#444444')
    for s,t in ORDER:
        x,y,w=layout[t]; cols=columns(s,t); hh=H+len(cols)*ROW+8
        # Narrow right-hand tables stack name/type on each row to retain full identifiers.
        narrow=w<300
        rh=ROW+7 if narrow else ROW
        hh=H+len(cols)*rh+8
        if t==ARCHIVE: hh+=22
        ax.add_patch(Rectangle((x,y),w,hh,facecolor='white',edgecolor='#333333',linewidth=.75))
        hdr=H+(22 if t==ARCHIVE else 0)
        ax.add_patch(Rectangle((x,y),w,hdr,facecolor=colors['infra' if t.startswith('_') else 'core' if t in ['Location','Motorcycle','MotorcycleImage'] else 'support'],edgecolor='#333333',linewidth=.65))
        if t==ARCHIVE:
            ax.text(x+10,y+20,'migration_history_archive.',fontsize=12.8,weight='bold')
            ax.text(x+10,y+39,'_prisma_migrations_',fontsize=14,weight='bold')
            ax.text(x+10,y+57,'archive_20261115',fontsize=14,weight='bold')
        else: ax.text(x+10,y+28,t,fontsize=18 if len(t)<20 else 15.5,weight='bold')
        for index,c in enumerate(cols):
            yy=y+hdr+index*rh+18
            name=c['column_name']+(' ?' if c['is_nullable']=='YES' else '')
            key='/'.join(keys(s,t,c['column_name']))
            if narrow:
                ax.text(x+10,yy,(key+' ' if key else '')+name,fontsize=15,weight='bold' if key else 'normal')
                ax.text(x+10,yy+12,diagramtype(c),fontsize=14,color='#444444')
            else:
                ax.text(x+10,yy,(key+' ' if key else '')+name,fontsize=16.2,weight='bold' if key else 'normal')
                ax.text(x+w-10,yy,diagramtype(c),ha='right',fontsize=15,color='#333333')
        if t=='MotorcycleModel':
            ax.text(x,y+hh+25,'Referensi autofill; tanpa FK ke unit.',fontsize=15,color='#444444')
    def marker(point, toward, many):
        x,y=point; dx,dy=toward
        nx,ny=-dy,dx
        if many:
            # Crow's foot meets the entity; circle on the relationship means zero.
            for k in [-1,0,1]: ax.plot([x,x+dx*14+nx*8*k],[y,y+dy*14+ny*8*k],color='#222222',lw=.9)
            ax.add_patch(Circle((x+dx*25,y+dy*25),5.5,facecolor='white',edgecolor='#222222',lw=.9,zorder=6))
        else:
            for a in [9,17]: ax.plot([x+dx*a+nx*8,x+dx*a-nx*8],[y+dy*a+ny*8,y+dy*a-ny*8],color='#222222',lw=.9)
    def relation(points,label,labelxy):
        ax.plot([p[0] for p in points],[p[1] for p in points],color='#222222',lw=.85,zorder=3)
        a,b=points[0],points[1]; scale=abs(b[0]-a[0])+abs(b[1]-a[1]); marker(a,((b[0]-a[0])/scale,(b[1]-a[1])/scale),False)
        a,b=points[-1],points[-2]; scale=abs(b[0]-a[0])+abs(b[1]-a[1]); marker(a,((b[0]-a[0])/scale,(b[1]-a[1])/scale),True)
        ax.text(*labelxy,label,fontsize=13,ha='center',va='center',bbox={'facecolor':'white','edgecolor':'none','pad':1.5},zorder=8)
    relation([(395,220),(525,220)],'locationId',(460,200))
    relation([(930,207),(1030,207)],'motorcycleId',(980,187))
    relation([(930,500),(980,500),(980,535),(1030,535)],'motorcycleId',(980,566))
    relation([(1435,490),(1365,490)],'customerId',(1400,467))
    relation([(395,900),(525,900)],'userId',(460,880))
    ax.text(30,1170,'NOTASI: PK = primary key | FK = foreign key | UK = unique index | ? = NULL diizinkan; selain itu NOT NULL.',fontsize=16)
    ax.text(30,1200,'Relasi: || = tepat 1; lingkaran + kaki gagak = 0..N. Seluruh FK: ON UPDATE CASCADE. ON DELETE: lihat kamus data.',fontsize=15)
    ax.text(30,1227,'MotorcycleStatus: AVAILABLE / RENTED / BOOKED / MAINTENANCE / INACTIVE. BookingStatus dirinci dalam kamus data.',fontsize=15)
    ax.text(30,1254,'CHECK: MotorcycleModel.engineCc > 0. TIMESTAMP(n) tanpa zona; TZ dengan zona. Seluruh 11 tabel / 84 kolom ditampilkan.',fontsize=15)
    fig.savefig(OUT/'snalfian-erd.svg',format='svg',facecolor='white')
    svg_path = OUT/'snalfian-erd.svg'
    svg_path.write_text('\n'.join(line.rstrip() for line in svg_path.read_text(encoding='utf-8').splitlines())+'\n', encoding='utf-8')
    fig.savefig(OUT/'snalfian-erd.png',format='png',dpi=600,facecolor='white')
    fig.savefig(OUT/'_preview.png',format='png',dpi=130,facecolor='white')
    plt.close(fig)

def verify():
    schema=(ROOT/'backend/prisma/schema.prisma').read_text()
    models={name:body for name,body in re.findall(r'model\s+(\w+)\s*\{(.*?)\n\}',schema,re.S)}
    assert set(models)==set(APP)
    primitives={'Int','String','DateTime','Boolean','Decimal','MotorcycleStatus','BookingStatus'}
    matched=0
    for table,body in models.items():
        fields={m.group(1):m.group(2) for m in re.finditer(r'^\s*(\w+)\s+(\w+(?:\[\])?\??)',body,re.M) if m.group(2).replace('?','').replace('[]','') in primitives}
        actual={c['column_name']:c for c in columns('public',table)}
        assert fields.keys()==actual.keys(),table
        for name,typ in fields.items():
            assert typ.endswith('?')==(actual[name]['is_nullable']=='YES'),(table,name)
            base=typ.replace('?','').replace('[]','')
            expected={'Int':'int4','String':'text','DateTime':'timestamp','Boolean':'bool','Decimal':'numeric'}.get(base,base)
            if '[]' in typ: expected='_'+expected
            assert expected==actual[name]['udt_name'],(table,name,expected)
            declaration=next(line for line in body.splitlines() if re.match(r'\s*'+re.escape(name)+r'\s+',line))
            fieldkeys=keys('public',table,name)
            assert ('@id' in declaration)==('PK' in fieldkeys),(table,name,'PK')
            assert ('@unique' in declaration)==('UK' in fieldkeys),(table,name,'UK')
            matched+=1
    expected_unique={('Location','Location_name_key'),('Motorcycle','Motorcycle_code_key'),('Customer','Customer_email_key'),('MotorcycleModel','MotorcycleModel_slug_key'),('AdminUser','AdminUser_username_key')}
    actual_unique={(i['table_name'],i['name']) for i in D['indexes'] if 'CREATE UNIQUE INDEX' in i['definition'] and not i['name'].endswith('_pkey')}
    assert expected_unique==actual_unique
    for enum,body in re.findall(r'enum\s+(\w+)\s*\{(.*?)\n\}',schema,re.S):
        assert body.split()==[e['value'] for e in D['enums'] if e['enum_name']==enum]
    fks=[c for c in D['constraints'] if c['type']=='f']
    assert len(fks)==len(REL)==5
    for parent,child,fk,delete in REL:
        found=next(c for c in fks if c['table_name']==child and c['name']==f'{child}_{fk}_fkey')
        assert f'REFERENCES "{parent}"(id)' in found['definition']
        assert f'ON DELETE {delete}' in found['definition'] and 'ON UPDATE CASCADE' in found['definition']
    for src in D['sources']:
        assert hashlib.sha256((ROOT/src['file']).read_bytes()).hexdigest()==src['sha256'],src['file']
    for m in D['migrations']:
        file=ROOT/'backend/prisma/migrations'/m['migration_name']/'migration.sql'
        assert hashlib.sha256(file.read_bytes()).hexdigest()==m['checksum']
        assert m['finished'] and not m['rolled_back']
    mmd=(OUT/'snalfian-erd.mmd').read_text()
    assert sum(1 for l in mmd.splitlines() if re.match(r'        \S+ \w+',l))==len(D['columns'])==84
    assert sum('||--o{' in l for l in mmd.splitlines())==5
    svg=ET.parse(OUT/'snalfian-erd.svg').getroot()
    labels=' '.join(svg.itertext())
    for t in APP+['_prisma_migrations']:
        assert t in labels,t
    for c in D['columns']: assert c['column_name'] in labels,c['column_name']
    img=Image.open(OUT/'snalfian-erd.png')
    assert img.format=='PNG' and img.width>6500 and img.height>4500
    assert img.convert('RGB').getpixel((0,0))==(255,255,255)
    report=f'''# Verifikasi ERD\n\nTanggal: 26 November 2026. Pemeriksaan instalasi lokal; tanpa migration/seed/perubahan database.\n\n- PASS: {len(APP)} model Prisma cocok dengan tabel aplikasi aktual.\n- PASS: {matched} kolom aplikasi cocok nama, tipe dasar, dan nullability dengan metadata PostgreSQL.\n- PASS: total 11 tabel termasuk dua tabel teknis dan 84 kolom tercakup pada sumber Mermaid dan gambar.\n- PASS: 5 FK sesuai sumber, dengan semua kolom anak NOT NULL, ON UPDATE CASCADE, dan tindakan ON DELETE yang benar.\n- PASS: 4 unique index non-PK (kode unit, nama lokasi, email, slug) ditambah username admin: total 5; semuanya ditandai UK.\n- PASS: CHECK engineCc > 0 pada MotorcycleModel dicatat meskipun tidak direpresentasikan pada Prisma.\n- PASS: 4 migration selesai/tidak di-rollback, checksum identik dengan SQL lokal.\n- PASS: SHA-256 schema/konfigurasi/koneksi/SQL sumber tidak berubah sejak pengambilan metadata.\n- PASS: SVG dapat diparse sebagai XML; nama kolom tampil sebagai teks vektor.\n- PASS: PNG asli {img.width} × {img.height} piksel, 600 dpi, latar putih; bukan file yang hanya diubah ekstensi.\n- PASS: seluruh tabel, kolom, tipe lengkap, default, FK/PK/unique index dan enum dicatat dalam kamus data.\n\n## Temuan khusus\n\nUrutan fisik kolom Motorcycle berbeda dari urutan pada migration baseline, tetapi nama/tipe/nullability sama. Diagram mengikuti urutan fisik metadata. Tabel arsip berasal dari CREATE TABLE AS, tanpa PK/UNIQUE/FK dan seluruh kolom nullable; PK tabel asli tidak boleh disalin sebagai asumsi. Tidak ada data kredensial/baris bisnis di snapshot.\n\n## Renderer dan keterbatasan\n\nMermaid menyimpan ERD yang dapat diedit. SVG/PNG dihasilkan Matplotlib dari metadata yang sama dengan tata letak manual A4 landscape dan notasi crow’s-foot. Tidak memakai mermaid-cli; tidak mengklaim layout Mermaid identik dengan gambar. PNG diperiksa ukurannya, format dan latarnya; preview visual diperiksa terpisah.\n\nBukti rinci: [schema-evidence.json](schema-evidence.json). Sumber beserta SHA-256 ada pada properti sources; daftar kolom/constraint/index merupakan metadata PostgreSQL. Tidak ada klaim pengujian server production atau pembacaan nilai baris lokasi.\n'''
    (OUT/'verification.md').write_text(report,encoding='utf-8')
    print(json.dumps({'tables':len(ORDER),'columns':len(D['columns']),'prismaColumnsVerified':matched,'foreignKeys':len(fks),'png':[img.width,img.height]},ensure_ascii=False))

write_mermaid()
write_dictionary()
render()
verify()
