/**
 * services/authService.js
 * Autentikasi dan akun milik user yang sedang login. Base path: /api/auth
 */

import apiClient from './apiClient';

/** @returns {Promise<{access_token: string, refresh_token: string, data: object}>} */
export async function login(email, password) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data;
}

export async function logout(refreshToken) {
  await apiClient.delete('/auth/logout', { data: { refresh_token: refreshToken } });
}

/** @returns {Promise<object>} Profil user (id, full_name, email, role, unit_kerja, ...) */
export async function getProfile() {
  const { data } = await apiClient.get('/auth/profile');
  return data.data;
}

/** @returns {Promise<object>} Profil yang sudah diperbarui */
export async function updateProfile({ fullName }) {
  const { data } = await apiClient.put('/auth/profile', { full_name: fullName });
  return data.data;
}

/** @returns {Promise<{pesan: string}>} */
export async function register(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  return data;
}

/** @returns {Promise<{pesan: string, sudah_ada?: boolean}>} */
export async function forgotPassword(email) {
  const { data } = await apiClient.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
  return data;
}

export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  const { data } = await apiClient.put('/auth/update-password', {
    current_password: currentPassword,
    new_password: newPassword,
    confirm_password: confirmPassword,
  });
  return data;
}

/** Mengajukan perubahan role dan/atau unit kerja. */
export async function submitChangeRequest({ requestedRole, requestedUnitId }) {
  const payload = {};
  if (requestedRole) payload.requested_role = requestedRole;
  if (requestedUnitId) payload.requested_unit_id = requestedUnitId;
  const { data } = await apiClient.post('/auth/change-request', payload);
  return data;
}
