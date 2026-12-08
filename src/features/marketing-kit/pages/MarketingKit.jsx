/**
 * @file features/marketing-kit/pages/MarketingKit.jsx
 * @description Daftar marketing kit berpaginasi dengan pencarian, filter, unggah,
 *   ubah, hapus, dan unduh (dengan pencatatan tujuan penggunaan).
 */

import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Download, FolderDown, Pencil, Trash2, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import FilterSelect from '@/components/common/FilterSelect';
import FilterCombobox from '@/components/common/FilterCombobox';
import SearchInput from '@/components/common/SearchInput';
import IconButton from '@/components/common/IconButton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { useAuth } from '@/store/AuthContext';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { deleteMarketingKit, getMarketingKits } from '@/services/marketingKitService';
import { FILE_TYPE_LABELS, UPLOAD } from '@/constants';
import { canManageCatalog } from '@/utils/permissions';
import { formatDate, EMPTY_VALUE } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import { useServiceOptions } from '../hooks/useServiceOptions';
import ServiceChips from '../components/ServiceChips';
import UploadKitDialog from '../components/UploadKitDialog';
import EditKitDialog from '../components/EditKitDialog';
import DownloadKitDialog from '../components/DownloadKitDialog';

const FILE_TYPE_OPTIONS = UPLOAD.FILE_TYPES.map((type) => ({ value: type, label: FILE_TYPE_LABELS[type] }));

function MarketingKit() {
  const { user } = useAuth();
  const { toast } = useToast();
  const canWrite = canManageCatalog(user);
  const serviceOptions = useServiceOptions();

  const [search, setSearch] = useState('');
  const [fileType, setFileType] = useState('');
  const [serviceId, setServiceId] = useState('');
  const debouncedSearch = useDebouncedValue(search);

  const list = usePaginatedList(getMarketingKits, {
    filters: { search: debouncedSearch.trim(), file_type: fileType, service: serviceId },
    errorTitle: 'Gagal memuat marketing kit',
  });

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingKit, setEditingKit] = useState(null);
  const [downloadingKit, setDownloadingKit] = useState(null);
  const [deletingKit, setDeletingKit] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const serviceFilterOptions = useMemo(
    () => serviceOptions.map((service) => ({ value: service.id, label: service.code ? `${service.code} - ${service.name}` : service.name })),
    [serviceOptions]
  );
  const hasFilter = Boolean(search || fileType || serviceId);
  const resetFilters = () => { setSearch(''); setFileType(''); setServiceId(''); };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMarketingKit(deletingKit.id);
      toast({ title: 'File dihapus', description: `${deletingKit.name} berhasil dihapus.` });
      setDeletingKit(null);
      list.reload();
    } catch (err) {
      toast({ title: 'Gagal menghapus', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Nama File', className: 'min-w-[14rem]', cell: (kit) => <span className="font-medium text-gray-900">{kit.name}</span> },
    { key: 'file_type', header: 'Tipe', cell: (kit) => (kit.file_type ? <Badge variant="muted">{FILE_TYPE_LABELS[kit.file_type] || kit.file_type}</Badge> : EMPTY_VALUE) },
    { key: 'services', header: 'Layanan Terkait', className: 'min-w-[16rem]', cell: (kit) => <ServiceChips services={kit.services} /> },
    { key: 'uploader', header: 'Diunggah Oleh', cell: (kit) => kit.uploader?.full_name || EMPTY_VALUE },
    { key: 'created_at', header: 'Tanggal Unggah', className: 'whitespace-nowrap', cell: (kit) => formatDate(kit.created_at) },
    {
      key: 'actions',
      header: <span className="sr-only">Aksi</span>,
      className: 'w-px text-right',
      cell: (kit) => (
        <div className="flex justify-end gap-1">
          <IconButton icon={Download} label={`Unduh ${kit.name}`} tone="primary" onClick={() => setDownloadingKit(kit)} />
          {canWrite && <IconButton icon={Pencil} label={`Ubah ${kit.name}`} onClick={() => setEditingKit(kit)} />}
          {canWrite && <IconButton icon={Trash2} label={`Hapus ${kit.name}`} tone="danger" onClick={() => setDeletingKit(kit)} />}
        </div>
      ),
    },
  ];

  return (
    <>
      <Helmet><title>Marketing Kit | SAKTI Platform</title></Helmet>

      <PageHeader
        icon={FolderDown}
        title="Marketing Kit"
        description="Unduh materi pemasaran, brosur, dan dokumentasi layanan."
        actions={canWrite && (
          <Button variant="secondary" onClick={() => setUploadOpen(true)}>
            <Upload className="mr-2 size-4" aria-hidden="true" />
            Unggah File
          </Button>
        )}
      />

      <DataTable
        caption="Daftar marketing kit"
        columns={columns}
        rows={list.items}
        loading={list.loading}
        emptyMessage={hasFilter ? 'Tidak ada marketing kit yang cocok dengan filter.' : 'Belum ada marketing kit.'}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={(
          <FilterBar
            search={<SearchInput value={search} onChange={setSearch} placeholder="Cari nama file, nama, atau kode layanan…" />}
            canReset={hasFilter}
            onReset={resetFilters}
          >
            <FilterSelect label="Filter tipe file" allLabel="Semua Tipe" value={fileType} onChange={setFileType} options={FILE_TYPE_OPTIONS} />
            <FilterCombobox label="Filter layanan" allLabel="Semua Layanan" value={serviceId} onChange={setServiceId} options={serviceFilterOptions} searchPlaceholder="Cari nama atau kode layanan…" />
          </FilterBar>
        )}
      />

      {canWrite && (
        <>
          <UploadKitDialog open={uploadOpen} onOpenChange={setUploadOpen} serviceOptions={serviceOptions} onUploaded={list.reload} />
          <EditKitDialog
            kit={editingKit}
            onClose={() => setEditingKit(null)}
            serviceOptions={serviceOptions}
            onSaved={() => { setEditingKit(null); list.reload(); }}
          />
          <ConfirmDialog
            open={Boolean(deletingKit)}
            onOpenChange={(open) => !open && setDeletingKit(null)}
            title="Hapus marketing kit?"
            description={<>File <strong className="text-gray-900">{deletingKit?.name}</strong> akan dihapus permanen dari sistem dan penyimpanan file.</>}
            confirmLabel="Hapus"
            variant="destructive"
            loading={deleting}
            onConfirm={handleDelete}
          />
        </>
      )}

      <DownloadKitDialog kit={downloadingKit} onClose={() => setDownloadingKit(null)} />
    </>
  );
}

export default MarketingKit;
