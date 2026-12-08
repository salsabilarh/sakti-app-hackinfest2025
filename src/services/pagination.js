/**
 * services/pagination.js
 * Menyeragamkan metadata pagination backend ({ total, halaman, limit, total_halaman })
 * ke bentuk yang dipakai komponen. Semua fungsi list di services/ mengembalikan
 * `{ items, pagination }` agar tabel bisa memakai hook dan komponen yang sama.
 */

export const EMPTY_PAGINATION = Object.freeze({ page: 1, limit: 0, total: 0, totalPages: 1 });

/** @returns {{ page: number, limit: number, total: number, totalPages: number }} */
export function toPagination(raw = {}) {
  return {
    page: raw.halaman ?? 1,
    limit: raw.limit ?? 0,
    total: raw.total ?? 0,
    totalPages: Math.max(raw.total_halaman ?? 1, 1),
  };
}

/**
 * @param {object} data - `data` dari respons backend
 * @param {string} listKey - nama properti array di `data` (mis. 'users')
 */
export function toPagedResult(data, listKey) {
  return { items: data[listKey] ?? [], pagination: toPagination(data.pagination) };
}
