# Dokumentasi NEXA IoT

NEXA IoT adalah situs toko komponen IoT dengan halaman publik dan panel admin. Halaman publik
menampilkan katalog produk, artikel, formulir kontak, dan formulir langganan. Panel admin dipakai
untuk mengelola berita dan produk lewat CRUD. Panel ini hanya dibuka lewat URL langsung dan tidak
punya tautan dari halaman publik.

Dokumentasi ini dipisah per topik supaya mudah dipakai saat menyusun laporan, merekam bukti UTS,
dan menjawab pertanyaan saat presentasi.

## Daftar dokumen

| Dokumen | Isi |
| --- | --- |
| [01-kesesuaian-soal.md](01-kesesuaian-soal.md) | Pemetaan setiap ketentuan soal ke fitur dan file yang mengerjakannya |
| [02-arsitektur-dan-teknologi.md](02-arsitektur-dan-teknologi.md) | Stack, alur request, Server Actions, lapisan database, deploy |
| [03-database-dan-tipe-data.md](03-database-dan-tipe-data.md) | Lima tabel, tipe data PostgreSQL, tipe TypeScript, ERD, indeks |
| [04-crud-berita.md](04-crud-berita.md) | CREATE, READ, UPDATE, DELETE berita beserta SQL dan validasinya |
| [05-crud-produk-dan-admin.md](05-crud-produk-dan-admin.md) | CRUD produk, akun admin, pesan, dan langganan |
| [06-rute-validasi-dan-keamanan.md](06-rute-validasi-dan-keamanan.md) | Daftar rute, aturan validasi, sesi admin, dan pengamanan |
| [07-bukti-pengujian-uts.md](07-bukti-pengujian-uts.md) | Query SQL, hasil yang diharapkan, checklist demo, dan bukti tangkapan layar |
| [08-laporan.md](08-laporan.md) | Kerangka laporan dengan cover dan draf Bab 1 |
| [09-presentasi.md](09-presentasi.md) | Susunan slide, skrip demo, pembagian anggota, dan bank pertanyaan |

## Fakta yang dipakai di seluruh dokumen

| Data | Jumlah |
| --- | --- |
| Tabel aplikasi | 5: `news`, `products`, `messages`, `subscribers`, `admins` |
| Berita awal | 13 baris: 12 terbit dan 1 draf |
| Produk awal | 10 baris |
| Kategori berita | 5: Panduan, Proyek, Sensor, Jaringan, Catatan Bengkel |
| Kategori produk | 4: Rumah & Gedung, Pertanian, Industri, Edukasi & Maker |
| Akun admin awal | 1 superuser dari environment |
| CRUD berita | daftar, buat, ubah, hapus |
| CRUD produk | daftar, buat, ubah, hapus |

Angka 13 berita sudah melewati batas minimal 10 postingan. Dua belas berita berstatus terbit sehingga
muncul di halaman publik, sedangkan satu draf hanya terlihat di panel admin.

## Cara membaca untuk penguji

1. Buka [01-kesesuaian-soal.md](01-kesesuaian-soal.md) untuk melihat hubungan soal dengan fitur.
2. Buka [03-database-dan-tipe-data.md](03-database-dan-tipe-data.md) untuk melihat tabel dan tipe data.
3. Buka [04-crud-berita.md](04-crud-berita.md) untuk melihat alur CRUD dan query SQL.
4. Buka [07-bukti-pengujian-uts.md](07-bukti-pengujian-uts.md) untuk query yang dijalankan di Aiven.
5. Buka [08-laporan.md](08-laporan.md) dan [09-presentasi.md](09-presentasi.md) untuk bahan presentasi.

## Batasan yang perlu disebut saat presentasi

- Ini toko demo. Tidak ada keranjang, pembayaran, checkout, atau pengiriman.
- Data admin, berita, dan produk disimpan di PostgreSQL. Tidak ada data yang disimpan di filesystem
  Vercel.
- Panel admin belum punya pembatasan percobaan login, verifikasi email, atau alur lupa kata sandi
  mandiri. Pemulihan kata sandi dilakukan superuser lewat panel.
- Data anggota kelompok dan NIM sudah diisi di [08-laporan.md](08-laporan.md). Yang masih perlu
  dilengkapi: tanggal pengesahan, NIDN/NIP dosen, dan logo kampus.
