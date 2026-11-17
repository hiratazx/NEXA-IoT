# Database dan Tipe Data

Database memakai PostgreSQL. Skema ada di `db/schema.sql` dan dijalankan otomatis saat koneksi
pertama. Ada lima tabel: `news`, `products`, `messages`, `subscribers`, dan `admins`.

## Tipe data yang dipakai

Aplikasi hanya memakai empat tipe kolom PostgreSQL:

| Tipe PostgreSQL | Arti | Contoh kolom | Tipe TypeScript |
| --- | --- | --- | --- |
| `integer` | bilangan bulat 32 bit | `id`, `views`, `price`, `sort_order` | `number` |
| `text` | teks tanpa batas panjang | `title`, `slug`, `content`, `email` | `string` |
| `boolean` | benar atau salah | `featured` | `boolean` |
| `timestamptz` | waktu dengan zona waktu | `created_at`, `published_at` | `string` ISO atau `null` |

Tidak ada kolom `numeric`, `decimal`, `json`, `jsonb`, `varchar`, atau `serial`. Harga memakai
`integer` karena rupiah tidak memakai pecahan. Spesifikasi produk disimpan sebagai `text` berisi
JSON, lalu diubah menjadi objek di TypeScript.

## Tabel `news`

Menyimpan artikel yang dikelola admin.

| Kolom | Tipe | Aturan | Keterangan |
| --- | --- | --- | --- |
| `id` | `integer` | identity, primary key | nomor unik berita |
| `title` | `text` | not null | judul, divalidasi 6 sampai 140 karakter |
| `slug` | `text` | not null, unique | alamat URL, dibuat dari judul |
| `category` | `text` | not null | salah satu dari lima kategori |
| `excerpt` | `text` | not null | ringkasan, divalidasi 20 sampai 320 karakter |
| `content` | `text` | not null | isi artikel, minimal 40 karakter |
| `image` | `text` | not null, default `''` | path lokal atau URL https |
| `author` | `text` | not null, default `'Tim NEXA'` | nama penulis |
| `status` | `text` | not null, default `'published'`, check `published` atau `draft` | status terbit |
| `featured` | `boolean` | not null, default `false` | berita pilihan |
| `views` | `integer` | not null, default `0` | jumlah kunjungan halaman detail |
| `created_at` | `timestamptz` | not null, default `now()` | waktu dibuat |
| `updated_at` | `timestamptz` | not null, default `now()` | waktu terakhir diubah, diisi aplikasi |
| `published_at` | `timestamptz` | boleh null | waktu terbit, null saat draf |

Indeks:

- `idx_news_status_date` pada `(status, published_at DESC)`, dipakai saat memfilter berita terbit
  dan mengurutkan yang terbaru.
- `idx_news_category` pada `(category)`, dipakai saat filter kategori.

## Tabel `products`

Menyimpan katalog produk.

| Kolom | Tipe | Aturan | Keterangan |
| --- | --- | --- | --- |
| `id` | `integer` | identity, primary key | nomor unik produk |
| `name` | `text` | not null | nama produk, divalidasi 3 sampai 120 karakter |
| `slug` | `text` | not null, unique | alamat URL produk |
| `category` | `text` | not null | salah satu dari empat kategori |
| `summary` | `text` | not null | ringkasan, divalidasi 20 sampai 240 karakter |
| `description` | `text` | not null | deskripsi, minimal 40 karakter |
| `price` | `integer` | not null | harga rupiah, minimal 0 |
| `stock` | `text` | not null, default `'Tersedia'`, check `Tersedia`, `Pre-order`, atau `Habis` | status stok |
| `image` | `text` | not null, default `''` | path gambar |
| `specs` | `text` | not null, default `'{}'` | objek JSON sebagai teks |
| `featured` | `boolean` | not null, default `false` | tampil di produk pilihan beranda |
| `sort_order` | `integer` | not null, default `0` | urutan tampil, kecil lebih dulu |
| `created_at` | `timestamptz` | not null, default `now()` | waktu dibuat |

Indeks `idx_products_category` pada `(category)` mempercepat filter kategori.

Contoh isi `specs`:

```json
{"Tegangan kerja":"3.3V","Antarmuka":"I2C","Suhu kerja":"-40 sampai 85 C"}
```

Di database nilainya adalah teks JSON. `mapProduct()` memanggil `JSON.parse` di dalam `try/catch`.
Kalau isinya rusak, produk tetap tampil dengan spesifikasi kosong, bukan membuat halaman error.
Validasi form memastikan setiap baris punya nama dan nilai, tidak ada nama ganda, dan jumlahnya
maksimal 12.

Mengapa `text`, bukan `jsonb`:

- struktur spesifikasi bebas dan hanya dibaca sebagai pasangan nama-nilai,
- aplikasi tidak pernah mencari atau memfilter di dalam spesifikasi,
- pemetaan jadi lebih sederhana untuk tugas ini.

Kekurangannya, database tidak bisa memvalidasi bentuk JSON dan query seperti `specs->>'Tegangan'`
tidak tersedia. Kalau nanti spesifikasi perlu difilter, kolom ini sebaiknya diubah menjadi `jsonb`.

## Tabel `messages`

Menyimpan pesan dari formulir kontak.

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `integer` | identity, primary key |
| `name` | `text` | not null |
| `email` | `text` | not null |
| `topic` | `text` | not null |
| `message` | `text` | not null |
| `created_at` | `timestamptz` | not null, default `now()` |

Pesan hanya bisa dibuat dari halaman publik dan dibaca dari panel admin. Tidak ada fitur balas
email.

## Tabel `subscribers`

Menyimpan alamat email pendaftar.

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `integer` | identity, primary key |
| `email` | `text` | not null |
| `created_at` | `timestamptz` | not null, default `now()` |

Ada indeks unik `idx_subscribers_email_lower` pada `lower(email)`. Artinya `Budi@Example.com` dan
`budi@example.com` dianggap alamat yang sama. Pendaftaran memakai
`ON CONFLICT DO NOTHING RETURNING id`, sehingga email ganda tidak membuat baris baru.

## Tabel `admins`

Menyimpan akun yang bisa masuk ke panel.

| Kolom | Tipe | Aturan | Keterangan |
| --- | --- | --- | --- |
| `id` | `integer` | identity, primary key | nomor akun |
| `email` | `text` | not null | email login |
| `name` | `text` | not null, default `''` | nama tampilan |
| `password_hash` | `text` | not null | format `scrypt$salt$hash` |
| `role` | `text` | not null, default `'admin'`, check `superuser` atau `admin` | peran |
| `session_version` | `integer` | not null, default `1` | dinaikkan saat kata sandi direset |
| `created_at` | `timestamptz` | not null, default `now()` | waktu dibuat |
| `last_login_at` | `timestamptz` | boleh null | waktu login terakhir |

Indeks unik `idx_admins_email_lower` pada `lower(email)` membuat email admin tidak peka huruf
besar/kecil.

Kata sandi tidak pernah disimpan sebagai teks biasa. `hashPassword()` memakai scrypt dengan
`N=16384`, `r=8`, `p=1`, salt 16 byte, dan hash 64 byte. Verifikasi memakai `timingSafeEqual`.
Penanda bootstrap `__bootstrap_superuser` juga disimpan di tabel ini, tetapi tidak dihitung sebagai
akun sungguhan oleh `listAdmins()` dan `db-check.mjs`.

## ERD

Tidak ada foreign key di skema ini. Hubungan antar tabel bersifat logis, bukan relasional ketat.

```text
+------------------------------+          +------------------------------+
| news                         |          | products                     |
+------------------------------+          +------------------------------+
| id            integer PK     |          | id            integer PK     |
| title         text           |          | name          text           |
| slug          text UNIQUE    |          | slug          text UNIQUE    |
| category      text           |          | category      text           |
| excerpt       text           |          | summary       text           |
| content       text           |          | description   text           |
| image         text           |          | price         integer        |
| author        text           |          | stock         text CHECK     |
| status        text CHECK     |          | image         text           |
| featured      boolean        |          | specs         text (JSON)    |
| views         integer        |          | featured      boolean        |
| created_at    timestamptz    |          | sort_order    integer        |
| updated_at    timestamptz    |          | created_at    timestamptz    |
| published_at  timestamptz    |          +------------------------------+
+------------------------------+
        |                                          |
        | category dipilih dari konstanta           | category dipilih dari konstanta
        v                                          v
  NEWS_CATEGORIES                            PRODUCT_CATEGORIES
  (5 nilai, bukan tabel)                     (4 nilai, bukan tabel)

+------------------------------+   +------------------------------+   +------------------------------+
| messages                     |   | subscribers                  |   | admins                       |
+------------------------------+   +------------------------------+   +------------------------------+
| id            integer PK     |   | id            integer PK     |   | id            integer PK     |
| name          text           |   | email         text           |   | email         text           |
| email         text           |   | created_at    timestamptz    |   | name          text           |
| topic         text           |   +------------------------------+   | password_hash text           |
| message       text           |                                      | role          text CHECK     |
| created_at    timestamptz    |                                      | session_version integer      |
+------------------------------+                                      | created_at    timestamptz    |
                                                                      | last_login_at timestamptz    |
                                                                      +------------------------------+
```

Kategori sengaja tidak dibuat sebagai tabel terpisah. Nilainya dijaga oleh `CHECK` di database dan
konstanta TypeScript di aplikasi. Untuk skala tugas ini, cara itu lebih sederhana. Kalau kategori
perlu ditambah lewat panel, barulah tabel kategori dan foreign key diperlukan.

## DDL lengkap

```sql
CREATE TABLE IF NOT EXISTS news (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  excerpt text NOT NULL,
  content text NOT NULL,
  image text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT 'Tim NEXA',
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  featured boolean NOT NULL DEFAULT false,
  views integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_news_status_date ON news (status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_news_category ON news (category);

CREATE TABLE IF NOT EXISTS products (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  summary text NOT NULL,
  description text NOT NULL,
  price integer NOT NULL,
  stock text NOT NULL DEFAULT 'Tersedia' CHECK (stock IN ('Tersedia', 'Pre-order', 'Habis')),
  image text NOT NULL DEFAULT '',
  specs text NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);

CREATE TABLE IF NOT EXISTS messages (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  topic text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscribers (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_subscribers_email_lower ON subscribers (lower(email));

CREATE TABLE IF NOT EXISTS admins (
  id integer GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  email text NOT NULL,
  name text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('superuser', 'admin')),
  session_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admins_email_lower ON admins (lower(email));
```

## Isi data awal

| Tabel | Jumlah | Rincian |
| --- | --- | --- |
| `news` | 13 | 12 terbit, 1 draf |
| `products` | 10 | 9 stok Tersedia, 1 Pre-order |
| `messages` | 0 | diisi dari formulir kontak |
| `subscribers` | 0 | diisi dari formulir langganan |
| `admins` | 1 | superuser dari environment, penanda bootstrap tidak dihitung |

Rincian kategori berita:

| Kategori | Semua status | Terbit |
| --- | --- | --- |
| Panduan | 3 | 3 |
| Proyek | 3 | 3 |
| Sensor | 1 | 1 |
| Jaringan | 3 | 3 |
| Catatan Bengkel | 3 | 2 |
| Total | 13 | 12 |

Rincian kategori produk:

| Kategori | Jumlah |
| --- | --- |
| Edukasi & Maker | 4 |
| Rumah & Gedung | 3 |
| Pertanian | 2 |
| Industri | 1 |

Harga produk awal berkisar dari Rp45.000 sampai Rp1.850.000. Empat produk ditandai unggulan dan
empat berita ditandai unggulan.

## Pemetaan ke TypeScript

Contoh tipe berita:

```ts
export type NewsStatus = "published" | "draft";

export type News = {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  status: NewsStatus;
  featured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};
```

Nama kolom database memakai `snake_case`, sedangkan objek aplikasi memakai `camelCase`. Perubahan
itu dilakukan di `mapNews()`, `mapProduct()`, dan `mapAdmin()`. Halaman tidak pernah membaca
`row.published_at` secara langsung.

`timestamptz` dari driver `pg` adalah objek `Date`. `normalizeRow()` mengubahnya menjadi string ISO
agar bisa langsung dikirim ke React Server Component. Waktu ditampilkan dalam WITA
(`Asia/Makassar`, UTC+8) lewat `formatDate()` di `src/lib/format.ts`.
