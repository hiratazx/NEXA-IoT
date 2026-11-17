# Kesesuaian dengan Ketentuan Soal

Dokumen ini memetakan setiap ketentuan UTS ke fitur yang ada di aplikasi. Tujuannya supaya penguji
bisa melihat langsung di mana sebuah syarat dikerjakan, tanpa menebak dari tampilan saja.

## Ringkasan pemenuhan

| Ketentuan soal | Status | Wujud di aplikasi | Bukti |
| --- | --- | --- | --- |
| Topik website yang dipilih kelompok | Terpenuhi | Toko komponen IoT NEXA | Beranda, `/produk`, `/berita` |
| Mengubah atau membuat website serupa Sarab | Terpenuhi | Situs baru dengan arah visual editorial yang hangat | `src/app/globals.css`, `src/app/(site)/page.tsx` |
| Halaman admin hanya lewat URL | Terpenuhi | Tidak ada tautan admin di header, footer, atau halaman publik | `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/app/robots.ts` |
| Menu daftar riwayat berita minimal 10 | Terpenuhi | 13 berita awal tampil di `/admin/berita` | `src/app/admin/(panel)/berita/page.tsx` |
| Menu membuat berita minimal 10 | Terpenuhi | Form `/admin/berita/baru`, data awal 13 berita | `src/components/admin/news-form.tsx`, `src/lib/seed-data.json` |
| Menu update berita | Terpenuhi | Form `/admin/berita/[id]` | `updateNewsAction`, `updateNews` |
| Menu hapus berita | Terpenuhi | Dialog konfirmasi dan aksi hapus | `DeleteNewsDialog`, `deleteNewsAction` |
| Berita admin muncul di halaman pengunjung | Terpenuhi | Berita `published` dibaca halaman publik | `src/lib/news.ts`, `/berita`, `/berita/[slug]` |
| Presentasi | Bahan tersedia | Susunan slide, demo, dan bank pertanyaan | [09-presentasi.md](09-presentasi.md) |
| Laporan dengan cover dan Bab 1 | Bahan tersedia | Kerangka cover dan draf Bab 1 | [08-laporan.md](08-laporan.md) |

## 1. Topik yang dipilih

Topik kelompok adalah toko komponen IoT. Situs menjual board, sensor, gateway, dan kit untuk empat
pemakaian: rumah dan gedung, pertanian, industri, serta edukasi dan maker.

Alasannya, topik ini memberi tiga jenis halaman yang berbeda dan semuanya bisa diisi data nyata:

- katalog produk dengan harga, stok, dan spesifikasi,
- artikel panduan yang bisa diterbitkan dan disunting admin,
- formulir kontak dan langganan yang menulis ke database.

Topik ini juga cukup sempit untuk dikerjakan dengan benar. Tidak ada keranjang atau pembayaran,
sehingga penilaian bisa fokus ke CRUD, query, dan hubungan admin dengan halaman publik.

## 2. Referensi visual Sarab

Situs contoh Sarab dipakai sebagai referensi arah visual, bukan sebagai template yang disalin
mentah. Yang diambil adalah karakternya:

- permukaan kertas hangat, bukan putih bersih,
- judul serif besar dengan teks isi sans yang mudah dibaca,
- aksen tembaga yang dipakai terbatas,
- foto besar dan grid produk yang rapi,
- komposisi editorial dengan garis tipis, bukan kartu melayang dengan bayangan tebal.

Penerapannya ada di token warna dan tipografi `src/app/globals.css`: `paper`, `ink`, `copper`,
`Archivo`, dan `Newsreader`. Struktur halaman publik disusun ulang untuk kebutuhan toko IoT, bukan
meniru urutan section Sarab.

## 3. Halaman admin hanya lewat URL

Situs publik tidak memasang tombol atau tautan menuju `/admin`. Header publik hanya berisi tautan
ke beranda, produk, berita, dan bagian kontak. Footer juga tidak memuat tautan admin.

Pembatasannya berlapis:

1. Tidak ada tautan di komponen publik.
2. `src/app/robots.ts` menutup `/admin` dan `/admin/` dari perayap mesin pencari.
3. Layout panel memanggil `requireAdmin()`, jadi URL langsung tanpa sesi tetap dialihkan ke
   `/admin/masuk`.
4. Setiap Server Action CRUD memanggil `requireAdmin()` lagi sebelum menulis data.
5. Halaman kelola akun memanggil `requireSuperuser()`.

Jadi mengetahui URL admin saja tidak cukup. Pengguna tetap harus punya akun dan sesi yang sah.

## 4. CRUD berita

| Fitur | Rute | Aksi | Query utama |
| --- | --- | --- | --- |
| Daftar | `/admin/berita` | `listNews`, `countNews` | `SELECT ... FROM news` dengan filter status dan pencarian |
| Buat | `/admin/berita/baru` | `createNewsAction` | `INSERT INTO news (...) VALUES (...) RETURNING id` |
| Ubah | `/admin/berita/[id]` | `updateNewsAction` | `UPDATE news SET ... WHERE id = $12` |
| Hapus | dialog di daftar dan halaman ubah | `deleteNewsAction` | `DELETE FROM news WHERE id = $1` |

Data awal berisi 13 berita. Dua belas berstatus `published` dan satu berstatus `draft`. Halaman
admin menampilkan seluruh status, sedangkan halaman publik hanya membaca `published`.

Rincian alur, SQL, dan validasi ada di [04-crud-berita.md](04-crud-berita.md).

## 5. CRUD produk

Produk juga memakai CRUD lengkap karena katalog publik perlu data yang bisa diubah tanpa menyentuh
kode. Rutenya `/admin/produk`, `/admin/produk/baru`, dan `/admin/produk/[id]`. Data awal berisi 10
produk dengan empat kategori.

Rincian ada di [05-crud-produk-dan-admin.md](05-crud-produk-dan-admin.md).

## 6. Hubungan admin dan pengunjung

Alurnya satu arah:

```text
Admin menulis berita
        |
        v
Tabel news (status published)
        |
        v
Halaman publik /berita dan /berita/[slug]
```

Halaman publik memakai `force-dynamic`, jadi setiap permintaan membaca database terbaru. Setelah
aksi admin selesai, `revalidatePath` juga menyegarkan cache beranda, daftar berita, dan halaman
detail yang berubah. Tidak ada proses publish terpisah: mengubah status dari `draft` ke `published`
langsung membuat berita muncul di situs.

Produk mengikuti pola yang sama. Produk yang disimpan langsung terbaca di `/produk`, dan produk
dengan `featured = true` ikut tampil di beranda.

## 7. Bukti UTS

Bukti yang perlu diambil:

- tangkapan layar `npm run db:check` yang menunjukkan lima tabel dan jumlah baris,
- tangkapan layar SQL editor Aiven untuk query daftar tabel, hitung baris, dan rekap kategori,
- tangkapan layar daftar 13 berita di panel admin,
- tangkapan layar form tambah, form ubah, dan dialog hapus,
- tangkapan layar berita baru di halaman publik,
- tangkapan layar query sebelum dan sesudah operasi CRUD.

Langkah dan query lengkapnya ada di [07-bukti-pengujian-uts.md](07-bukti-pengujian-uts.md).

## 8. Hal yang belum bisa diklaim

Beberapa hal bergantung pada lingkungan dan belum boleh ditulis sebagai sudah selesai:

- Tanggal pengesahan dan NIDN/NIP dosen masih perlu dilengkapi di [08-laporan.md](08-laporan.md).
- Docker belum dijalankan di komputer pengembang karena Docker Desktop belum terpasang.
- Deploy produksi perlu redeploy setelah kredensial Aiven dirotasi dan koneksi menganggur
  dihentikan. Rincian operasional ada di `README.md` bagian batas koneksi Aiven.
- Pengujian CRUD langsung di Aiven perlu direkam ulang setelah kredensial baru dipasang.

Dokumen ini sengaja memisahkan fitur yang sudah ada di kode dari bukti yang masih harus diambil.
Dengan begitu, laporan tidak mengklaim pengujian yang belum dilakukan.
