"""Generate dbdiagram DBML from the read-only schema snapshot, without DB access."""
from pathlib import Path
import json
import re

OUT = Path(__file__).resolve().parent.parent
d = json.loads((OUT / 'schema-evidence.json').read_text(encoding='utf-8'))
order = ['Location', 'Motorcycle', 'MotorcycleImage', 'Customer', 'Booking', 'MotorcycleModel', 'AdminUser', 'AdminSession', 'AdminLoginThrottle', '_prisma_migrations', '_prisma_migrations_archive_20261115']

def string(value):
    return "'" + value.replace('\\', '\\\\').replace("'", "\\'") + "'"

def datatype(c):
    if c['data_type'] == 'USER-DEFINED': return c['udt_name']
    if c['data_type'] == 'ARRAY': return 'text[]'
    if c['data_type'] == 'numeric': return f"numeric({c['numeric_precision']},{c['numeric_scale']})"
    if c['data_type'] == 'character varying': return f"varchar({c['character_maximum_length']})"
    if c['udt_name'] == 'timestamp': return f"timestamp({c['datetime_precision']})"
    if c['udt_name'] == 'timestamptz': return f"timestamptz({c['datetime_precision']})"
    return c['data_type']

notes = {
 'Motorcycle': 'Satu unit fisik per baris. code unik untuk nilai non-NULL; API mewajibkan pengisian. Tidak ada modelId atau histori status. Edit status memakai transaksi; edit lokasi belum diimplementasikan.',
 'Location': 'Lokasi penempatan unit; batas penelitian Bumi Indah bukan CHECK database. Koordinat peta tidak disimpan dalam tabel ini.',
 'MotorcycleImage': 'DB mengizinkan 0..N foto per unit. Batas 1..8 dan satu sampul merupakan aturan aplikasi, bukan constraint database. File foto berada di filesystem.',
 'MotorcycleModel': 'Referensi autofill; tidak memiliki FK ke Motorcycle. CHECK engineCc > 0 benar-benar ada pada database.',
 'Customer': 'Tabel pendukung pemesanan tetap tersedia; API booking aktif belum ditemukan.',
 'Booking': 'Struktur pemesanan pendukung. Tidak ada CHECK tanggal, pencegahan bentrok jadwal, atau sinkronisasi status unit otomatis.',
 'AdminUser': 'Akun admin tanpa role atau locationId. Pembagian admin pusat dan staf lokasi belum diterapkan. passwordHash bukan kata sandi plaintext.',
 'AdminSession': 'Hash token sesi; satu akun bisa memiliki banyak sesi. Kedaluwarsa sesi diperiksa aplikasi.',
 'AdminLoginThrottle': 'Penghitung percobaan login dengan kunci hash IP. Tidak ada FK ke akun.',
 '_prisma_migrations': 'Tabel teknis Prisma; bukan entitas penelitian atau data bisnis.',
 '_prisma_migrations_archive_20261115': 'Arsip teknis migration lama. Tidak memiliki PK, FK, unique index, default, atau kolom NOT NULL.',
}

lines = [
 '// Tempel seluruh isi berkas ini ke editor https://dbdiagram.io',
 '// Sumber: schema-evidence.json; verifikasi database lokal 26 November 2026.',
 '// 9 tabel aplikasi + 2 tabel teknis; 84 kolom; 5 FK; 2 enum.',
 '// Seluruh FK wajib pada anak. Parent tetap dapat memiliki 0..N anak.',
 '// Hanya menggambarkan implementasi; bukan script migration untuk dijalankan.',
 '// Sintaks: https://dbml.dbdiagram.io/docs/',
 'Project SnalfianRentBike {', "  database_type: 'PostgreSQL'",
 "  Note: 'Skema aktual untuk Bab 3.1.4. Inti: Motorcycle, Location, MotorcycleImage. Tabel pendukung dan infrastruktur tetap dicantumkan. Tidak ada relasi model atau peran yang direka.'", '}', '',
]
for name in sorted({e['enum_name'] for e in d['enums']}):
    lines += [f'Enum {name} {{'] + ['  '+e['value'] for e in d['enums'] if e['enum_name']==name] + ['}', '']

field_count = 0
for table in order:
    entry=next(t for t in d['tables'] if t['table_name']==table)
    schema=entry['table_schema']
    cs=[c for c in d['columns'] if (c['table_schema'],c['table_name'])==(schema,table)]
    constraints=[c for c in d['constraints'] if (c['table_schema'],c['table_name'])==(schema,table)]
    pk=next((c['definition'] for c in constraints if c['type']=='p'),'')
    lines += [f'Table {schema}.{table} {{']
    for c in cs:
        name=c['column_name']
        settings=[]
        if re.search(r'\("?'+re.escape(name)+r'"?\)',pk): settings.append('pk')
        settings.append('null' if c['is_nullable']=='YES' else 'not null')
        default=c['column_default']
        if default and default.startswith('nextval('):
            settings += ['increment', 'note: '+string('SERIAL / INTEGER dengan default '+default)]
        elif default is not None:
            if default in ['true','false'] or re.fullmatch(r'-?\d+(\.\d+)?',default): literal=default
            elif default.startswith("'") and '::' in default: literal=string(default.split('::')[0][1:-1])
            else: literal='`'+default+'`'
            settings.append('default: '+literal)
        if name=='updatedAt' and schema=='public': settings.append("note: '@updatedAt Prisma; bukan trigger atau default database.'")
        if table=='Motorcycle' and name=='code': settings.append("note: 'Unique index, nullable di DB; wajib melalui API. Tidak case-insensitive.'")
        lines.append(f'  "{name}" {datatype(c)} ['+', '.join(settings)+']')
        field_count += 1
    indexes=[i for i in d['indexes'] if (i['table_schema'],i['table_name'])==(schema,table) and not i['name'].endswith('_pkey')]
    if indexes:
        lines += ['', '  indexes {']
        for i in indexes:
            cols=re.search(r'USING btree \((.*)\)$',i['definition']).group(1)
            settings=["name: "+string(i['name']), 'type: btree']
            if i['definition'].startswith('CREATE UNIQUE INDEX'): settings.append('unique')
            target='('+cols+')' if ',' in cols else cols
            lines.append('    '+target+' ['+', '.join(settings)+']')
        lines.append('  }')
    checks=[c for c in constraints if c['type']=='c']
    if checks:
        lines += ['', '  checks {']
        for c in checks:
            expr=re.fullmatch(r'CHECK \((.*)\)',c['definition']).group(1)
            lines.append('    `'+expr+'` [name: '+string(c['name'])+']')
        lines.append('  }')
    lines += ['', '  Note: '+string(notes[table]), '}', '']

for c in d['constraints']:
    if c['type']!='f': continue
    m=re.search(r'FOREIGN KEY \("?(\w+)"?\) REFERENCES "?(\w+)"?\("?(\w+)"?\) ON UPDATE (\w+) ON DELETE (\w+)',c['definition'])
    assert m, c
    child_col,parent,parent_col,update,delete=m.groups()
    lines.append(f"Ref {c['name']}: {c['table_schema']}.{c['table_name']}.{child_col} > {c['table_schema']}.{parent}.{parent_col} [delete: {delete.lower()}, update: {update.lower()}]")

assert field_count==84
assert len([line for line in lines if line.startswith('Table ')])==11
assert len([line for line in lines if line.startswith('Ref ')])==5
assert sum('unique]' in line for line in lines)==5
out=OUT/'snalfian-dbdiagram.dbml'
out.write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'file':str(out),'tables':11,'columns':field_count,'references':5,'enums':2,'uniqueIndexes':5}))
