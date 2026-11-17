# Laporan UTS NEXA IoT

> **Disclaimer:** Dokumen ini di-generate dengan bantuan AI (with Antislop) sebagai draf. Periksa
> ulang isi, data, kutipan, dan formatnya sebelum diserahkan atau dicetak.

Dokumen ini adalah draf laporan yang bisa disalin ke Word atau Google Docs. Data anggota, mata
kuliah, dosen, program studi, dan institusi sudah diisi. Bagian yang masih memakai tanda kurung
siku perlu dilengkapi sebelum dicetak, yaitu tanggal pengesahan, NIDN/NIP, dan logo kampus.

## Halaman cover

```text
              LAPORAN IMPLEMENTASI CRUD PADA WEBSITE NEXA IoT

        Toko Komponen IoT dengan Panel Admin Berbasis PostgreSQL


                    [TEMPEL LOGO STIKOM BALI]


                         Disusun oleh:

        1. I GUSTI NGURAH RADITYA PRAKSHA WIJAYA (250010003)
        2. VIKRI ALVI SAHRI (250010069)
        3. ACHMAD EVAN GAMMARAAS SYIFA (250010070)
        4. I PUTU ARYA SUKANADI (250010076)
        5. ANAK AGUNG GEDE OKA ADITYA PERMANA PUTRA (250010085)


                    MATAKULIAH: PENGEMBANGAN APLIKASI WEB
                    DOSEN: PURNAMA SIDIK, S.Kom., M.Kom.


                    PROGRAM STUDI SISTEM KOMPUTER
                    INSTITUT TEKNOLOGI DAN BISNIS
                    STIKOM BALI
                    2026
```

Jika kampus memakai format cover lain, ikuti format resmi kampus. Isi teksnya tetap sama.

## Lembar pengesahan

```text
LEMBAR PENGESAHAN

Laporan Implementasi CRUD pada Website NEXA IoT

Disusun oleh:
1. I GUSTI NGURAH RADITYA PRAKSHA WIJAYA (250010003)
2. VIKRI ALVI SAHRI (250010069)
3. ACHMAD EVAN GAMMARAAS SYIFA (250010070)
4. I PUTU ARYA SUKANADI (250010076)
5. ANAK AGUNG GEDE OKA ADITYA PERMANA PUTRA (250010085)

Telah diperiksa dan disetujui pada tanggal: [TANGGAL]

Dosen Pengampu,


PURNAMA SIDIK, S.Kom., M.Kom.
NIDN/NIP: [NOMOR]
```

## Kata pengantar

Tulis satu halaman setelah laporan selesai. Isinya: ucapan syukur, tujuan penulisan laporan,
terima kasih kepada dosen dan pihak yang membantu, serta permintaan maaf atas kekurangan. Jangan
memakai klaim berlebihan. Cukup sebutkan bahwa laporan ini disusun untuk memenuhi tugas UTS dan
bahwa aplikasi masih berupa demo.

## Daftar isi

Daftar isi dibuat otomatis di Word setelah semua bab selesai. Pastikan urutannya:

1. Cover
2. Lembar pengesahan
3. Kata pengantar
4. Daftar isi
5. Daftar tabel dan daftar gambar
6. Bab 1 Pendahuluan
7. Bab 2 Landasan Teori
8. Bab 3 Analisis dan Perancangan
9. Bab 4 Implementasi dan Pengujian
10. Bab 5 Penutup
11. Daftar pustaka
12. Lampiran

# Bab 1 Pendahuluan

## 1.1 Latar Belakang

Perangkat IoT dibentuk dari beberapa bagian yang saling bergantung: papan mikrokontroler, sensor,
modul komunikasi, sumber daya, dan perangkat pendukung. Kesalahan memilih komponen sering baru
terlihat saat alat dirakit. Sensor yang dipilih tidak cocok dengan tegangan kerja board, modul
komunikasi tidak didukung jaringan di lokasi, atau kit yang dibeli tidak menyertakan kabel dan
konektor yang dibutuhkan. Bagi pemula, informasi seperti ini lebih penting daripada sekadar daftar
barang dan harga.

Situs toko komponen IoT dapat membantu pembeli memeriksa kecocokan komponen sebelum membeli.
Katalog perlu memuat harga, status stok, kategori pemakaian, dan spesifikasi teknis. Selain
katalog, artikel panduan dibutuhkan untuk menjelaskan cara memilih sensor, merakit board, atau
memahami protokol komunikasi. Artikel seperti ini harus bisa diperbarui tanpa mengubah kode
aplikasi.

Pada tugas UTS, kelompok diminta membuat situs dengan topik pilihan dan tampilan yang mengacu pada
situs contoh Sarab. Sisi pengunjung harus menampilkan topik yang dipilih, sedangkan sisi admin
harus punya CRUD berita. Admin hanya boleh dibuka lewat URL langsung, tanpa tombol atau tautan dari
situs publik. Berita yang dibuat admin harus muncul di halaman pengunjung. Ketentuan ini membuat
proyek tidak cukup hanya punya tampilan menarik. Data harus benar-benar tersimpan, dibaca, diubah,
dan dihapus dari database.

Kelompok memilih topik toko komponen IoT karena topik ini punya tiga jenis data yang saling
melengkapi: produk, artikel, dan pesan pengunjung. Produk mengisi katalog, artikel mengisi halaman
berita, dan pesan mengisi kotak masuk admin. Ketiganya bisa dikerjakan dengan satu skema database
yang sederhana tanpa membuat fitur yang tidak diminta, seperti keranjang atau pembayaran.

Implementasi memakai Next.js App Router, React, TypeScript, Tailwind CSS, dan PostgreSQL. CRUD
berita dan produk dikerjakan lewat Server Action dan query SQL berparameter. Pemilihan ini dibuat
agar mahasiswa benar-benar menulis query dan memahami tipe data, bukan menyerahkan semuanya kepada
ORM. Dengan cara ini, setiap operasi bisa ditunjukkan saat presentasi: form yang dikirim, fungsi
yang memvalidasi, query yang dijalankan, dan perubahan yang terlihat di halaman publik.

## 1.2 Rumusan Masalah

Berdasarkan latar belakang di atas, rumusan masalah laporan ini adalah:

1. Bagaimana membangun situs toko komponen IoT untuk pengunjung dengan topik yang jelas dan
   tampilan yang mengacu pada situs Sarab?
2. Bagaimana membuat panel admin yang hanya bisa diakses lewat URL langsung dan tidak punya tautan
   dari halaman publik?
3. Bagaimana menerapkan CRUD berita dengan daftar minimal 10 postingan, form tambah, form ubah, dan
   fitur hapus?
4. Bagaimana menghubungkan berita yang dibuat admin agar muncul di halaman pengunjung?
5. Tipe data apa yang dipakai di PostgreSQL dan bagaimana query CRUD dijalankan?
6. Bagaimana menguji, mendokumentasikan, dan men-deploy aplikasi agar bisa dinilai?

## 1.3 Tujuan

Tujuan yang ingin dicapai:

1. Membangun situs publik bertema toko komponen IoT yang memuat katalog, berita, kontak, dan
   langganan.
2. Membuat panel admin terpisah yang hanya bisa dibuka lewat URL dan dilindungi akun.
3. Menyediakan CRUD berita lengkap dengan data awal 13 postingan, terdiri dari 12 terbit dan 1
   draf.
4. Menampilkan berita berstatus terbit di halaman pengunjung secara otomatis setelah disimpan.
5. Menjelaskan tipe data PostgreSQL yang dipakai dan query SQL di balik setiap operasi CRUD.
6. Menyusun bukti pengujian berupa query, tangkapan layar, dan langkah demo yang bisa diulang.

## 1.4 Manfaat

Manfaat bagi kelompok:

- melatih perancangan skema database yang dipakai bersama oleh halaman publik dan admin,
- melatih penulisan query SQL berparameter,
- melatih pemisahan hak akses antara pengunjung, admin, dan superuser,
- melatih penyusunan bukti pengujian dan presentasi.

Manfaat bagi pembaca:

- memberi contoh alur CRUD yang menghubungkan form admin dengan halaman publik,
- menunjukkan cara memakai Server Action Next.js untuk menulis ke PostgreSQL,
- memberi contoh tipe data dan constraint yang sesuai untuk berita, produk, dan akun admin.

Manfaat bagi mata kuliah:

- menjadi bahan penilaian penerapan CRUD, query, dan database pada proyek web,
- menjadi contoh bahwa fitur yang dinilai bisa dibuktikan lewat query, bukan hanya tampilan.

## 1.5 Batasan Masalah

Agar pembahasan tidak melebar, batasan berikut disepakati:

- Situs adalah toko demo. Tidak ada keranjang, checkout, pembayaran, pengiriman, atau integrasi
  kurir.
- Harga dan stok adalah data contoh. Produk yang ditampilkan tidak untuk dijual sungguhan.
- Panel admin hanya dikelola lewat akun email dan kata sandi. Belum ada verifikasi email, lupa kata
  sandi mandiri, autentikasi dua faktor, atau pembatasan percobaan login.
- CRUD yang menjadi fokus soal adalah CRUD berita. CRUD produk dan akun admin disertakan sebagai
  pelengkap agar katalog dan pengelolaan akses tetap berjalan.
- Database yang dipakai adalah PostgreSQL. Untuk demo, kelompok memakai Aiven paket gratis dengan
  batas 20 koneksi.
- Semua waktu ditampilkan dalam WITA (`Asia/Makassar`, UTC+8).
- Pengujian Docker belum dilakukan karena Docker Desktop belum terpasang di komputer pengembangan.
  Dockerfile dan compose tetap disediakan, tetapi statusnya tidak diklaim sudah diuji.
- Data anggota, NIM, dosen, dan institusi mengikuti cover yang diberikan. Tanggal pengesahan dan
  NIDN/NIP dosen masih perlu dilengkapi.

## 1.6 Topik yang Diangkat dan Referensi Visual

Topik yang diangkat adalah toko komponen IoT dengan nama NEXA. Nama ini dipakai sebagai identitas
toko, bukan nama perusahaan nyata. Kontak yang ditampilkan adalah `nexa@hiratazx.dev`, dengan
lokasi Denpasar, Bali.

Situs Sarab dipakai sebagai referensi visual. Yang diambil adalah arahnya: permukaan berwarna
kertas hangat, judul serif yang besar, teks isi sans yang nyaman dibaca, aksen tembaga yang tidak
berlebihan, dan komposisi editorial dengan garis tipis. Yang tidak diambil adalah isi, struktur
halaman, dan identitas merek Sarab. NEXA memakai konten sendiri: katalog komponen, panduan
perakitan, dan catatan bengkel.

Penerapan arah visual ada di `src/app/globals.css`:

| Token | Nilai | Fungsi |
| --- | --- | --- |
| `paper` | `#f6f1e4` | latar utama, hangat dan tidak menyilaukan |
| `ink` | `#132a1f` | teks utama, hijau gelap |
| `copper` | `#b8431f` | aksen untuk label dan tindakan penting |
| `line` | `#d8d0be` | garis pemisah yang tipis |
| `Archivo` | sans | teks isi dan antarmuka |
| `Newsreader` | serif | judul dan kutipan |

Alasannya: toko komponen lebih dekat ke meja bengkel dan katalog cetak daripada ke dashboard
perangkat lunak. Palet hangat dan tipografi editorial membuat halaman terasa seperti katalog yang
bisa dibaca lama, bukan halaman promosi yang penuh gradien.

## 1.7 Sistematika Penulisan

Bab 1 Pendahuluan berisi latar belakang, rumusan masalah, tujuan, manfaat, batasan, topik, dan
sistematika.

Bab 2 Landasan Teori berisi penjelasan Next.js App Router, Server Action, React, TypeScript,
PostgreSQL, CRUD, SQL berparameter, dan autentikasi berbasis cookie.

Bab 3 Analisis dan Perancangan berisi kebutuhan pengguna, daftar rute, rancangan database, ERD,
rancangan antarmuka, dan alur CRUD.

Bab 4 Implementasi dan Pengujian berisi lingkungan pengembangan, skema database, implementasi
CRUD, tampilan halaman, query SQL, bukti pengujian, dan pembahasan kendala.

Bab 5 Penutup berisi kesimpulan, keterbatasan, dan saran pengembangan.

# Bab 2 Landasan Teori

Bab ini menjelaskan teknologi yang dipakai. Gunakan sumber resmi dan cantumkan di daftar pustaka.
Kerangka subbab:

## 2.1 Next.js App Router

- Server Component dan Client Component.
- Route group `(site)` dan `(panel)`.
- `force-dynamic` untuk halaman yang membaca database.
- `revalidatePath` setelah data berubah.

## 2.2 Server Action

- Direktif `"use server"`.
- Form HTML yang memanggil fungsi server.
- `useActionState` untuk mengembalikan pesan kesalahan dan nilai form.
- Pemeriksaan sesi di dalam action, bukan hanya di tampilan.

## 2.3 React dan TypeScript

- Komponen form, dialog, dan state.
- Tipe union untuk status berita dan stok produk.
- Pemeriksaan tipe saat build.

## 2.4 PostgreSQL

- Tabel, primary key, identity, constraint, dan indeks.
- Tipe `integer`, `text`, `boolean`, dan `timestamptz`.
- `CHECK`, `UNIQUE`, dan indeks pada `lower(email)`.
- `timestamptz` menyimpan waktu dalam UTC, lalu ditampilkan dalam WITA.

## 2.5 CRUD dan SQL Berparameter

- Create, Read, Update, Delete.
- Placeholder `$1`, `$2`, dan array parameter.
- Perbedaan query yang aman dan query yang menyisipkan input pengguna.

## 2.6 Autentikasi dan Sesi

- Hash scrypt dan salt.
- Cookie `httpOnly`, `SameSite`, dan `secure`.
- Tanda tangan HMAC.
- Peran `admin` dan `superuser`.

## 2.7 Tailwind CSS

- Token warna dan tipografi di `@theme`.
- Utility class untuk layout responsif.
- Batas tap target dan fokus keyboard.

# Bab 3 Analisis dan Perancangan

## 3.1 Kebutuhan Fungsional

| Kode | Kebutuhan |
| --- | --- |
| F-01 | Pengunjung dapat melihat beranda, katalog, dan berita |
| F-02 | Pengunjung dapat memfilter produk dan berita |
| F-03 | Pengunjung dapat mengirim pesan kontak |
| F-04 | Pengunjung dapat mendaftarkan email langganan |
| F-05 | Admin dapat masuk lewat `/admin/masuk` |
| F-06 | Admin dapat melihat daftar seluruh berita |
| F-07 | Admin dapat membuat berita baru |
| F-08 | Admin dapat mengubah berita |
| F-09 | Admin dapat menghapus berita |
| F-10 | Berita terbit muncul di halaman publik |
| F-11 | Superuser dapat mengelola akun admin |
| F-12 | Admin dapat mengelola produk |

## 3.2 Kebutuhan Nonfungsional

- Halaman publik responsif dan bisa dipakai dengan keyboard.
- Panel admin tidak punya tautan dari halaman publik.
- Kata sandi tidak disimpan sebagai teks biasa.
- Query memakai parameter, bukan penyisipan string.
- Waktu ditampilkan dalam WITA.
- Aplikasi bisa di-deploy ke Vercel dengan database Aiven.
- Data tetap ada setelah kontainer atau server dihentikan karena disimpan di PostgreSQL.

## 3.3 Rancangan Database

Lima tabel: `news`, `products`, `messages`, `subscribers`, `admins`. Rincian kolom, tipe data, dan
ERD ada di [03-database-dan-tipe-data.md](03-database-dan-tipe-data.md). Ringkasnya:

- `news` menyimpan artikel dengan status terbit atau draf.
- `products` menyimpan katalog dengan harga integer dan spesifikasi JSON.
- `messages` menyimpan pesan kontak.
- `subscribers` menyimpan email unik.
- `admins` menyimpan akun, hash kata sandi, peran, dan versi sesi.

Tidak ada foreign key. Kategori berita dan produk adalah konstanta aplikasi yang juga dijaga
`CHECK` di database. Keputusan ini diambil karena kategori tidak dikelola lewat panel.

## 3.4 Rancangan Rute

Daftar lengkap ada di [06-rute-validasi-dan-keamanan.md](06-rute-validasi-dan-keamanan.md).
Rute utama:

- publik: `/`, `/produk`, `/produk/[slug]`, `/berita`, `/berita/[slug]`;
- admin: `/admin/masuk`, `/admin`, `/admin/berita`, `/admin/berita/baru`,
  `/admin/berita/[id]`, `/admin/produk`, `/admin/kelola-admin`;
- robot: `/robots.txt`.

## 3.5 Rancangan Alur CRUD Berita

```text
Admin -> form -> Server Action -> validasi -> query SQL -> PostgreSQL
                                                   |
                                                   v
                                          revalidatePath
                                                   |
                                                   v
                                     halaman publik membaca data baru
```

Rincian alur ada di [04-crud-berita.md](04-crud-berita.md).

## 3.6 Rancangan Antarmuka

- Header publik: produk, solusi, tentang, berita, kontak.
- Beranda: hero, kategori, solusi, produk pilihan, tentang, berita, kontak.
- Katalog: filter kategori dan kartu produk.
- Berita: satu artikel utama, grid artikel lain, filter, pencarian.
- Admin: sidebar dengan grup Konten, Interaksi, dan Akses.
- Form admin: label terlihat, pesan kesalahan per field, tombol simpan dengan keadaan proses.

# Bab 4 Implementasi dan Pengujian

## 4.1 Lingkungan Pengembangan

| Bagian | Nilai |
| --- | --- |
| Node.js | 20.9 atau lebih baru |
| Framework | Next.js 16.4.6 |
| Database lokal | PostgreSQL |
| Database cloud | Aiven PostgreSQL |
| Deploy | Vercel |
| Container | Docker multi-stage |

## 4.2 Implementasi Database

- `db/schema.sql` membuat lima tabel dan indeks.
- `src/lib/db.ts` membuat pool, menjalankan skema, seed, dan bootstrap admin.
- `src/lib/seed.ts` mengisi 13 berita dan 10 produk jika tabel kosong.
- `src/lib/password.ts` meng-hash kata sandi dengan scrypt.

## 4.3 Implementasi CRUD Berita

- Daftar: `src/app/admin/(panel)/berita/page.tsx`.
- Form: `src/components/admin/news-form.tsx`.
- Aksi: `createNewsAction`, `updateNewsAction`, `deleteNewsAction` di `src/app/admin/actions.ts`.
- Query: `src/lib/news.ts`.
- Halaman publik: `src/app/(site)/berita/page.tsx` dan `[slug]/page.tsx`.

## 4.4 Implementasi CRUD Produk

- Daftar: `/admin/produk`.
- Form: `src/components/admin/product-form.tsx`.
- Query: `src/lib/products.ts`.
- Spesifikasi disimpan sebagai JSON di kolom `text`.

## 4.5 Implementasi Autentikasi

- Hash scrypt dan verifikasi `timingSafeEqual`.
- Cookie sesi HMAC 8 jam.
- `requireAdmin` dan `requireSuperuser`.
- Reset kata sandi menaikkan `session_version`.

## 4.6 Pengujian

Isi dengan tabel hasil pengujian. Contoh format:

| No | Skenario | Langkah | Hasil yang diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | Masuk admin | buka `/admin/masuk`, isi akun | masuk ke `/admin` | [ ] |
| 2 | Tolak akses tanpa sesi | buka `/admin` di jendela privat | dialihkan ke `/admin/masuk` | [ ] |
| 3 | Daftar berita | buka `/admin/berita` | 13 berita tampil | [ ] |
| 4 | Tambah berita | isi form, simpan | berita baru tampil di admin | [ ] |
| 5 | Berita muncul di publik | buka `/berita` | judul baru tampil | [ ] |
| 6 | Ubah berita | ubah judul, simpan | judul berubah di admin dan publik | [ ] |
| 7 | Draf disembunyikan | ubah status ke draf | hilang dari `/berita`, tetap di admin | [ ] |
| 8 | Hapus berita | konfirmasi dialog | berita hilang dari admin dan publik | [ ] |
| 9 | Validasi form | kosongkan judul | pesan kesalahan tampil | [ ] |
| 10 | Query database | jalankan query hitung baris | jumlah sesuai | [ ] |

Query dan langkah lengkap ada di [07-bukti-pengujian-uts.md](07-bukti-pengujian-uts.md).

## 4.7 Pembahasan Kendala

Bagian ini diisi setelah pengujian. Contoh kendala yang sudah diketahui:

- Aiven paket gratis membatasi 20 koneksi. Solusinya `PG_POOL_MAX=1` dan menutup koneksi menganggur.
- Sertifikat Aiven memerlukan penyesuaian `sslmode=require`. Solusinya normalisasi URL di
  `src/lib/db.ts`.
- Spesifikasi produk disimpan sebagai teks JSON, sehingga tidak bisa difilter dengan operator
  `jsonb`. Ini tradeoff yang disepakati untuk tugas.
- Docker belum diuji karena Docker Desktop belum terpasang.

# Bab 5 Penutup

## 5.1 Kesimpulan

Isi dengan kesimpulan yang menjawab rumusan masalah. Contoh arah:

1. Situs publik berhasil menampilkan katalog dan berita bertema toko komponen IoT.
2. Panel admin tidak punya tautan dari halaman publik dan dilindungi sesi.
3. CRUD berita berjalan dengan data awal 13 postingan dan form create, update, delete.
4. Berita terbit muncul di halaman publik, draf tidak.
5. Database memakai lima tabel dengan tipe `integer`, `text`, `boolean`, dan `timestamptz`.
6. Query CRUD memakai placeholder parameter, bukan penyisipan string.

## 5.2 Keterbatasan

- Tidak ada pembayaran dan pengiriman.
- Belum ada pembatasan percobaan login dan lupa kata sandi mandiri.
- Spesifikasi produk belum memakai `jsonb`.
- Docker belum diuji.
- Bukti produksi perlu direkam ulang setelah redeploy.

## 5.3 Saran

- Tambahkan rate limit login dan audit log.
- Ubah `specs` menjadi `jsonb` jika perlu filter spesifikasi.
- Tambahkan pagination jika jumlah berita atau produk bertambah banyak.
- Tambahkan pengujian otomatis untuk query dan Server Action.
- Sediakan backup database sebelum demo produksi.

# Daftar Pustaka

Gunakan format kampus. Sumber yang relevan:

- Next.js Documentation. https://nextjs.org/docs
- React Documentation. https://react.dev
- PostgreSQL Documentation. https://www.postgresql.org/docs/
- Tailwind CSS Documentation. https://tailwindcss.com/docs
- Aiven for PostgreSQL Documentation. https://aiven.io/docs/products/postgresql
- Vercel Documentation. https://vercel.com/docs
- Node.js Crypto Documentation. https://nodejs.org/api/crypto.html
- TypeScript Documentation. https://www.typescriptlang.org/docs/

# Lampiran

Isi lampiran:

1. `db/schema.sql` lengkap.
2. Potongan `src/lib/news.ts`.
3. Potongan `src/app/admin/actions.ts`.
4. Tangkapan layar query Aiven.
5. Tangkapan layar panel admin dan halaman publik.
6. Tautan repositori dan situs demo.
7. Pembagian tugas anggota.

## Catatan pengisian

- Data nama, NIM, mata kuliah, dosen, program studi, dan institusi sudah diisi dari cover.
- Lengkapi tanggal pengesahan, NIDN/NIP, dan logo kampus sebelum mencetak.
- Samakan format sitasi dan daftar pustaka dengan pedoman kampus.
- Jangan menyalin tangkapan layar milik kelompok lain.
- Jangan menulis "sudah diuji" untuk Docker atau produksi sebelum benar-benar dijalankan.
- Setelah laporan selesai, ekspor ke PDF dan periksa apakah tabel terpotong.
