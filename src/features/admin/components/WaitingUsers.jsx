/**
 * features/admin/components/WaitingUsers.jsx
 * Tab Persetujuan Pendaftaran: setujui atau tolak akun hasil registrasi mandiri.
 */

import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import SearchInput from '@/components/common/SearchInput';
import IconButton from '@/components/common/IconButton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import RoleBadge from '@/components/common/RoleBadge';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { getWaitingUsers, processWaitingUser } from '@/services/adminService';
import { EMPTY_VALUE, formatDate } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import AdminSection from './AdminSection';

const ACTION_COPY = {
  approve: {
    title: 'Setujui pendaftaran?',
    description: (name) => <><strong className="text-gray-900">{name}</strong> akan diaktifkan dan dapat masuk ke SAKTI.</>,
    confirmLabel: 'Setujui',
    variant: 'default',
    success: (name) => `${name} disetujui. Akun sudah aktif.`,
  },
  reject: {
    title: 'Tolak pendaftaran?',
    description: (name) => <>Pendaftaran <strong className="text-gray-900">{name}</strong> akan ditolak dan tidak diproses lebih lanjut.</>,
    confirmLabel: 'Tolak',
    variant: 'destructive',
    success: (name) => `Pendaftaran ${name} ditolak.`,
  },
};

export default function WaitingUsers() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [pending, setPending] = useState(null); // { user, action }
  const [processing, setProcessing] = useState(false);

  const list = usePaginatedList(getWaitingUsers, {
    filters: { search: debouncedSearch.trim() },
    errorTitle: 'Gagal memuat pendaftaran',
  });

  const handleConfirm = async () => {
    const { user, action } = pending;
    setProcessing(true);
    try {
      await processWaitingUser(user.id, action);
      toast({ title: 'Berhasil diproses', description: ACTION_COPY[action].success(user.full_name) });
      setPending(null);
      list.reload();
    } catch (err) {
      toast({ title: 'Gagal memproses pendaftaran', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setProcessing(false);
    }
  };

  const columns = [
    { key: 'full_name', header: 'Nama', className: 'min-w-[12rem]', cell: (u) => <span className="font-medium text-gray-900">{u.full_name}</span> },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role', cell: (u) => <RoleBadge role={u.role} /> },
    { key: 'unit', header: 'Unit Kerja', cell: (u) => u.unit?.name || EMPTY_VALUE },
    { key: 'created_at', header: 'Tanggal Daftar', className: 'whitespace-nowrap', cell: (u) => formatDate(u.created_at) },
    {
      key: 'actions', header: <span className="sr-only">Aksi</span>, className: 'w-px text-right',
      cell: (u) => (
        <div className="flex justify-end gap-1">
          <IconButton icon={Check} label={`Setujui ${u.full_name}`} tone="success" onClick={() => setPending({ user: u, action: 'approve' })} />
          <IconButton icon={X} label={`Tolak ${u.full_name}`} tone="danger" onClick={() => setPending({ user: u, action: 'reject' })} />
        </div>
      ),
    },
  ];

  const copy = pending && ACTION_COPY[pending.action];

  return (
    <AdminSection title="Persetujuan Pendaftaran" description="Akun hasil pendaftaran mandiri yang menunggu persetujuan, terlama di atas.">
      <DataTable
        caption="Pendaftaran menunggu persetujuan"
        columns={columns}
        rows={list.items}
        loading={list.loading}
        emptyMessage={search ? 'Tidak ada pendaftaran yang cocok dengan pencarian.' : 'Tidak ada pendaftaran yang menunggu persetujuan.'}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={<FilterBar search={<SearchInput value={search} onChange={setSearch} placeholder="Cari nama atau email…" />} canReset={Boolean(search)} onReset={() => setSearch('')} />}
      />
      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={(open) => !open && setPending(null)}
        title={copy?.title}
        description={copy?.description(pending?.user.full_name)}
        confirmLabel={copy?.confirmLabel}
        variant={copy?.variant}
        loading={processing}
        onConfirm={handleConfirm}
      />
    </AdminSection>
  );
}
