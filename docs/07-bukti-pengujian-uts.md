# Bukti Pengujian untuk UTS

Dokumen ini berisi query yang bisa dijalankan di Aiven PG Studio, hasil yang diharapkan, dan
checklist pengujian aplikasi. Simpan tangkapan layar setiap langkah sebagai bukti.

## Alat yang dipakai

| Alat | Fungsi |
| --- | --- |
| Aiven Console, PG Studio, SQL editor | menjalankan query dan menangkap hasil |
| `npm run db:check` | memeriksa koneksi, tabel, dan jumlah baris dari terminal |
| Panel admin | membuktikan create, read, update, delete lewat aplikasi |
| Halaman publik | membuktikan berita admin muncul ke pengunjung |

## 1. Bukti tabel

Query:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

Hasil yang diharapkan:

| table_name |
| --- |
| admins |
| messages |
| news |
| products |
| subscribers |

Jika ada tabel lain di database yang sama, abaikan. Yang dinilai adalah lima tabel aplikasi di atas.

## 2. Bukti jumlah baris

```sql
SELECT 'news' AS tabel, COUNT(*) AS baris FROM news
UNION ALL SELECT 'products', COUNT(*) FROM products
UNION ALL SELECT 'messages', COUNT(*) FROM messages
UNION ALL SELECT 'subscribers', COUNT(*) FROM subscribers
UNION ALL SELECT 'admins', COUNT(*) FROM admins
WHERE email NOT LIKE '\_\_%';
```

Hasil yang diharapkan setelah seed:

| tabel | baris |
| --- | --- |
| news | 13 |
| products | 10 |
| messages | 0 |
| subscribers | 0 |
| admins | 1 |

Penanda bootstrap `__bootstrap_superuser` tidak dihitung. Jika sudah ada pesan atau langganan dari
pengujian, angkanya boleh lebih besar. Yang penting `news` minimal 10 dan `products` minimal 1.

## 3. Bukti status berita

```sql
SELECT status, COUNT(*) AS jumlah
FROM news
GROUP BY status
ORDER BY status;
```

Hasil yang diharapkan:

| status | jumlah |
| --- | --- |
| draft | 1 |
| published | 12 |

Ini membuktikan 12 berita tampil di publik dan 1 draf hanya ada di admin.

## 4. Bukti kategori berita

```sql
SELECT category, COUNT(*) AS jumlah
FROM news
GROUP BY category
ORDER BY jumlah DESC, category ASC;
```

Hasil yang diharapkan:

| category | jumlah |
| --- | --- |
| Catatan Bengkel | 3 |
| Jaringan | 3 |
| Panduan | 3 |
| Proyek | 3 |
| Sensor | 1 |

Untuk kategori yang benar-benar tampil di publik, tambahkan filter:

```sql
SELECT category, COUNT(*) AS jumlah
FROM news
WHERE status = 'published'
GROUP BY category
ORDER BY jumlah DESC, category ASC;
```

Hasilnya sama, kecuali `Catatan Bengkel` menjadi 2 karena satu berita kategori itu masih draf.

## 5. Bukti lima berita terbit terbaru

```sql
SELECT id, title, category, published_at
FROM news
WHERE status = 'published'
ORDER BY published_at DESC NULLS LAST
LIMIT 5;
```

Hasil yang diharapkan dari data awal:

| title | category |
| --- | --- |
| Apa itu MQTT dan kapan sebaiknya dipakai | Jaringan |
| Memilih sensor suhu untuk proyek IoT: DHT22, BME280, atau DS18B20 | Sensor |
| Checklist sebelum membeli board ESP32 | Panduan |
| Membuat alarm kelembapan tanah tanpa cloud | Proyek |
| Kenapa pembacaan sensor di lapangan bisa melenceng | Catatan Bengkel |

Tanggal tidak ditulis di sini karena format tampilan bisa berbeda antara SQL editor dan aplikasi.
Yang penting urutannya menurun.

## 6. Bukti rekap produk

```sql
SELECT category,
       COUNT(*) AS jumlah_produk,
       MIN(price) AS harga_terendah,
       MAX(price) AS harga_tertinggi
FROM products
GROUP BY category
ORDER BY jumlah_produk DESC, category;
```

Hasil yang diharapkan:

| category | jumlah_produk | harga_terendah | harga_tertinggi |
| --- | --- | --- | --- |
| Edukasi & Maker | 4 | 45000 | 385000 |
| Rumah & Gedung | 3 | 65000 | 145000 |
| Pertanian | 2 | 55000 | 1850000 |
| Industri | 1 | 1250000 | 1250000 |

Angka harga bisa berubah jika produk diedit. Yang tetap: empat kategori dan total 10 produk.

## 7. Bukti INSERT, UPDATE, DELETE

Jalankan blok ini di SQL editor. Transaksi diakhiri `ROLLBACK` agar data uji tidak tertinggal.

```sql
BEGIN;

INSERT INTO news (title, slug, category, excerpt, content, status)
VALUES (
  'Uji query UTS',
  'uji-query-uts',
  'Panduan',
  'Bukti insert dari SQL editor untuk tugas UTS.',
  'Isi uji yang cukup panjang untuk membuktikan insert berjalan.',
  'draft'
)
RETURNING id, title, status;

UPDATE news
SET status = 'published',
    published_at = now(),
    updated_at = now()
WHERE slug = 'uji-query-uts'
RETURNING id, title, status, published_at;

DELETE FROM news
WHERE slug = 'uji-query-uts'
RETURNING id, title;

ROLLBACK;
```

Hasil yang diharapkan:

1. `INSERT` mengembalikan satu baris dengan status `draft`.
2. `UPDATE` mengembalikan satu baris dengan status `published` dan `published_at` terisi.
3. `DELETE` mengembalikan satu baris dengan slug uji.
4. `ROLLBACK` membatalkan semuanya, sehingga jumlah berita kembali 13.

Jika SQL editor hanya menampilkan hasil pernyataan terakhir, jalankan `INSERT`, `UPDATE`, dan
`DELETE` satu per satu. Setelah `DELETE`, tidak perlu `ROLLBACK` karena data uji sudah hilang.
Cek ulang dengan:

```sql
SELECT COUNT(*) AS total FROM news;
```

## 8. Bukti dari terminal

```bash
npm run db:check
```

Contoh keluaran yang diharapkan:

```text
Diagnosa database NEXA

Mode        : Postgres (TCP)
Host        : pg-xxxx-nama.f.aivencloud.com
URL dari    : .env.local

Tabel di database ini (5): admins, messages, news, products, subscribers

Jumlah baris:
  news         13
  products     10
  messages     0
  subscribers  0
  admins       1

KESIMPULAN: database terisi (24 baris, penanda bootstrap tidak dihitung).
```

Jumlah total bisa berubah jika ada pesan atau langganan baru. Tangkap layar bagian tabel dan
kesimpulan.

## 9. Bukti CRUD lewat panel admin

### Sebelum uji

```sql
SELECT COUNT(*) AS total FROM news;
SELECT id, title, status FROM news ORDER BY id;
```

Catat jumlah awal, yaitu 13.

### Langkah uji

| Langkah | Tindakan | Bukti yang diambil |
| --- | --- | --- |
| 1 | Buka `/admin/masuk`, masuk dengan akun superuser | tangkapan layar halaman masuk dan ringkasan admin |
| 2 | Buka `/admin/berita` | tangkapan layar daftar 13 berita dan tab 13/12/1 |
| 3 | Klik **Tulis berita**, isi form, simpan sebagai terbit | tangkapan layar form dan pesan `dibuat` |
| 4 | Jalankan `SELECT COUNT(*) FROM news;` | jumlah menjadi 14 |
| 5 | Buka `/berita`, cari judul baru | tangkapan layar judul muncul di publik |
| 6 | Buka `/admin/berita/{id}`, ubah judul, simpan | tangkapan layar pesan `diperbarui` |
| 7 | Jalankan `SELECT title, updated_at FROM news WHERE id = ...;` | judul dan waktu berubah |
| 8 | Ubah status menjadi draf | tangkapan layar berita hilang dari `/berita` |
| 9 | Hapus berita lewat dialog | tangkapan layar konfirmasi dan pesan `dihapus` |
| 10 | Jalankan `SELECT COUNT(*) FROM news;` | jumlah kembali 13 |

### Sesudah uji

```sql
SELECT COUNT(*) AS total FROM news;
SELECT id, title, status, updated_at FROM news ORDER BY updated_at DESC LIMIT 5;
```

Yang dibuktikan:

- tabel `news` bertambah saat create,
- baris berubah saat update,
- baris hilang saat delete,
- halaman publik hanya menampilkan status `published`.

## 10. Bukti admin tidak punya tautan publik

1. Buka beranda, `/produk`, dan `/berita`.
2. Periksa header, menu seluler, dan footer.
3. Tunjukkan tidak ada teks atau tombol menuju `/admin`.
4. Buka `/admin` langsung. Tanpa sesi, halaman dialihkan ke `/admin/masuk`.
5. Masuk, lalu keluarkan cookie atau tunggu sesi berakhir. Halaman admin kembali menolak.

Tangkapan layar yang disarankan: header publik, footer publik, dan halaman `/admin/masuk` yang
hanya bisa dicapai lewat URL.

## 11. Status verifikasi

| Pemeriksaan | Status | Catatan |
| --- | --- | --- |
| `npx tsc --noEmit` | lulus | pemeriksaan tipe setelah perbaikan pool |
| `npm run lint` | lulus dengan peringatan | 0 error, 11 peringatan lama tentang `<img>` |
| `npm run build` | lulus | build produksi Next.js |
| Query tabel dan hitungan di Aiven | perlu direkam ulang | lakukan setelah kredensial baru dipasang |
| CRUD berita lewat browser | perlu direkam ulang | ikuti langkah di atas |
| Deploy Vercel | menunggu redeploy | pastikan `DATABASE_URL` baru dan `PG_POOL_MAX=1` |
| Docker | belum diuji | Docker Desktop belum terpasang di komputer pengembang |

Jangan menulis "sudah diuji" untuk baris yang statusnya belum direkam. Bukti UTS yang sah adalah
tangkapan layar atau rekaman dari lingkungan yang benar-benar dijalankan.

## 12. Jika muncul error koneksi

| Gejala | Penyebab umum | Tindakan |
| --- | --- | --- |
| `remaining connection slots are reserved` | slot Aiven gratis habis | tutup sesi menganggur, redeploy, biarkan `PG_POOL_MAX=1` |
| `28P01` atau `password authentication failed` | kata sandi salah atau sudah dirotasi | salin ulang Service URI |
| `3D000` | nama database salah | periksa bagian akhir URI, biasanya `defaultdb` |
| `ENOTFOUND` | host salah atau service dihapus | periksa host di Aiven Console |
| error sertifikat atau SSL | `sslmode` tidak sesuai | gunakan `sslmode=require` |

Query untuk melihat koneksi menganggur:

```sql
SELECT pid, usename, application_name, client_addr, state,
       now() - state_change AS idle_for
FROM pg_stat_activity
WHERE backend_type = 'client backend'
ORDER BY idle_for DESC;
```

Hentikan koneksi menganggur selain sesi SQL editor:

```sql
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE backend_type = 'client backend'
  AND pid <> pg_backend_pid()
  AND state = 'idle'
  AND state_change < now() - interval '30 seconds';
```

## 13. Daftar tangkapan layar untuk laporan

Simpan dengan nama yang mudah dikenali, misalnya:

```text
bukti/01-tabel.png
bukti/02-jumlah-baris.png
bukti/03-status-berita.png
bukti/04-kategori-berita.png
bukti/05-admin-daftar-13.png
bukti/06-admin-form-baru.png
bukti/07-admin-setelah-create.png
bukti/08-publik-berita-baru.png
bukti/09-admin-update.png
bukti/10-admin-hapus.png
bukti/11-db-check.png
bukti/12-query-crud.png
```

Folder `bukti/` tidak harus di-commit. Yang penting gambar tersedia saat laporan dikumpulkan.
