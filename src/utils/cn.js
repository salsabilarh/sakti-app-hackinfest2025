/**
 * @file utils/cn.js
 * @description Menggabungkan class Tailwind dengan aman menggunakan clsx dan
 *   tailwind-merge. Dipakai di seluruh aplikasi untuk menggabungkan class
 *   secara kondisional tanpa konflik Tailwind.
 */
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Menggabungkan beberapa class string secara kondisional dan menyelesaikan
 * konflik kelas Tailwind (misal: "p-2 p-4" → "p-4").
 *
 * @param {...(string|undefined|null|boolean|object)} inputs - Class yang akan digabung
 * @returns {string} Class yang sudah digabung dan bebas konflik
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}