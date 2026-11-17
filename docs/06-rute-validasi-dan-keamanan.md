# Rute, Validasi, dan Keamanan

## Daftar rute

| Rute | Akses | Isi |
| --- | --- | --- |
| `/` | publik | beranda, produk pilihan, berita terbaru, kontak |
| `/produk` | publik | katalog dan filter kategori |
| `/produk/[slug]` | publik | detail produk dan spesifikasi |
| `/berita` | publik | daftar berita, filter kategori, pencarian |
| `/berita/[slug]` | publik | isi berita dan berita terkait |
| `/admin/masuk` | publik, tanpa tautan | formulir masuk admin |
| `/admin` | admin | ringkasan jumlah berita, produk, pesan, langganan |
| `/admin/berita` | admin | daftar 13 berita, filter status, pencarian |
| `/admin/berita/baru` | admin | formulir berita baru |
| `/admin/berita/[id]` | admin | formulir ubah dan tombol hapus |
| `/admin/produk` | admin | daftar produk, filter kategori, pencarian |
| `/admin/produk/baru` | admin | formulir produk baru |
| `/admin/produk/[id]` | admin | formulir ubah dan tombol hapus |
| `/admin/akun` | admin | ganti kata sandi sendiri |
| `/admin/kelola-admin` | superuser | daftar akun admin |
| `/admin/kelola-admin/baru` | superuser | formulir tambah admin |
| `/admin/kelola-admin/[id]` | superuser | formulir ubah admin dan reset kata sandi |
| `/admin/pesan` | admin | pesan dari formulir kontak |
| `/admin/langganan` | admin | email dari formulir langganan |
| `/robots.txt` | publik | aturan perayap, menutup `/admin` |

Route group Next.js:

- `src/app/(site)/` untuk halaman publik dengan header dan footer.
- `src/app/admin/` untuk halaman admin.
- `src/app/admin/(panel)/` untuk halaman admin yang dilindungi layout.

## Admin hanya lewat URL

### Bukti tidak ada tautan

Pencarian `/admin` pada file berikut tidak menemukan satu pun tautan:

- `src/app/(site)/` dan seluruh halaman di dalamnya,
- `src/components/site-header.tsx`,
- `src/components/site-footer.tsx`.

Header publik hanya memuat tautan ke `/produk`, `/#solusi`, `/#tentang`, `/berita`, dan `/#kontak`.
Footer memuat kontak dan tautan publik. Tidak ada tombol "Admin", "Login", atau "Dashboard" di situs
pengunjung.

### Lapisan pembatas

| Lapisan | File | Fungsi |
| --- | --- | --- |
| Tidak ada tautan | komponen publik | admin tidak ditemukan lewat navigasi biasa |
| `robots.txt` | `src/app/robots.ts` | menutup `/admin` dan `/admin/` dari perayap |
| Metadata noindex | `src/app/admin/layout.tsx`, `src/app/admin/masuk/page.tsx` | halaman admin tidak diindeks |
| Layout panel | `src/app/admin/(panel)/layout.tsx` | memanggil `requireAdmin()` |
| Server Action | `src/app/admin/actions.ts` | setiap aksi CRUD memanggil `requireAdmin()` |
| Halaman superuser | `src/app/admin/(panel)/kelola-admin/` | memanggil `requireSuperuser()` |
| Aksi superuser | `actions.ts` | memanggil `requireSuperuser()` sebelum menulis akun |

Membuka `http://localhost:3000/admin` tanpa sesi akan dialihkan ke `/admin/masuk`. Membuka
`/admin/kelola-admin` sebagai admin biasa akan dialihkan ke `/admin?error=superuser-saja`.

## Validasi

Validasi utama berada di server. Atribut HTML hanya membantu pengalaman mengisi form.

### Berita

| Field | Aturan |
| --- | --- |
| `title` | 6 sampai 140 karakter |
| `slug` | opsional, `^[a-z0-9]+(?:-[a-z0-9]+)*$` |
| `category` | salah satu dari 5 kategori |
| `excerpt` | 20 sampai 320 karakter |
| `content` | minimal 40 karakter |
| `author` | minimal 2 karakter |
| `image` | kosong, diawali `/`, atau `https://` |
| `status` | `published` atau `draft` |
| `publishedAt` | tanggal valid atau kosong, dibaca sebagai WITA |
| `featured` | checkbox, `true` jika dicentang |

### Produk

| Field | Aturan |
| --- | --- |
| `name` | 3 sampai 120 karakter |
| `slug` | opsional, pola yang sama dengan berita |
| `category` | salah satu dari 4 kategori |
| `summary` | 20 sampai 240 karakter |
| `description` | minimal 40 karakter |
| `price` | bilangan bulat 0 atau lebih |
| `stock` | `Tersedia`, `Pre-order`, atau `Habis` |
| `image` | kosong, diawali `/`, atau `https://` |
| `sortOrder` | bilangan bulat 0 atau lebih, kosong berarti 0 |
| `specs` | nama dan nilai lengkap, nama unik, maksimal 12 baris |

### Admin

| Field | Aturan |
| --- | --- |
| `email` | wajib, format email, unik tanpa membedakan huruf besar/kecil |
| `name` | maksimal 80 karakter |
| `role` | `superuser` atau `admin` |
| `password` | 10 sampai 200 karakter |
| `confirmPassword` | harus sama dengan `password` |

### Kontak dan langganan

| Form | Aturan |
| --- | --- |
| Kontak: `name` | minimal 2 karakter |
| Kontak: `email` | format email sederhana |
| Kontak: `topic` | salah satu dari 4 topik |
| Kontak: `message` | 10 sampai 2.000 karakter |
| Langganan: `email` | format email sederhana, disimpan huruf kecil |

Pesan kesalahan dikembalikan sebagai `fieldErrors` per field. Form memakai `useActionState`, jadi
nilai yang sudah diketik tetap tampil saat validasi gagal. Tidak ada redirect yang menghapus isian.

## SQL injection

Semua nilai dari pengguna dikirim sebagai parameter. Contoh:

```ts
dbGet(
  "SELECT * FROM news WHERE slug = $1 AND status = 'published'",
  [slug],
);
```

Jika `slug` berisi `' OR 1=1 --`, PostgreSQL memperlakukannya sebagai satu nilai string, bukan
potongan SQL. Query tetap mencari slug dengan isi persis tersebut dan tidak mengembalikan semua
baris.

Bagian SQL yang disusun secara dinamis hanya:

- potongan `WHERE` dari daftar kondisi tetap,
- nama kolom di `ORDER BY` yang dipilih dari dua cabang tetap,
- `LIMIT` dan `OFFSET` yang tetap dikirim sebagai parameter.

Tidak ada `+` antara string SQL dan input pengguna.

## Kata sandi dan sesi

### Hash kata sandi

- Algoritma: scrypt dari `node:crypto`.
- Parameter: `N=16384`, `r=8`, `p=1`, `maxmem=64 MB`.
- Salt: 16 byte acak per akun.
- Hash: 64 byte.
- Format simpan: `scrypt$<salt base64url>$<hash base64url>`.
- Perbandingan: `timingSafeEqual`, bukan `===`.
- Email tidak dikenal: verifikasi hash dummy agar waktu respons mirip dengan email yang ada.

### Cookie sesi

| Atribut | Nilai |
| --- | --- |
| Nama | `nexa_admin` |
| Isi | `expiresAt.adminId.sessionVersion.nonce.signature` |
| Tanda tangan | HMAC SHA-256 |
| Masa berlaku | 8 jam |
| `httpOnly` | ya |
| `sameSite` | `Lax` |
| `secure` | ya di Vercel atau saat `COOKIE_SECURE=true` |
| `path` | `/` |

Sesi tidak sah jika:

- tanda tangan tidak cocok,
- cookie sudah kedaluwarsa,
- admin sudah dihapus,
- `session_version` di database berbeda dengan yang ada di cookie.

Reset kata sandi menaikkan `session_version`, sehingga semua sesi lama akun itu langsung gugur.
Perubahan kata sandi sendiri membuat sesi saat ini diperbarui agar admin tidak ikut keluar.

### Hak akses

| Peran | Berita | Produk | Pesan | Langganan | Kelola admin |
| --- | --- | --- | --- | --- | --- |
| `admin` | ya | ya | baca | baca | tidak |
| `superuser` | ya | ya | baca | baca | ya |

Pengaman tambahan:

- superuser tidak bisa menurunkan peran dirinya sendiri,
- superuser terakhir tidak bisa diturunkan atau dihapus,
- akun tidak bisa menghapus dirinya sendiri,
- email admin unik tanpa membedakan huruf besar/kecil.

## Escaping output

Isi berita tidak disimpan sebagai HTML mentah. `ArticleContent` memecah teks menjadi paragraf,
subjudul `## `, dan daftar `- `, lalu mengembalikannya sebagai elemen React. React meng-escape teks
secara default, jadi tag HTML yang diketik admin akan tampil sebagai teks, bukan dijalankan sebagai
markup.

Gambar memakai atribut `src` dari database. Validasi hanya mengizinkan path yang dimulai `/` atau
URL `https://`, sehingga `javascript:` tidak diterima.

## Variabel lingkungan

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `DATABASE_URL` | ya | connection string PostgreSQL, misalnya Service URI Aiven |
| `POSTGRES_URL` | cadangan | dipakai jika `DATABASE_URL` kosong |
| `ADMIN_EMAIL` | disarankan | email superuser pertama |
| `ADMIN_PASSWORD` | ya di Vercel | kata sandi superuser pertama, minimal 10 karakter |
| `ADMIN_SESSION_SECRET` | disarankan | kunci HMAC cookie sesi |
| `PG_POOL_MAX` | tidak | jumlah koneksi per instance, default 1, maksimal 5 |
| `COOKIE_SECURE` | tidak | paksa cookie secure di luar Vercel |

`.env` dan `.env.local` sudah masuk `.gitignore`. Yang di-commit hanya `.env.example` berisi
placeholder. Jangan pernah menaruh Service URI asli di README, dokumen, atau tangkapan layar.

## Batasan keamanan

Yang belum ada:

- pembatasan jumlah percobaan login,
- verifikasi email,
- alur lupa kata sandi mandiri,
- autentikasi dua faktor,
- audit log perubahan data,
- token CSRF khusus di luar mekanisme bawaan Next.js.

Untuk demo tugas, batasan ini perlu disebut saat presentasi. Jangan mengklaim aplikasi siap
produksi publik tanpa menambahkan pengaman tersebut.
