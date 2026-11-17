# NEXA IoT

Toko komponen IoT dengan situs publik dan panel admin untuk mengelola berita. Dibuat sebagai
proyek tugas kuliah dengan Next.js App Router, SQLite, Docker, dan dukungan deploy Vercel lewat
Turso Cloud.

Situs publik berisi katalog produk, halaman detail produk, daftar berita, halaman baca berita,
formulir kontak, dan formulir langganan. Panel admin hanya bisa dibuka lewat URL langsung, tanpa
tautan dari situs publik.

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

- Masuk dengan kata sandi, sesi cookie httpOnly bertanda tangan HMAC selama 8 jam.
- Ringkasan jumlah berita terbit, draf, total bacaan, pesan, dan langganan.
- Daftar berita dengan filter status dan pencarian.
- Membuat, mengubah, menerbitkan, menyimpan sebagai draf, dan menghapus berita.
- Berita yang diterbitkan langsung tampil di situs publik; draf tidak tampil.
- Kelola produk: daftar dengan filter kategori dan pencarian, tambah, ubah, dan hapus.
- Formulir produk berisi harga, stok, kategori, foto, penanda unggulan, urutan tampil, dan
  spesifikasi bebas.
- Daftar pesan masuk dan alamat email pelanggan.

## Stack

| Bagian      | Teknologi                                              |
| ----------- | ------------------------------------------------------ |
| Framework   | Next.js 16.4 (App Router, Server Actions)               |
| Bahasa      | TypeScript 5.9                                         |
| UI          | React 19.3 dan Tailwind CSS 4                          |
| Database    | `node:sqlite` lokal dan Turso Cloud (libSQL) di Vercel |
| Autentikasi | Kata sandi admin dan cookie sesi HMAC                  |
| Container   | Docker multi-stage, output Next.js `standalone`         |
| Deploy      | Vercel dengan integrasi Turso Cloud satu klik           |

Tidak ada ORM. Query SQL ditulis langsung di `src/lib`. Mode lokal memakai file SQLite, sedangkan
Vercel memakai database Turso karena filesystem fungsi Vercel tidak persisten.

## Struktur sumber

```text
.
├─ db/
│  └─ schema.sql                 Skema tabel news, products, messages, subscribers
├─ scripts/
│  ├─ seed.mjs                   Mengisi data contoh lokal jika tabel masih kosong
│  └─ reset.mjs                  Menghapus file database lokal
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
│  │  │  │  ├─ pesan/            Pesan masuk
│  │  │  │  └─ langganan/        Daftar email
│  │  │  ├─ masuk/               Halaman masuk admin
│  │  │  ├─ actions.ts           Server action login, CRUD berita, dan CRUD produk
│  │  │  └─ layout.tsx           Metadata admin
│  │  ├─ actions.ts              Server action kontak dan langganan
│  │  ├─ globals.css             Token warna, tipografi, komponen dasar
│  │  ├─ layout.tsx              Root layout dan font
│  │  ├─ not-found.tsx
│  │  └─ robots.ts
│  ├─ components/
│  │  ├─ admin/                  Shell admin, form berita dan produk, dialog hapus, flash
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
│     ├─ auth.ts                 Cek kata sandi, tanda tangan sesi, requireAdmin
│     ├─ db.ts                   Koneksi SQLite dan pemuatan skema
│     ├─ format.ts               Format tanggal, rupiah, waktu baca
│     ├─ messages.ts             Query pesan dan langganan
│     ├─ news-form.ts            Tipe dan kategori untuk form berita
│     ├─ news.ts                 Query dan CRUD berita
│     ├─ product-form.ts         Tipe, kategori, dan status stok produk
│     ├─ products.ts             Query katalog dan CRUD produk
│     ├─ seed-data.json          Data awal 13 berita dan 10 produk
│     ├─ seed.ts                 Seed otomatis untuk database Turso
│     └─ slug.ts                 Pembuat slug unik
├─ public/img/                   Gambar hero, artikel, dan produk
├─ Dockerfile
├─ docker-compose.yml
├─ .env.example
└─ README.md
```

## Menjalankan lokal

Prasyarat: Node.js 24 atau lebih baru, karena proyek memakai `node:sqlite`. Proyek dikembangkan
dengan Node 26 dan Docker memakai Node 24.

```bash
npm install
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`.

`npm run db:seed` membuat `data/nexa.db`, memuat `db/schema.sql`, lalu mengisi 13 berita dan
10 produk jika tabelnya masih kosong. Perintah ini aman dijalankan berulang.

Reset data lokal:

```bash
npm run db:reset
npm run db:seed
```

### Variabel lingkungan

Salin `.env.example` menjadi `.env.local` bila ingin mengganti nilai bawaan.

| Variabel               | Bawaan             | Keterangan                                                    |
| ---------------------- | ------------------ | ------------------------------------------------------------- |
| `ADMIN_PASSWORD`       | `nexa-admin` lokal | Kata sandi admin. Wajib diisi saat deploy Vercel              |
| `ADMIN_SESSION_SECRET` | turunan password   | Kunci tanda tangan cookie sesi                                |
| `DATABASE_PATH`        | `./data/nexa.db`   | Lokasi file SQLite lokal                                      |
| `TURSO_DATABASE_URL`   | kosong             | URL database Turso. Diisi otomatis oleh integrasi Marketplace  |
| `TURSO_AUTH_TOKEN`     | kosong             | Token Turso. Diisi otomatis oleh integrasi Marketplace         |
| `COOKIE_SECURE`        | `false`            | Set `true` jika situs lokal diakses lewat HTTPS               |

Next.js membaca `.env.local` otomatis. Skrip seed tidak membaca `.env.local`; bila `DATABASE_PATH`
diganti, jalankan skrip dengan variabel yang sama di shell, misalnya
`node --env-file=.env.local scripts/seed.mjs`.

Bila `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` diisi, aplikasi memakai Turso dan mengabaikan
`DATABASE_PATH`. Tanpa keduanya, aplikasi memakai file SQLite lokal.

## Deploy ke Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fhiratazx%2FNEXA-IoT&project-name=nexa-iot&repository-name=nexa-iot&env=ADMIN_PASSWORD&products=%5B%7B%22type%22%3A%22integration%22%2C%22protocol%22%3A%22storage%22%2C%22productSlug%22%3A%22database%22%2C%22integrationSlug%22%3A%22tursocloud%22%7D%5D)

Tombol di atas melakukan tiga hal dalam satu alur:

1. Menyalin repositori ke akun GitHub, GitLab, atau Bitbucket.
2. Membuat project Vercel dan database Turso Cloud lewat Vercel Marketplace.
3. Menyuntikkan `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` ke project.

Saat diminta, isi `ADMIN_PASSWORD` dengan kata sandi pilihan. Vercel juga bisa meminta konfirmasi
integrasi Turso Cloud sebelum project dibuat. Repositori sumber harus dapat diakses publik agar
Vercel bisa menyalinnya tanpa izin tambahan.

Setelah deploy selesai:

- Buka `https://<nama-project>.vercel.app`.
- Masuk admin lewat `https://<nama-project>.vercel.app/admin/masuk`.
- Skema database dibuat otomatis saat permintaan pertama. Jika tabel masih kosong, 13 berita dan
  10 produk awal diisi otomatis. Proses ini idempoten dan tidak menimpa data yang sudah ada.
- `ADMIN_SESSION_SECRET` opsional. Bila kosong, kunci sesi diturunkan dari `ADMIN_PASSWORD`.

Catatan penting untuk Vercel:

- Jangan mengandalkan filesystem Vercel untuk data. Tanpa integrasi Turso, data akan hilang antar
  deployment karena fungsi berjalan di lingkungan tanpa penyimpanan permanen.
- `npm run db:seed` hanya untuk database lokal. Seed Turso berjalan otomatis dari aplikasi.
- Bila database Turso dihapus atau dicabut dari project, hubungkan ulang lewat dashboard Vercel
  atau deploy ulang dengan tombol di atas.
- Build Vercel tidak memakai output `standalone`; konfigurasi itu hanya aktif untuk Docker dan
  `npm start` lokal.

### Buka database Turso di DBeaver

DBeaver punya driver libSQL dari dbeaver sendiri, `com.dbeaver.jdbc.driver.libsql`. Driver ini
bicara lewat HTTP API Turso, jadi tidak perlu membuka port apa pun.

1. Ambil kredensial. Buka **Vercel → project → Storage**, pilih database Turso, lalu salin
   `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` dari tab berisi environment variable project.
   Alternatifnya, ambil dari **Vercel → Settings → Environment Variables** dan pakai tombol
   *Reveal* pada `TURSO_AUTH_TOKEN`.
2. Di DBeaver, buat koneksi baru dan pilih tipe **LibSQL** (kategori *SQL*).
3. Isi **Host**: host dari URL, misalnya `nexa-iot-ahmadsalman.turso.io`. Buang awalan `libsql://`
   atau `https://`.
4. Isi **Username** dengan nilai apa pun (tidak dipakai), dan **Password** dengan token dari
   `TURSO_AUTH_TOKEN`.
5. Buka **Driver properties**, tambahkan properti `useHTTPS` bernilai `true` (default `false`).
6. Test Connection, lalu sambungkan.

Bila koneksi gagal, coba bentuk URL manual `jdbc:dbeaver:libsql:https://<host-turso>` sebelum
mengisi host. Bentuk `libsql://` dan `jdbc:dbeaver:libsql:libsql://...` sering ditolak karena
driver hanya menerima `http` atau `https`.

Catatan:

- Driver libSQL tidak mendukung nama database sendiri (tenancy). Gunakan satu host Turso per
  koneksi; bentuk host dengan path database akan gagal.
- Token dari tab Storage bisa berupa token yang sengaja tidak lengkap. Ambil token lengkap dari
  Environment Variables, atau buat token baru di dashboard Turso Cloud.
- Database hasil integrasi Vercel umumnya bisa dibuka di dashboard Turso Cloud setelah login dengan
  akun Turso yang tertaut. Token baru yang aman untuk dibaca bisa dibuat di sana.
- Token memberi akses baca dan tulis. Jangan menaruhnya di repo, tangkapan layar, atau chat publik.
  Kalau token bocor, hapus lewat dashboard Turso lalu buat yang baru.
- DBeaver hanya untuk memeriksa data. Aplikasi tetap membuat skema dan seed sendiri.

## Akses admin

- URL masuk: `http://localhost:3000/admin/masuk`
- Kata sandi bawaan: `nexa-admin`
- Sesi berlaku 8 jam. Setelah itu, masuk ulang.

Tidak ada tautan menuju admin di header, footer, atau halaman publik mana pun. Jalur `/admin` juga
tertutup di `robots.txt`. Ganti `ADMIN_PASSWORD` dan `ADMIN_SESSION_SECRET` sebelum dipakai di luar
demo lokal.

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
| `/admin/pesan`          | Admin   | Pesan dari formulir kontak           |
| `/admin/langganan`      | Admin   | Email dari formulir langganan        |

Semua halaman admin selain `/admin/masuk` dilindungi di
`src/app/admin/(panel)/layout.tsx` melalui `requireAdmin()`.

## Database

Ada dua mode koneksi yang dipilih otomatis dari environment:

- **Lokal dan Docker:** file SQLite di `data/nexa.db` lewat modul bawaan Node.js `node:sqlite`.
- **Vercel:** Turso Cloud (libSQL) lewat `@libsql/client` dan kredensial dari integrasi Marketplace.

Keduanya memakai `db/schema.sql` dan query SQL yang sama. Empat tabel didefinisikan di
`db/schema.sql`:

- `news`: judul, slug unik, kategori, ringkasan, isi, gambar, penulis, status (`published` atau
  `draft`), unggulan, jumlah baca, dan waktu dibuat, diubah, serta diterbitkan.
- `products`: nama, slug, kategori, ringkasan, deskripsi, harga, stok, gambar, spesifikasi JSON,
  dan urutan tampil.
- `messages`: nama, email, topik, isi pesan, dan waktu masuk.
- `subscribers`: email unik dan waktu pendaftaran.

Query berita berada di `src/lib/news.ts`: `listNews`, `getNewsBySlug`, `createNews`, `updateNews`,
dan `deleteNews`. Halaman publik hanya membaca status `published`; panel admin membaca semua status.
Slug dibuat dari judul dan diberi akhiran angka bila sudah dipakai.

Data berita dan produk dikelola lewat panel admin. Halaman publik hanya membaca tabel `products`,
sehingga perubahan produk langsung terlihat di katalog.

Di Vercel, `src/lib/seed.ts` membuat skema lalu mengisi data awal hanya jika tabel `news` atau
`products` masih kosong. Setiap insert memakai `ON CONFLICT(slug) DO NOTHING`, sehingga aman bila
beberapa permintaan pertama berjalan bersamaan.

## Docker

Prasyarat: Docker Desktop atau Docker Engine dengan Compose.

```bash
docker compose up --build
```

Buka `http://localhost:3000`. Saat kontainer pertama kali berjalan, `scripts/seed.mjs` membuat
database di volume `nexa-data` dan mengisi data contoh jika masih kosong. Data tetap ada setelah
kontainer dihentikan atau dibangun ulang. Kontainer memakai SQLite lokal; isi variabel Turso hanya
bila memang ingin menghubungkan kontainer ke database Turso.

Nilai bawaan bisa diganti lewat file `.env` di folder proyek sebelum menjalankan Compose:

```dotenv
ADMIN_PASSWORD=ganti-kata-sandi-ini
ADMIN_SESSION_SECRET=ganti-dengan-string-acak-yang-panjang
COOKIE_SECURE=false
```

Hentikan kontainer:

```bash
docker compose down
```

Hapus kontainer beserta volume database (data akan hilang):

```bash
docker compose down -v
```

Dockerfile memakai tiga tahap: instalasi dependency, build Next.js, lalu runtime Node Alpine dengan
output `standalone`. Build membutuhkan koneksi internet untuk mengunduh dependency dan font.

## Perintah npm

| Perintah          | Fungsi                                             |
| ----------------- | -------------------------------------------------- |
| `npm run dev`     | Server pengembangan di port 3000                   |
| `npm run build`   | Build produksi dan menyiapkan output standalone     |
| `npm start`       | Menjalankan `standalone/server.js` hasil build      |
| `npm run lint`    | Menjalankan ESLint                                 |
| `npm run db:seed` | Membuat skema dan mengisi data contoh bila kosong  |
| `npm run db:reset`| Menghapus database lokal                           |

## Catatan demo

- Ini bukan toko dengan pembayaran. Tidak ada keranjang, checkout, atau pengiriman.
- Harga, stok, dan jam layanan adalah data contoh. Produk hasil seed tetap memakai foto dari
  `public/img/produk`; produk baru bisa memakai path gambar yang sama atau URL https.
- Kontak resmi demo: `nexa@hiratazx.dev`, Denpasar, Bali.
- Semua tanggal dan waktu ditampilkan dalam WITA (`Asia/Makassar`, UTC+8), termasuk input tanggal
  terbit di panel admin.
- Formulir kontak dan langganan hanya menyimpan data ke database. Tidak ada email notifikasi.
- Autentikasi admin memakai satu kata sandi, bukan akun multi-pengguna. Panel ini untuk demonstrasi,
  bukan untuk produksi tanpa penguatan tambahan seperti rate limit dan pengelolaan rahasia.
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
