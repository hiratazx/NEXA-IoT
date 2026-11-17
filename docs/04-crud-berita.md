# CRUD Berita

CRUD berita adalah bagian utama tugas. Semua operasi berjalan di server dan menulis langsung ke
tabel `news` di PostgreSQL.

## CRUD ini memakai apa

| Bagian | Teknologi atau pola |
| --- | --- |
| Pengiriman form | Next.js Server Action (`"use server"`) |
| Form di browser | React 19, `useActionState`, HTML form biasa |
| Validasi | fungsi server `parseNewsForm()` di `src/app/admin/actions.ts` |
| Akses database | `pg.Pool` lewat `dbAll`, `dbGet`, `dbRun` |
| Query | SQL PostgreSQL dengan placeholder `$1`, `$2`, dan seterusnya |
| Otorisasi | `requireAdmin()` sebelum setiap operasi |
| Segarkan tampilan | `revalidatePath()` setelah data berubah |
| Pesan hasil | query string `?ok=dibuat`, `?ok=diperbarui`, `?ok=dihapus` |

Tidak ada ORM, tidak ada endpoint REST khusus CRUD, dan tidak ada query yang menyisipkan input
pengguna sebagai potongan string SQL.

## Peta rute dan file

| Operasi | Rute | Komponen | Server Action | Fungsi database |
| --- | --- | --- | --- | --- |
| Daftar | `/admin/berita` | `src/app/admin/(panel)/berita/page.tsx` | - | `listNews`, `countNews`, `getNewsStats` |
| Form baru | `/admin/berita/baru` | `src/app/admin/(panel)/berita/baru/page.tsx` | - | - |
| Simpan baru | - | `NewsForm` | `createNewsAction` | `createNews` |
| Form ubah | `/admin/berita/[id]` | `src/app/admin/(panel)/berita/[id]/page.tsx` | - | `getNewsById` |
| Simpan ubah | - | `NewsForm` | `updateNewsAction` | `updateNews` |
| Hapus | dialog | `DeleteNewsDialog` | `deleteNewsAction` | `deleteNews` |
| Baca publik | `/berita` | `src/app/(site)/berita/page.tsx` | - | `listNews`, `countNews`, `getNewsCategories` |
| Detail publik | `/berita/[slug]` | `src/app/(site)/berita/[slug]/page.tsx` | - | `getNewsBySlug`, `getRelatedNews`, `incrementNewsViews` |

## CREATE: membuat berita

### Alur

1. Admin membuka `/admin/berita/baru`.
2. `NewsForm` tampil dengan nilai awal: kategori `Panduan`, status `draft`, penulis `Tim NEXA`.
3. Admin mengisi judul, slug (opsional), kategori, ringkasan, isi, gambar (opsional), penulis,
   status, unggulan, dan tanggal terbit (opsional).
4. Form dikirim ke `createNewsAction`.
5. Action memanggil `requireAdmin()`. Tanpa sesi sah, request dialihkan ke `/admin/masuk`.
6. `parseNewsForm()` memangkas spasi, membaca checkbox `featured`, dan mengubah tanggal
   `datetime-local` dari WITA menjadi ISO UTC.
7. Validasi dijalankan. Jika ada kesalahan, action mengembalikan `fieldErrors` dan nilai form
   sebelumnya, tanpa menulis ke database.
8. `createNews()` membuat slug unik, menentukan `published_at`, lalu menjalankan `INSERT`.
9. `revalidatePath()` menyegarkan beranda, `/berita`, halaman detail, dan panel admin.
10. Admin dialihkan ke `/admin/berita/{id}?ok=dibuat`.

### Query INSERT

```sql
INSERT INTO news
  (title, slug, category, excerpt, content, image, author, status, featured, published_at, created_at, updated_at)
VALUES
  ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
RETURNING id;
```

Nilai dikirim sebagai array parameter:

```ts
[
  input.title,
  slug,
  input.category,
  input.excerpt,
  input.content,
  input.image,
  input.author,
  input.status,
  input.featured,
  publishedAt,
  stamp,
  stamp,
]
```

`RETURNING id` dipakai untuk mengalihkan admin ke halaman ubah berita yang baru dibuat.

### Aturan slug

- Jika admin mengisi slug, nilai itu dipakai setelah divalidasi.
- Jika kosong, slug dibuat dari judul dengan `slugify()`.
- `slugify()` menormalkan huruf, mengubah karakter selain huruf dan angka menjadi tanda hubung,
  lalu memotong panjangnya menjadi 90 karakter.
- `uniqueNewsSlug()` mengecek tabel. Jika slug sudah dipakai, akhiran `-2`, `-3`, dan seterusnya
  ditambahkan sampai unik.
- Saat update, id berita saat ini dikecualikan agar slug sendiri tidak dianggap bentrok.

### Aturan waktu terbit

```ts
const stamp = new Date().toISOString();
const publishedAt =
  input.status === "published" ? input.publishedAt || stamp : null;
```

- Status `published` tanpa tanggal: memakai waktu sekarang.
- Status `published` dengan tanggal: memakai tanggal yang diisi admin.
- Status `draft`: `published_at` diisi `null`.

Input `datetime-local` tidak membawa zona waktu. `parseWitaDateTime()` menambahkan `+08:00` karena
admin mengisi waktu dalam WITA. Contoh: `2026-11-18T14:30` menjadi `2026-11-18T14:30:00+08:00`,
lalu disimpan sebagai UTC.

## READ: daftar dan detail

### Daftar di panel admin

`/admin/berita` memanggil:

```ts
listNews({ status, query: query || undefined, limit: 100 })
countNews({ status, query: query || undefined })
getNewsStats()
```

`status` bisa `all`, `published`, atau `draft`. Pencarian memakai `ILIKE` pada judul, ringkasan,
dan isi. Panel menampilkan 100 baris terbaru, sedangkan data saat ini 13 baris.

Query dasarnya:

```sql
SELECT *
FROM news
WHERE status = $1
ORDER BY COALESCE(published_at, created_at) DESC
LIMIT $2 OFFSET $3;
```

Bagian `WHERE` disusun oleh `whereClause()`:

```ts
if (status !== "all") clauses.push(`status = ${param(status)}`);
if (category) clauses.push(`category = ${param(category)}`);
if (query) {
  const needle = `%${query}%`;
  clauses.push(
    `(title ILIKE ${param(needle)} OR excerpt ILIKE ${param(needle)} OR content ILIKE ${param(needle)})`,
  );
}
```

Nilai `status`, `category`, dan `query` selalu menjadi parameter. Yang disusun sebagai potongan SQL
hanya nama kolom tetap dan operator, bukan input pengguna.

Hitungan untuk tab:

```sql
SELECT
  COUNT(*) AS total,
  SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
  SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft,
  COALESCE(SUM(views), 0) AS views
FROM news;
```

Dengan data awal, hasilnya: total 13, terbit 12, draf 1.

### Daftar di halaman publik

`/berita` memakai `listNews({ limit: 60 })` tanpa filter status. Nilai bawaan `status` di
`whereClause()` adalah `published`, jadi draf tidak pernah ikut terbaca. Kategori yang tampil juga
hanya kategori dari berita terbit:

```sql
SELECT category, COUNT(*) AS total
FROM news
WHERE status = 'published'
GROUP BY category
ORDER BY total DESC, category ASC;
```

Pencarian publik memakai query yang sama dengan admin, tetapi status tetap `published`.

### Detail publik

```sql
SELECT *
FROM news
WHERE slug = $1 AND status = 'published';
```

Jika slug tidak ada atau beritanya masih draf, `getNewsBySlug()` mengembalikan `null` dan halaman
memanggil `notFound()`. Berita draf tidak bisa dibuka lewat URL detail, meskipun slug-nya diketahui.

Setiap kali detail dibuka, penghitung baca naik:

```sql
UPDATE news SET views = views + 1 WHERE id = $1;
```

Berita terkait memakai kategori yang sama:

```sql
SELECT *
FROM news
WHERE status = 'published' AND category = $1 AND id != $2
ORDER BY COALESCE(published_at, created_at) DESC
LIMIT $3;
```

## UPDATE: mengubah berita

### Alur

1. Admin membuka `/admin/berita/{id}`.
2. Halaman memanggil `getNewsById()` untuk membaca berita, termasuk yang masih draf.
3. `NewsForm` diisi dengan nilai yang sudah ada. Tanggal terbit diubah ke format `datetime-local`
   WITA oleh `toDatetimeLocal()`.
4. Form dikirim ke `updateNewsAction(id, ...)`.
5. Action memanggil `requireAdmin()`, lalu `parseNewsForm()` dan validasi yang sama seperti create.
6. `updateNews()` membaca baris lama. Jika tidak ada, fungsi mengembalikan `false`.
7. Slug dicek ulang dengan mengecualikan id saat ini.
8. `published_at` dihitung:
   - status `published`: pakai tanggal form, atau tanggal terbit lama, atau waktu sekarang,
   - status `draft`: menjadi `null`.
9. Query `UPDATE` dijalankan, lalu admin dialihkan ke `?ok=diperbarui`.

### Query UPDATE

```sql
UPDATE news SET
  title = $1,
  slug = $2,
  category = $3,
  excerpt = $4,
  content = $5,
  image = $6,
  author = $7,
  status = $8,
  featured = $9,
  published_at = $10,
  updated_at = $11
WHERE id = $12;
```

Kolom `views` tidak ikut diubah. `updated_at` diisi waktu sekarang, bukan oleh trigger database.
Kolom `created_at` tetap.

Saat status diubah dari `published` ke `draft`, `published_at` dikosongkan. Berita langsung hilang
dari daftar publik, tetapi tetap ada di panel admin. Saat diterbitkan lagi tanpa tanggal baru,
`published_at` memakai waktu terbit ulang.

## DELETE: menghapus berita

### Alur

1. Tombol **Hapus** membuka elemen `<dialog>` dari `DeleteNewsDialog`.
2. Dialog menampilkan judul berita dan peringatan bahwa tindakan tidak bisa dibatalkan.
3. Tombol **Batal** memakai `<form method="dialog">` untuk menutup dialog.
4. Tombol **Hapus berita** mengirim form ke `deleteNewsAction(id)`.
5. Action memanggil `requireAdmin()`, menjalankan `deleteNews()`, menyegarkan path, lalu mengalihkan
   ke `/admin/berita?ok=dihapus`.
6. Jika id tidak ditemukan, hasilnya `changes = 0` dan admin mendapat pesan `error=tidak-ditemukan`.

### Query DELETE

```sql
DELETE FROM news WHERE id = $1;
```

`dbRun()` mengembalikan `rowCount`. `deleteNews()` memakai nilai itu untuk menentukan apakah ada
baris yang benar-benar terhapus.

## Validasi berita

Semua aturan diperiksa di server. Atribut HTML seperti `required` hanya membantu di browser dan
tidak dianggap sebagai pengaman.

| Field | Aturan | Pesan |
| --- | --- | --- |
| `title` | minimal 6 karakter | Judul minimal 6 karakter. |
| `title` | maksimal 140 karakter | Judul maksimal 140 karakter. |
| `slug` | opsional, huruf kecil, angka, tanda hubung | Gunakan huruf kecil, angka, dan tanda hubung saja. |
| `category` | harus salah satu dari 5 kategori | Pilih kategori yang tersedia. |
| `excerpt` | minimal 20 karakter | Ringkasan minimal 20 karakter. |
| `excerpt` | maksimal 320 karakter | Ringkasan maksimal 320 karakter. |
| `content` | minimal 40 karakter | Isi berita minimal 40 karakter. |
| `author` | minimal 2 karakter | Tulis nama penulis setidaknya 2 karakter. |
| `image` | kosong, diawali `/`, atau `https://` | Gunakan path lokal yang dimulai dengan / atau URL https. |
| `status` | `published` atau `draft` | Pilih status yang tersedia. |
| `publishedAt` | tanggal valid atau kosong | Tanggal terbit tidak valid. |

Kategori yang tersedia:

- `Panduan`
- `Proyek`
- `Sensor`
- `Jaringan`
- `Catatan Bengkel`

Batas panjang teks tidak ditegakkan oleh kolom `text` di database. Batas itu ada di validasi
aplikasi. Kalau ada orang yang menulis langsung ke database, batas tersebut bisa dilewati. Untuk
tugas ini, seluruh penulisan berita memang lewat Server Action yang sudah memvalidasi.

## Setelah simpan: kenapa halaman publik langsung berubah

`revalidateNews()` memanggil:

```ts
revalidatePath("/");
revalidatePath("/berita");
if (slug) revalidatePath(`/berita/${slug}`);
revalidatePath("/admin");
revalidatePath("/admin/berita");
```

Halaman detail disegarkan dengan slug yang dikirim form. Jika slug dibuat otomatis dari judul,
halaman publik tetap membaca data terbaru karena memakai `force-dynamic`. Kombinasi keduanya
membuat perubahan admin terlihat pada permintaan berikutnya tanpa deploy ulang.

## Bukti jumlah 10 postingan

Data awal di `src/lib/seed-data.json` berisi 13 berita:

- 12 berstatus `published`,
- 1 berstatus `draft`,
- 4 ditandai `featured`,
- 5 kategori terisi.

Panel admin menampilkan seluruh 13 baris. Form create tidak punya batas jumlah postingan, jadi
admin bisa menambah lebih dari 10 kapan saja. Untuk demo UTS, buat satu berita baru, ubah, lalu
hapus. Dengan begitu jumlah awal tetap 13 dan bukti CRUD tetap terekam.

## Skenario demo yang disarankan

1. Masuk ke `/admin/masuk`.
2. Buka `/admin/berita`. Tunjukkan tab Semua 13, Terbit 12, Draf 1.
3. Klik **Tulis berita**. Isi:
   - judul: `Uji CRUD berita dari panel admin`
   - kategori: `Panduan`
   - ringkasan: `Berita uji untuk membuktikan create, update, dan delete pada tabel news.`
   - isi: minimal 40 karakter yang menjelaskan tujuan pengujian.
   - penulis: `Tim NEXA`
   - status: `Terbit`
4. Simpan. Tunjukkan pesan `dibuat` dan baris baru di daftar.
5. Buka `/berita`, tunjukkan judul baru muncul.
6. Kembali ke panel, ubah judul menjadi `Uji CRUD berita yang sudah diubah`. Simpan, lalu muat
   ulang halaman publik.
7. Ubah status menjadi `Draf`. Tunjukkan berita hilang dari `/berita`, tetapi masih ada di panel.
8. Buka dialog hapus, batalkan sekali, lalu buka lagi dan hapus. Tunjukkan berita hilang dari
   panel dan URL publiknya menjadi 404.

## Hal yang mudah ditanya penguji

**Apakah draf bisa diakses lewat URL?**
Tidak. `getNewsBySlug()` menambahkan `AND status = 'published'`. Draf menghasilkan 404.

**Bagaimana kalau dua judul sama?**
Slug pertama dipakai, judul kedua mendapat akhiran `-2`. `uniqueNewsSlug()` mengecek sampai nilai
yang dipilih belum ada.

**Apakah admin bisa mengubah tanggal terbit?**
Bisa. Tanggal di form dibaca sebagai WITA, diubah ke UTC untuk `timestamptz`, lalu ditampilkan
kembali dalam WITA.

**Apakah delete benar-benar menghapus?**
Ya. Tidak ada soft delete. Baris dihapus dari tabel. Karena itu dialog konfirmasi ditampilkan
sebelum aksi dijalankan.

**Apakah berita yang dihapus bisa dikembalikan?**
Tidak lewat aplikasi. Pemulihan hanya bisa dari backup database.
