/**
 * features/admin/components/UnitChangeRequests.jsx
 * Tab Permintaan Perubahan: pengajuan perubahan role dan/atau unit kerja.
 */

import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import FilterSelect from '@/components/common/FilterSelect';
import IconButton from '@/components/common/IconButton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { getChangeRequests, processChangeRequest } from '@/services/adminService';
import { EMPTY_VALUE, formatDate, formatRole } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import AdminSection from './AdminSection';

const STATUS = {
  pending: { label: 'Menunggu', variant: 'warning' },
  approved: { label: 'Disetujui', variant: 'success' },
  rejected: { label: 'Ditolak', variant: 'danger' },
};
const STATUS_OPTIONS = Object.entries(STATUS).map(([value, { label }]) => ({ value, label }));

/** Ringkasan role dan unit dalam satu sel. */
function RoleUnit({ role, unit }) {
  if (!role && !unit) return EMPTY_VALUE;
  return (
    <div className="space-y-0.5 text-sm">
      {role && <div><span className="text-gray-500">Role:</span> {formatRole(role)}</div>}
      {unit && <div><span className="text-gray-500">Unit:</span> {unit}</div>}
    </div>
  );
}

export default function UnitChangeRequests() {
  const { toast } = useToast();
  const [status, setStatus] = useState('pending');
  const [pending, setPending] = useState(null); // { request, action }
  const [processing, setProcessing] = useState(false);

  const list = usePaginatedList(getChangeRequests, {
    filters: { status },
    errorTitle: 'Gagal memuat permintaan perubahan',
  });

  const handleConfirm = async () => {
    const { request, action } = pending;
    setProcessing(true);
    try {
      await processChangeRequest(request.id, action);
      toast({
        title: action === 'approve' ? 'Permintaan disetujui' : 'Permintaan ditolak',
        description: action === 'approve' ? `Perubahan untuk ${request.user.full_name} sudah diterapkan.` : `Permintaan ${request.user.full_name} ditolak.`,
      });
      setPending(null);
      list.reload();
    } catch (err) {
      toast({ title: 'Gagal memproses permintaan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setProcessing(false);
    }
  };

  const columns = [
    {
      key: 'user', header: 'Pengguna', className: 'min-w-[12rem]',
      cell: (r) => (
        <div>
          <div className="font-medium text-gray-900">{r.user?.full_name || EMPTY_VALUE}</div>
          <div className="text-xs text-gray-500">{r.user?.email}</div>
        </div>
      ),
    },
    { key: 'current', header: 'Saat Ini', cell: (r) => <RoleUnit role={r.user?.role} unit={r.current_unit?.name} /> },
    { key: 'requested', header: 'Diajukan', cell: (r) => <RoleUnit role={r.requested_role} unit={r.requested_unit?.name} /> },
    { key: 'created_at', header: 'Tanggal', className: 'whitespace-nowrap', cell: (r) => formatDate(r.created_at) },
    { key: 'status', header: 'Status', cell: (r) => <Badge variant={STATUS[r.status]?.variant || 'muted'}>{STATUS[r.status]?.label || r.status}</Badge> },
    {
      key: 'actions', header: <span className="sr-only">Aksi</span>, className: 'w-px text-right',
      cell: (r) => r.status === 'pending' && (
        <div className="flex justify-end gap-1">
          <IconButton icon={Check} label={`Setujui permintaan ${r.user?.full_name}`} tone="success" onClick={() => setPending({ request: r, action: 'approve' })} />
          <IconButton icon={X} label={`Tolak permintaan ${r.user?.full_name}`} tone="danger" onClick={() => setPending({ request: r, action: 'reject' })} />
        </div>
      ),
    },
  ];

  const isApprove = pending?.action === 'approve';

  return (
    <AdminSection title="Permintaan Perubahan" description="Pengajuan perubahan role atau unit kerja dari pengguna.">
      <DataTable
        caption="Permintaan perubahan role dan unit kerja"
        columns={columns}
        rows={list.items}
        loading={list.loading}
        emptyMessage={status ? `Tidak ada permintaan berstatus ${STATUS[status].label.toLowerCase()}.` : 'Belum ada permintaan perubahan.'}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={(
          <FilterBar
            search={<FilterSelect label="Filter status" allLabel="Semua Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />}
            canReset={status !== 'pending'}
            onReset={() => setStatus('pending')}
          />
        )}
      />
      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={(open) => !open && setPending(null)}
        title={isApprove ? 'Setujui permintaan?' : 'Tolak permintaan?'}
        description={isApprove
          ? <>Role dan/atau unit <strong className="text-gray-900">{pending?.request.user?.full_name}</strong> akan langsung diubah sesuai pengajuan.</>
          : <>Permintaan <strong className="text-gray-900">{pending?.request.user?.full_name}</strong> akan ditolak.</>}
        confirmLabel={isApprove ? 'Setujui' : 'Tolak'}
        variant={isApprove ? 'default' : 'destructive'}
        loading={processing}
        onConfirm={handleConfirm}
      />
    </AdminSection>
  );
}
