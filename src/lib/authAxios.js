import axios from "axios";

// Base URL dikontrol lewat VITE_API_BASE_URL di .env
// - Development / Nginx (port 80): VITE_API_BASE_URL="" (kosong) → pakai relative path
// - Production tanpa Nginx (IP:port): VITE_API_BASE_URL="http://IP:5000"
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

// Instance khusus untuk auth routes (/auth/...)
// Terpisah dari api instance agar tidak ada circular dependency
const authApi = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: { "Content-Type": "application/json" },
});

export default authApi;
