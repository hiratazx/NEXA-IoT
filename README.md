# NEXA IoT

Toko komponen IoT dengan situs publik dan panel admin untuk mengelola berita. Dibuat sebagai
proyek tugas kuliah dengan Next.js App Router, SQLite, dan Docker.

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
- Formulir kontak dan langganan yang menyimpan data ke SQLite.
- Halaman 404, metadata halaman, dan `robots.txt` yang menutup jalur admin.

**Panel admin**

- Masuk dengan kata sandi, sesi cookie httpOnly bertanda tangan HMAC selama 8 jam.
- Ringkasan jumlah berita terbit, draf, total bacaan, pesan, dan langganan.
- Daftar berita dengan filter status dan pencarian.
- Membuat, mengubah, menerbitkan, menyimpan sebagai draf, dan menghapus berita.
- Berita yang diterbitkan langsung tampil di situs publik; draf tidak tampil.
- Daftar pesan masuk dan alamat email pelanggan.

## Stack

| Bagian      | Teknologi                                             |
| ----------- | ----------------------------------------------------- |
| Framework   | Next.js 16.4 (App Router, Server Actions)              |
| Bahasa      | TypeScript 5.9                                        |
| UI          | React 19.3 dan Tailwind CSS 4                         |
| Database    | SQLite lewat modul bawaan Node.js `node:sqlite`        |
| Autentikasi | Kata sandi admin dan cookie sesi HMAC                  |
| Container   | Docker multi-stage, output Next.js `standalone`        |

Tidak ada ORM dan tidak ada layanan eksternal. Query SQL ditulis langsung di `src/lib`.

## Struktur sumber

```text
.
├─ db/
│  └─ schema.sql                 Skema tabel news, products, messages, subscribers
├─ scripts/
│  ├─ seed.mjs                   Mengisi data contoh jika tabel masih kosong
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
│  │  │  │  ├─ pesan/            Pesan masuk
│  │  │  │  └─ langganan/        Daftar email
│  │  │  ├─ masuk/               Halaman masuk admin
│  │  │  ├─ actions.ts           Server action login dan CRUD berita
│  │  │  └─ layout.tsx           Metadata admin
│  │  ├─ actions.ts              Server action kontak dan langganan
│  │  ├─ globals.css             Token warna, tipografi, komponen dasar
│  │  ├─ layout.tsx              Root layout dan font
│  │  ├─ not-found.tsx
│  │  └─ robots.ts
│  ├─ components/
│  │  ├─ admin/                  Shell admin, form berita, dialog hapus, flash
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
│     ├─ products.ts             Query katalog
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

| Variabel               | Bawaan             | Keterangan                                      |
| ---------------------- | ------------------ | ----------------------------------------------- |
| `ADMIN_PASSWORD`       | `nexa-admin`       | Kata sandi halaman masuk admin                  |
| `ADMIN_SESSION_SECRET` | nilai dev di kode  | Kunci tanda tangan cookie sesi                  |
| `DATABASE_PATH`        | `./data/nexa.db`   | Lokasi file SQLite                              |
| `COOKIE_SECURE`        | `false`            | Set `true` jika situs diakses lewat HTTPS       |

Next.js membaca `.env.local` otomatis. Skrip seed tidak membaca `.env.local`; bila `DATABASE_PATH`
diganti, jalankan skrip dengan variabel yang sama di shell, misalnya
`node --env-file=.env.local scripts/seed.mjs`.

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
| `/admin/pesan`          | Admin   | Pesan dari formulir kontak           |
| `/admin/langganan`      | Admin   | Email dari formulir langganan        |

Semua halaman admin selain `/admin/masuk` dilindungi di
`src/app/admin/(panel)/layout.tsx` melalui `requireAdmin()`.

## Database

Empat tabel didefinisikan di `db/schema.sql`:

- `news`: judul, slug unik, kategori, ringkasan, isi, gambar, penulis, status (`published` atau
  `draft`), unggulan, jumlah baca, dan waktu dibuat, diubah, serta diterbitkan.
- `products`: nama, slug, kategori, ringkasan, deskripsi, harga, stok, gambar, spesifikasi JSON,
  dan urutan tampil.
- `messages`: nama, email, topik, isi pesan, dan waktu masuk.
- `subscribers`: email unik dan waktu pendaftaran.

Query berita berada di `src/lib/news.ts`: `listNews`, `getNewsBySlug`, `createNews`, `updateNews`,
dan `deleteNews`. Halaman publik hanya membaca status `published`; panel admin membaca semua status.
Slug dibuat dari judul dan diberi akhiran angka bila sudah dipakai.

Data berita dikelola lewat admin. Data produk berasal dari seed dan tidak punya antarmuka CRUD pada
versi ini.

## Docker

Prasyarat: Docker Desktop atau Docker Engine dengan Compose.

```bash
docker compose up --build
```

Buka `http://localhost:3000`. Saat kontainer pertama kali berjalan, `scripts/seed.mjs` membuat
database di volume `nexa-data` dan mengisi data contoh jika masih kosong. Data tetap ada setelah
kontainer dihentikan atau dibangun ulang.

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
- Harga, stok, alamat, email, dan nomor kontak adalah data contoh.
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
