# CRUD Produk, Admin, Pesan, dan Langganan

Dokumen ini melengkapi [04-crud-berita.md](04-crud-berita.md). Berita adalah fokus soal, tetapi
aplikasi juga memakai CRUD produk dan pengelolaan akun admin.

## CRUD produk

Produk dipakai di katalog publik dan bagian produk unggulan beranda. Semua operasi memakai pola
yang sama dengan berita: Server Action, validasi server, SQL berparameter, dan `revalidatePath`.

### Rute dan file

| Operasi | Rute | Komponen | Server Action | Fungsi database |
| --- | --- | --- | --- | --- |
| Daftar | `/admin/produk` | `src/app/admin/(panel)/produk/page.tsx` | - | `listProducts`, `countProducts` |
| Form baru | `/admin/produk/baru` | `src/app/admin/(panel)/produk/baru/page.tsx` | - | `getNextProductSortOrder` |
| Simpan baru | - | `ProductForm` | `createProductAction` | `createProduct` |
| Form ubah | `/admin/produk/[id]` | `src/app/admin/(panel)/produk/[id]/page.tsx` | - | `getProductById` |
| Simpan ubah | - | `ProductForm` | `updateProductAction` | `updateProduct` |
| Hapus | dialog | `DeleteProductDialog` | `deleteProductAction` | `deleteProduct` |
| Katalog publik | `/produk` | `src/app/(site)/produk/page.tsx` | - | `listProducts`, `getProductCategories` |
| Detail publik | `/produk/[slug]` | `src/app/(site)/produk/[slug]/page.tsx` | - | `getProductBySlug` |

### CREATE produk

Form baru memakai nilai awal:

- kategori pertama, yaitu `Rumah & Gedung`,
- stok `Tersedia`,
- urutan dari `MAX(sort_order) + 1`,
- satu baris spesifikasi kosong.

Alur simpan:

1. `createProductAction` memanggil `requireAdmin()`.
2. `parseProductForm()` membaca field, harga, stok, checkbox unggulan, urutan, dan pasangan
   spesifikasi.
3. Validasi dijalankan.
4. `createProduct()` membuat slug unik dan menjalankan `INSERT`.
5. `revalidatePath()` menyegarkan beranda, `/produk`, halaman detail, dan panel.
6. Admin dialihkan ke `/admin/produk/{id}?ok=dibuat`.

Query:

```sql
INSERT INTO products
  (name, slug, category, summary, description, price, stock, image, specs, featured, sort_order)
VALUES
  ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
RETURNING id;
```

`specs` dikirim sebagai `JSON.stringify(input.specs)`. Contoh nilai parameter:

```ts
[
  "Sensor Suhu DHT22",
  "sensor-suhu-dht22",
  "Rumah & Gedung",
  "Sensor suhu dan kelembapan untuk pemantauan ruang.",
  "Deskripsi lengkap produk...",
  45000,
  "Tersedia",
  "/img/produk/dht22.jpg",
  '{"Tegangan kerja":"3.3V sampai 5V","Antarmuka":"Digital"}',
  false,
  11,
]
```

### READ produk

Daftar admin memakai filter kategori dan pencarian:

```sql
SELECT *
FROM products
WHERE (category = $1)
  AND (name ILIKE $2 OR summary ILIKE $2 OR description ILIKE $2)
ORDER BY sort_order ASC, name ASC;
```

Halaman admin tidak memotong jumlah baris. Katalog publik juga memakai `listProducts()` tanpa
batas, lalu menampilkan semua produk dalam grid.

Produk unggulan untuk beranda:

```sql
SELECT *
FROM products
WHERE featured = TRUE
ORDER BY sort_order ASC
LIMIT $1;
```

Detail publik:

```sql
SELECT *
FROM products
WHERE slug = $1;
```

Tidak ada status draf untuk produk. Produk yang disimpan langsung tampil di katalog. Stok `Habis`
tetap tampil, hanya statusnya berubah. Untuk benar-benar menghilangkan produk dari katalog, admin
harus menghapusnya. Perilaku ini berbeda dari berita yang punya status `published` dan `draft`.

### UPDATE produk

Query:

```sql
UPDATE products SET
  name = $1,
  slug = $2,
  category = $3,
  summary = $4,
  description = $5,
  price = $6,
  stock = $7,
  image = $8,
  specs = $9,
  featured = $10,
  sort_order = $11
WHERE id = $12;
```

Slug dicek ulang dengan `uniqueProductSlug(base, id)`. Jika nama berubah dan slug lama masih
dipakai, slug tetap dipertahankan kecuali admin mengubahnya. `created_at` tidak diubah karena
tabel produk tidak punya kolom `updated_at`.

### DELETE produk

```sql
DELETE FROM products WHERE id = $1;
```

Dialog konfirmasi memakai `<dialog>` dan tombol hapus menampilkan keadaan `Menghapus...` saat
proses berjalan. Setelah berhasil, admin kembali ke `/admin/produk?ok=dihapus`.

### Validasi produk

| Field | Aturan | Pesan |
| --- | --- | --- |
| `name` | 3 sampai 120 karakter | Nama produk minimal 3 karakter. / maksimal 120 karakter. |
| `slug` | opsional, huruf kecil, angka, tanda hubung | Gunakan huruf kecil, angka, dan tanda hubung saja. |
| `category` | salah satu dari 4 kategori | Pilih kategori yang tersedia. |
| `summary` | 20 sampai 240 karakter | Ringkasan minimal 20 karakter. / maksimal 240 karakter. |
| `description` | minimal 40 karakter | Deskripsi minimal 40 karakter. |
| `price` | bilangan bulat 0 atau lebih | Harga harus bilangan bulat 0 atau lebih, tanpa titik atau koma. |
| `stock` | `Tersedia`, `Pre-order`, atau `Habis` | Pilih status stok yang tersedia. |
| `image` | kosong, diawali `/`, atau `https://` | Gunakan path lokal yang dimulai dengan / atau URL https. |
| `sortOrder` | bilangan bulat 0 atau lebih, kosong berarti 0 | Urutan harus bilangan bulat 0 atau lebih. |
| `specs` | setiap baris punya nama dan nilai, nama unik, maksimal 12 | Setiap baris spesifikasi perlu nama dan nilai. / Nama spesifikasi dipakai lebih dari sekali. / Maksimal 12 baris spesifikasi. |

Kategori produk:

- `Rumah & Gedung`
- `Pertanian`
- `Industri`
- `Edukasi & Maker`

Harga disimpan sebagai integer rupiah. Admin mengetik `45000`, bukan `45.000` atau `Rp45.000`.
Halaman publik memformatnya dengan `Intl.NumberFormat("id-ID", { style: "currency", currency:
"IDR" })`.

## Akun admin

Akun admin disimpan di tabel `admins` dan dikelola lewat `/admin/kelola-admin`. Halaman ini hanya
terbuka untuk peran `superuser`.

### Operasi yang tersedia

| Operasi | Aksi | Query |
| --- | --- | --- |
| Daftar akun | `listAdmins()` | `SELECT ... FROM admins WHERE email NOT LIKE '\_\_%' ORDER BY created_at ASC` |
| Tambah akun | `createAdminAction` | `INSERT INTO admins (email, name, role, password_hash) VALUES (...) RETURNING id` |
| Ubah akun | `updateAdminAction` | `UPDATE admins SET email = $1, name = $2, role = $3 WHERE id = $4` |
| Reset kata sandi | `resetAdminPasswordAction` | `UPDATE admins SET password_hash = $1, session_version = session_version + 1 WHERE id = $2` |
| Hapus akun | `deleteAdminAction` | `DELETE FROM admins WHERE id = $1` |
| Login | `loginAction` | `SELECT ... FROM admins WHERE lower(email) = lower($1)` lalu update `last_login_at` |

### Login dan sesi

1. Admin membuka `/admin/masuk` dan mengirim email serta kata sandi.
2. `authenticateAdmin()` mencari email tanpa membedakan huruf besar/kecil.
3. Jika email tidak ada, `spendVerifyTime()` menjalankan verifikasi terhadap hash dummy agar waktu
   respons tidak membocorkan apakah email terdaftar.
4. Jika email ada, `verifyPassword()` membandingkan hash scrypt dengan `timingSafeEqual`.
5. Setelah cocok, `last_login_at` diperbarui dan cookie sesi dibuat.
6. Cookie berisi `expiresAt`, `adminId`, `sessionVersion`, nonce acak, dan tanda tangan HMAC.
7. Sesi berlaku 8 jam. Cookie memakai `httpOnly`, `SameSite=Lax`, dan `secure` saat berjalan di
   Vercel atau saat `COOKIE_SECURE=true`.

`requireAdmin()` membaca cookie, memeriksa tanda tangan, memeriksa masa berlaku, lalu mencocokkan
`session_version` dengan nilai di database. Kalau admin dihapus atau kata sandinya direset, versi
berubah dan sesi lama otomatis ditolak.

### Pengaman di server

- Semua aksi kelola admin memanggil `requireSuperuser()`.
- Admin biasa tidak bisa membuka halaman kelola admin meski mengetahui URL-nya.
- Superuser tidak bisa mengubah peran akunnya sendiri.
- Superuser terakhir tidak bisa diturunkan menjadi admin.
- Superuser terakhir tidak bisa dihapus.
- Akun tidak bisa menghapus dirinya sendiri.
- Email harus unik tanpa membedakan huruf besar/kecil.
- Kata sandi minimal 10 dan maksimal 200 karakter.
- Kata sandi disimpan sebagai hash scrypt, bukan teks biasa.

### Bootstrap superuser pertama

Saat tabel `admins` belum punya akun sungguhan, aplikasi membuat superuser dari `ADMIN_EMAIL` dan
`ADMIN_PASSWORD`. Setelah itu, penanda `__bootstrap_superuser` ditulis. Penanda mencegah akun
dibuat ulang jika superuser asli sengaja dihapus.

`npm run db:seed` melakukan bootstrap yang sama. Di Vercel, `ADMIN_PASSWORD` wajib diisi. Di lokal,
jika kosong, aplikasi memakai kata sandi demo `nexa-admin`.

## Pesan kontak

Formulir kontak di beranda memakai Server Action `sendContactMessage`.

| Operasi | Fungsi | Query |
| --- | --- | --- |
| Create | `createMessage` | `INSERT INTO messages (name, email, topic, message) VALUES ($1, $2, $3, $4)` |
| Read | `listMessages(limit)` | `SELECT ... FROM messages ORDER BY created_at DESC LIMIT $1` |

Validasi:

- nama minimal 2 karakter,
- email harus cocok dengan pola email sederhana,
- topik harus salah satu dari `Pertanyaan produk`, `Bantuan proyek`, `Kerja sama`, `Lainnya`,
- pesan 10 sampai 2.000 karakter.

Tidak ada fitur balas atau hapus pesan di panel. Pesan hanya dibaca.

## Langganan email

Formulir langganan memakai `subscribeEmail`.

```sql
INSERT INTO subscribers (email) VALUES ($1)
ON CONFLICT DO NOTHING
RETURNING id;
```

- Email diubah ke huruf kecil sebelum disimpan.
- Indeks unik pada `lower(email)` mencegah duplikat.
- `RETURNING id` dipakai untuk membedakan pendaftaran baru dan email yang sudah ada.
- Panel admin menampilkan daftar lewat `listSubscribers(limit)`.

## Ringkasan CRUD seluruh aplikasi

| Entitas | Create | Read | Update | Delete | Siapa yang boleh |
| --- | --- | --- | --- | --- | --- |
| Berita | ya | ya | ya | ya | admin dan superuser |
| Produk | ya | ya | ya | ya | admin dan superuser |
| Admin | ya | ya | ya | ya | superuser |
| Pesan | ya, dari publik | ya | tidak | tidak | publik membuat, admin membaca |
| Langganan | ya, dari publik | ya | tidak | tidak | publik membuat, admin membaca |

Dengan begitu, syarat CRUD berita terpenuhi, dan aplikasi tetap punya alur data lain yang masuk
akal untuk topik toko.
