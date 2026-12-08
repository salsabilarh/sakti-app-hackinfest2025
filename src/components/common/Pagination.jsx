/**
 * components/common/Pagination.jsx
 * Footer tabel berpaginasi: ringkasan "Menampilkan x-y dari n" dan navigasi halaman.
 * Dipakai oleh DataTable, sehingga tampilannya sama di semua menu.
 */

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const SIBLINGS = 1;

/** Nomor halaman yang ditampilkan, dengan '…' untuk rentang yang dilompati. */
function getPageItems(page, totalPages) {
  const pages = new Set([1, totalPages]);
  for (let p = page - SIBLINGS; p <= page + SIBLINGS; p += 1) {
    if (p >= 1 && p <= totalPages) pages.add(p);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ['gap-' + p, p] : [p]));
}

/**
 * @param {object} props
 * @param {{ page: number, limit: number, total: number, totalPages: number }} props.pagination
 * @param {(page: number) => void} props.onPageChange
 * @param {boolean} [props.disabled]
 */
export default function Pagination({ pagination, onPageChange, disabled = false }) {
  const { page, limit, total, totalPages } = pagination;
  if (!total) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-600">
        Menampilkan <span className="font-medium text-gray-900">{from}–{to}</span> dari{' '}
        <span className="font-medium text-gray-900">{total}</span> data
      </p>

      {totalPages > 1 && (
        <nav aria-label="Navigasi halaman" className="flex items-center gap-1">
          <Button
            variant="outline" size="sm" className="px-2"
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="size-4" />
          </Button>
          {getPageItems(page, totalPages).map((item) =>
            typeof item === 'string' ? (
              <span key={item} className="px-1 text-sm text-gray-400" aria-hidden="true">…</span>
            ) : (
              <Button
                key={item}
                variant={item === page ? 'default' : 'ghost'}
                size="sm"
                className={cn('min-w-9 px-2', item !== page && 'text-gray-700')}
                disabled={disabled}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Halaman ${item}`}
              >
                {item}
              </Button>
            )
          )}
          <Button
            variant="outline" size="sm" className="px-2"
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Halaman berikutnya"
          >
            <ChevronRight className="size-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}
