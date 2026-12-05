# Post Management Web Application — Technical Test PT Garuda Cyber Indonesia

Aplikasi web manajemen post (*Post Management*) dengan arsitektur *decoupled full-stack*:
- **Backend:** Laravel 13 (REST API + Laravel Sanctum Token Authentication + MySQL)
- **Frontend:** Next.js 16 (App Router + TypeScript + Tailwind CSS + DaisyUI)
- **Containerization:** Docker Compose (`mysql`, `backend`, `frontend`)

---

## Fitur Utama

### 1. Authentication (Token-Based — Laravel Sanctum)
- **Sign Up** (`POST /api/register`)
- **Sign In** (`POST /api/login`)
- **Sign Out** (`POST /api/logout`)
- **Current User** (`GET /api/user`)

### 2. Post Management (CRUD — Memerlukan Login)
- **Menampilkan semua post** dengan **server-side pagination** (`5` atau `10` data per halaman)
- **Melihat detail post** (`GET /api/posts/{id}`)
- **Membuat post baru** (`POST /api/posts`)
- **Mengedit post** (`PUT /api/posts/{id}`) — hanya pemilik post (`403 Forbidden` jika bukan pemilik)
- **Menghapus post** (`DELETE /api/posts/{id}`) — hanya pemilik post (`403 Forbidden` jika bukan pemilik)

---

## Struktur Proyek

```text
.
├── WebServer/
│   ├── backend/          # Laravel REST API (Sanctum, Migration, Policy, Feature Tests)
│   │   ├── app/
│   │   │   ├── Http/Controllers/Api/
│   │   │   ├── Http/Requests/
│   │   │   ├── Http/Resources/
│   │   │   ├── Models/
│   │   │   └── Policies/
│   │   ├── database/migrations/
│   │   ├── database/seeders/
│   │   ├── routes/api.php
│   │   ├── tests/Feature/
│   │   └── .env.example
│   └── frontend/         # Next.js App Router + Tailwind CSS + DaisyUI
│       ├── src/
│       │   ├── app/      # /login, /register, /posts, /posts/create, /posts/[id], /posts/[id]/edit
│       │   ├── components/
│       │   ├── context/
│       │   ├── lib/
│       │   └── types/
│       ├── Dockerfile
│       └── .env.example
├── Dockerfile            # Dockerfile untuk Laravel Backend
├── docker-compose.yml    # Menjalankan MySQL + Laravel + Next.js bersamaan
└── README.md
```

---

## Cara Menjalankan Aplikasi

### Opsi 1: Menggunakan Docker Compose (Disarankan)

Pastikan Docker Desktop / Docker Engine terpasang, lalu jalankan di root repository:

```bash
docker compose up --build
```

Setelah seluruh container berjalan:
- **Frontend (Next.js):** http://localhost:3000
- **Backend API (Laravel):** http://localhost:8000/api
- **MySQL:** `localhost:3307` (database: `manajemen_pos`, user: `appuser`, password: `apppassword`)

> Container backend otomatis menjalankan `php artisan migrate --force` dan `php artisan db:seed --force` saat pertama kali berjalan.

---

### Opsi 2: Menjalankan Secara Lokal (Manual)

#### Prasyarat
- PHP `>= 8.3` (dengan ekstensi `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `zip`)
- Composer `>= 2.x`
- Node.js `>= 20.x` & npm
- MySQL `8.0+` (atau MariaDB / PostgreSQL)

#### 1. Setup Backend (Laravel)
```bash
cd WebServer/backend
cp .env.example .env
composer install
php artisan key:generate
```

Pastikan database MySQL `manajemen_pos` sudah dibuat, lalu sesuaikan konfigurasi `DB_*` di `WebServer/backend/.env` jika berbeda. Setelah itu jalankan migrasi, seeder, dan server:

```bash
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

API aktif di `http://localhost:8000/api`.

#### 2. Setup Frontend (Next.js)
Buka terminal baru:

```bash
cd WebServer/frontend
cp .env.example .env.local
npm install
npm run dev
```

Aplikasi web aktif di `http://localhost:3000`.

---

## Akun Demo (Hasil Seeder)

Seeder otomatis membuat **2 user** dan **22 post** (dibagi merata antara kedua user) agar fitur **pagination (5 & 10 per halaman)** serta **pembatasan kepemilikan post (403)** dapat langsung diuji:

| Nama | Email | Password |
| --- | --- | --- |
| Alice Pratama | `alice@example.com` | `password123` |
| Bob Santoso | `bob@example.com` | `password123` |

---

## Dokumentasi REST API

Header standar:
- `Accept: application/json`
- `Content-Type: application/json`
- `Authorization: Bearer <token>` *(wajib untuk endpoint terproteksi)*

| Method | Endpoint | Auth | Deskripsi | Status Code |
| --- | --- | --- | --- | --- |
| `POST` | `/api/register` | Publik | Registrasi user & mengembalikan token | `201`, `422` |
| `POST` | `/api/login` | Publik | Login user & mengembalikan token | `200`, `401`, `422` |
| `POST` | `/api/logout` | Sanctum | Revoke token aktif | `200`, `401` |
| `GET` | `/api/user` | Sanctum | Data user yang sedang login | `200`, `401` |
| `GET` | `/api/posts` | Sanctum | List post (query: `?page=1&per_page=10` atau `per_page=5`) | `200`, `401` |
| `GET` | `/api/posts/{id}` | Sanctum | Detail post | `200`, `401`, `404` |
| `POST` | `/api/posts` | Sanctum | Membuat post baru | `201`, `401`, `422` |
| `PUT` | `/api/posts/{id}` | Sanctum + Owner | Mengedit post milik sendiri | `200`, `401`, `403`, `404`, `422` |
| `DELETE` | `/api/posts/{id}` | Sanctum + Owner | Menghapus post milik sendiri | `200`, `401`, `403`, `404` |

---

## Menjalankan Automated Test (Backend)

```bash
cd WebServer/backend
php artisan test
```

Test mencakup seluruh alur autentikasi (`register`, `login`, `logout`, `me`), CRUD post, server-side pagination (`5` dan `10` per halaman), otorisasi kepemilikan (`403 Forbidden`), resource tidak ditemukan (`404 Not Found`), dan validasi input (`422 Unprocessable Entity`).

---

## Catatan Struktur & Keputusan Teknis

1. **Arsitektur Decoupled (Laravel REST API + Next.js App Router):**
   Sesuai bagian *API Requirement*, Laravel bertugas sebagai REST API backend dan pengelola database MySQL, sementara Next.js App Router bertindak sebagai antarmuka pengguna yang mengonsumsi REST API tersebut.
2. **Autentikasi Berbasis Token (Laravel Sanctum):**
   Menggunakan Personal Access Token via header `Authorization: Bearer <token>` sehingga komunikasi lintas origin (`localhost:3000` -> `localhost:8000`) bersih, stateless, dan mudah diuji juga lewat Postman/cURL.
3. **Otorisasi di Backend & Frontend:**
   Pemilik post divalidasi di backend menggunakan `App\Policies\PostPolicy` (`update` dan `delete`) yang mengembalikan `403 Forbidden` jika user lain mencoba memodifikasi post yang bukan miliknya. Di frontend, tombol Edit/Hapus hanya ditampilkan pada post milik user yang sedang login.
4. **Server-Side Pagination Terkontrol:**
   `PostController::index` menerima parameter `per_page` yang dibatasi pada nilai `5` atau `10` (default `10`), menggunakan `Post::with('user')->latest()->paginate($perPage)` agar bebas N+1 query.
5. **Konsistensi Respons JSON & HTTP Status Code:**
   `bootstrap/app.php` memastikan seluruh error pada prefix `/api/*` (`401`, `403`, `404`, `422`) selalu dikembalikan dalam format JSON yang terstruktur.
6. **UI Komponen DaisyUI:**
   Antarmuka menggunakan komponen default DaisyUI (`navbar`, `card`, `badge`, `fieldset`, `input`, `textarea`, `join`, `modal`, `alert`, `loading`) di atas Tailwind CSS v4 agar rapi, responsif, dan mudah dibaca.
