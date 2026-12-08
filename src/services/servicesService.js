/**
 * services/servicesService.js
 * Katalog layanan (jasa). Base path: /api/services
 */

import apiClient from './apiClient';

/**
 * @param {{search?: string, portfolio_id?: string, sector_id?: string,
 *          sort?: 'name'|'portfolio'|'sector', order?: 'asc'|'desc', page?: number, limit?: number}} params
 * @returns {Promise<{total: number, halaman: number, limit: number, layanan: object[]}>}
 */
export async function getServices(params = {}) {
  const { data } = await apiClient.get('/services', { params });
  return data.data;
}

/** @returns {Promise<object>} Detail layanan lengkap dengan relasi */
export async function getServiceById(id) {
  const { data } = await apiClient.get(`/services/${id}`);
  return data.data;
}

export async function createService(payload) {
  const { data } = await apiClient.post('/services', payload);
  return data.data;
}

export async function updateService(id, payload) {
  const { data } = await apiClient.put(`/services/${id}`, payload);
  return data.data;
}

export async function deleteService(id) {
  const { data } = await apiClient.delete(`/services/${id}`);
  return data;
}

/** @param {{customer_name: string, revenue: number, unit_id: string}} payload */
export async function addRevenue(serviceId, payload) {
  const { data } = await apiClient.post(`/services/${serviceId}/revenue`, payload);
  return data.data;
}
