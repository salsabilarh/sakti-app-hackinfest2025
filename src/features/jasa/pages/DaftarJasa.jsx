import React, { useState, useEffect, useCallback } from 'react';
import { Helmet }   from 'react-helmet';
import { motion }   from 'framer-motion';
import { Link }     from 'react-router-dom';
import {
  Search, Filter, Eye, ChevronUp, ChevronDown,
  ArrowUpDown, Trash2, Plus, Layers,
} from 'lucide-react';

import { Input }  from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table.jsx';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog.jsx';
import { Label } from '@/components/ui/label.jsx';
import { useToast } from '@/components/ui/use-toast';
import { useAuth }  from '@/store/AuthContext.jsx';
import { getServices, deleteService, addRevenue } from '@/services/servicesService';
import { getPortfolios, getSectors, getUnits } from '@/services/referenceService';
import { PAGINATION } from '@/constants';
import { canManageCatalog, canDeleteService } from '@/utils/permissions';
import { getErrorMessage } from '@/utils/errors';
import Pagination from '@/components/common/Pagination.jsx';

function DaftarJasa() {
  const { user }    = useAuth();
  const { toast }   = useToast();

  const canManage = canManageCatalog(user);
  const canDelete = canDeleteService(user);

  // State
  const [services,         setServices]         = useState([]);
  const [portfolioList,    setPortfolioList]    = useState([]);
  const [sectorList,       setSectorList]       = useState([]);
  const [unitList,         setUnitList]         = useState([]);
  const [loading,          setLoading]          = useState(false);
  const [inputSearch,      setInputSearch]      = useState('');
  const [searchTerm,       setSearchTerm]       = useState('');
  const [selectedPortfolioId, setSelectedPortfolioId] = useState('');
  const [selectedSectorId, setSelectedSectorId] = useState('');
  const [sortBy,           setSortBy]           = useState('name');
  const [sortOrder,        setSortOrder]        = useState('asc');
  const [page,             setPage]             = useState(1);
  const [total,            setTotal]            = useState(0);
  const limit = PAGINATION.DEFAULT_LIMIT;

  // Revenue modal
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [revenueForm,      setRevenueForm]      = useState({ service_id: null, customer_name: '', revenue: '', unit_id: '' });
  const [savingRevenue,    setSavingRevenue]    = useState(false);
  const [revenueErrors,    setRevenueErrors]    = useState({});

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting,        setDeleting]        = useState({ id: null, name: '' });
  const [isDeleting,      setIsDeleting]      = useState(false);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => { setSearchTerm(inputSearch); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [inputSearch]);

  // Fetch filter options (portfolio, sektor, unit)
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [portfolios, sectors, units] = await Promise.all([getPortfolios(), getSectors(), getUnits()]);
        setPortfolioList(portfolios);
        setSectorList(sectors);
        setUnitList(units);
      } catch (err) {
        toast({
          title:       'Gagal memuat opsi filter',
          description: getErrorMessage(err),
          variant:     'destructive',
        });
      }
    };
    fetchOptions();
  }, [toast]);

  // Fetch services dengan parameter yang sesuai
  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getServices({
        search:       searchTerm || undefined,
        portfolio_id: selectedPortfolioId || undefined,
        sector_id:    selectedSectorId    || undefined,
        sort:         sortBy,
        order:        sortOrder,
        page,
        limit,
      });
      setServices(result.layanan);
      setTotal(result.total);
    } catch (error) {
      toast({ title: 'Gagal memuat layanan', description: getErrorMessage(error), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedPortfolioId, selectedSectorId, sortBy, sortOrder, page, limit, toast]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Handlers
  const clearFilters = () => {
    setInputSearch('');
    setSearchTerm('');
    setSelectedPortfolioId('');
    setSelectedSectorId('');
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const renderSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown className="w-4 h-4 ml-1 text-gray-400" />;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1 text-gray-600" /> : <ChevronDown className="w-4 h-4 ml-1 text-gray-600" />;
  };

  // Delete
  const openDelete = (id, name) => {
    setDeleting({ id, name });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleting.id) return;
    setIsDeleting(true);
    try {
      await deleteService(deleting.id);
      setServices(prev => prev.filter(s => s.id !== deleting.id));
      setTotal(prev => Math.max(prev - 1, 0));
      setShowDeleteModal(false);
      toast({ title: 'Layanan Dihapus', description: `${deleting.name} berhasil dihapus.` });
    } catch (err) {
      toast({ title: 'Gagal menghapus layanan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
  };

  // Revenue
  const openRevenueModal = (serviceId) => {
    setRevenueForm({ service_id: serviceId, customer_name: '', revenue: '', unit_id: '' });
    setRevenueErrors({});
    setShowRevenueModal(true);
  };

  const validateRevenue = () => {
    const errors = {};
    if (!revenueForm.customer_name.trim()) errors.customer_name = 'Nama pelanggan wajib diisi.';
    const rev = Number(revenueForm.revenue);
    if (!revenueForm.revenue || isNaN(rev) || rev <= 0) errors.revenue = 'Pendapatan harus berupa angka positif.';
    if (!revenueForm.unit_id) errors.unit_id = 'Unit wajib dipilih.';
    return errors;
  };

  const updateRevenueField = (field, value) => {
    setRevenueForm((prev) => ({ ...prev, [field]: value }));
    setRevenueErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleRevenueSubmit = async () => {
    const errors = validateRevenue();
    if (Object.keys(errors).length > 0) {
      setRevenueErrors(errors);
      return;
    }
    setSavingRevenue(true);
    try {
      await addRevenue(revenueForm.service_id, {
        customer_name: revenueForm.customer_name.trim(),
        revenue:       Number(revenueForm.revenue),
        unit_id:       revenueForm.unit_id,
      });
      setShowRevenueModal(false);
      toast({ title: 'Pendapatan Ditambahkan', description: `Data pelanggan ${revenueForm.customer_name} berhasil disimpan.` });
    } catch (err) {
      toast({ title: 'Gagal tambah pendapatan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSavingRevenue(false);
    }
  };

  return (
    <>
      <Helmet><title>Daftar Layanan | SAKTI Platform</title></Helmet>

      {/* Hero Section */}
      <motion.div className="relative overflow-hidden rounded-3xl p-8 sm:p-10 text-white shadow-lg mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="absolute inset-0 bg-gradient-to-r from-[#000476] to-indigo-800" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_-10%,rgba(255,255,255,0.15),transparent)]" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 flex items-center gap-2"><Layers className="w-7 h-7" /> Daftar Layanan</h1>
            <p className="text-blue-100 text-sm sm:text-base">Jelajahi katalog layanan PT Sucofindo</p>
          </div>
          {canManage && (
            <Link to="/tambah-jasa">
              <Button className="bg-white text-[#000476] hover:bg-blue-50 font-medium"><Plus className="w-4 h-4 mr-2" /> Tambah Layanan</Button>
            </Link>
          )}
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2"><Filter className="w-5 h-5" /> Filter & Pencarian</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input placeholder="Cari nama layanan atau kode…" value={inputSearch} onChange={(e) => setInputSearch(e.target.value)} className="pl-10" />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio</label>
                <select value={selectedPortfolioId} onChange={(e) => { setSelectedPortfolioId(e.target.value); setPage(1); }} className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm">
                  <option value="">Semua Portfolio</option>
                  {portfolioList.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sektor</label>
                <select value={selectedSectorId} onChange={(e) => { setSelectedSectorId(e.target.value); setPage(1); }} className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm">
                  <option value="">Semua Sektor</option>
                  {sectorList.map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <Button variant="outline" onClick={clearFilters} className="w-full">Reset Filter</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="flex items-center justify-between mt-6 mb-3">
        <p className="text-sm text-gray-600">{loading ? 'Memuat layanan…' : `Menampilkan ${services.length} dari ${total} layanan`}</p>
      </div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead onClick={() => handleSort('name')} className="cursor-pointer select-none"><div className="flex items-center">Nama Layanan {renderSortIcon('name')}</div></TableHead>
                  <TableHead>Kode</TableHead>
                  <TableHead>Sub-Portfolio</TableHead>
                  <TableHead onClick={() => handleSort('portfolio')} className="cursor-pointer select-none"><div className="flex items-center">Portfolio {renderSortIcon('portfolio')}</div></TableHead>
                  <TableHead onClick={() => handleSort('sector')} className="cursor-pointer select-none"><div className="flex items-center">Sektor {renderSortIcon('sector')}</div></TableHead>
                  <TableHead className="text-center">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={`sk-${i}`} className="animate-pulse">
                    {Array.from({ length: 6 }).map((__, j) => (
                      <TableCell key={j}><div className="h-4 bg-gray-200 rounded" /></TableCell>
                    ))}
                  </TableRow>
                ))}
                {!loading && services.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      Tidak ada layanan yang ditemukan.
                    </TableCell>
                  </TableRow>
                )}
                {!loading && services.map((service, idx) => (
                  <motion.tr
                    key={service.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.025 }}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                  >
                    <TableCell className="font-medium text-gray-900">{service.name}</TableCell>
                    <TableCell><span className="whitespace-nowrap px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700 border">{service.code || '-'}</span></TableCell>
                    <TableCell>{service.sub_portfolio || '-'}</TableCell>
                    <TableCell>{service.portfolio || '-'}</TableCell>
                    <TableCell>
                      {(service.sectors || []).length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {service.sectors.map((sec, i) => <span key={`${service.id}-s-${i}`} className="px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700 border border-blue-100">{sec}</span>)}
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-center items-center gap-2">
                        <Button asChild variant="outline" size="sm"><Link to={`/jasa/${service.id}`}><Eye className="w-4 h-4 mr-1" /> Detail</Link></Button>
                        {canManage && (
                          <Button variant="outline" size="sm" className="whitespace-nowrap text-green-700 border-green-600" onClick={() => openRevenueModal(service.id)}>+ Pelanggan</Button>
                        )}
                        {canDelete && (
                          <Button variant="outline" size="sm" className="text-red-700 border-red-600" onClick={() => openDelete(service.id, service.name)}><Trash2 className="w-4 h-4 mr-1" /> Hapus</Button>
                        )}
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
            {!loading && services.length > 0 && (
              <div className="px-4 pb-4 border-t">
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Modal Tambah Pendapatan */}
      <Dialog open={showRevenueModal} onOpenChange={(open) => { if (!open) { setShowRevenueModal(false); setRevenueErrors({}); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Tambah Pendapatan Layanan</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="revenue-customer">Nama Pelanggan <span className="text-red-500">*</span></Label>
              <Input
                id="revenue-customer"
                value={revenueForm.customer_name}
                onChange={(e) => updateRevenueField('customer_name', e.target.value)}
                aria-invalid={Boolean(revenueErrors.customer_name)}
                className="mt-1"
              />
              {revenueErrors.customer_name && <p className="text-xs text-red-500 mt-1">{revenueErrors.customer_name}</p>}
            </div>
            <div>
              <Label htmlFor="revenue-amount">Pendapatan (Rp) <span className="text-red-500">*</span></Label>
              <Input
                id="revenue-amount"
                type="number"
                min="0"
                step="1000"
                value={revenueForm.revenue}
                onChange={(e) => updateRevenueField('revenue', e.target.value)}
                aria-invalid={Boolean(revenueErrors.revenue)}
                className="mt-1"
              />
              {revenueErrors.revenue && <p className="text-xs text-red-500 mt-1">{revenueErrors.revenue}</p>}
            </div>
            <div>
              <Label htmlFor="revenue-unit">Unit <span className="text-red-500">*</span></Label>
              <select
                id="revenue-unit"
                className={`mt-1 w-full h-10 border rounded-md px-3 text-sm ${revenueErrors.unit_id ? 'border-red-400' : 'border-input'}`}
                value={revenueForm.unit_id}
                onChange={(e) => updateRevenueField('unit_id', e.target.value)}
              >
                <option value="">Pilih Unit</option>
                {unitList.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
              {revenueErrors.unit_id && <p className="text-xs text-red-500 mt-1">{revenueErrors.unit_id}</p>}
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button variant="outline" onClick={() => { setShowRevenueModal(false); setRevenueErrors({}); }} disabled={savingRevenue}>Batal</Button>
            <Button onClick={handleRevenueSubmit} disabled={savingRevenue} className="bg-[#000476] hover:bg-indigo-900 text-white">{savingRevenue ? 'Menyimpan...' : 'Simpan'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Hapus */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Hapus Layanan?</DialogTitle></DialogHeader>
          <p className="text-sm text-gray-600">Kamu akan menghapus <span className="font-semibold text-gray-900">{deleting.name || '-'}</span>. Tindakan ini <strong>tidak bisa dibatalkan</strong> dan akan menghapus semua data terkait (marketing kit, revenue, relasi sektor).</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>Batal</Button>
            <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={confirmDelete} disabled={isDeleting}>{isDeleting ? 'Menghapus…' : 'Hapus'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default DaftarJasa;