# Bahan Presentasi

> **Disclaimer:** Dokumen ini di-generate dengan bantuan AI (with Antislop) sebagai draf. Periksa
> ulang isi, data, dan pembagian tugasnya sebelum dipakai saat presentasi.

Presentasi harus menunjukkan aplikasi yang berjalan, bukan hanya membaca slide. Susunan di bawah
dibuat untuk durasi 12 sampai 15 menit, ditambah tanya jawab per anggota.

## Susunan slide

| Slide | Judul | Isi | Waktu |
| --- | --- | --- | --- |
| 1 | NEXA IoT | nama kelompok, anggota, kelas, judul tugas | 30 detik |
| 2 | Topik dan masalah | kesulitan memilih komponen, kebutuhan katalog dan panduan | 1 menit |
| 3 | Referensi visual | karakter Sarab yang diambil, token warna dan tipografi | 1 menit |
| 4 | Stack | Next.js, React, TypeScript, Tailwind, PostgreSQL, Aiven, Vercel | 1 menit |
| 5 | Arsitektur | alur browser, Server Action, `src/lib`, `pg.Pool`, PostgreSQL | 1,5 menit |
| 6 | Database | lima tabel, ERD, tipe data, indeks | 1,5 menit |
| 7 | Admin hanya URL | tidak ada tautan, `robots.txt`, `requireAdmin`, sesi | 1 menit |
| 8 | CRUD berita | create, read, update, delete dan file yang mengerjakan | 2 menit |
| 9 | Query SQL | contoh INSERT, SELECT, UPDATE, DELETE | 1,5 menit |
| 10 | Publikasi | status published, draf, `force-dynamic`, `revalidatePath` | 1 menit |
| 11 | Demo langsung | buat, ubah, sembunyikan, hapus satu berita uji | 3 menit |
| 12 | Bukti pengujian | `db:check`, query Aiven, tangkapan layar | 1 menit |
| 13 | Batasan | fitur yang belum ada, Docker belum diuji, koneksi Aiven | 1 menit |
| 14 | Penutup | kesimpulan dan siap tanya jawab | 30 detik |

## Isi tiap slide

### Slide 1: Judul

- NEXA IoT: toko komponen IoT dengan panel admin CRUD.
- Nama dan NIM setiap anggota.
- Mata kuliah, dosen, tanggal.

Jangan memakai foto atau logo yang tidak punya izin. Logo kampus boleh jika memang disediakan.

### Slide 2: Topik dan masalah

Tiga poin:

- Pembeli pemula sering salah memilih board, sensor, atau modul komunikasi.
- Katalog perlu spesifikasi dan panduan, bukan hanya daftar harga.
- Admin perlu cara memperbarui artikel tanpa mengubah kode.

### Slide 3: Referensi visual

Tampilkan tangkapan layar beranda NEXA di samping potongan referensi Sarab. Jelaskan:

- yang diambil: permukaan hangat, judul serif, aksen tembaga, komposisi editorial;
- yang tidak diambil: isi, struktur, dan identitas Sarab;
- token warna ada di `src/app/globals.css`.

### Slide 4: Stack

Tabel singkat:

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19, Tailwind CSS 4 |
| Bahasa | TypeScript 5.9 |
| Database | PostgreSQL, driver `pg` |
| Auth | scrypt, cookie HMAC |
| Deploy | Vercel, Aiven, Docker |

Sebutkan alasan: satu dialek PostgreSQL untuk lokal, Docker, dan Vercel.

### Slide 5: Arsitektur

Diagram:

```text
Browser -> Server Component / Server Action -> src/lib -> pg.Pool -> PostgreSQL
```

Jelaskan bahwa CRUD tidak memakai endpoint REST terpisah. Form memanggil Server Action, action
memvalidasi, lalu memanggil fungsi query.

### Slide 6: Database

Tampilkan ERD ringkas dan tabel tipe data:

- `integer`: id, harga, views, sort_order.
- `text`: judul, slug, isi, email, hash.
- `boolean`: featured.
- `timestamptz`: created_at, updated_at, published_at.

Sebutkan lima tabel dan 13 berita awal.

### Slide 7: Admin hanya URL

Tunjukkan:

- header publik tidak punya tautan admin,
- `/admin` dialihkan ke `/admin/masuk` tanpa sesi,
- `robots.txt` menutup `/admin`,
- setiap aksi memanggil `requireAdmin()`.

### Slide 8: CRUD berita

Empat kotak:

| Operasi | Rute | Fungsi |
| --- | --- | --- |
| Create | `/admin/berita/baru` | `createNewsAction` |
| Read | `/admin/berita` | `listNews` |
| Update | `/admin/berita/[id]` | `updateNewsAction` |
| Delete | dialog | `deleteNewsAction` |

Sebutkan 13 data awal: 12 terbit, 1 draf.

### Slide 9: Query SQL

Tampilkan empat query pendek, bukan seluruh file:

```sql
INSERT INTO news (...) VALUES (...) RETURNING id;

SELECT * FROM news
WHERE status = $1
ORDER BY COALESCE(published_at, created_at) DESC
LIMIT $2 OFFSET $3;

UPDATE news SET title = $1, ... WHERE id = $12;

DELETE FROM news WHERE id = $1;
```

Tekankan placeholder parameter.

### Slide 10: Publikasi

Alur:

```text
status published -> tampil di /berita
status draft     -> hanya di /admin/berita
```

Sebutkan `force-dynamic` dan `revalidatePath`.

### Slide 11: Demo

Ikuti skrip di bawah. Jangan menghapus data seed. Buat satu berita uji, lalu hapus berita uji itu.

### Slide 12: Bukti

Tampilkan:

- `npm run db:check`,
- query `COUNT(*)` per tabel,
- query status berita,
- tangkapan layar daftar 13 berita,
- tangkapan layar berita muncul di publik.

### Slide 13: Batasan

Sebutkan dengan tenang:

- tidak ada pembayaran,
- belum ada rate limit login,
- belum ada lupa kata sandi mandiri,
- `specs` masih `text`, belum `jsonb`,
- Docker belum diuji,
- Aiven gratis membatasi koneksi.

Menyebut batasan membuat jawaban terlihat jujur dan menguasai proyek.

### Slide 14: Penutup

- Ringkas tiga hal: situs publik, admin URL-only, CRUD berita dengan PostgreSQL.
- Buka sesi tanya jawab.
- Sebutkan pembagian anggota yang menjawab.

## Skrip demo langsung

### Persiapan 10 menit sebelum tampil

1. Pastikan `.env.local` berisi `DATABASE_URL` yang baru dan valid.
2. Jalankan `npm run dev`, buka `http://localhost:3000`.
3. Uji login sekali. Jika gagal, perbaiki sebelum presentasi.
4. Buka tab:
   - beranda,
   - `/berita`,
   - `/admin/masuk`,
   - `/admin/berita`,
   - Aiven PG Studio SQL editor.
5. Siapkan satu berita uji yang sudah diketahui isinya.
6. Siapkan tangkapan layar cadangan jika internet atau database bermasalah.
7. Jangan menjalankan `npm run db:reset` sebelum presentasi.

### Urutan demo

**Menit 1: situs publik**

- Tunjukkan beranda, katalog, dan `/berita`.
- Sebutkan 12 berita terbit dan 1 draf.
- Tunjukkan header dan footer tidak punya tautan admin.

**Menit 2: akses admin**

- Ketik langsung `http://localhost:3000/admin`.
- Tunjukkan redirect ke `/admin/masuk`.
- Masuk dengan akun superuser.
- Tunjukkan ringkasan dan daftar 13 berita.

**Menit 3: create**

- Klik **Tulis berita**.
- Isi judul `Uji demo UTS`, kategori `Panduan`, ringkasan dan isi yang valid, status `Terbit`.
- Simpan.
- Tunjukkan pesan `dibuat` dan baris baru.

**Menit 4: read publik**

- Buka `/berita`.
- Tunjukkan judul baru muncul.
- Buka detailnya.

**Menit 5: update**

- Kembali ke panel, ubah judul menjadi `Uji demo UTS yang sudah diubah`.
- Simpan.
- Muat ulang halaman publik, tunjukkan perubahan.

**Menit 6: draft**

- Ubah status menjadi `Draf`.
- Simpan.
- Muat ulang `/berita`, tunjukkan berita hilang.
- Buka `/admin/berita`, tunjukkan masih ada.

**Menit 7: delete**

- Buka dialog hapus.
- Tunjukkan tombol batal sekali.
- Buka lagi, konfirmasi hapus.
- Tunjukkan berita hilang dari panel dan URL publik menjadi 404.

**Menit 8: bukti SQL**

- Jalankan `SELECT status, COUNT(*) FROM news GROUP BY status;`.
- Tunjukkan angka kembali 12 terbit dan 1 draf.
- Jalankan `npm run db:check` di terminal jika waktu cukup.

### Kalimat pengantar demo

> "Saya akan membuat satu berita uji, menampilkannya di publik, mengubahnya, mengubah statusnya
> menjadi draf, lalu menghapusnya. Data awal 13 berita tidak saya sentuh."

Kalimat ini memberi tahu penguji bahwa demo terkendali dan data seed aman.

### Jika demo gagal

- Jika database tidak terhubung, tunjukkan `npm run db:check` untuk memperlihatkan error yang
  sebenarnya, lalu beralih ke tangkapan layar.
- Jika Vercel lambat, demo lokal lebih aman.
- Jika login gagal, jangan mengulang berkali-kali. Tunjukkan bukti tangkapan layar dan jelaskan
  kendala koneksi.
- Jika halaman publik tidak berubah, muat ulang paksa dengan `Ctrl+F5`. Halaman memakai
  `force-dynamic`, jadi seharusnya langsung membaca database.

## Pembagian anggota

Pembagian ini adalah usulan agar setiap anggota punya bagian yang bisa ditanyakan. Sesuaikan
dengan kesepakatan kelompok sebelum tampil. Nomor 4 pada cover adalah I Putu Arya Sukanadi.

| No | Anggota | Bagian presentasi | Pertanyaan yang dijawab |
| --- | --- | --- | --- |
| 1 | I Gusti Ngurah Raditya Praksha Wijaya | pembuka, topik, referensi visual, rumusan masalah | mengapa topik ini, apa yang diambil dari Sarab |
| 2 | Vikri Alvi Sahri | stack, arsitektur, deployment | mengapa Next.js, mengapa PostgreSQL, bagaimana deploy |
| 3 | Achmad Evan Gammaraas Syifa | database, tipe data, ERD | tipe data apa, mengapa tanpa foreign key |
| 4 | I Putu Arya Sukanadi | CRUD berita, query SQL, demo | bagaimana create/update/delete, di mana query-nya |
| 5 | Anak Agung Gede Oka Aditya Permana Putra | autentikasi, keamanan, pengujian, penutup | bagaimana admin disembunyikan, bagaimana membuktikan query |

Kalau ada anggota yang tidak bisa hadir saat demo, bagian demo bisa diambil alih anggota lain.
Pastikan setiap anggota tetap bisa menjawab bagian yang tertulis di tabel.

## Bank pertanyaan dan jawaban

### 1. CRUD-nya di mana?

Di panel admin, rute `/admin/berita`. Create di `/admin/berita/baru`, read di `/admin/berita`,
update di `/admin/berita/[id]`, delete lewat dialog di halaman yang sama. Kodenya ada di
`src/app/admin/actions.ts` dan `src/lib/news.ts`.

### 2. CRUD memakai apa?

Next.js Server Action untuk mengirim form, validasi server di `parseNewsForm`, `pg.Pool` untuk
koneksi, dan SQL PostgreSQL berparameter. Tidak ada ORM.

### 3. Mengapa tidak memakai REST API?

Server Action menghilangkan lapisan fetch dan endpoint terpisah untuk form. Validasi dan penulisan
data terjadi di server, lalu `revalidatePath` dipanggil langsung. Kekurangannya, endpoint itu tidak
otomatis bisa dipakai aplikasi mobile lain. Untuk tugas ini, form web adalah kebutuhan utamanya.

### 4. Mengapa tidak memakai ORM?

Tugas menilai pemahaman query dan tipe data. Dengan SQL langsung, query bisa ditunjukkan apa adanya
saat presentasi. Konsekuensinya, pemetaan `snake_case` ke `camelCase` ditulis manual.

### 5. Tunjukkan query INSERT.

```sql
INSERT INTO news
  (title, slug, category, excerpt, content, image, author, status, featured, published_at, created_at, updated_at)
VALUES
  ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
RETURNING id;
```

`RETURNING id` dipakai untuk mengalihkan admin ke halaman ubah berita baru.

### 6. Tunjukkan query UPDATE.

```sql
UPDATE news SET
  title = $1, slug = $2, category = $3, excerpt = $4, content = $5, image = $6,
  author = $7, status = $8, featured = $9, published_at = $10, updated_at = $11
WHERE id = $12;
```

`views` tidak ikut diubah. `updated_at` diisi waktu sekarang.

### 7. Tunjukkan query DELETE.

```sql
DELETE FROM news WHERE id = $1;
```

Tidak ada soft delete. Baris benar-benar dihapus. Karena itu ada dialog konfirmasi.

### 8. Tipe data apa saja yang dipakai?

`integer` untuk id, harga, views, dan urutan. `text` untuk judul, slug, isi, email, dan hash.
`boolean` untuk featured. `timestamptz` untuk waktu. Tidak ada `varchar`, `numeric`, atau `jsonb`.

### 9. Mengapa harga memakai integer?

Rupiah tidak memakai pecahan di aplikasi ini. Integer menghindari pembulatan desimal. Nilai
disimpan dalam satuan rupiah, misalnya `45000`, lalu diformat menjadi `Rp45.000` di tampilan.

### 10. Mengapa waktu memakai timestamptz?

`timestamptz` menyimpan satu titik waktu yang tidak bergantung zona tampilan. Database menyimpan
UTC, lalu `formatDate()` menampilkannya dalam WITA. Kalau memakai `timestamp` tanpa zona, waktu
bisa bergeser saat server berjalan di UTC.

### 11. Mengapa spesifikasi produk bukan jsonb?

Spesifikasi hanya dibaca sebagai pasangan nama dan nilai, tidak pernah difilter di SQL. `text`
yang berisi JSON cukup untuk kebutuhan itu. Kalau nanti perlu query `specs->>'Tegangan'`, kolom
harus diubah menjadi `jsonb`.

### 12. Bagaimana slug unik dibuat?

`slugify()` membuat slug dari judul. `uniqueNewsSlug()` mengecek database, lalu menambahkan `-2`,
`-3`, dan seterusnya sampai tidak bentrok. Database juga punya constraint `UNIQUE` sebagai
pengaman terakhir.

### 13. Bagaimana draf disembunyikan?

`getNewsBySlug()` memakai `WHERE slug = $1 AND status = 'published'`. Daftar publik juga memakai
status `published` sebagai nilai bawaan. Draf hanya bisa dibaca lewat `getNewsById()` di panel
admin.

### 14. Bagaimana admin hanya bisa diakses lewat URL?

Tidak ada tautan di header, footer, atau halaman publik. `/admin` juga ditutup di `robots.txt`.
Layout panel memanggil `requireAdmin()`, jadi URL langsung tanpa sesi tetap dialihkan ke
`/admin/masuk`.

### 15. Bagaimana sesi admin diamankan?

Cookie `nexa_admin` memakai HMAC SHA-256, `httpOnly`, `SameSite=Lax`, dan berlaku 8 jam. Cookie
menyimpan `session_version`. Saat kata sandi direset, versi naik dan sesi lama tidak sah lagi.

### 16. Bagaimana kata sandi disimpan?

Dengan scrypt, salt acak 16 byte, hash 64 byte, dan perbandingan `timingSafeEqual`. Kata sandi asli
tidak pernah disimpan.

### 17. Apakah admin biasa bisa mengelola akun admin?

Tidak. Halaman dan semua aksi kelola admin memanggil `requireSuperuser()`. Admin biasa yang
memanggil action langsung tetap ditolak.

### 18. Apa yang terjadi jika superuser terakhir dihapus?

Tidak bisa. `deleteAdminAction` menghitung superuser lain. Jika tidak ada, aksi ditolak. Peran
superuser terakhir juga tidak bisa diturunkan.

### 19. Mengapa data awal 13 berita?

Supaya syarat minimal 10 postingan langsung terpenuhi dan halaman publik tidak kosong saat demo.
Dua belas berita terbit, satu draf untuk membuktikan filter status.

### 20. Bagaimana membuktikan data benar-benar masuk database?

Tiga cara: query `SELECT` di Aiven PG Studio, `npm run db:check`, dan perubahan jumlah baris
sebelum serta sesudah create/delete lewat panel.

### 21. Mengapa `PG_POOL_MAX` hanya 1?

Aiven paket gratis memberi 20 koneksi dan tanpa PgBouncer. Vercel bisa membuat banyak instance
fungsi. Satu koneksi per instance mencegah slot habis. Nilai ini bisa dinaikkan setelah memakai
connection pool Aiven.

### 22. Bagaimana halaman publik langsung berubah?

Halaman memakai `force-dynamic`, sehingga membaca database pada setiap permintaan. Setelah aksi
admin, `revalidatePath` juga menyegarkan beranda, daftar, dan detail berita.

### 23. Apa kelemahan aplikasi?

Belum ada rate limit login, verifikasi email, lupa kata sandi mandiri, audit log, dan token CSRF
khusus. Belum ada pagination untuk daftar besar. Produk memakai hard delete. Docker belum diuji.

### 24. Apa itu `RETURNING id`?

Klausa PostgreSQL yang mengembalikan nilai dari baris yang baru ditulis. Dipakai setelah `INSERT`
agar aplikasi tahu id berita baru tanpa query tambahan.

### 25. Apa itu `ON CONFLICT`?

Klausa PostgreSQL untuk menangani benturan constraint. Di aplikasi ini dipakai saat seed
`ON CONFLICT (slug) DO NOTHING` dan saat langganan `ON CONFLICT DO NOTHING RETURNING id`.

### 26. Apakah SQL injection bisa terjadi?

Tidak pada nilai input. Semua nilai dikirim sebagai parameter `$1`, `$2`, dan seterusnya. Bagian
SQL yang disusun dinamis hanya kondisi tetap dan nama kolom dari cabang tetap.

### 27. Mengapa memakai WITA?

Lokasi demo adalah Denpasar, Bali, yang memakai WITA (UTC+8). Waktu disimpan dalam UTC, lalu
ditampilkan dalam WITA. Input tanggal admin juga dibaca sebagai WITA.

### 28. Apa yang terjadi jika dua admin membuat slug yang sama bersamaan?

Pengecekan slug bisa sama-sama lolos pada kondisi balapan yang sangat sempit. Constraint `UNIQUE`
di database menjadi pengaman terakhir dan akan menolak salah satunya. Untuk demo dengan satu admin,
kasus ini tidak muncul.

## Tips menjawab

- Jawab langsung, lalu tunjukkan file atau query. Jangan berputar.
- Jika tidak tahu, katakan belum diuji atau belum diimplementasikan. Jangan mengarang.
- Bedakan "fitur ada" dan "fitur sudah diuji di produksi".
- Saat ditanya angka, sebut angka yang benar: 13 berita, 12 terbit, 1 draf, 10 produk, 5 tabel.
- Saat ditanya query, buka `src/lib/news.ts` atau SQL editor, jangan hanya menghafal.
