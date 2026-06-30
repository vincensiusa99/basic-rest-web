# Basic REST Web (Frontend)

Ini adalah aplikasi *client* (frontend) untuk proyek **Basic REST API**. Proyek ini menyediakan antarmuka pengguna yang modern dan responsif untuk berinteraksi dengan layanan *backend*, yang mencakup fitur autentikasi, manajemen tugas, notifikasi real-time, dan penanganan profil pengguna.

## 🚀 Fitur

- **Autentikasi & Otorisasi**:
  - Registrasi & Login pengguna.
  - Autentikasi berbasis JWT menggunakan Access dan Refresh token.
  - Interceptor Axios yang dikonfigurasi untuk menangani pembaruan token secara otomatis saat kedaluwarsa dan mengirim event `token:refreshed` agar koneksi Socket.IO langsung diperbarui.
  - Rute terproteksi (Protected Routes) yang mengamankan area aplikasi yang membutuhkan autentikasi.
- **Manajemen Tugas Real-Time**:
  - Kemampuan CRUD lengkap: Membuat, Membaca, Memperbarui, dan Menghapus tugas (Create, Read, Update, Delete).
  - Daftar tugas diperbarui secara otomatis di semua tab/browser yang terhubung melalui Socket.IO (tanpa perlu refresh halaman).
  - Filter status tugas (ALL / TODO / IN_PROGRESS / DONE) bekerja secara real-time terhadap event yang masuk.
  - Logika Role-Based Access Control (RBAC) diimplementasikan (pengguna hanya melihat/mengelola tugas mereka sendiri kecuali diizinkan).
- **Notifikasi Toast Real-Time**:
  - Toast muncul otomatis untuk setiap event personal (task dibuat, diperbarui, dihapus oleh Admin, dsb.) yang dikirim server via room `user:{userId}`.
  - Komponen `ToastContainer` mengelola antrean notifikasi dan animasi masuk-keluar.
- **Profil Pengguna**:
  - Halaman profil khusus yang menampilkan data pengguna yang sedang *login* dan detail perannya.
- **UI/UX Modern**:
  - Didesain menggunakan CSS murni (Vanilla CSS) untuk memberikan estetika yang bersih dan modern.
  - Desain responsif yang menyesuaikan dengan berbagai ukuran layar.
  - Indikator jumlah pengguna online di Navbar yang diperbarui real-time dari server.

## 🛠️ Tech Stack (Teknologi yang Digunakan)

- **Inti (Core)**: [React](https://react.dev/) (v19) yang dijalankan dengan [Vite](https://vitejs.dev/) v8 untuk server pengembangan yang sangat cepat dan *build* yang optimal.
- **Routing**: [React Router DOM](https://reactrouter.com/) v7 untuk navigasi aplikasi halaman tunggal (Single-Page Application).
- **Pengambilan Data (Data Fetching)**: [Axios](https://axios-http.com/) sebagai klien HTTP untuk melakukan panggilan API.
- **Penanganan Form**: [React Hook Form](https://react-hook-form.com/) untuk validasi form yang efisien dan cepat.
- **Real-Time**: [socket.io-client](https://socket.io/docs/v4/client-api/) v4 untuk komunikasi WebSocket dua arah dengan backend.
- **Styling**: Vanilla CSS (`index.css` & `App.css`).

## 📁 Struktur Proyek

```text
src/
├── assets/              # Aset statis seperti gambar dan ikon
├── components/          # Komponen UI yang dapat digunakan kembali
│   ├── Navbar.jsx       # Navbar dengan indikator status Socket & jumlah user online
│   ├── ProtectedRoute.jsx
│   ├── TaskCard.jsx
│   ├── TaskForm.jsx
│   └── ToastContainer.jsx  # Komponen antrean notifikasi toast
├── contexts/            # React Context untuk state global
│   ├── AuthContext.jsx  # State autentikasi & token management
│   ├── NotifContext.jsx # State & fungsi untuk antrean toast
│   └── SocketContext.jsx   # Koneksi Socket.IO & reconnect saat token refresh
├── hooks/               # Custom hooks
│   └── useRealTimeTasks.js  # Mendaftarkan listener Socket.IO untuk event task
├── lib/                 # Pustaka utilitas dan konfigurasi
│   ├── axios.js         # Instance Axios + interceptor (termasuk dispatch token:refreshed)
│   └── tokenStore.js    # Penyimpanan access token in-memory
├── pages/               # Halaman aplikasi
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── TasksPage.jsx    # Halaman utama task + integrasi useRealTimeTasks
│   └── ProfilePage.jsx
├── services/            # Lapisan abstraksi API
│   └── task.service.js
├── App.jsx              # Routing utama, provider hierarchy
└── main.jsx             # Entry point aplikasi
```

## ⚙️ Persiapan & Instalasi (Getting Started)

### Prasyarat

- **Node.js**: Pastikan Node.js sudah terinstal (disarankan v18+).
- **Layanan Backend**: Frontend ini bergantung pada *backend* `basic-rest-api`. Pastikan *backend* sudah menyala dan berjalan di `http://localhost:5000` sebelum menjalankan *frontend*:
  - Permintaan REST API (`/api`, `/auth`) akan di-proxy oleh Vite ke port `5000`.
  - Koneksi **Socket.IO** dibuat langsung ke `http://localhost:5000` (tidak melalui proxy Vite).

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

> **Catatan**: Koneksi Socket.IO **tidak** melalui proxy di atas. `SocketContext` terhubung langsung ke `window.location.origin` yang pada saat development harus menunjuk ke `http://localhost:5000`. Pastikan backend berjalan di port yang benar.

## 🔌 Integrasi Real-Time (Socket.IO)

Arsitektur real-time menggunakan tiga lapisan yang saling bekerja sama:

```
SocketContext      →  Mengelola koneksi socket.io-client & reconnect saat token refresh
useRealTimeTasks   →  Mendaftarkan listener event task (created/updated/deleted/notification)
NotifContext       →  Menyimpan antrean toast & menyediakan addToast()
ToastContainer     →  Merender antrean notifikasi di sudut layar
```

### Alur Event Real-Time

1. User login → `SocketContext` membuat koneksi baru ke `http://localhost:5000` dengan JWT.
2. Server memasukkan socket ke room `tasks:global` dan `user:{userId}`.
3. Saat user lain membuat/mengubah/menghapus task → server emit ke `tasks:global` → `useRealTimeTasks` menerima dan memperbarui state lokal.
4. Saat access token diperbarui oleh interceptor Axios → event `token:refreshed` di-dispatch → `SocketContext` reconnect dengan token baru.
5. Notifikasi personal dikirim via room `user:{userId}` → `useRealTimeTasks` memanggil `addToast()` → `ToastContainer` menampilkan toast.

## 📜 Daftar Skrip (Scripts)

- `npm run dev`: Menjalankan server pengembangan Vite.
- `npm run build`: Mem-bundle aplikasi untuk siap rilis (production) ke dalam folder `dist`.
- `npm run lint`: Menjalankan ESLint untuk menemukan dan memperbaiki masalah pada kode.
- `npm run preview`: Menjalankan server lokal untuk melihat hasil *build production*.
