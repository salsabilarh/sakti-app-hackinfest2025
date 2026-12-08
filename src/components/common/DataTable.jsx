/**
 * components/common/DataTable.jsx
 * Tabel standar SAKTI: toolbar filter, header (opsional bisa diurutkan),
 * skeleton saat memuat, pesan kosong, dan pagination. Semua menu memakai
 * komponen ini agar konsep dan tampilan tabel seragam.
 */

import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/utils/cn';
import Pagination from './Pagination';

const SKELETON_ROWS = 5;

/**
 * @typedef {object} Column
 * @property {string} key
 * @property {React.ReactNode} header
 * @property {(row: object) => React.ReactNode} [cell] - default: row[key]
 * @property {string} [sortField] - nama field sort di backend; kolom bisa diklik bila diisi
 * @property {string} [className] - kelas untuk sel header dan isi
 */

function SortIcon({ active, order }) {
  if (!active) return <ArrowUpDown className="size-3.5 text-gray-400" aria-hidden="true" />;
  const Icon = order === 'desc' ? ArrowDown : ArrowUp;
  return <Icon className="size-3.5 text-gray-700" aria-hidden="true" />;
}

/**
 * @param {object} props
 * @param {Column[]} props.columns
 * @param {object[]} props.rows
 * @param {string} [props.rowKey='id']
 * @param {boolean} [props.loading]
 * @param {string} [props.emptyMessage]
 * @param {{ field: string, order: 'asc'|'desc' }} [props.sort]
 * @param {(field: string) => void} [props.onSortChange]
 * @param {object} [props.pagination] - dari usePaginatedList; tanpa ini footer tidak tampil
 * @param {(page: number) => void} [props.onPageChange]
 * @param {React.ReactNode} [props.toolbar] - biasanya <FilterBar />
 * @param {string} [props.caption] - deskripsi tabel untuk pembaca layar
 */
export default function DataTable({
  columns, rows, rowKey = 'id', loading = false, emptyMessage = 'Belum ada data.',
  sort, onSortChange, pagination, onPageChange, toolbar, caption,
}) {
  return (
    <Card className="overflow-hidden border-gray-200 shadow-sm">
      {toolbar}
      <Table>
        {caption && <caption className="sr-only">{caption}</caption>}
        <TableHeader className="bg-gray-50">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => {
              const sortable = Boolean(column.sortField && onSortChange);
              const active = sortable && sort?.field === column.sortField;
              return (
                <TableHead
                  key={column.key}
                  scope="col"
                  aria-sort={active ? (sort.order === 'desc' ? 'descending' : 'ascending') : undefined}
                  className={cn('h-11 whitespace-nowrap text-sm font-semibold text-gray-700', column.className)}
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={() => onSortChange(column.sortField)}
                      className="inline-flex items-center gap-1.5 rounded font-semibold hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {column.header}
                      <SortIcon active={active} order={sort?.order} />
                    </button>
                  ) : column.header}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading && Array.from({ length: SKELETON_ROWS }, (_, i) => (
            <TableRow key={`skeleton-${i}`} className="hover:bg-transparent">
              {columns.map((column) => (
                <TableCell key={column.key} className={column.className}>
                  <div className="h-4 w-full max-w-[12rem] animate-pulse rounded bg-gray-100" />
                </TableCell>
              ))}
            </TableRow>
          ))}

          {!loading && rows.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="py-12 text-center text-sm text-gray-500">
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}

          {!loading && rows.map((row) => (
            <TableRow key={row[rowKey]}>
              {columns.map((column) => (
                <TableCell key={column.key} className={cn('py-3 align-middle text-gray-700', column.className)}>
                  {column.cell ? column.cell(row) : row[column.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pagination && onPageChange && (
        <Pagination pagination={pagination} onPageChange={onPageChange} disabled={loading} />
      )}
    </Card>
  );
}
