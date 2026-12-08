/**
 * @file features/jasa/pages/DaftarJasa.jsx
 * @description Katalog layanan berpaginasi dengan pencarian, filter portfolio dan
 *   sektor, pengurutan, serta aksi kelola sesuai hak akses.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Briefcase, Eye, Plus, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import FilterBar from '@/components/common/FilterBar';
import FilterSelect from '@/components/common/FilterSelect';
import SearchInput from '@/components/common/SearchInput';
import IconButton from '@/components/common/IconButton';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { useAuth } from '@/store/AuthContext';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { deleteService, getServices } from '@/services/servicesService';
import { getPortfolios, getSectors, getUnits } from '@/services/referenceService';
import { canDeleteService, canManageCatalog } from '@/utils/permissions';
import { EMPTY_VALUE } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import AddRevenueDialog from '../components/AddRevenueDialog';

const DEFAULT_SORT = { field: 'name', order: 'asc' };

function DaftarJasa() {
  const { user } = useAuth();
  const { toast } = useToast();
  const canManage = canManageCatalog(user);
  const canDelete = canDeleteService(user);

  const [search, setSearch] = useState('');
  const [portfolioId, setPortfolioId] = useState('');
  const [sectorId, setSectorId] = useState('');
  const [sort, setSort] = useState(DEFAULT_SORT);
  const debouncedSearch = useDebouncedValue(search);

  const [portfolios, setPortfolios] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [units, setUnits] = useState([]);

  const [revenueService, setRevenueService] = useState(null);
  const [deletingService, setDeletingService] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const list = usePaginatedList(getServices, {
    filters: {
      search: debouncedSearch.trim(),
      portfolio_id: portfolioId,
      sector_id: sectorId,
      sort: sort.field,
      order: sort.order,
    },
    errorTitle: 'Gagal memuat layanan',
  });

  useEffect(() => {
    Promise.all([getPortfolios(), getSectors(), canManage ? getUnits() : Promise.resolve([])])
      .then(([portfolioData, sectorData, unitData]) => {
        setPortfolios(portfolioData);
        setSectors(sectorData);
        setUnits(unitData);
      })
      .catch((err) => toast({ title: 'Gagal memuat opsi filter', description: getErrorMessage(err), variant: 'destructive' }));
  }, [canManage, toast]);

  const portfolioOptions = useMemo(() => portfolios.map((p) => ({ value: p.id, label: p.name })), [portfolios]);
  const sectorOptions = useMemo(() => sectors.map((s) => ({ value: s.id, label: `${s.code} - ${s.name}` })), [sectors]);

  const hasFilter = Boolean(search || portfolioId || sectorId);
  const resetFilters = () => { setSearch(''); setPortfolioId(''); setSectorId(''); };

  const handleSortChange = (field) => {
    setSort((prev) => (prev.field === field
      ? { field, order: prev.order === 'asc' ? 'desc' : 'asc' }
      : { field, order: 'asc' }));
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteService(deletingService.id);
      toast({ title: 'Layanan dihapus', description: `${deletingService.name} berhasil dihapus.` });
      setDeletingService(null);
      list.reload();
    } catch (err) {
      toast({ title: 'Gagal menghapus layanan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name', header: 'Nama Layanan', sortField: 'name', className: 'min-w-[16rem]',
      cell: (service) => (
        <Link to={`/jasa/${service.id}`} className="font-medium text-gray-900 hover:text-primary hover:underline">{service.name}</Link>
      ),
    },
    { key: 'code', header: 'Kode', className: 'whitespace-nowrap', cell: (service) => (service.code ? <Badge variant="muted">{service.code}</Badge> : EMPTY_VALUE) },
    { key: 'sub_portfolio', header: 'Sub Portfolio', className: 'min-w-[12rem]', cell: (service) => service.sub_portfolio || EMPTY_VALUE },
    { key: 'portfolio', header: 'Portfolio', sortField: 'portfolio', className: 'min-w-[10rem]', cell: (service) => service.portfolio || EMPTY_VALUE },
    {
      key: 'sectors', header: 'Sektor', sortField: 'sector',
      cell: (service) => (service.sectors?.length
        ? <div className="flex flex-wrap gap-1">{service.sectors.map((code) => <Badge key={code} variant="info">{code}</Badge>)}</div>
        : EMPTY_VALUE),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Aksi</span>,
      className: 'w-px text-right',
      cell: (service) => (
        <div className="flex justify-end gap-1">
          <IconButton icon={Eye} label={`Lihat detail ${service.name}`} tone="primary" to={`/jasa/${service.id}`} />
          {canManage && <IconButton icon={UserPlus} label={`Tambah pelanggan ${service.name}`} tone="success" onClick={() => setRevenueService(service)} />}
          {canDelete && <IconButton icon={Trash2} label={`Hapus ${service.name}`} tone="danger" onClick={() => setDeletingService(service)} />}
        </div>
      ),
    },
  ];

  return (
    <>
      <Helmet><title>Daftar Layanan | SAKTI Platform</title></Helmet>

      <PageHeader
        icon={Briefcase}
        title="Daftar Layanan"
        description="Jelajahi katalog layanan PT SUCOFINDO."
        actions={canManage && (
          <Button asChild variant="secondary">
            <Link to="/tambah-jasa"><Plus className="mr-2 size-4" aria-hidden="true" />Tambah Layanan</Link>
          </Button>
        )}
      />

      <DataTable
        caption="Daftar layanan"
        columns={columns}
        rows={list.items}
        loading={list.loading}
        emptyMessage={hasFilter ? 'Tidak ada layanan yang cocok dengan filter.' : 'Belum ada layanan.'}
        sort={sort}
        onSortChange={handleSortChange}
        pagination={list.pagination}
        onPageChange={list.setPage}
        toolbar={(
          <FilterBar
            search={<SearchInput value={search} onChange={setSearch} placeholder="Cari nama atau kode layanan…" />}
            canReset={hasFilter}
            onReset={resetFilters}
          >
            <FilterSelect label="Filter portfolio" allLabel="Semua Portfolio" value={portfolioId} onChange={setPortfolioId} options={portfolioOptions} />
            <FilterSelect label="Filter sektor" allLabel="Semua Sektor" value={sectorId} onChange={setSectorId} options={sectorOptions} />
          </FilterBar>
        )}
      />

      {canManage && <AddRevenueDialog service={revenueService} units={units} onClose={() => setRevenueService(null)} />}

      {canDelete && (
        <ConfirmDialog
          open={Boolean(deletingService)}
          onOpenChange={(open) => !open && setDeletingService(null)}
          title="Hapus layanan?"
          description={<>Layanan <strong className="text-gray-900">{deletingService?.name}</strong> beserta relasi marketing kit, pendapatan, dan sektornya akan dihapus permanen.</>}
          confirmLabel="Hapus"
          variant="destructive"
          loading={deleting}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}

export default DaftarJasa;
