# NEXA IoT

Toko komponen IoT dengan situs publik dan panel admin untuk mengelola berita serta produk. Dibuat
sebagai proyek tugas kuliah dengan Next.js App Router, PostgreSQL, Docker, dan deploy Vercel satu
klik.

Situs publik berisi katalog produk, halaman detail produk, daftar berita, halaman baca berita,
formulir kontak, dan formulir langganan. Panel admin hanya bisa dibuka lewat URL langsung, tanpa
tautan dari situs publik.

## Dokumentasi

Dokumentasi teknis, pemetaan ketentuan soal, bukti pengujian, kerangka laporan, dan bahan presentasi
ada di [docs/README.md](docs/README.md).

## Fitur

**Situs publik**

- Beranda dengan hero, kategori produk, solusi per pemakaian, produk pilihan, tentang, berita
  terbaru, langganan, dan kontak.
- Katalog produk dengan filter kategori dan halaman detail berisi spesifikasi.
- Daftar berita dengan filter kategori dan pencarian, halaman baca dengan penghitung kunjungan,
  serta berita terkait.
- Formulir kontak dan langganan yang menyimpan data ke database.
- Halaman 404, metadata halaman, dan `robots.txt` yang menutup jalur admin.

**Panel admin**

- Masuk dengan email dan kata sandi akun admin; sesi cookie httpOnly bertanda tangan HMAC selama
  8 jam.
- Dua peran: **admin** mengelola konten, **superuser** juga mengelola akun admin.
- Ganti kata sandi sendiri lewat menu **Akun saya**.
- Superuser bisa menambah admin, mengubah email dan peran, mengatur ulang kata sandi, dan menghapus
  akun dari panel admin.
- Ringkasan jumlah berita terbit, draf, total bacaan, pesan, dan langganan.
- Daftar berita dengan filter status dan pencarian.
- Membuat, mengubah, menerbitkan, menyimpan sebagai draf, dan menghapus berita.
- Berita yang diterbitkan langsung tampil di situs publik; draf tidak tampil.
- Kelola produk: daftar dengan filter kategori dan pencarian, tambah, ubah, dan hapus.
- Formulir produk berisi harga, stok, kategori, foto, penanda unggulan, urutan tampil, dan
  spesifikasi bebas.
- Daftar pesan masuk dan alamat email pelanggan.

## Stack

| Bagian      | Teknologi                                                        |
| ----------- | ---------------------------------------------------------------- |
| Framework   | Next.js 16.4 (App Router, Server Actions)                         |
| Bahasa      | TypeScript 5.9                                                   |
| UI          | React 19.3 dan Tailwind CSS 4                                    |
| Database    | PostgreSQL, driver `pg` (lokal, Docker, dan Vercel)               |
| Autentikasi | Akun admin (email + scrypt), peran superuser, cookie sesi HMAC    |
| Container   | Docker multi-stage, output Next.js `standalone`                   |
| Deploy      | Vercel dengan tombol deploy satu klik dan database Aiven          |

Tidak ada ORM. Query SQL ditulis langsung di `src/lib`. Satu dialek PostgreSQL dipakai di semua
lingkungan, tanpa fallback SQLite, sehingga perilaku lokal, Docker, dan Vercel sama.

## Struktur sumber

```text
.
├─ db/
│  └─ schema.sql                 Skema PostgreSQL: news, products, messages, subscribers, admins
├─ scripts/
│  ├─ env.mjs                    Pembaca .env.local dan .env untuk skrip CLI
│  ├─ pg.mjs                     Koneksi PostgreSQL untuk skrip CLI
│  ├─ prepare-standalone.mjs     Menyalin aset statis ke output standalone
│  ├─ seed.mjs                   Membuat skema, data contoh, dan superuser
│  ├─ db-check.mjs               Mendiagnosa tabel dan jumlah baris
│  └─ reset.mjs                  Menghapus tabel aplikasi (butuh argumen --ya)
├─ src/
│  ├─ app/
│  │  ├─ (site)/                 Layout dan halaman situs publik
│  │  │  ├─ page.tsx             Beranda
│  │  │  ├─ produk/              Katalog dan detail produk
│  │  │  └─ berita/              Daftar dan detail berita
│  │  ├─ admin/
│  │  │  ├─ (panel)/             Halaman admin yang dilindungi
│  │  │  │  ├─ page.tsx          Ringkasan
│  │  │  │  ├─ berita/           Daftar, tambah, dan ubah berita
│  │  │  │  ├─ produk/           Daftar, tambah, dan ubah produk
│  │  │  │  ├─ akun/             Ganti kata sandi sendiri
│  │  │  │  ├─ kelola-admin/     Kelola akun admin (superuser saja)
│  │  │  │  ├─ pesan/            Pesan masuk
│  │  │  │  └─ langganan/        Daftar email
│  │  │  ├─ masuk/               Halaman masuk admin
│  │  │  ├─ actions.ts           Server action login, CRUD berita, produk, dan admin
│  │  │  └─ layout.tsx           Metadata admin
│  │  ├─ actions.ts              Server action kontak dan langganan
│  │  ├─ globals.css             Token warna, tipografi, komponen dasar
│  │  ├─ layout.tsx              Root layout dan font
│  │  ├─ not-found.tsx
│  │  └─ robots.ts
│  ├─ components/
│  │  ├─ admin/                  Shell admin, form berita/produk/admin, dialog hapus, flash
│  │  ├─ forms/                  Formulir kontak dan langganan
│  │  ├─ article-content.tsx     Perender isi berita (paragraf, subjudul, daftar)
│  │  ├─ brand.tsx
│  │  ├─ icons.tsx
│  │  ├─ news-card.tsx
│  │  ├─ product-card.tsx
│  │  ├─ section-heading.tsx
│  │  ├─ site-footer.tsx
│  │  └─ site-header.tsx
│  └─ lib/
│     ├─ admin-form.ts           Tipe, peran, dan validasi form admin
│     ├─ admins.ts               Query akun admin, autentikasi, dan superuser pertama
│     ├─ auth.ts                 Tanda tangan sesi, requireAdmin, requireSuperuser
│     ├─ db.ts                   Pool PostgreSQL, pemuatan skema, seed, dan bootstrap
│     ├─ format.ts               Format tanggal, rupiah, waktu baca
│     ├─ messages.ts             Query pesan dan langganan
│     ├─ news-form.ts            Tipe dan kategori untuk form berita
│     ├─ news.ts                 Query dan CRUD berita
│     ├─ password.ts             Hash scrypt dan verifikasi kata sandi
│     ├─ product-form.ts         Tipe, kategori, dan status stok produk
│     ├─ products.ts             Query katalog dan CRUD produk
│     ├─ seed-data.json          Data awal 13 berita dan 10 produk
│     ├─ seed.ts                 Seed otomatis saat request pertama
│     └─ slug.ts                 Pembuat slug unik
├─ public/img/                   Gambar hero, artikel, dan produk
├─ Dockerfile
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

## Menjalankan lokal

Prasyarat: Node.js 20.9 atau lebih baru dan database PostgreSQL yang bisa diakses. Proyek
dikembangkan dengan Node 26. Database termudah adalah layanan gratis Aiven, yang dijelaskan di
bagian berikutnya.

```bash
npm install
cp .env.example .env.local
# isi DATABASE_URL di .env.local
npm run db:seed
npm run dev
```

Di PowerShell, gunakan `Copy-Item .env.example .env.local`.

Buka `http://localhost:3000`.

`npm run db:seed` membaca `DATABASE_URL`, membuat kelima tabel dari `db/schema.sql`, lalu mengisi 13
berita dan 10 produk jika tabelnya masih kosong. Superuser pertama dibuat bila belum ada akun admin
sungguhan. Perintah ini aman dijalankan berulang dan tidak menimpa data yang sudah ada.

Periksa isi database:

```bash
npm run db:check
```

Reset data (menghapus tabel di database yang ditunjuk `DATABASE_URL`):

```bash
npm run db:reset -- --ya
npm run db:seed
```

`db:reset` menolak berjalan tanpa `--ya`. Pastikan `DATABASE_URL` menunjuk database yang memang
boleh dihapus, bukan database produksi.

### Variabel lingkungan

Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL`.

| Variabel               | Bawaan                 | Keterangan                                                          |
| ---------------------- | ---------------------- | ------------------------------------------------------------------- |
| `DATABASE_URL`         | kosong                 | Wajib. Connection string PostgreSQL, misalnya Service URI Aiven     |
| `POSTGRES_URL`         | kosong                 | Cadangan bila `DATABASE_URL` tidak diisi                            |
| `ADMIN_EMAIL`          | `superuser@nexa.local` | Email superuser pertama. Dipakai sekali saat tabel admin masih kosong |
| `ADMIN_PASSWORD`       | `nexa-admin` lokal     | Kata sandi superuser pertama. Minimal 10 karakter                   |
| `ADMIN_SESSION_SECRET` | turunan password       | Kunci tanda tangan cookie sesi                                      |
| `PG_POOL_MAX`          | `1`                    | Maksimal koneksi PostgreSQL per instance aplikasi                   |
| `COOKIE_SECURE`        | `false`                | Set `true` jika situs lokal diakses lewat HTTPS                     |

Next.js membaca `.env.local` otomatis. Skrip CLI juga membacanya lewat `scripts/env.mjs`, dengan
urutan prioritas: variabel shell, `.env.local`, lalu `.env`. Nama env berprefix seperti
`NEXA_DATABASE_URL` ikut dikenali; nama tanpa prefix diutamakan.

`ADMIN_EMAIL` dan `ADMIN_PASSWORD` hanya membentuk akun superuser pertama. Setelah akun itu ada,
login memakai data di tabel `admins`, bukan nilai environment. Mengganti `ADMIN_PASSWORD` sesudahnya
tidak mengubah kata sandi yang tersimpan; gunakan menu **Akun saya**.

## Menyiapkan database Aiven

1. Buat akun di [aiven.io](https://aiven.io), lalu **Create service** dan pilih **PostgreSQL**.
   Paket gratis cukup untuk demo dan tugas.
2. Tunggu sampai status service **Running**.
3. Buka **Overview**, klik **Quick connect**, lalu salin **Service URI**. Bentuknya seperti ini:

   ```text
   postgres://avnadmin:<password>@pg-xxxx-nama.f.aivencloud.com:14936/defaultdb?sslmode=require
   ```

4. Tempel URI itu ke `.env.local`:

   ```dotenv
   DATABASE_URL=postgres://avnadmin:password@pg-xxxx-nama.f.aivencloud.com:14936/defaultdb?sslmode=require
   ```

   Salin apa adanya. Bila menyusun URL sendiri dan kata sandi berisi karakter khusus seperti `@`,
   `#`, atau `%`, karakter itu harus di-encode.

5. Buat skema dan data awal:

   ```bash
   npm run db:seed
   npm run db:check
   ```

`db:check` mencetak host, tabel yang ada, dan jumlah baris. Setelah seed, angkanya 13 berita, 10
produk, dan 1 admin. Baris penanda bootstrap tidak ikut dihitung.

Aplikasi menormalkan `sslmode=require` mengikuti perilaku libpq, sehingga sertifikat Aiven bisa
dipakai tanpa memasang CA manual. Host `localhost` tidak dipaksa memakai TLS.

Bila service memakai filter alamat IP, Vercel tidak bisa dipakai dengan daftar IP tetap karena
alamat keluar fungsi Vercel berubah. Untuk demo, longgarkan filter atau matikan pembatasan IP, lalu
andalkan TLS dan kata sandi yang kuat. Jangan pakai database yang sama untuk data sensitif.

### Batas koneksi Aiven

Paket gratis Aiven membatasi `max_connections` ke 20 dan tidak menyediakan PgBouncer. Vercel dapat
membuat banyak instance fungsi, dan setiap instance bisa membuka koneksi sendiri. Bila semua slot
terpakai, halaman gagal dengan pesan:

```text
remaining connection slots are reserved for roles with the SUPERUSER attribute
```

Aplikasi memakai satu koneksi per instance secara default (`PG_POOL_MAX=1`) dan menutup koneksi
menganggur setelah 5 detik. Untuk situs demo dengan lalu lintas kecil, ini biasanya cukup.

Bila error muncul lagi:

1. Buka **PG Studio → SQL editor** di Aiven, lalu periksa koneksi yang menganggur:

   ```sql
   SELECT pid, usename, application_name, client_addr, state,
          now() - state_change AS idle_for
   FROM pg_stat_activity
   WHERE backend_type = 'client backend'
   ORDER BY idle_for DESC;
   ```

2. Hentikan koneksi menganggur selain sesi SQL editor:

   ```sql
   SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity
   WHERE backend_type = 'client backend'
     AND pid <> pg_backend_pid()
     AND state = 'idle'
     AND state_change < now() - interval '30 seconds';
   ```

3. Tutup sesi `psql`, DBeaver, atau panel lain yang tidak dipakai.
4. Redeploy Vercel agar instance lama diganti.

Untuk lalu lintas yang lebih besar, naikkan paket Aiven ke Startup, buat **Connection pool**, lalu
pakai URI PgBouncer dari **Connect → Connection pools** sebagai `DATABASE_URL`. Jangan menaikkan
`PG_POOL_MAX` tanpa pooler karena justru mempercepat habisnya slot.

## Deploy ke Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fhiratazx%2FNEXA-IoT&project-name=nexa-iot&repository-name=nexa-iot&env=DATABASE_URL&env=ADMIN_EMAIL&env=ADMIN_PASSWORD)

Tombol di atas menyalin repositori ke akun GitHub, GitLab, atau Bitbucket, membuat project Vercel,
lalu meminta tiga environment variable:

- `DATABASE_URL`: Service URI Aiven dari langkah sebelumnya.
- `ADMIN_EMAIL`: email superuser pertama.
- `ADMIN_PASSWORD`: kata sandi superuser pertama, minimal 10 karakter.

Aiven bukan database yang dibuat otomatis oleh tombol Vercel. Buat service Aiven lebih dahulu, lalu
tempel URI-nya saat Vercel meminta `DATABASE_URL`. Repositori sumber harus dapat diakses publik agar
Vercel bisa menyalinnya tanpa izin tambahan. Bila repositori masih privat, ubah visibilitasnya atau
impor lewat dashboard Vercel.

Setelah deploy selesai:

- Buka `https://<nama-project>.vercel.app`.
- Masuk admin lewat `https://<nama-project>.vercel.app/admin/masuk`.
- Skema database dibuat otomatis saat permintaan pertama. Jika tabel masih kosong, 13 berita dan 10
  produk awal diisi otomatis. Proses ini idempoten dan tidak menimpa data yang sudah ada.
- Superuser pertama dibuat otomatis dari `ADMIN_EMAIL` + `ADMIN_PASSWORD` saat tabel `admins` masih
  kosong. Setelah itu, akun admin baru hanya dibuat dari panel.
- `ADMIN_SESSION_SECRET` opsional. Bila kosong, kunci sesi diturunkan dari `ADMIN_PASSWORD`. Untuk
  produksi, isi nilainya di dashboard Vercel.
- Setiap perubahan environment variable di Vercel perlu deploy ulang agar terbaca.

Catatan penting untuk Vercel:

- Jangan mengandalkan filesystem Vercel untuk data. Semua data ada di PostgreSQL Aiven.
- `npm run db:seed` di komputer lokal mengubah database yang ditunjuk `.env.local`. Ini database yang
  sama dengan yang dipakai Vercel bila URI-nya sama.
- Bila halaman menampilkan error koneksi, periksa `DATABASE_URL` di **Settings → Environment
  Variables**, lalu redeploy.
- Build Vercel tidak memakai output `standalone`; konfigurasi itu hanya aktif untuk Docker dan
  `npm start` lokal.

## Bukti query untuk UTS

Aiven menyediakan **PG Studio** dengan SQL editor dan penjelajah tabel. Bukti pengerjaan bisa diambil
dari sana tanpa memasang klien database tambahan.

1. Buka service PostgreSQL di Aiven Console.
2. Pilih **SQL editor** di menu kiri.
3. Tempel query, klik **Run**, lalu tangkap layar hasilnya.
4. Pilih **Tables** untuk menunjukkan struktur dan isi tabel.

Query yang bisa dipakai:

```sql
-- 1. Tabel yang dibuat aplikasi
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- 2. Jumlah baris tiap tabel
SELECT 'news' AS tabel, COUNT(*) AS baris FROM news
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'messages', COUNT(*) FROM messages
UNION ALL SELECT 'subscribers', COUNT(*) FROM subscribers
UNION ALL SELECT 'admins', COUNT(*) FROM admins WHERE email NOT LIKE '\_\_%';

-- 3. Lima berita terbit terbaru
SELECT id, title, category, published_at
FROM news
WHERE status = 'published'
ORDER BY published_at DESC NULLS LAST
LIMIT 5;

-- 4. Rekap produk per kategori
SELECT category,
       COUNT(*) AS jumlah_produk,
       MIN(price) AS harga_terendah,
       MAX(price) AS harga_tertinggi
FROM products
GROUP BY category
ORDER BY jumlah_produk DESC, category;

-- 5. Bukti INSERT, UPDATE, dan DELETE dalam satu transaksi
BEGIN;

INSERT INTO news (title, slug, category, excerpt, content, status)
VALUES ('Uji query UTS', 'uji-query-uts', 'Panduan', 'Bukti insert dari SQL editor.', 'Isi uji yang cukup panjang untuk membuktikan insert berjalan.', 'draft')
RETURNING id, title, status;

UPDATE news
SET status = 'published'
WHERE slug = 'uji-query-uts'
RETURNING id, title, status;

DELETE FROM news
WHERE slug = 'uji-query-uts'
RETURNING id, title;

ROLLBACK;
```

Transaksi terakhir berakhir dengan `ROLLBACK`, jadi data uji tidak tertinggal. Bila SQL editor hanya
menampilkan hasil pernyataan terakhir, jalankan blok `INSERT`, `UPDATE`, dan `DELETE` satu per satu,
lalu hapus data uji lewat query `DELETE`.

Dari terminal, bukti yang sama bisa diambil dengan `psql`:

```bash
psql "$DATABASE_URL" -c "SELECT status, COUNT(*) FROM news GROUP BY status;"
```

Di PowerShell:

```powershell
psql $env:DATABASE_URL -c "SELECT status, COUNT(*) FROM news GROUP BY status;"
```

Selain query, `npm run db:check` menjadi bukti bahwa aplikasi benar-benar terhubung ke PostgreSQL dan
tabelnya terisi. Perubahan dari panel admin juga bisa dibuktikan dengan menjalankan query yang sama
sebelum dan sesudah tambah, ubah, atau hapus data.

## Akses admin

- URL masuk lokal: `http://localhost:3000/admin/masuk`
- Akun lokal mengikuti `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env.local`. Contoh di `.env.example`
  memakai `superuser@nexa.local` dengan kata sandi `nexa-admin-lokal`. Bila `ADMIN_PASSWORD` tidak
  diisi di luar Vercel, aplikasi memakai `nexa-admin`.
- Login memakai email dan kata sandi akun yang tersimpan di tabel `admins`.
- Sesi berlaku 8 jam. Setelah itu, masuk ulang.

Tidak ada tautan menuju admin di header, footer, atau halaman publik mana pun. Jalur `/admin` juga
tertutup di `robots.txt`.

Superuser pertama dibuat otomatis dari `ADMIN_EMAIL` + `ADMIN_PASSWORD` saat tabel `admins` masih
kosong. `npm run db:seed` melakukan hal yang sama. Penanda `__bootstrap_superuser` disimpan di tabel
agar akun superuser yang sengaja dihapus tidak dibuat ulang pada permintaan berikutnya. Untuk memulai
dari nol, jalankan `npm run db:reset -- --ya` lalu `npm run db:seed`. Perintah reset menghapus tabel di
database yang ditunjuk `DATABASE_URL`, jadi jangan jalankan pada database produksi yang masih dipakai.

Peran akun:

| Peran       | Kemampuan                                                                 |
| ----------- | ------------------------------------------------------------------------- |
| `admin`     | Berita, produk, pesan, langganan, dan mengganti kata sandi sendiri         |
| `superuser` | Semua kemampuan admin, ditambah membuat, mengubah, dan menghapus akun admin |

Alur kelola akun admin (khusus superuser):

1. Masuk sebagai superuser, buka **Kelola admin** di grup menu Akses.
2. **Tambah admin** mengisi email, nama tampilan, peran, dan kata sandi awal (minimal 10 karakter).
3. **Ubah** mengganti email, nama, atau peran. Email harus unik dan tidak peka huruf besar/kecil.
4. **Atur ulang kata sandi** di tiap baris langsung mengakhiri sesi akun itu di semua perangkat.
5. **Hapus** membuka dialog konfirmasi.

Pengaman yang berlaku di server, bukan hanya di tampilan:

- Semua server action kelola admin memanggil `requireSuperuser()`, sehingga admin biasa yang memanggil
  action langsung tetap ditolak.
- Superuser tidak bisa mengubah peran akunnya sendiri.
- Superuser terakhir tidak bisa diturunkan perannya atau dihapus.
- Akun tidak bisa menghapus dirinya sendiri.
- Kata sandi disimpan sebagai hash scrypt, bukan teks biasa.

Setiap akun bisa mengganti kata sandinya di **Akun saya** dengan memasukkan kata sandi lama. Sesi
dari perangkat lain yang memakai akun itu ikut berakhir.

Alur CRUD berita:

1. Masuk lewat `/admin/masuk`.
2. Buka **Berita** untuk melihat 13 catatan awal (12 terbit, 1 draf).
3. **Tulis berita** untuk membuat catatan baru. Isi judul, ringkasan, isi, kategori, status, dan
   gambar bila perlu.
4. Klik judul atau **Ubah** untuk menyunting. Perubahan pada berita terbit langsung terlihat di
   `/berita`.
5. **Hapus** membuka dialog konfirmasi sebelum data dihapus permanen.

Isi berita memakai teks sederhana: pisahkan paragraf dengan baris kosong, awali subjudul dengan
`## `, dan awali daftar dengan `- `.

Alur kelola produk:

1. Buka **Produk** untuk melihat 10 produk awal beserta harga dan status stok.
2. **Tambah produk** untuk membuat produk baru. Harga diisi angka rupiah tanpa titik, misalnya
   `385000`. Spesifikasi ditulis sebagai pasangan nama dan nilai, maksimal 12 baris.
3. Produk langsung tampil di `/produk` setelah disimpan, dan di bagian produk unggulan beranda bila
   ditandai unggulan.
4. **Hapus** membuka dialog konfirmasi sebelum produk dihapus permanen.

## Rute

| Rute                    | Akses   | Isi                                  |
| ----------------------- | ------- | ------------------------------------ |
| `/`                     | Publik  | Beranda, katalog pilihan, kontak     |
| `/produk`               | Publik  | Katalog dan filter kategori          |
| `/produk/[slug]`        | Publik  | Detail produk dan spesifikasi        |
| `/berita`               | Publik  | Daftar berita, filter, pencarian     |
| `/berita/[slug]`        | Publik  | Isi berita dan berita terkait        |
| `/admin/masuk`          | Publik  | Formulir masuk admin                 |
| `/admin`                | Admin   | Ringkasan                            |
| `/admin/berita`         | Admin   | Daftar dan filter berita             |
| `/admin/berita/baru`    | Admin   | Formulir berita baru                 |
| `/admin/berita/[id]`    | Admin   | Formulir ubah berita                 |
| `/admin/produk`         | Admin   | Daftar, filter, dan cari produk      |
| `/admin/produk/baru`    | Admin   | Formulir produk baru                 |
| `/admin/produk/[id]`    | Admin   | Formulir ubah produk                 |
| `/admin/akun`           | Admin   | Ganti kata sandi sendiri             |
| `/admin/kelola-admin`   | Superuser | Daftar dan kelola akun admin       |
| `/admin/kelola-admin/baru` | Superuser | Formulir tambah admin           |
| `/admin/kelola-admin/[id]` | Superuser | Formulir ubah admin             |
| `/admin/pesan`          | Admin   | Pesan dari formulir kontak           |
| `/admin/langganan`      | Admin   | Email dari formulir langganan        |

Semua halaman admin selain `/admin/masuk` dilindungi di
`src/app/admin/(panel)/layout.tsx` melalui `requireAdmin()`. Halaman kelola admin menambahkan
`requireSuperuser()`, dan action kelola admin memeriksa hal yang sama sebelum menulis ke database.

## Database

Aplikasi memakai PostgreSQL di semua lingkungan. `src/lib/db.ts` membuat satu `pg.Pool` yang di-cache
per proses (default 1 koneksi, maksimal 5 lewat `PG_POOL_MAX`), menormalkan nilai `timestamptz`
menjadi string ISO, lalu menyiapkan database pada koneksi pertama.

Lima tabel didefinisikan di `db/schema.sql`:

- `news`: judul, slug unik, kategori, ringkasan, isi, gambar, penulis, status (`published` atau
  `draft`), unggulan, jumlah baca, dan waktu dibuat, diubah, serta diterbitkan.
- `products`: nama, slug, kategori, ringkasan, deskripsi, harga, stok, gambar, spesifikasi JSON,
  unggulan, dan urutan tampil.
- `messages`: nama, email, topik, isi pesan, dan waktu masuk.
- `subscribers`: email unik dan waktu pendaftaran.
- `admins`: email unik (tidak peka huruf besar/kecil), nama, hash kata sandi scrypt, peran
  (`superuser` atau `admin`), `session_version`, waktu dibuat, dan waktu terakhir masuk.

Query berita berada di `src/lib/news.ts`: `listNews`, `getNewsBySlug`, `createNews`, `updateNews`,
dan `deleteNews`. Halaman publik hanya membaca status `published`; panel admin membaca semua status.
Pencarian memakai `ILIKE`. Slug dibuat dari judul dan diberi akhiran angka bila sudah dipakai.

Data berita dan produk dikelola lewat panel admin. Halaman publik hanya membaca tabel `products`,
sehingga perubahan produk langsung terlihat di katalog.

Kata sandi akun di-hash dengan `scrypt` dari modul bawaan `node:crypto`, dengan salt acak per akun.
Cookie sesi menyimpan id admin dan `session_version` di balik tanda tangan HMAC. Menaikkan
`session_version` saat kata sandi direset membuat semua sesi lama akun itu tidak sah lagi.

Saat koneksi pertama, aplikasi menjalankan `db/schema.sql`, mengisi data awal hanya jika tabel `news`
atau `products` masih kosong, dan membuat superuser pertama dari environment bila tabel `admins`
kosong. Setiap insert data awal berita dan produk memakai `ON CONFLICT (slug) DO NOTHING`, sehingga
aman bila beberapa permintaan pertama berjalan bersamaan. Pendaftaran email memakai
`ON CONFLICT DO NOTHING RETURNING id`, sehingga alamat yang sudah ada tidak membuat duplikat.

## Docker

Prasyarat: Docker Desktop atau Docker Engine dengan Compose, serta database PostgreSQL yang bisa
diakses dari kontainer. Kontainer tidak menyimpan database di dalam image atau volume.

```bash
cp .env.example .env
# isi DATABASE_URL di .env
docker compose up --build
```

Di PowerShell, gunakan `Copy-Item .env.example .env`.

Buka `http://localhost:3000`. Compose membaca `.env` dan meneruskan `DATABASE_URL`,
`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, dan `COOKIE_SECURE` ke kontainer. Bila
`DATABASE_URL` kosong, Compose berhenti dengan pesan yang menjelaskan variabel yang kurang.

Data tetap ada setelah kontainer dihentikan atau dibangun ulang karena tersimpan di PostgreSQL.
Menghentikan kontainer tidak menghapus data. Untuk mereset database, jalankan dari folder proyek:

```bash
npm run db:reset -- --ya
npm run db:seed
```

Nilai bawaan bisa diganti lewat `.env`:

```dotenv
ADMIN_EMAIL=superuser@nexa.local
ADMIN_PASSWORD=ganti-kata-sandi-ini
ADMIN_SESSION_SECRET=ganti-dengan-string-acak-yang-panjang
DATABASE_URL=postgres://avnadmin:password@host:port/defaultdb?sslmode=require
PG_POOL_MAX=1
COOKIE_SECURE=false
```

Superuser dibuat sekali saat tabel `admins` masih kosong. Untuk memakai akun lain, tambahkan lewat
panel atau reset database.

Hentikan kontainer:

```bash
docker compose down
```

Dockerfile memakai tiga tahap: instalasi dependency, build Next.js, lalu runtime Node Alpine dengan
output `standalone`. Build membutuhkan koneksi internet untuk mengunduh dependency dan font.

## Perintah npm

| Perintah           | Fungsi                                                   |
| ------------------ | -------------------------------------------------------- |
| `npm run dev`      | Server pengembangan di port 3000                         |
| `npm run build`    | Build produksi dan menyiapkan output standalone          |
| `npm start`        | Menjalankan `standalone/server.js` hasil build           |
| `npm run lint`     | Menjalankan ESLint                                       |
| `npm run db:seed`  | Membuat skema dan mengisi data contoh bila kosong        |
| `npm run db:check` | Menampilkan tabel dan jumlah baris di database tujuan    |
| `npm run db:reset` | Menghapus tabel aplikasi; wajib dengan `-- --ya`         |

## Catatan demo

- Ini bukan toko dengan pembayaran. Tidak ada keranjang, checkout, atau pengiriman.
- Harga, stok, dan jam layanan adalah data contoh. Produk hasil seed tetap memakai foto dari
  `public/img/produk`; produk baru bisa memakai path gambar yang sama atau URL https.
- Kontak resmi demo: `nexa@hiratazx.dev`, Denpasar, Bali.
- Semua tanggal dan waktu ditampilkan dalam WITA (`Asia/Makassar`, UTC+8), termasuk input tanggal
  terbit di panel admin.
- Formulir kontak dan langganan hanya menyimpan data ke database. Tidak ada email notifikasi.
- Autentikasi admin memakai akun email dan kata sandi per pengguna dengan peran superuser dan admin.
  Tetap belum ada rate limit login, verifikasi email, dan alur lupa kata sandi mandiri; pemulihan
  dilakukan superuser. Jangan pakai untuk produksi tanpa penguatan itu.
- Situs memakai `force-dynamic` pada halaman yang membaca database, sehingga perubahan admin
  langsung terlihat saat halaman dimuat ulang.

## Kredit gambar

Foto suasana dan artikel berasal dari [Unsplash](https://unsplash.com/license). Foto produk berasal
dari Wikimedia Commons. Gambar diperkecil dan sebagian dipotong untuk kebutuhan tampilan; versi
modifikasi mengikuti lisensi aslinya.

**Unsplash**

| File                          | Sumber                                                        |
| ----------------------------- | ------------------------------------------------------------- |
| `hero-bengkel.jpg`            | https://images.unsplash.com/photo-1581092921461-eab62e97a780   |
| `tentang-breadboard.jpg`      | https://images.unsplash.com/photo-1517420704952-d9f39e95b43e   |
| `artikel-circuit.jpg`         | https://images.unsplash.com/photo-1518770660439-4636190af475   |
| `artikel-cpu.jpg`             | https://images.unsplash.com/photo-1555617981-dac3880eac6e     |
| `produk/arduino-uno.jpg`      | https://images.unsplash.com/photo-1553406830-ef2513450d76     |

**Wikimedia Commons**

| File                         | Pembuat            | Lisensi      | Sumber                                                                 |
| ---------------------------- | ------------------ | ------------ | ---------------------------------------------------------------------- |
| `produk/starter-esp32.jpg`   | Popolon            | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:ESP32-C3_RISC-V_NodeMCU_board.jpg |
| `produk/raspberry-pi-4.jpg`  | Laserlicht         | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Raspberry_Pi_4_Model_B_-_Top.jpg |
| `produk/dht22.jpg`           | Suyash Dwivedi     | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:AM2302_(DHT22)_digital_temperature_and_humidity_sensor_module.jpg |
| `produk/bme280.jpg`          | Laserlicht         | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:BME280.jpg                     |
| `produk/soil-moisture.jpg`   | Christianjhart1    | CC0          | https://commons.wikimedia.org/wiki/File:272_soilmoisture.JPG           |
| `produk/lora-gateway.jpg`    | Fabian Horst       | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:2018-08-15_-_DIY_LoRaWAN_Gateway_(1).jpg |
| `produk/smart-plug.jpg`      | Sokolikmawwer0     | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Smart_plug_adapter_front_view_with_power_button.jpg |
| `produk/rfid-rc522.jpg`      | Giacomo Alessandroni | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:RFID-RC522_photo.jpg           |
| `produk/pico-w.jpg`          | Phiarc             | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Raspberry_Pi_Pico_oblique.jpg   |

Foto `pico-w.jpg` menampilkan Raspberry Pi Pico, bukan Pico W; dipakai sebagai ilustrasi.
