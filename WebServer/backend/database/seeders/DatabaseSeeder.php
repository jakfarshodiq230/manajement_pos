<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $alice = User::firstOrCreate(
            ['email' => 'alice@example.com'],
            [
                'name' => 'Alice Pratama',
                'password' => 'password123',
            ]
        );

        $bob = User::firstOrCreate(
            ['email' => 'bob@example.com'],
            [
                'name' => 'Bob Santoso',
                'password' => 'password123',
            ]
        );

        if (Post::count() > 0) {
            return;
        }

        $topics = [
            ['Membangun REST API dengan Laravel Sanctum', 'Panduan langkah demi langkah menerapkan autentikasi berbasis token menggunakan Laravel Sanctum untuk aplikasi decoupled modern.'],
            ['Mengenal App Router di Next.js', 'App Router membawa pola layout bersarang, Server Components, serta pengelolaan routing berbasis folder yang lebih terstruktur.'],
            ['Praktik Terbaik Pagination Server-Side', 'Server-side pagination menjaga performa query database dan mempercepat waktu muat halaman ketika jumlah data terus bertumbuh.'],
            ['Otorisasi Menggunakan Laravel Policy', 'Dengan Policy, aturan kepemilikan resource seperti edit dan hapus post hanya oleh pemiliknya menjadi rapi, terpusat, dan mudah diuji.'],
            ['Desain UI Cepat dan Rapi dengan DaisyUI', 'DaisyUI menyediakan komponen siap pakai di atas Tailwind CSS sehingga pengembangan antarmuka tetap konsisten tanpa CSS kustom berlebihan.'],
            ['Validasi Input API dengan Form Request', 'Memisahkan logika validasi ke kelas FormRequest membuat controller tetap tipis dan otomatis mengembalikan status HTTP 422 saat data tidak valid.'],
            ['Mengelola Relasi Eloquent dan N+1 Query', 'Menggunakan eager loading seperti with("user") mencegah masalah N+1 query saat menampilkan daftar post beserta penulisnya.'],
            ['Konfigurasi CORS untuk Backend dan Frontend Terpisah', 'Saat Laravel dan Next.js berjalan di origin berbeda, konfigurasi CORS yang tepat memastikan komunikasi API berjalan aman.'],
            ['Menangani Exception JSON Secara Konsisten di Laravel', 'Menyeragamkan respons error 401, 403, 404, dan 422 dalam format JSON memudahkan frontend menampilkan pesan yang jelas kepada pengguna.'],
            ['Penggunaan API Resource untuk Format Respons', 'Laravel JsonResource membantu menjaga kontrak data API tetap stabil serta menyembunyikan kolom sensitif dari model database.'],
            ['Docker Compose untuk Lingkungan Full-Stack', 'Dengan satu berkas docker-compose.yml, database MySQL, API Laravel, dan frontend Next.js dapat dijalankan bersamaan secara konsisten.'],
            ['Menulis Automated Feature Test di Laravel', 'Feature test memverifikasi seluruh alur registrasi, login, CRUD, pagination, hingga pembatasan akses 403 secara otomatis.'],
            ['Tips Mengelola State Autentikasi di Next.js', 'Menyimpan token akses secara terpusat di AuthContext memudahkan sinkronisasi status login di seluruh halaman dan komponen navbar.'],
            ['Migrasi Database yang Aman dan Terstruktur', 'Seluruh skema tabel termasuk foreign key cascade didefinisikan dalam migration agar mudah direproduksi di lingkungan mana pun.'],
            ['Mengamankan Endpoint dengan Middleware auth:sanctum', 'Semua endpoint manajemen post dilindungi middleware autentikasi sehingga permintaan tanpa token valid langsung ditolak dengan status 401.'],
            ['Membangun Form Reaktif dengan Feedback Error Per Field', 'Menampilkan pesan error validasi langsung di bawah masing-masing input meningkatkan pengalaman pengguna saat mengisi formulir.'],
            ['Konfirmasi Hapus Data Menggunakan Modal DaisyUI', 'Dialog konfirmasi sebelum menghapus post membantu mencegah penghapusan data yang tidak disengaja oleh pengguna.'],
            ['Struktur Monorepo Sederhana untuk Proyek Web', 'Menempatkan backend dan frontend dalam satu repository Git mempermudah pelacakan perubahan kontrak API dan dokumentasi proyek.'],
            ['Optimalisasi Query Daftar Post Terbaru', 'Penambahan indeks pada kolom created_at membantu database mengurutkan daftar post terbaru secara lebih efisien.'],
            ['Pengelolaan Environment Variable yang Aman', 'Memisahkan .env lokal dari .env.example memastikan kredensial tidak ikut tersimpan di repository Git namun tetap mudah dikonfigurasi.'],
            ['Memahami HTTP Status Code pada REST API', 'Penggunaan kode status 200, 201, 401, 403, 404, dan 422 secara tepat membuat API lebih prediktif dan sesuai standar industri.'],
            ['Checklist Deploy Aplikasi Laravel dan Next.js', 'Pastikan APP_KEY terpasang, migrasi dijalankan, CORS sesuai domain produksi, dan build Next.js bebas error sebelum rilis.'],
        ];

        $now = now();
        foreach ($topics as $index => [$title, $body]) {
            $owner = $index % 2 === 0 ? $alice : $bob;
            $timestamp = $now->copy()->subHours(count($topics) - $index);

            Post::create([
                'user_id' => $owner->id,
                'title' => $title,
                'content' => $body."\n\nPost contoh #".($index + 1).' ini dibuat oleh '.$owner->name.' untuk mendemonstrasikan server-side pagination dan pembatasan otorisasi kepemilikan post.',
                'created_at' => $timestamp,
                'updated_at' => $timestamp,
            ]);
        }
    }
}
