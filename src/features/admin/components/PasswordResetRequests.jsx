// src/components/admin/PasswordResetRequests.jsx
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button }   from '@/components/ui/button';
import { Input }    from '@/components/ui/input';
import { Label }    from '@/components/ui/label';
import {
  Select, SelectTrigger, SelectContent, SelectValue, SelectItem
} from '@/components/ui/select';
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent,
  AlertDialogHeader, AlertDialogTitle, AlertDialogDescription,
  AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from '@/components/ui/alert-dialog';
import {
  Dialog, DialogClose, DialogContent,
  DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import { Search, ArrowUpDown, KeyRound, Eye, EyeOff } from 'lucide-react';
import { useToast }  from '@/components/ui/use-toast';
import { getPasswordResetRequests, resetUserPassword } from '@/services/adminService';
import { PAGINATION } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import { toTitleCase } from '@/utils/stringUtils';
import Pagination from '@/components/common/Pagination.jsx';


const PasswordResetRequests = () => {
  const { toast }   = useToast();


  const [requests,     setRequests]     = useState([]);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [filters,      setFilters]      = useState({ role: '', workUnit: '' });
  const [sortConfig,   setSortConfig]   = useState({ key: 'name', direction: 'ascending' });
  const [currentPage,  setCurrentPage]  = useState(1);
  const [totalPages,   setTotalPages]   = useState(1);
  const [loading,      setLoading]      = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [showResultModal, setShowResultModal] = useState(false);
  const [resetResult,     setResetResult]     = useState({ email: '', password: '' });
  const [showResetPw,     setShowResetPw]     = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getPasswordResetRequests({ page: currentPage, limit: PAGINATION.ADMIN_LIMIT });
      const normalized = result.requests.map((r) => ({
        id:        r.id,
        name:      r.user?.full_name || '-',
        email:     r.user?.email     || '-',
        role:      r.user?.role      || '-',
        workUnit:  r.user?.unit?.name || '-',
        createdAt: r.created_at,
      }));
      setRequests(normalized);
      setTotalPages(result.pagination.totalPages);
    } catch (err) {
      toast({
        title: 'Gagal memuat permintaan reset password',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, toast]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleResetPassword = async (id, name) => {
    setProcessingId(id);
    try {
      const result = await resetUserPassword(id);
      setResetResult({ email: result.email, password: result.temp_password });
      setShowResetPw(false);
      setShowResultModal(true);
      toast({
        title: 'Password Berhasil Direset',
        description: `Password baru untuk ${name} sudah di-generate.`,
      });
      fetchRequests();
    } catch (err) {
      toast({
        title: 'Gagal mereset password',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setProcessingId(null);
    }
  };

  // Filter & sort (client-side, karena data sudah dipaginasi oleh backend, tapi kita tetap filter local untuk demo)
  // Untuk optimal, filter sebaiknya di backend, namun karena ini permintaan terbatas, biarkan.
  const filteredRequests = useMemo(() => {
    let filtered = requests;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(r => r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q));
    }
    if (filters.role) filtered = filtered.filter(r => r.role === filters.role);
    if (filters.workUnit) filtered = filtered.filter(r => r.workUnit === filters.workUnit);
    return filtered;
  }, [requests, searchTerm, filters]);

  const sortedRequests = useMemo(() => {
    const copy = [...filteredRequests];
    if (!sortConfig.key) return copy;
    copy.sort((a, b) => {
      const aVal = a[sortConfig.key] ?? '';
      const bVal = b[sortConfig.key] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortConfig.direction === 'ascending' ? cmp : -cmp;
    });
    return copy;
  }, [filteredRequests, sortConfig]);

  const requestSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'ascending' ? 'descending' : 'ascending',
    }));
  };

  const uniqueRoles = [...new Set(requests.map(r => r.role).filter(Boolean))];
  const uniqueUnits = [...new Set(requests.map(r => r.workUnit).filter(w => w && w !== '-'))];

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle>Permintaan Reset Password</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Cari nama atau email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={filters.role || 'all'}
              onValueChange={(v) => setFilters(f => ({ ...f, role: v === 'all' ? '' : v }))}
            >
              <SelectTrigger><SelectValue placeholder="Filter Role" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Role</SelectItem>
                {uniqueRoles.map(r => <SelectItem key={r} value={r}>{toTitleCase(r)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select
              value={filters.workUnit || 'all'}
              onValueChange={(v) => setFilters(f => ({ ...f, workUnit: v === 'all' ? '' : v }))}
            >
              <SelectTrigger><SelectValue placeholder="Filter Unit" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Unit</SelectItem>
                {uniqueUnits.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => { setFilters({ role: '', workUnit: '' }); setSearchTerm(''); }}>
              Reset Filter
            </Button>
          </div>

          <div className="rounded-xl border border-gray-100 overflow-hidden">
            {loading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 bg-gray-100 animate-pulse rounded" />)}
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-gray-50 sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="min-w-[200px]">
                      <Button variant="ghost" onClick={() => requestSort('name')}>Nama <ArrowUpDown className="ml-2 h-4 w-4" /></Button>
                    </TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Unit Kerja</TableHead>
                    <TableHead><Button variant="ghost" onClick={() => requestSort('createdAt')}>Diminta Pada <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                    <TableHead className="text-center">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRequests.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-gray-500 py-8">Tidak ada permintaan reset password.</TableCell></TableRow>
                  ) : (
                    sortedRequests.map((req, idx) => (
                      <TableRow key={req.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}>
                        <TableCell className="font-medium">{req.name}</TableCell>
                        <TableCell>{req.email}</TableCell>
                        <TableCell>{toTitleCase(req.role)}</TableCell>
                        <TableCell>{req.workUnit}</TableCell>
                        <TableCell>{new Date(req.createdAt).toLocaleString('id-ID')}</TableCell>
                        <TableCell className="text-center">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline" aria-label={`Reset password ${req.name}`} title="Reset password"><KeyRound className="w-4 h-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Reset Password?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Password baru akan di-generate otomatis untuk <strong>{req.name}</strong>.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleResetPassword(req.id, req.name)} disabled={processingId === req.id} className="bg-[#000476] hover:bg-indigo-900">
                                  {processingId === req.id ? 'Memproses…' : 'Reset Password'}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} disabled={loading} />
        </CardContent>
      </Card>

      <Dialog open={showResultModal} onOpenChange={setShowResultModal}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Password Baru</DialogTitle>
            <DialogDescription>Berikan password ini kepada pengguna. Hanya ditampilkan sekali.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs text-gray-500">Email</Label>
              <p className="text-sm bg-gray-50 px-3 py-2 rounded-lg mt-1">{resetResult.email}</p>
            </div>
            <div>
              <Label className="text-xs text-gray-500">Password Baru</Label>
              <div className="flex items-center gap-2 mt-1">
                <p className="flex-1 text-sm font-mono bg-gray-50 px-3 py-2 rounded-lg tracking-wider">{showResetPw ? resetResult.password : '••••••••••••'}</p>
                <Button variant="ghost" size="sm" onClick={() => setShowResetPw(v => !v)} aria-label={showResetPw ? "Sembunyikan password" : "Tampilkan password"}>{showResetPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
                <Button size="sm" onClick={() => { navigator.clipboard.writeText(resetResult.password); toast({ title: 'Password disalin ke clipboard' }); }}>Salin</Button>
              </div>
            </div>
          </div>
          <DialogFooter><DialogClose asChild><Button variant="secondary">Tutup</Button></DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PasswordResetRequests;