# Arsitektur dan Teknologi

## Stack yang dipakai

| Lapisan | Teknologi | Versi | Fungsi |
| --- | --- | --- | --- |
| Framework | Next.js App Router | 16.4.6 | Routing, Server Component, Server Action |
| Bahasa | TypeScript | 5.9.3 | Tipe data aplikasi dan pemeriksaan saat build |
| UI | React | 19.3.1 | Komponen form, dialog, dan halaman |
| Styling | Tailwind CSS | 4.3.5 | Token warna, tipografi, dan layout responsif |
| Database | PostgreSQL | Aiven atau lokal | Penyimpanan seluruh data aplikasi |
| Driver | `pg` | 8.23.1 | Pool koneksi dan query SQL |
| Autentikasi | `node:crypto` | bawaan Node | scrypt untuk kata sandi, HMAC untuk cookie sesi |
| Container | Docker multi-stage | Dockerfile | Menjalankan hasil build `standalone` |
| Deploy | Vercel | platform | Hosting aplikasi dan Server Action |
| Database cloud | Aiven for PostgreSQL | paket gratis | Database untuk demo dan UTS |

Tidak ada ORM. Query SQL ditulis langsung di `src/lib`, memakai placeholder `$1`, `$2`, dan
seterusnya. Satu dialek PostgreSQL dipakai di lokal, Docker, dan Vercel.

## Alur request

### Halaman publik

```text
Browser
  |
  v
Next.js Server Component
  |  misalnya src/app/(site)/berita/page.tsx
  v
Fungsi data di src/lib/news.ts
  |  listNews(), countNews(), getNewsBySlug()
  v
dbAll() / dbGet() / dbRun() di src/lib/db.ts
  |  pool.query(sql, params)
  v
PostgreSQL Aiven
```

Halaman yang membaca database memakai `export const dynamic = "force-dynamic"`. Next.js tidak
menyajikan hasil statis, sehingga perubahan dari admin langsung terbaca saat halaman dimuat ulang.

### Aksi admin

```text
Form HTML
  |
  v
Server Action di src/app/admin/actions.ts
  |  1. requireAdmin() atau requireSuperuser()
  |  2. parseNewsForm() atau parseProductForm()
  |  3. validasi field
  v
Fungsi CRUD di src/lib/news.ts atau src/lib/products.ts
  |  INSERT / UPDATE / DELETE dengan parameter
  v
PostgreSQL
  |
  v
revalidatePath(...) lalu redirect(...)
```

Server Action adalah fungsi server yang dipanggil langsung dari form. Tidak ada endpoint REST
terpisah untuk CRUD. Form memakai `useActionState` agar pesan kesalahan dan isian sebelumnya bisa
dikembalikan tanpa kehilangan data yang sudah diketik.

Contoh pemanggilan form:

```tsx
<form action={formAction}>
  <input name="title" />
  <button type="submit">Simpan</button>
</form>
```

## Lapisan database

`src/lib/db.ts` menyediakan tiga fungsi:

| Fungsi | Hasil | Dipakai untuk |
| --- | --- | --- |
| `dbAll<T>(sql, params)` | array baris | daftar berita, produk, pesan |
| `dbGet<T>(sql, params)` | satu baris atau `undefined` | detail, `COUNT(*)`, `INSERT ... RETURNING` |
| `dbRun(sql, params)` | `{ changes }` | update dan delete |

Driver `pg` mengembalikan `timestamptz` sebagai objek `Date` dan `COUNT(*)` sebagai string karena
tipenya `bigint`. `normalizeRow()` mengubah `Date` menjadi string ISO dan `bigint` menjadi `number`
di satu tempat, sehingga kode halaman tidak perlu menangani dua bentuk nilai.

### Pool koneksi

```ts
const pool = new Pool({
  connectionString: postgresUrl(url),
  application_name: "nexa-iot",
  max: poolMax(),
  idleTimeoutMillis: 5_000,
  connectionTimeoutMillis: 10_000,
  allowExitOnIdle: true,
});
```

Nilai `PG_POOL_MAX` default 1 dan dibatasi maksimal 5. Batas ini dipilih karena Aiven paket gratis
hanya memberi 20 koneksi dan tidak menyediakan PgBouncer. Vercel dapat membuat beberapa instance
fungsi, dan setiap instance membuka pool sendiri. Satu koneksi per instance adalah batas yang aman
untuk demo.

Koneksi menganggur ditutup setelah 5 detik. Jika memakai connection pool dari Aiven, `PG_POOL_MAX`
boleh dinaikkan, tetapi jangan menaikkannya selama masih memakai koneksi langsung ke paket gratis.

### Penyiapan otomatis

Saat koneksi pertama dibuat, aplikasi:

1. membaca `db/schema.sql` dan menjalankan setiap pernyataan,
2. mengisi 13 berita dan 10 produk jika tabelnya masih kosong,
3. membuat superuser pertama dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` jika tabel `admins` belum
   punya akun sungguhan.

Semua langkah idempoten. Tabel memakai `CREATE TABLE IF NOT EXISTS`, seed memakai
`ON CONFLICT (slug) DO NOTHING`, dan bootstrap admin memakai penanda `__bootstrap_superuser`.

Tidak ada tabel migration. Perubahan skema dilakukan dengan mengubah `db/schema.sql` lalu
menjalankan `npm run db:seed` atau migrasi manual. Untuk pengembangan, `npm run db:reset -- --ya`
boleh dipakai, tetapi jangan dijalankan pada database produksi.

## Mengapa Server Action dan SQL langsung

Server Action dipilih karena:

- form tetap HTML biasa dan bekerja tanpa JavaScript untuk pengiriman dasar,
- validasi dan penulisan data berada di server, bukan di browser,
- tidak perlu membuat lapisan API dan fetch client untuk setiap operasi CRUD,
- `revalidatePath` bisa dipanggil tepat setelah data berubah.

SQL langsung dipilih karena:

- tugas ini menilai pemahaman query, bukan pemakaian ORM,
- query bisa dibaca apa adanya saat presentasi,
- tidak ada magic mapping yang menyembunyikan tipe kolom,
- parameter `$1` mencegah nilai pengguna masuk sebagai potongan SQL.

Konsekuensinya, pemetaan kolom ke tipe TypeScript ditulis manual di `mapNews`, `mapProduct`, dan
`mapAdmin`. Keuntungannya, setiap kolom yang dibaca terlihat jelas.

## Keamanan yang sudah ada

| Lapisan | Implementasi |
| --- | --- |
| Kata sandi | scrypt dengan salt acak 16 byte, hash 64 byte, perbandingan `timingSafeEqual` |
| Sesi | cookie `nexa_admin`, HMAC SHA-256, masa berlaku 8 jam, `httpOnly`, `SameSite=Lax` |
| Otorisasi halaman | `requireAdmin()` di layout panel |
| Otorisasi aksi | `requireAdmin()` di setiap aksi berita dan produk |
| Otorisasi akun | `requireSuperuser()` di semua aksi kelola admin |
| Reset kata sandi | `session_version` naik, semua sesi lama akun itu gugur |
| SQL injection | nilai selalu dikirim sebagai parameter, bukan disisipkan ke string |
| Validasi | dilakukan di server, bukan hanya atribut HTML |
| Indeks admin | `/admin` ditutup di `robots.txt` |

Yang belum ada dan perlu disebut jujur: pembatasan percobaan login, verifikasi email, lupa kata
sandi mandiri, dan audit log. Untuk tugas, pengamanan di atas cukup. Untuk produksi publik, empat
hal itu perlu ditambahkan.

## Deploy

### Vercel

Tombol deploy ada di `README.md`. Tombol meminta tiga environment variable:

- `DATABASE_URL`: Service URI Aiven,
- `ADMIN_EMAIL`: email superuser pertama,
- `ADMIN_PASSWORD`: kata sandi superuser pertama, minimal 10 karakter.

`ADMIN_SESSION_SECRET` opsional, tetapi sebaiknya diisi di produksi. `PG_POOL_MAX` biarkan 1 selama
memakai Aiven gratis. Setelah mengubah environment variable, aplikasi harus di-deploy ulang.

Aiven tidak dibuat otomatis oleh tombol Vercel. Service Aiven dibuat lebih dahulu, lalu URI-nya
ditempel saat Vercel meminta `DATABASE_URL`.

### Docker

`Dockerfile` memakai tiga tahap: instalasi dependency, build Next.js, lalu runtime Node Alpine
dengan output `standalone`. Database tetap berada di luar kontainer. `docker compose up --build`
membaca `.env` dan meneruskan variabel yang dibutuhkan.

Docker belum diuji di komputer pengembang karena Docker Desktop belum terpasang. Jangan menulis
"sudah diuji" pada laporan sebelum perintahnya benar-benar dijalankan.

## Struktur file yang paling sering dirujuk

```text
db/schema.sql                       lima tabel PostgreSQL
src/lib/db.ts                       pool, schema, seed, bootstrap
src/lib/news.ts                     query dan CRUD berita
src/lib/products.ts                 query dan CRUD produk
src/lib/admins.ts                   akun admin dan autentikasi
src/lib/auth.ts                     cookie sesi dan requireAdmin
src/app/admin/actions.ts            semua Server Action admin
src/app/(site)/berita/page.tsx      daftar berita publik
src/app/(site)/berita/[slug]/page.tsx  detail berita publik
src/app/admin/(panel)/berita/page.tsx  daftar berita admin
src/components/admin/news-form.tsx     form berita
src/lib/seed-data.json              13 berita dan 10 produk awal
```
