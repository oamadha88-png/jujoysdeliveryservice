# JJJ Delivery Service

Aplikasi pengiriman barang dengan login admin, profile pengguna, estimasi tarif, tracking paket, dan panel admin untuk update status.

## Setup cepat

1. Install dependency:
   npm install
2. Salin file `.env.example` menjadi `.env` dan isi key sesuai kebutuhan.
3. Jalankan aplikasi:
   npm start
4. Buka browser ke http://localhost:3000

## Deploy online ke Render

1. Hubungkan repository GitHub ini ke layanan Render yang sudah ada atau buat Blueprint dari `render.yaml`.
2. Atur `ADMIN_EMAIL` dan `ADMIN_INITIAL_PASSWORD` di environment Render. Password awal admin harus minimal 12 karakter.
3. Isi `GOOGLE_MAPS_API_KEY` jika ingin mengaktifkan Google Maps.
4. Jalankan deploy dan buka URL HTTPS yang diberikan Render.

Render akan menjalankan `npm install`, `npm start`, dan memeriksa `/api/health`.

Penyimpanan SQLite berada di persistent disk Render 1 GB yang mungkin dikenakan biaya. Akun admin pertama hanya dibuat dari variabel environment di atas; akun demo dengan kredensial bawaan tidak dibuat. Pendaftaran publik hanya membuat akun customer, dan hanya admin dapat memperbarui status kiriman.

Untuk skala besar, migrasikan database ke PostgreSQL.

## Catatan

- Untuk Google Maps, aktifkan Maps JavaScript API, Places API, dan Directions API di Google Cloud.
- Backend saat ini menggunakan SQLite lokal untuk demo produksi ringan.
- Untuk penggunaan multi-user yang lebih besar, perlu migrasi ke PostgreSQL dan hosting cloud.
