/**
 * services/apiClient.js
 *
 * Instance axios tunggal untuk seluruh request ke backend SAKTI.
 *
 * - Request interceptor : menambahkan header Authorization dari localStorage
 * - Response interceptor: saat 401 di endpoint terproteksi, menukar refresh token
 *   dengan access token baru lalu mengulang request satu kali. Beberapa request
 *   yang gagal bersamaan memakai satu proses refresh yang sama.
 * - Jika refresh gagal, token dihapus dan user diarahkan ke /login.
 *
 * Komponen tidak memanggil apiClient langsung; gunakan modul di src/services/.
 */

import axios from 'axios';
import { API_BASE, TOKEN_KEYS } from '@/constants';

const REQUEST_TIMEOUT_MS = 15_000;

/** Endpoint publik: 401 di sini berarti kredensial salah, bukan token kedaluwarsa */
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/refresh'];

const apiClient = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: REQUEST_TIMEOUT_MS,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEYS.ACCESS);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** @type {Promise<string>|null} Proses refresh yang sedang berjalan */
let refreshPromise = null;

function requestNewAccessToken() {
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem(TOKEN_KEYS.REFRESH);
    refreshPromise = (refreshToken
      ? axios.post(`${API_BASE}/api/auth/refresh`, { refresh_token: refreshToken })
          .then(({ data }) => {
            localStorage.setItem(TOKEN_KEYS.ACCESS, data.access_token);
            return data.access_token;
          })
      : Promise.reject(new Error('Refresh token tidak tersedia'))
    ).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function forceLogout() {
  localStorage.removeItem(TOKEN_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_KEYS.REFRESH);
  if (!window.location.pathname.startsWith('/login')) {
    window.location.assign('/login');
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isUnauthorized = error.response?.status === 401;
    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) => originalRequest?.url?.startsWith(path));

    if (!isUnauthorized || isPublicAuthRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      const accessToken = await requestNewAccessToken();
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch {
      forceLogout();
      return Promise.reject(error);
    }
  }
);

export default apiClient;
