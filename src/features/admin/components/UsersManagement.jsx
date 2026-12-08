/**
 * features/admin/components/UsersManagement.jsx
 * Tab Manajemen Pengguna: cari, filter, urutkan (sisi server), tambah, ubah,
 * hapus, dan lihat password sementara.
 */

import React, { useEffect, useState } from 'react';
import { KeyRound, Pencil, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import FilterSelect from '@/components/common/FilterSelect';
import SearchInput from '@/components/common/SearchInput';
import IconButton from '@/components/common/IconButton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import RoleBadge from '@/components/common/RoleBadge';
import { useAuth } from '@/store/AuthContext';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { createUser, deleteUser, getTemporaryPassword, getUsers, updateUser } from '@/services/adminService';
import { getUnits } from '@/services/referenceService';
import { ROLES } from '@/constants';
import { EMPTY_VALUE, formatRole } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import AdminSection from './AdminSection';
import CredentialDialog from './CredentialDialog';
import UserFormDialog from './UserFormDialog';

const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({ value: role, label: formatRole(role) }));
const STATUS_OPTIONS = [{ value: 'true', label: 'Aktif' }, { value: 'false', label: 'Nonaktif' }];
const DEFAULT_SORT = { field: 'full_name', order: 'asc' };

export default function UsersManagement() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [isActive, setIsActive] = useState('');
  const [sort, setSort] = useState(DEFAULT_SORT);
  const debouncedSearch = useDebouncedValue(search);
  const [units, setUnits] = useState([]);

  const [formState, setFormState] = useState({ open: false, user: null });
  const [saving, setSaving] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [credentialState, setCredentialState] = useState({ open: false, title: '', description: '', credential: null });

  const list = usePaginatedList(getUsers, {
    filters: {
      search: debouncedSearch.trim(),
      role,
      is_active: isActive,
      sort: sort.field,
      direction: sort.order.toUpperCase(),
    },
    errorTitle: 'Gagal memuat pengguna',
  });

  useEffect(() => {
    getUnits()
      .then(setUnits)
      .catch((err) => toast({ title: 'Gagal memuat unit kerja', description: getErrorMessage(err), variant: 'destructive' }));
  }, [toast]);

  const hasFilter = Boolean(search || role || isActive);
  const resetFilters = () => { setSearch(''); setRole(''); setIsActive(''); };
  const handleSortChange = (field) => setSort((prev) => (prev.field === field
    ? { field, order: prev.order === 'asc' ? 'desc' : 'asc' }
    : { field, order: 'asc' }));

  const showCredential = (title, description, credential) =>
    setCredentialState({ open: true, title, description, credential });

  const handleSave = async (payload) => {
    const editing = formState.user;
    setSaving(true);
    try {
      if (editing) {
        await updateUser(editing.id, payload);
        toast({ title: 'Pengguna diperbarui', description: `Data ${payload.full_name} berhasil disimpan.` });
      } else {
        const result = await createUser(payload);
        showCredential(
          'Pengguna berhasil ditambahkan',
          'Berikan password sementara ini kepada pengguna. Password hanya ditampilkan sekali.',
          { email: result.data.email, password: result.data.temp_password }
        );
      }
      setFormState({ open: false, user: null });
      list.reload();
    } catch (err) {
      toast({ title: editing ? 'Gagal memperbarui pengguna' : 'Gagal menambahkan pengguna', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteUser(deletingUser.id);
      toast({ title: 'Pengguna dihapus', description: `${deletingUser.full_name} telah dihapus.` });
      setDeletingUser(null);
      list.reload();
    } catch (err) {
      toast({ title: 'Gagal menghapus pengguna', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const viewTemporaryPassword = async (user) => {
    showCredential('Password Sementara', 'Hanya untuk masuk pertama kali. Pengguna wajib menggantinya.', null);
    try {
      const result = await getTemporaryPassword(user.id);
      setCredentialState((prev) => ({ ...prev, credential: { email: result.email, password: result.temp_password } }));
    } catch (err) {
      setCredentialState((prev) => ({ ...prev, open: false }));
      toast({ title: 'Gagal mengambil password sementara', description: getErrorMessage(err), variant: 'destructive' });
    }
  };

  const columns = [
    { key: 'full_name', header: 'Nama', sortField: 'full_name', className: 'min-w-[12rem]', cell: (u) => <span className="font-medium text-gray-900">{u.full_name}</span> },
    { key: 'email', header: 'Email', sortField: 'email', cell: (u) => u.email },
    { key: 'role', header: 'Role', sortField: 'role', cell: (u) => <RoleBadge role={u.role} /> },
    { key: 'unit', header: 'Unit Kerja', className: 'min-w-[10rem]', cell: (u) => u.unit?.name || EMPTY_VALUE },
    {
      key: 'status', header: 'Status',
      cell: (u) => (
        <div className="flex flex-wrap gap-1">
          <Badge variant={u.is_active ? 'success' : 'muted'}>{u.is_active ? 'Aktif' : 'Nonaktif'}</Badge>
          {!u.is_verified && <Badge variant="warning">Belum terverifikasi</Badge>}
        </div>
      ),
    },
    {
      key: 'actions', header: <span className="sr-only">Aksi</span>, className: 'w-px text-right',
      cell: (u) => (
        <div className="flex justify-end gap-1">
          {u.has_temp_password && <IconButton icon={KeyRound} label={`Lihat password sementara ${u.full_name}`} onClick={() => viewTemporaryPassword(u)} />}
          <IconButton icon={Pencil} label={`Ubah ${u.full_name}`} onClick={() => setFormState({ open: true, user: u })} />
          {u.id !== currentUser?.id && (
            <IconButton icon={Trash2} label={`Hapus ${u.full_name}`} tone="danger" onClick={() => setDeletingUser(u)} />
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminSection
      title="Manajemen Pengguna"
      description="Kelola akun, role, dan unit kerja pengguna."
      actions={(
        <Button onClick={() => setFormState({ open: true, user: null })}>
          <UserPlus className="mr-2 size-4" aria-hidden="true" /> Tambah Pengguna
        </Button>
      )}
    >
      <DataTable
        caption="Daftar pengguna"
        columns={columns}
        rows={list.items}
        loading={list.loading}
        emptyMessage={hasFilter ? 'Tidak ada pengguna yang cocok dengan filter.' : 'Belum ada pengguna.'}
        sort={sort}
        onSortChange={handleSortChange}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={(
          <FilterBar search={<SearchInput value={search} onChange={setSearch} placeholder="Cari nama atau email…" />} canReset={hasFilter} onReset={resetFilters}>
            <FilterSelect label="Filter role" allLabel="Semua Role" value={role} onChange={setRole} options={ROLE_OPTIONS} />
            <FilterSelect label="Filter status" allLabel="Semua Status" value={isActive} onChange={setIsActive} options={STATUS_OPTIONS} />
          </FilterBar>
        )}
      />

      <UserFormDialog
        open={formState.open}
        onOpenChange={(open) => !open && setFormState({ open: false, user: null })}
        user={formState.user}
        units={units}
        submitting={saving}
        onSubmit={handleSave}
      />
      <ConfirmDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => !open && setDeletingUser(null)}
        title="Hapus pengguna?"
        description={<><strong className="text-gray-900">{deletingUser?.full_name}</strong> akan dihapus permanen beserta seluruh datanya.</>}
        confirmLabel="Hapus"
        variant="destructive"
        loading={deleting}
        onConfirm={handleDelete}
      />
      <CredentialDialog
        {...credentialState}
        onOpenChange={(open) => setCredentialState((prev) => ({ ...prev, open }))}
      />
    </AdminSection>
  );
}
