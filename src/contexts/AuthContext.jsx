/**
 * contexts/AuthContext.jsx
 *
 * Context provider untuk autentikasi dan sesi pengguna.
 *
 * Semua request lewat instance `api` (src/lib/api.js) yang sudah punya:
 *   - request interceptor  : menambahkan header Authorization dari localStorage
 *   - response interceptor : saat 401, menukar refresh_token dengan access_token
 *                            baru lalu mengulang request yang gagal
 *
 * Dengan begitu, saat aplikasi dibuka ulang dengan access token kedaluwarsa,
 * pemanggilan profil di awal ikut di-refresh otomatis. User baru ter-logout
 * jika refresh token juga sudah tidak berlaku (default 7 hari).
 *
 * Penggunaan:
 *   const { user, isAuthenticated, login, logout, updateUser } = useAuth();
 *   const { success, error } = await login(email, password);
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '@/lib/api';
import { TOKEN_KEYS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/errors';

const AuthContext = createContext(null);

/**
 * Hook akses context autentikasi.
 * @returns {{ user: object|null, isAuthenticated: boolean, loading: boolean,
 *            login: Function, logout: Function, updateUser: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus dipanggil di dalam AuthProvider');
  }
  return context;
}

function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_KEYS.REFRESH);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Mengambil profil dari server. Jika gagal (termasuk refresh token tidak
   * berlaku), sesi lokal dibersihkan.
   * @returns {Promise<boolean>} true jika profil berhasil dimuat
   */
  const loadProfile = useCallback(async () => {
    try {
      const res = await api.get('/auth/profile');
      setUser(res.data.data);
      return true;
    } catch {
      clearStoredTokens();
      setUser(null);
      return false;
    }
  }, []);

  // Inisialisasi sesi saat aplikasi pertama kali dimuat
  useEffect(() => {
    const hasSession = Boolean(
      localStorage.getItem(TOKEN_KEYS.ACCESS) || localStorage.getItem(TOKEN_KEYS.REFRESH)
    );
    if (!hasSession) {
      setLoading(false);
      return;
    }
    loadProfile().finally(() => setLoading(false));
  }, [loadProfile]);

  const login = useCallback(async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { access_token: accessToken, refresh_token: refreshToken } = res.data;

      localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
      localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);

      const loaded = await loadProfile();
      return loaded
        ? { success: true }
        : { success: false, error: 'Login berhasil, tetapi profil gagal dimuat. Silakan coba lagi.' };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Login gagal. Periksa email dan password.') };
    }
  }, [loadProfile]);

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(TOKEN_KEYS.REFRESH);
    try {
      if (refreshToken) {
        await api.delete('/auth/logout', { data: { refresh_token: refreshToken } });
      }
    } catch {
      // Logout lokal tetap dijalankan walaupun server gagal merespons
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((updatedData) => {
    setUser((prev) => (prev ? { ...prev, ...updatedData } : prev));
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    loading,
    login,
    logout,
    updateUser,
  }), [user, loading, login, logout, updateUser]);

  // Children baru dirender setelah sesi selesai dicek, agar halaman terproteksi
  // tidak sempat tampil sebelum status login diketahui
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
