/**
 * features/admin/components/PasswordResetRequests.jsx
 * Tab Permintaan Reset Password: buat password sementara untuk pengguna.
 * Pencarian dan filter diproses di server agar berlaku untuk semua halaman.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import FilterSelect from '@/components/common/FilterSelect';
import SearchInput from '@/components/common/SearchInput';
import IconButton from '@/components/common/IconButton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import RoleBadge from '@/components/common/RoleBadge';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { getPasswordResetRequests, resetUserPassword } from '@/services/adminService';
import { getUnits } from '@/services/referenceService';
import { ROLES } from '@/constants';
import { EMPTY_VALUE, formatDateTime, formatRole } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import AdminSection from './AdminSection';
import CredentialDialog from './CredentialDialog';

const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({ value: role, label: formatRole(role) }));

export default function PasswordResetRequests() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [unit, setUnit] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [units, setUnits] = useState([]);

  const [confirming, setConfirming] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [credential, setCredential] = useState(null);

  const list = usePaginatedList(getPasswordResetRequests, {
    filters: { search: debouncedSearch.trim(), role, unit },
    errorTitle: 'Gagal memuat permintaan reset password',
  });

  useEffect(() => {
    getUnits()
      .then(setUnits)
      .catch((err) => toast({ title: 'Gagal memuat unit kerja', description: getErrorMessage(err), variant: 'destructive' }));
  }, [toast]);

  const unitOptions = useMemo(() => units.map((u) => ({ value: u.id, label: u.name })), [units]);
  const hasFilter = Boolean(search || role || unit);
  const resetFilters = () => { setSearch(''); setRole(''); setUnit(''); };

  const handleReset = async () => {
    setProcessing(true);
    try {
      const result = await resetUserPassword(confirming.id);
      setConfirming(null);
      setCredential({ email: result.email, password: result.temp_password });
      list.reload();
    } catch (err) {
      toast({ title: 'Gagal mereset password', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setProcessing(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Nama', className: 'min-w-[12rem]', cell: (r) => <span className="font-medium text-gray-900">{r.user?.full_name || EMPTY_VALUE}</span> },
    { key: 'email', header: 'Email', cell: (r) => r.user?.email || EMPTY_VALUE },
    { key: 'role', header: 'Role', cell: (r) => <RoleBadge role={r.user?.role} /> },
    { key: 'unit', header: 'Unit Kerja', cell: (r) => r.user?.unit?.name || EMPTY_VALUE },
    { key: 'created_at', header: 'Diminta Pada', className: 'whitespace-nowrap', cell: (r) => formatDateTime(r.created_at) },
    {
      key: 'actions', header: <span className="sr-only">Aksi</span>, className: 'w-px text-right',
      cell: (r) => <IconButton icon={KeyRound} label={`Reset password ${r.user?.full_name}`} tone="primary" onClick={() => setConfirming(r)} />,
    },
  ];

  return (
    <AdminSection title="Permintaan Reset Password" description="Satu permintaan terlama per pengguna, terlama di atas.">
      <DataTable
        caption="Permintaan reset password"
        columns={columns}
        rows={list.items}
        loading={list.loading}
        emptyMessage={hasFilter ? 'Tidak ada permintaan yang cocok dengan filter.' : 'Tidak ada permintaan reset password.'}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={(
          <FilterBar search={<SearchInput value={search} onChange={setSearch} placeholder="Cari nama atau email…" />} canReset={hasFilter} onReset={resetFilters}>
            <FilterSelect label="Filter role" allLabel="Semua Role" value={role} onChange={setRole} options={ROLE_OPTIONS} />
            <FilterSelect label="Filter unit kerja" allLabel="Semua Unit" value={unit} onChange={setUnit} options={unitOptions} />
          </FilterBar>
        )}
      />
      <ConfirmDialog
        open={Boolean(confirming)}
        onOpenChange={(open) => !open && setConfirming(null)}
        title="Reset password?"
        description={<>Password sementara baru akan dibuat untuk <strong className="text-gray-900">{confirming?.user?.full_name}</strong>, dan semua sesi masuknya diakhiri.</>}
        confirmLabel="Reset Password"
        loading={processing}
        onConfirm={handleReset}
      />
      <CredentialDialog
        open={Boolean(credential)}
        onOpenChange={(open) => !open && setCredential(null)}
        title="Password Baru"
        description="Berikan password ini kepada pengguna. Hanya ditampilkan sekali."
        credential={credential}
      />
    </AdminSection>
  );
}
