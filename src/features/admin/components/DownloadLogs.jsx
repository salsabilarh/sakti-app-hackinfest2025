/**
 * features/admin/components/DownloadLogs.jsx
 * Tab Log Unduhan: jejak audit siapa mengunduh marketing kit dan untuk apa.
 */

import React, { useState } from 'react';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import SearchInput from '@/components/common/SearchInput';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { getDownloadLogs } from '@/services/adminService';
import { EMPTY_VALUE, formatDateTime } from '@/utils/format';
import AdminSection from './AdminSection';

const COLUMNS = [
  { key: 'file', header: 'Nama File', className: 'min-w-[12rem]', cell: (log) => <span className="font-medium text-gray-900">{log.marketing_kit?.name || EMPTY_VALUE}</span> },
  {
    key: 'user', header: 'Diunduh Oleh',
    cell: (log) => (
      <div>
        <div className="text-gray-900">{log.user?.full_name || EMPTY_VALUE}</div>
        <div className="text-xs text-gray-500">{log.user?.email}</div>
      </div>
    ),
  },
  { key: 'purpose', header: 'Tujuan', className: 'max-w-xs', cell: (log) => <span className="line-clamp-2" title={log.purpose}>{log.purpose || EMPTY_VALUE}</span> },
  { key: 'created_at', header: 'Waktu', className: 'whitespace-nowrap', cell: (log) => formatDateTime(log.created_at) },
];

export default function DownloadLogs() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const list = usePaginatedList(getDownloadLogs, {
    filters: { search: debouncedSearch.trim() },
    errorTitle: 'Gagal memuat log unduhan',
  });

  return (
    <AdminSection title="Log Unduhan" description="Riwayat unduhan marketing kit beserta tujuan penggunaannya.">
      <DataTable
        caption="Log unduhan marketing kit"
        columns={COLUMNS}
        rows={list.items}
        loading={list.loading}
        emptyMessage={search ? 'Tidak ada log yang cocok dengan pencarian.' : 'Belum ada log unduhan.'}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={<FilterBar search={<SearchInput value={search} onChange={setSearch} placeholder="Cari file, pengguna, atau tujuan…" />} canReset={Boolean(search)} onReset={() => setSearch('')} />}
      />
    </AdminSection>
  );
}
