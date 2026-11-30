# Spesifikasi Fitur Utama – Website Company Profile

Nov 5, 2026 · @rafi

## Ringkasan dan Ruang Lingkup

MVP ini membangun website company profile yang dibaca publik tanpa login, dengan konten (artikel edukasi dan dokumentasi kegiatan) dikelola admin lewat dashboard.

**Tujuan**

- Publik membaca profil company, katalog produk, artikel edukasi produk dan cara penggunaan, serta dokumentasi kegiatan.
- Admin menambah, mengubah, dan menghapus konten tanpa menyentuh kode.
- Halaman publik cepat dimuat dan mudah ditemukan mesin pencari.

| Modul                                                                            | Status                     |
| -------------------------------------------------------------------------------- | -------------------------- |
| Autentikasi dan role (admin)                                                     | Masuk MVP                  |
| Profil Company                                                                   | Masuk MVP                  |
| Artikel, kategori, dan tag                                                       | Masuk MVP                  |
| Dokumentasi Kegiatan dan galeri foto                                             | Masuk MVP                  |
| Katalog produk dan relasi ke artikel                                             | Masuk MVP                  |
| Halaman publik dan SEO dasar                                                     | Masuk MVP                  |
| Media library, dashboard statistik, FAQ, newsletter, multi bahasa, jadwal terbit | Ditunda ke fase berikutnya |

## Tech Stack dan Arsitektur

Next.js melayani halaman publik dan dashboard admin, sedangkan Supabase menyediakan Auth, database, dan Storage; kunci rahasia hanya ada di server.

| Lapisan           | Teknologi                              | Peran                                    |
| ----------------- | -------------------------------------- | ---------------------------------------- |
| Framework         | Next.js (App Router, TypeScript)       | Routing, ISR, server actions, middleware |
| UI                | shadcn/ui dengan Base UI, Tailwind CSS | Komponen dan gaya yang aksesibel         |
| Form dan validasi | React Hook Form, Zod                   | Validasi di client dan server            |
| Editor konten     | Tiptap                                 | Rich text artikel, keluaran JSON         |
| Backend           | Supabase (Auth, Postgres, Storage)     | Pengguna, data, dan file                 |
| Klien Supabase    | `@supabase/ssr`                        | Sesi login lewat cookie di sisi server   |
| Hosting           | Vercel                                 | Deploy Next.js                           |

&#91;embedded content: arsitektur · 2 jenis pengguna, Next.js, 3 layanan Supabase\]

Pengunjung hanya membaca konten published lewat halaman ISR; admin dan editor menulis lewat dashboard, dan RLS di Postgres membatasi akses meski API dipanggil langsung.

## Peran dan Hak Akses

Tiga peran cukup untuk MVP: pengunjung publik, editor, dan super admin; tidak ada registrasi publik, akun admin dibuat oleh super admin.

| Peran       | Login | Hak akses                                                                                                             |
| ----------- | ----- | --------------------------------------------------------------------------------------------------------------------- |
| Pengunjung  | Tidak | Membaca profil company, artikel berstatus published, dan kegiatan berstatus published                                 |
| Editor      | Ya    | CRUD artikel, kategori, tag, kegiatan, dan unggah gambar; tidak dapat mengubah profil company atau mengelola pengguna |
| Super Admin | Ya    | Semua hak editor, ditambah edit profil company dan kelola pengguna serta role                                         |

## Spesifikasi Fitur

Tujuh fitur membentuk MVP; setiap fitur punya aturan, data, dan kriteria selesai (acceptance criteria) yang bisa dicentang saat QA.

### F1. Autentikasi dan Role

- Login email dan password lewat Supabase Auth, logout, dan reset password via email.
- Semua route `/admin/*` diproteksi middleware yang memeriksa sesi dan role.
- Role disimpan di `profiles.role` (`super_admin` atau `editor`); pengguna bisa dinonaktifkan.
- Super admin mengundang pengguna baru, mengubah role, dan menonaktifkan akun.

* [ ] Pengguna tanpa sesi yang membuka `/admin` dialihkan ke `/admin/login`.
* [ ] Editor yang membuka halaman khusus super admin melihat halaman 403.
* [ ] Akun nonaktif tidak bisa login.
* [ ] Link reset password hanya berlaku sekali dan kedaluwarsa.

### F2. Profil Company

- Satu data company yang diedit super admin: nama, tagline, tentang, visi, misi, sejarah, logo, alamat, email, telepon, WhatsApp, dan link sosial media.
- Galeri foto bagian Tentang di beranda: admin dapat menambah, menghapus, dan mengurutkan maksimal 10 foto; slideshow berganti otomatis dengan animasi.
- Profil founder: nama, jabatan, bio, dan foto.
- Daftar anggota tim: nama, jabatan, bio, foto, urutan tampil.
- Perubahan tampil di halaman publik tanpa deploy ulang (revalidate on demand).

* [ ] Form menolak email, telepon, dan URL dengan format tidak valid.
* [ ] Setelah disimpan, halaman Beranda dan Tentang menampilkan data baru dalam 1 menit.
* [ ] Urutan anggota tim bisa diubah dan tersimpan.
* [ ] Founder dan bio anggota tim dapat diperbarui super admin dan tampil di halaman Tentang.

### F3. Artikel Edukasi (CRUD)

- **Data**: judul, slug, ringkasan, konten rich text, gambar cover, satu kategori, banyak tag, status (`draft`, `published`, `archived`), `published_at`, meta title, meta description, penulis.
- **Admin**: buat, lihat, ubah, hapus; slug otomatis dari judul dan bisa diedit; unggah gambar di dalam konten; tabel dengan pencarian judul, filter status dan kategori, pagination 10 baris.
- **Hapus**: dialog konfirmasi, soft delete (`deleted_at`) sehingga bisa dipulihkan.
- **Publik**: daftar 9 artikel per halaman, filter kategori dan tag, pencarian judul, halaman detail `/artikel/[slug]` dengan estimasi waktu baca dan artikel terkait.

* [ ] Slug unik; judul yang menghasilkan slug sama mendapat akhiran angka.
* [ ] Artikel `draft` dan `archived` tidak muncul di publik, termasuk lewat URL langsung (404).
* [ ] Menekan Publish mengisi `published_at` dan artikel muncul di daftar publik.
* [ ] Konten dari editor disanitasi sebelum ditampilkan (tidak ada script yang lolos).
* [ ] Artikel yang dihapus hilang dari publik dan admin, dan bisa dipulihkan super admin.

### F4. Dokumentasi Kegiatan (CRUD)

- **Data**: judul, slug, tanggal kegiatan, lokasi, deskripsi, foto (banyak, dengan caption dan urutan), foto sampul, link video YouTube opsional, status (`draft` atau `published`).
- **Unggah**: drag and drop banyak foto sekaligus; format JPG, PNG, WebP; maksimal 5 MB per foto dan 30 foto per kegiatan (nilai awal, bisa diubah).
- **Produk terkait**: staf dapat memilih beberapa produk pada form kegiatan dan melihat relasinya di tabel dashboard.
- **Publik**: galeri kegiatan diurutkan tanggal terbaru, filter per tahun, halaman detail dengan grid foto, lightbox, dan produk terkait yang published.

* [ ] Foto yang gagal diunggah menampilkan pesan per file tanpa membatalkan foto lain.
* [ ] Foto sampul wajib dipilih sebelum status bisa diubah ke `published`.
* [ ] Menghapus kegiatan juga menghapus file fotonya dari Storage.
* [ ] Grid foto memakai gambar ukuran thumbnail dan dimuat bertahap (lazy load).
* [ ] Produk terkait tersimpan dari form admin dan produk yang belum published tidak muncul di halaman kegiatan publik.

### F5. Halaman Publik dan SEO Dasar

- Halaman: Beranda, Tentang (profil company dan tim), Kontak, Produk, Artikel, Kegiatan; navbar dan footer konsisten; tampilan responsif dari lebar 360 px.
- Beranda menampilkan hero, ringkasan company, 3 produk terbaru, 3 artikel terbaru, dan 3 kegiatan terbaru.
- SEO: metadata dinamis per halaman, Open Graph memakai gambar cover, `sitemap.xml` (termasuk halaman Kontak dan detail produk), `robots.txt`, dan JSON-LD (`Organization`, `Article`).

* [ ] Setiap halaman publik punya title dan description unik.
* [ ] `sitemap.xml` memuat semua artikel, produk, dan kegiatan berstatus published.
* [ ] Skor Lighthouse mobile di Beranda dan detail artikel: Performance dan SEO minimal 90.
* [ ] Halaman yang tidak ada menampilkan 404 yang ramah.

### F6. Form Kontak dan Inbox Pesan

- **Publik**: halaman `/kontak` menampilkan formulir nama, email, telepon opsional, subjek, dan pesan; informasi email, telepon, dan alamat diambil dari profil company.
- **Validasi**: data divalidasi di server; nama 2–120 karakter, email valid, subjek 3–150 karakter, pesan 10–5000 karakter.
- **Admin**: staf dapat melihat inbox dengan pencarian dan filter pesan sudah/belum dibaca, membuka detail pesan, dan mengubah status baca.
- **Keamanan**: insert dilakukan di server; RLS membatasi baca dan perubahan status hanya kepada staf aktif. Pengunjung publik tidak dapat membaca pesan.

* [ ] Pesan valid tersimpan dan form menampilkan konfirmasi berhasil.
* [ ] Pesan muncul di inbox admin dan dapat dibuka beserta detail pengirim.
* [ ] Staf dapat menandai pesan sudah atau belum dibaca.
* [ ] Pengunjung anonim tidak dapat membaca atau mengubah data inbox.

### F7. Katalog Produk dan Relasi ke Artikel/Kegiatan

- **Data produk**: nama, slug, ringkasan, deskripsi, gambar, harga Rupiah, URL pemesanan eksternal opsional, status (`draft` atau `published`).
- **Admin**: staf membuat, mengubah, mencari, memfilter, dan menghapus produk; slug otomatis dari nama dan dapat diedit; gambar JPG/PNG/WebP maksimal 5 MB.
- **Relasi**: banyak-ke-banyak antara produk dengan artikel dan kegiatan; hubungan dapat dipilih dari form admin. Hanya produk dan konten terkait yang published yang tampil di publik.
- **Testimoni**: staf dapat menambahkan hingga 10 testimoni per produk, berupa gambar JPG/PNG/WebP maksimal 5 MB atau tautan video YouTube.
- **Publik**: halaman katalog `/produk`, detail `/produk/[slug]`, harga IDR, tombol pemesanan eksternal dan WhatsApp perusahaan jika tersedia; detail produk menampilkan testimoni dan artikel terkait, sedangkan detail artikel/kegiatan menampilkan produk terkait.

* [ ] Produk draft tidak muncul di katalog, sitemap, atau detail publik.
* [ ] Produk published dapat dicari, dibuka, dan menampilkan harga serta tombol pemesanan yang tersedia.
* [ ] Pengaitan dan pelepasan relasi produk-artikel dan produk-kegiatan tersimpan dari form admin.
* [ ] Testimoni gambar dan video dapat dikelola di admin, dibatasi 10 per produk, dan tampil pada detail produk publik.
* [ ] Relasi publik hanya menampilkan produk dan artikel/kegiatan berstatus published.

## Struktur Route

Halaman publik memakai ISR agar cepat dan SEO-friendly, sedangkan seluruh `/admin` dirender dinamis dan dilindungi middleware.

| Route                                                       | Akses               | Fungsi                                          | Render          |
| ----------------------------------------------------------- | ------------------- | ----------------------------------------------- | --------------- |
| `/`                                                         | Publik              | Beranda                                         | ISR             |
| `/tentang`                                                  | Publik              | Profil company dan tim                          | ISR             |
| `/kontak`                                                   | Publik              | Form kontak dan informasi perusahaan            | ISR             |
| `/produk`                                                   | Publik              | Katalog produk published                        | ISR + pencarian |
| `/produk/[slug]`                                            | Publik              | Detail produk, testimoni, pemesanan, dan artikel | ISR             |
| `/artikel`                                                  | Publik              | Daftar, filter, dan pencarian artikel           | ISR + query     |
| `/artikel/[slug]`                                           | Publik              | Detail artikel                                  | ISR             |
| `/kegiatan`                                                 | Publik              | Galeri kegiatan                                 | ISR             |
| `/kegiatan/[slug]`                                          | Publik              | Detail kegiatan dan produk terkait              | ISR             |
| `/admin/login`                                              | Publik              | Login admin                                     | Dinamis         |
| `/admin/artikel`                                            | Editor, Super Admin | Tabel artikel                                   | Dinamis         |
| `/admin/artikel/baru`, `/admin/artikel/[id]`                | Editor, Super Admin | Form buat dan ubah artikel                      | Dinamis         |
| `/admin/produk`, `/admin/produk/baru`, `/admin/produk/[id]` | Editor, Super Admin | CRUD katalog, relasi artikel, dan testimoni     | Dinamis         |
| `/admin/kategori`                                           | Editor, Super Admin | Kelola kategori dan tag                         | Dinamis         |
| `/admin/kegiatan`                                           | Editor, Super Admin | Tabel kegiatan dan produk terkait               | Dinamis         |
| `/admin/kegiatan/baru`, `/admin/kegiatan/[id]`              | Editor, Super Admin | Form buat dan ubah kegiatan serta relasi produk | Dinamis         |
| `/admin/pesan`, `/admin/pesan/[id]`                         | Editor, Super Admin | Inbox dan detail pesan kontak                   | Dinamis         |
| `/admin/profil-company`                                     | Super Admin         | Edit profil dan tim                             | Dinamis         |
| `/admin/pengguna`                                           | Super Admin         | Kelola pengguna dan role                        | Dinamis         |

## Skema Database

Skema Postgres Supabase mencakup pengguna, profil company, artikel, produk, kegiatan, testimoni, dan pesan kontak; konten artikel disimpan sebagai JSON dari editor rich text agar mudah disanitasi.

```sql
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  role text not null default 'editor' check (role in ('super_admin','editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table company_profile (
  id int primary key default 1 check (id = 1),
  name text, tagline text, about text, vision text, mission text, history text,
  logo_url text, address text, email text, phone text, whatsapp text,
  social_links jsonb not null default '{}',
  about_gallery jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

create table team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null, position text, photo_url text,
  sort_order int not null default 0
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique
);

create table tags (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique,
  excerpt text, content jsonb not null,
  cover_url text,
  category_id uuid references categories on delete set null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  meta_title text, meta_description text,
  author_id uuid references profiles,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  summary text, description text, image_url text,
  price numeric(14, 0) not null check (price >= 0),
  order_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  author_id uuid references profiles,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table article_products (
  article_id uuid not null references articles on delete cascade,
  product_id uuid not null references products on delete cascade,
  primary key (article_id, product_id)
);

create table product_testimonials (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  image_url text,
  video_url text,
  sort_order int not null check (sort_order between 0 and 9),
  check ((image_url is null) <> (video_url is null))
);

create table article_tags (
  article_id uuid references articles on delete cascade,
  tag_id uuid references tags on delete cascade,
  primary key (article_id, tag_id)
);

create table activities (
  id uuid primary key default gen_random_uuid(),
  title text not null, slug text not null unique,
  event_date date not null, location text, description text,
  cover_url text, video_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table activity_products (
  activity_id uuid not null references activities on delete cascade,
  product_id uuid not null references products on delete cascade,
  primary key (activity_id, product_id)
);

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, phone text,
  subject text not null, message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table activity_photos (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references activities on delete cascade,
  photo_path text not null, caption text,
  sort_order int not null default 0
);

create index on articles (status, published_at desc) where deleted_at is null;
create index on activities (event_date desc);
create index on activity_photos (activity_id, sort_order);
```

## Keamanan: RLS dan Storage

Row Level Security aktif di semua tabel, sehingga publik hanya bisa membaca konten published dan hanya staf aktif yang bisa menulis, meski API Supabase dipanggil langsung dari browser.

| Tabel                                | Publik (anon)                           | Editor                    | Super Admin               |
| ------------------------------------ | --------------------------------------- | ------------------------- | ------------------------- |
| `articles`                           | Baca jika `published` dan belum dihapus | Baca dan tulis semua      | Baca dan tulis semua      |
| `products`                           | Baca jika `published` dan belum dihapus | Baca dan tulis            | Baca dan tulis            |
| `article_products`                   | Baca jika artikel dan produk published  | Baca dan tulis            | Baca dan tulis            |
| `product_testimonials`               | Baca jika produk published               | Baca dan tulis            | Baca dan tulis            |
| `activity_products`                  | Baca jika kegiatan dan produk published | Baca dan tulis            | Baca dan tulis            |
| `activities`, `activity_photos`      | Baca jika kegiatan `published`          | Baca dan tulis            | Baca dan tulis            |
| `categories`, `tags`, `article_tags` | Baca                                    | Baca dan tulis            | Baca dan tulis            |
| `company_profile`, `team_members`    | Baca                                    | Baca                      | Baca dan tulis            |
| `contact_messages`                   | Tidak ada                               | Baca dan ubah status baca | Baca dan ubah status baca |
| `profiles`                           | Tidak ada                               | Baca data sendiri         | Baca dan tulis semua      |

```sql
create function is_staff() returns boolean language sql security definer stable as $$
  select exists (select 1 from profiles where id = auth.uid() and is_active);
$$;

create function is_super_admin() returns boolean language sql security definer stable as $$
  select exists (select 1 from profiles where id = auth.uid() and is_active and role = 'super_admin');
$$;

alter table articles enable row level security;

create policy "public reads published" on articles for select
  using (status = 'published' and deleted_at is null);

create policy "staff manage articles" on articles for all
  using (is_staff()) with check (is_staff());

create policy "staff read contact messages" on contact_messages for select
  using (is_staff());
```

Pesan baru dimasukkan melalui server action yang memvalidasi input dan memakai kunci service role di server. Tidak ada izin insert untuk role publik.

**Storage**

- Satu bucket `media` dengan akses baca publik; folder `articles/`, `activities/`, `products/`, `company/`.
- Unggah, ubah, dan hapus hanya oleh staf aktif; folder `company/` hanya super admin.
- Batas 5 MB per file dan tipe `image/jpeg`, `image/png`, `image/webp` dipaksa di sisi bucket.

**Aturan tambahan**

- Kunci `service_role` hanya dipakai di server dan tidak pernah dikirim ke browser.
- Semua input form divalidasi dengan Zod di client dan server.
- Konten rich text disanitasi sebelum dirender.

## Kebutuhan Non-Fungsional

Target berikut menjadi syarat rilis MVP dan diperiksa sebelum deploy produksi.

| Aspek         | Target                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Performa      | Halaman publik memakai ISR; gambar lewat `next/image` (WebP, ukuran responsif); LCP di bawah 2,5 detik pada jaringan 4G         |
| SEO           | Server-side render, URL ramah (`/artikel/[slug]`), metadata dan Open Graph per halaman                                          |
| Aksesibilitas | Navigasi keyboard penuh, kontras warna memadai, `alt` wajib pada gambar cover dan foto kegiatan; komponen Base UI sebagai dasar |
| Responsif     | Berfungsi dari lebar 360 px; admin tetap dapat dipakai di tablet                                                                |
| Keamanan      | RLS, validasi Zod, sanitasi HTML, variabel rahasia hanya di server                                                              |
| Keandalan     | Backup database harian dari Supabase; halaman error dan 404 yang jelas                                                          |
| Lingkungan    | Dua environment: development dan production, dengan project Supabase terpisah                                                   |
| Deploy        | Vercel untuk Next.js dan Supabase untuk backend; variabel environment diatur per environment                                    |

## Rencana Pengerjaan dan Definition of Done

Pengerjaan berurutan dari fondasi ke halaman publik, karena fitur publik bergantung pada data dan keamanan yang sudah siap.

1. **Setup**: repo Next.js, shadcn/ui dengan Base UI, project Supabase, environment variable, migrasi skema dan RLS.
2. **Autentikasi**: login, middleware proteksi `/admin`, role, layout dan navigasi admin.
3. **Profil Company**: form profil dan daftar tim di admin.
4. **Artikel**: kategori dan tag, editor rich text, unggah gambar, tabel admin, soft delete.
5. **Kegiatan**: form kegiatan, unggah banyak foto, urutan dan foto sampul.
6. **Halaman publik dan SEO**: Beranda, Tentang, Artikel, Kegiatan, metadata, sitemap, JSON-LD.
7. **QA dan rilis**: uji acceptance criteria, uji RLS, Lighthouse, deploy produksi.

**Definition of Done** untuk setiap fitur:

- [ ] Semua acceptance criteria fitur tercentang.
- [ ] Kebijakan RLS diuji dengan tiga akses: anon, editor, super admin.
- [ ] Validasi form berjalan di client dan server.
- [ ] Tampilan diuji di lebar 360 px dan desktop.
- [ ] Tidak ada error di console dan tidak ada error TypeScript.
- [ ] Perubahan sudah di-merge ke branch utama dan berjalan di environment staging.
