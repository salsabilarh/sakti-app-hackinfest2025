/**
 * lib/api.js
 *
 * Instance Axios tunggal untuk seluruh aplikasi SAKTI.
 * Menangani:
 * - Base URL dari environment variable
 * - Auto-attach access token ke setiap request
 * - Auto-refresh token saat menerima 401 (kecuali endpoint publik: login, register, forgot-password, refresh)
 * - Satu proses refresh dipakai bersama oleh request yang gagal bersamaan
 * - Guard terhadap infinite loop refresh
 * - Force logout jika refresh gagal atau refresh token tidak tersedia
 *
 * ============================================================
 * ALUR AUTO-REFRESH TOKEN
 * ============================================================
 * 1. Request asli → interceptor request → attach access token dari localStorage.
 * 2. Jika server merespon 401 (Unauthorized):
 *    - Cek apakah sudah pernah di-retry (`_retry` flag)
 *    - Cek apakah request bukan ke endpoint `/auth/refresh` (loop guard)
 *    - Ambil refresh token dari localStorage
 *    - Kirim request refresh ke server
 * 3. Jika refresh berhasil:
 *    - Simpan access token baru ke localStorage
 *    - Update header Authorization request asli
 *    - Retry request asli
 * 4. Jika refresh gagal (refresh token invalid/expired):
 *    - Hapus semua token dari localStorage
 *    - Redirect ke halaman login
 * 5. Jika request asli sudah ke `/auth/refresh` dan gagal (401):
 *    - Langsung force logout (tidak retry)
 *
 * ============================================================
 * KEAMANAN & HANDLING
 * ============================================================
 * - Timeout 15 detik untuk mencegah hanging request
 * - Guard terhadap infinite recursive loop
 * - Redirect ke login hanya jika tidak sedang di halaman login
 * - Tidak menggunakan React Router (karena interceptor di luar component tree)
 *
 * ============================================================
 * DEPENDENSI
 * ============================================================
 * - TOKEN_KEYS dari './constants' (harus memiliki ACCESS dan REFRESH)
 * - Environment variable: VITE_API_URL (default: http://localhost:3000)
 */

import axios from 'axios';
import { API_BASE, TOKEN_KEYS } from './constants';

// ============================================================
// Konfigurasi Instance Axios
// ============================================================

/** Durasi timeout maksimum (ms) untuk setiap request */
const REQUEST_TIMEOUT_MS = 15000;

/**
 * Instance axios yang telah dikonfigurasi dengan base URL dan timeout.
 */
const api = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: REQUEST_TIMEOUT_MS,
});

// ============================================================
// Request Interceptor: Attach Access Token
// ============================================================

/**
 * Menambahkan header Authorization: Bearer <access_token> ke setiap request.
 * Jika token tidak tersedia, request tetap dilanjutkan (akan mendapat 401 dari server).
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEYS.ACCESS);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// Response Interceptor: Auto-Refresh Token pada 401
// ============================================================

/**
 * Menangani respons error, terutama 401 Unauthorized.
 * Melakukan auto-refresh token satu kali, lalu retry request asli.
 * Jika refresh gagal, force logout.
 */
/** Endpoint publik: 401 di sini berarti kredensial salah, bukan token kedaluwarsa */
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/refresh'];

/**
 * Satu proses refresh dipakai bersama. Jika beberapa request gagal 401 pada
 * saat yang sama (misal dashboard memuat 5 endpoint), hanya ada satu panggilan
 * /auth/refresh dan semua request menunggu hasilnya.
 * @type {Promise<string>|null}
 */
let refreshPromise = null;

function requestNewAccessToken() {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem(TOKEN_KEYS.REFRESH);
    refreshPromise = (refreshToken
      ? axios.post(`${API_BASE}/api/auth/refresh`, { refresh_token: refreshToken })
          .then((res) => {
            localStorage.setItem(TOKEN_KEYS.ACCESS, res.data.access_token);
            return res.data.access_token;
          })
      : Promise.reject(new Error('Refresh token tidak tersedia'))
    ).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

/**
 * Saat 401 pada endpoint terproteksi: tukar refresh token dengan access token
 * baru, lalu ulangi request satu kali. Jika refresh gagal, sesi diakhiri.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isUnauthorized = error.response?.status === 401;
    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) => originalRequest?.url?.includes(path));

    if (!isUnauthorized || isPublicAuthRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      const accessToken = await requestNewAccessToken();
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch {
      forceLogout();
      return Promise.reject(error);
    }
  }
);

// ============================================================
// Helper: Force Logout
// ============================================================

/**
 * Menghapus semua token dari localStorage dan mengarahkan user ke halaman login.
 * Fungsi ini dipanggil di luar React component tree, sehingga tidak bisa menggunakan
 * hook useNavigate. Menggunakan window.location.href sebagai solusi.
 *
 * Menghindari redirect loop dengan mengecek apakah user sudah di halaman login.
 */
function forceLogout() {
  localStorage.removeItem(TOKEN_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_KEYS.REFRESH);

  // Redirect hanya jika belum berada di halaman login
  if (!window.location.pathname.includes('/login')) {
    window.location.href = '/login';
  }
}

// ============================================================
// Ekspor Instance
// ============================================================
export default api;