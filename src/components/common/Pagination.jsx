/**
 * components/common/Pagination.jsx
 * Kontrol halaman yang dipakai seluruh tabel berpaginasi.
 * Tidak dirender bila hanya ada satu halaman.
 */

import React from 'react';
import { Button } from '@/components/ui/button.jsx';

/**
 * @param {object} props
 * @param {number} props.page - halaman aktif (mulai 1)
 * @param {number} props.totalPages
 * @param {(page: number) => void} props.onPageChange
 * @param {boolean} [props.disabled] - mis. saat data sedang dimuat
 */
export default function Pagination({ page, totalPages, onPageChange, disabled = false }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Navigasi halaman" className="flex items-center justify-between gap-2 pt-4">
      <p className="text-sm text-gray-600">Halaman {page} dari {totalPages}</p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
          Sebelumnya
        </Button>
        <Button variant="outline" size="sm" disabled={disabled || page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Selanjutnya
        </Button>
      </div>
    </nav>
  );
}
