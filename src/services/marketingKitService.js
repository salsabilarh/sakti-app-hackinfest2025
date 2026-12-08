/**
 * services/marketingKitService.js
 * Marketing kit. Base path: /api/marketing-kits
 *
 * Backend tidak pernah mengirim URL file. File hanya bisa diunduh lewat
 * requestDownloadUrl(), yang mencatat tujuan download dan mengembalikan
 * signed URL berumur 60 detik.
 */

import apiClient from './apiClient';
import { toPagedResult } from './pagination';

const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } };

/**
 * @param {{search?: string, service?: string, file_type?: string, page?: number, limit?: number}} params
 * @returns {Promise<{items: object[], pagination: {page, limit, total, totalPages}}>}
 *   Setiap kit selalu membawa seluruh layanan terkaitnya, apa pun filternya.
 */
export async function getMarketingKits(params = {}) {
  const { data } = await apiClient.get('/marketing-kits', { params });
  return toPagedResult(data.data, 'marketing_kits');
}

/** @param {FormData} formData - files[], service_ids, file_types[] */
export async function uploadMarketingKits(formData) {
  const { data } = await apiClient.post('/marketing-kits', formData, MULTIPART);
  return data;
}

/** @param {FormData} formData - file?, name?, file_type?, service_ids? */
export async function updateMarketingKit(id, formData) {
  const { data } = await apiClient.put(`/marketing-kits/${id}`, formData, MULTIPART);
  return data.data;
}

export async function deleteMarketingKit(id) {
  const { data } = await apiClient.delete(`/marketing-kits/${id}`);
  return data;
}

/** @returns {Promise<string>} Signed URL download berumur pendek */
export async function requestDownloadUrl(id, purpose) {
  const { data } = await apiClient.post(`/marketing-kits/${id}/download`, { purpose });
  return data.download_url;
}
