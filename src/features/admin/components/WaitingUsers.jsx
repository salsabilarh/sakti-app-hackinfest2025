// src/components/admin/WaitingUsers.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Check, X, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { getWaitingUsers, processWaitingUser } from '@/services/adminService';
import { PAGINATION } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import { toTitleCase } from '@/utils/stringUtils';
import Pagination from '@/components/common/Pagination.jsx';


const INITIAL_MODAL = { open: false, action: '', user: null };

function WaitingUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [inputSearch, setInputSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [modal, setModal] = useState(INITIAL_MODAL);

  useEffect(() => {
    const t = setTimeout(() => { setSearchTerm(inputSearch); setCurrentPage(1); }, 350);
    return () => clearTimeout(t);
  }, [inputSearch]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getWaitingUsers({
        page: currentPage, limit: PAGINATION.ADMIN_LIMIT, search: searchTerm || undefined,
      });
      setUsers(result.users);
      setTotalPages(result.pagination.totalPages);
    } catch (err) {
      toast({ title: 'Gagal Memuat Data', description: getErrorMessage(err, 'Tidak dapat mengambil data dari server.'), variant: 'destructive' });
    } finally { setLoading(false); }
  }, [currentPage, searchTerm, toast]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleConfirm = async () => {
    const { user, action } = modal;
    if (!user) return;
    setProcessing(true);
    try {
      await processWaitingUser(user.id, action);
      toast({ title: action === 'approve' ? `${user.full_name} disetujui` : `${user.full_name} ditolak`, description: action === 'approve' ? 'Akun pengguna telah diaktifkan.' : 'Pendaftaran ditolak.' });
      await fetchUsers();
    } catch (err) {
      toast({ title: 'Gagal Memproses', description: getErrorMessage(err, `Terjadi kesalahan saat memproses ${user.full_name}.`), variant: 'destructive' });
    } finally { setProcessing(false); setModal(INITIAL_MODAL); }
  };

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader><CardTitle>User Menunggu Persetujuan</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input placeholder="Cari nama atau email…" value={inputSearch} onChange={(e) => setInputSearch(e.target.value)} className="pl-10" disabled={loading} />
          </div>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 bg-gray-100 animate-pulse rounded" />)}</div>
          ) : (
            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50"><TableRow><TableHead>Nama</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Unit Kerja</TableHead><TableHead>Tanggal Daftar</TableHead><TableHead className="text-center">Aksi</TableHead></TableRow></TableHeader>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-gray-500 py-8">{searchTerm ? `Tidak ada hasil untuk "${searchTerm}".` : 'Tidak ada user yang menunggu persetujuan.'}</TableCell></TableRow>
                  ) : (
                    users.map((user, idx) => (
                      <TableRow key={user.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}>
                        <TableCell className="font-medium">{user.full_name}</TableCell>
                        <TableCell className="text-gray-600">{user.email}</TableCell>
                        <TableCell>{toTitleCase(user.role)}</TableCell>
                        <TableCell>{user.unit?.name || '-'}</TableCell>
                        <TableCell className="text-gray-600 whitespace-nowrap">{new Date(user.created_at).toLocaleDateString('id-ID')}</TableCell>
                        <TableCell><div className="flex justify-center gap-2">
                          <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => setModal({ open: true, action: 'approve', user })} disabled={loading} aria-label={`Setujui ${user.full_name}`}><Check className="w-4 h-4" /></Button>
                          <Button size="sm" variant="destructive" onClick={() => setModal({ open: true, action: 'reject', user })} disabled={loading} aria-label={`Tolak ${user.full_name}`}><X className="w-4 h-4" /></Button>
                        </div></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} disabled={loading} />
        </CardContent>
      </Card>

      <Dialog open={modal.open} onOpenChange={(v) => !processing && setModal(m => ({ ...m, open: v }))}>
        <DialogContent>
          <DialogHeader><DialogTitle>{modal.action === 'approve' ? 'Setujui Pendaftaran' : 'Tolak Pendaftaran'}</DialogTitle><DialogDescription>Anda akan <strong>{modal.action === 'approve' ? 'menyetujui' : 'menolak'}</strong> pendaftaran <span className="font-medium">{modal.user?.full_name}</span>. {modal.action === 'approve' ? 'Akun akan diaktifkan dan user bisa login.' : 'Pendaftaran akan ditolak dan tidak diproses lebih lanjut.'}</DialogDescription></DialogHeader>
          <DialogFooter className="mt-4"><Button variant="outline" onClick={() => setModal(INITIAL_MODAL)} disabled={processing}>Batal</Button><Button className={modal.action === 'approve' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-red-600 hover:bg-red-700 text-white'} onClick={handleConfirm} disabled={processing}>{processing ? 'Memproses…' : modal.action === 'approve' ? 'Setujui' : 'Tolak'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default WaitingUsers;