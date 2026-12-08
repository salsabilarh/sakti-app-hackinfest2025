/**
 * services/adminService.js
 * Endpoint khusus admin. Base path: /api/admin
 */

import apiClient from './apiClient';

/**
 * Menyeragamkan objek pagination backend ({ total, halaman, limit, total_halaman })
 * ke bentuk yang dipakai komponen.
 * @returns {{ page: number, limit: number, total: number, totalPages: number }}
 */
function toPagination(raw = {}) {
  return {
    page: raw.halaman ?? 1,
    limit: raw.limit ?? 0,
    total: raw.total ?? 0,
    totalPages: Math.max(raw.total_halaman ?? 1, 1),
  };
}

/** Mengambil list berpaginasi: { [listKey]: [], pagination } */
async function getPaginatedList(url, listKey, params) {
  const { data } = await apiClient.get(url, { params });
  return { [listKey]: data.data[listKey], pagination: toPagination(data.data.pagination) };
}

const WAITING_USER_ACTIONS = ['approve', 'reject'];
const CHANGE_REQUEST_ACTIONS = ['approve', 'reject'];

export async function getDashboardStats() {
  const { data } = await apiClient.get('/admin/dashboard');
  return data.data;
}

// ─── Manajemen user ──────────────────────────────────────────────────────────

/** @returns {Promise<{users: object[], pagination: {page, limit, total, totalPages}}>} */
export function getUsers(params = {}) {
  return getPaginatedList('/admin/users', 'users', params);
}

/** @returns {Promise<{pesan: string, data: {temp_password: string}}>} */
export async function createUser(payload) {
  const { data } = await apiClient.post('/admin/users', payload);
  return data;
}

export async function updateUser(id, payload) {
  const { data } = await apiClient.put(`/admin/users/${id}`, payload);
  return data;
}

export async function deleteUser(id) {
  const { data } = await apiClient.delete(`/admin/users/${id}`);
  return data;
}

/** @returns {Promise<{temp_password: string, full_name: string, email: string}>} */
export async function getTemporaryPassword(userId) {
  const { data } = await apiClient.get(`/admin/users/${userId}/temporary-password`);
  return data.data;
}

// ─── Verifikasi pendaftaran ──────────────────────────────────────────────────

/** @returns {Promise<{users: object[], pagination: {page, limit, total, totalPages}}>} */
export function getWaitingUsers(params = {}) {
  return getPaginatedList('/admin/waiting-users', 'users', params);
}

/** @param {'approve'|'reject'} action */
export async function processWaitingUser(userId, action) {
  if (!WAITING_USER_ACTIONS.includes(action)) throw new Error(`Aksi tidak valid: ${action}`);
  const { data } = await apiClient.post(`/admin/waiting-users/${userId}/${action}`);
  return data;
}

// ─── Permintaan perubahan role/unit ──────────────────────────────────────────

/** @returns {Promise<{requests: object[], pagination: {page, limit, total, totalPages}}>} */
export function getChangeRequests(params = {}) {
  return getPaginatedList('/admin/change-requests', 'requests', params);
}

/** @param {'approve'|'reject'} action */
export async function processChangeRequest(requestId, action, adminNotes) {
  if (!CHANGE_REQUEST_ACTIONS.includes(action)) throw new Error(`Aksi tidak valid: ${action}`);
  const { data } = await apiClient.put(`/admin/change-requests/${requestId}/process`, {
    action,
    ...(adminNotes ? { admin_notes: adminNotes } : {}),
  });
  return data;
}

// ─── Reset password ──────────────────────────────────────────────────────────

/** @returns {Promise<{requests: object[], pagination: {page, limit, total, totalPages}}>} */
export function getPasswordResetRequests(params = {}) {
  return getPaginatedList('/admin/password-reset-requests', 'requests', params);
}

/** @returns {Promise<{temp_password: string, full_name: string, email: string}>} */
export async function resetUserPassword(requestId) {
  const { data } = await apiClient.post(`/admin/password-reset-requests/${requestId}/reset`);
  return data.data;
}

// ─── Audit ───────────────────────────────────────────────────────────────────

/** @returns {Promise<{logs: object[], pagination: {page, limit, total, totalPages}}>} */
export function getDownloadLogs(params = {}) {
  return getPaginatedList('/admin/download-logs', 'logs', params);
}
