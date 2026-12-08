/**
 * utils/format.js
 * Format tampilan data yang seragam di seluruh aplikasi (locale id-ID).
 * Semua fungsi aman menerima nilai kosong dan mengembalikan EMPTY_VALUE.
 */

import { ROLE_LABELS } from '@/constants';

/** Penanda nilai kosong yang dipakai di tabel dan detail. */
export const EMPTY_VALUE = '-';

const DATE_FORMAT = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const DATE_TIME_FORMAT = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});
const CURRENCY_FORMAT = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
});

function toValidDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** @example formatDate('2026-12-09T03:00:00Z') // "9 Des 2026" */
export function formatDate(value) {
  const date = toValidDate(value);
  return date ? DATE_FORMAT.format(date) : EMPTY_VALUE;
}

/** @example formatDateTime('2026-12-09T03:05:00Z') // "9 Des 2026, 10.05" */
export function formatDateTime(value) {
  const date = toValidDate(value);
  return date ? DATE_TIME_FORMAT.format(date) : EMPTY_VALUE;
}

/** @example formatCurrency(1500000) // "Rp 1.500.000" */
export function formatCurrency(value) {
  const amount = Number(value);
  return value === null || value === undefined || Number.isNaN(amount)
    ? EMPTY_VALUE
    : CURRENCY_FORMAT.format(amount);
}

/** Label role dalam Bahasa Indonesia. */
export function formatRole(role) {
  return ROLE_LABELS[role] || role || EMPTY_VALUE;
}
