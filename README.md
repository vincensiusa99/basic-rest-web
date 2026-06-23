# Basic REST Web (Frontend)

Ini adalah aplikasi *client* (frontend) untuk proyek **Basic REST API**. Proyek ini menyediakan antarmuka pengguna yang modern dan responsif untuk berinteraksi dengan layanan *backend*, yang mencakup fitur autentikasi, manajemen tugas, dan penanganan profil pengguna.

## 🚀 Fitur

- **Autentikasi & Otorisasi**:
  - Registrasi & Login pengguna.
  - Autentikasi berbasis JWT menggunakan Access dan Refresh token.
  - Interceptor Axios yang dikonfigurasi untuk menangani pembaruan token secara otomatis saat kedaluwarsa.
  - Rute terproteksi (Protected Routes) yang mengamankan area aplikasi yang membutuhkan autentikasi.
- **Manajemen Tugas**:
  - Kemampuan CRUD lengkap: Membuat, Membaca, Memperbarui, dan Menghapus tugas (Create, Read, Update, Delete).
  - Mengubah status penyelesaian tugas dengan mudah.
  - Logika Role-Based Access Control (RBAC) diimplementasikan (pengguna hanya melihat/mengelola tugas mereka sendiri kecuali diizinkan).
- **Profil Pengguna**:
  - Halaman profil khusus yang menampilkan data pengguna yang sedang *login* dan detail perannya.
- **UI/UX Modern**:
  - Didesain menggunakan CSS murni (Vanilla CSS) untuk memberikan estetika yang bersih dan modern.
  - Desain responsif yang menyesuaikan dengan berbagai ukuran layar.

## 🛠️ Tech Stack (Teknologi yang Digunakan)

- **Inti (Core)**: [React](https://react.dev/) (v19) yang dijalankan dengan [Vite](https://vitejs.dev/) untuk server pengembangan yang sangat cepat dan *build* yang optimal.
- **Routing**: [React Router DOM](https://reactrouter.com/) untuk navigasi aplikasi halaman tunggal (Single-Page Application).
- **Pengambilan Data (Data Fetching)**: [Axios](https://axios-http.com/) sebagai klien HTTP untuk melakukan panggilan API.
- **Penanganan Form**: [React Hook Form](https://react-hook-form.com/) untuk validasi form yang efisien dan cepat.
- **Styling**: Vanilla CSS (`index.css` & `App.css`).

## 📁 Struktur Proyek

```text
src/
├── assets/         # Aset statis seperti gambar dan ikon
├── components/     # Komponen UI yang dapat digunakan kembali (Navbar, TaskCard, TaskForm, ProtectedRoute)
├── contexts/       # React Context (AuthContext untuk state autentikasi global)
├── lib/            # Pustaka utilitas dan konfigurasi (Instance Axios, TokenStore)
├── pages/          # Halaman aplikasi (LoginPage, RegisterPage, TasksPage, ProfilePage)
├── services/       # Lapisan abstraksi API (task.service.js)
├── App.jsx         # Routing utama dan *wrapper* aplikasi
└── main.jsx        # Titik masuk (entry point) aplikasi
```

## ⚙️ Persiapan & Instalasi (Getting Started)

### Prasyarat

- **Node.js**: Pastikan Node.js sudah terinstal (disarankan v18+).
- **Layanan Backend**: Frontend ini bergantung pada *backend* `basic-rest-api`. Pastikan *backend* sudah menyala dan berjalan di `http://localhost:5000` sebelum menjalankan *frontend*, karena Vite dikonfigurasi untuk mem-proxy permintaan API ke port tersebut.

### Langkah Instalasi

1. *Clone* repositori dan masuk ke direktori proyek:
   ```bash
   cd basic-rest-web
   ```

2. Instal dependensi yang dibutuhkan:
   ```bash
   npm install
   ```

3. Jalankan server pengembangan (development server):
   ```bash
   npm run dev
   ```

4. Buka browser Anda dan navigasikan ke URL yang disediakan oleh Vite (biasanya `http://localhost:5173`).

### Konfigurasi Proxy
Untuk menghindari masalah CORS dan menyederhanakan pengembangan, permintaan API yang dimulai dengan `/api` dan `/auth` akan diarahkan (proxy) secara otomatis ke *backend*. Konfigurasi ini dapat ditemukan dan diubah pada file `vite.config.js`:
```js
server: {
  proxy: {
    "/api": { target: "http://localhost:5000", changeOrigin: true },
    "/auth": { target: "http://localhost:5000", changeOrigin: true },
  },
}
```

## 📜 Daftar Skrip (Scripts)

- `npm run dev`: Menjalankan server pengembangan Vite.
- `npm run build`: Mem-bundle aplikasi untuk siap rilis (production) ke dalam folder `dist`.
- `npm run lint`: Menjalankan ESLint untuk menemukan dan memperbaiki masalah pada kode.
- `npm run preview`: Menjalankan server lokal untuk melihat hasil *build production*.
