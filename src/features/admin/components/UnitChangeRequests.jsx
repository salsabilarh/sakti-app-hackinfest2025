// src/components/admin/UnitChangeRequests.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Check, X, Loader2 } from 'lucide-react';
import { Button }    from '@/components/ui/button';
import { Badge }     from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { getChangeRequests, processChangeRequest } from '@/services/adminService';
import { PAGINATION } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import { toTitleCase } from '@/utils/stringUtils';
import Pagination from '@/components/common/Pagination.jsx';


const UnitChangeRequestPage = () => {
  const { toast } = useToast();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchRequests = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const result = await getChangeRequests({ page, limit: PAGINATION.ADMIN_LIMIT });
      setRequests(result.requests);
      setTotalPages(result.pagination.totalPages);
      setCurrentPage(page);
    } catch (error) {
      const msg = getErrorMessage(error, 'Gagal memuat data.');
      toast({ title: 'Gagal memuat', description: msg, variant: 'destructive' });
    } finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { fetchRequests(currentPage); }, [currentPage, fetchRequests]);

  const handleProcess = async (id, action) => {
    setActionId(id);
    try {
      await processChangeRequest(id, action);
      toast({ 
        title: action === 'approve' ? 'Permintaan Disetujui' : 'Permintaan Ditolak', 
        description: action === 'approve' ? 'Perubahan role/unit user telah diterapkan.' : 'Permintaan ditolak.' 
      });
      await fetchRequests(currentPage);
    } catch (error) {
      toast({ 
        title: 'Gagal', 
        description: getErrorMessage(error, 'Gagal memproses permintaan.'), 
        variant: 'destructive' 
      });
    } finally { setActionId(null); }
  };

  const StatusBadge = ({ status }) => {
    const map = {
      pending: { className: 'bg-amber-500', label: 'Menunggu' },
      approved: { className: 'bg-green-600', label: 'Disetujui' },
      rejected: { className: 'bg-red-600', label: 'Ditolak' },
    };
    const { className, label } = map[status] || { className: 'bg-gray-500', label: status || '-' };
    return <Badge className={`${className} text-white`}>{label}</Badge>;
  };

  const ActionButtons = ({ id, status }) => {
    if (status !== 'pending') return <StatusBadge status={status} />;
    const busy = actionId === id;
    return (
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={() => handleProcess(id, 'approve')} disabled={busy} className="bg-green-600 hover:bg-green-700 text-white">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span className="ml-1">Setujui</span>
        </Button>
        <Button variant="destructive" size="sm" onClick={() => handleProcess(id, 'reject')} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="w-4 h-4" />}
          <span className="ml-1">Tolak</span>
        </Button>
      </div>
    );
  };

  const getUserName = (u) => u?.full_name || u?.name || '-';
  const getEmail = (u) => u?.email || '-';

  const getCurrentInfo = (item) => {
    const parts = [];
    if (item.user?.role) parts.push(<Badge key="role" variant="secondary" className="mr-1">Role: {toTitleCase(item.user.role)}</Badge>);
    if (item.currentUnit?.name) parts.push(<Badge key="unit" variant="outline" className="mr-1">Unit: {item.currentUnit.name}</Badge>);
    if (parts.length === 0) return '-';
    return <div className="flex flex-wrap gap-1">{parts}</div>;
  };

  const getRequestedChange = (item) => {
    const parts = [];
    if (item.requested_role) parts.push(<Badge key="role" variant="secondary" className="mr-1">Role: {toTitleCase(item.requested_role)}</Badge>);
    if (item.requestedUnit?.name) parts.push(<Badge key="unit" variant="outline" className="mr-1">Unit: {item.requestedUnit.name}</Badge>);
    if (parts.length === 0) return '-';
    return <div className="flex flex-wrap gap-1">{parts}</div>;
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader><CardTitle>Permintaan Perubahan Role / Unit Kerja</CardTitle></CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 bg-gray-100 animate-pulse rounded" />)}</div>
        ) : (
          <>
            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Dari</TableHead>
                    <TableHead>Ke</TableHead>
                    <TableHead>Status / Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-gray-500 py-8">Tidak ada permintaan perubahan.</TableCell></TableRow>
                  ) : (
                    requests.map((item, index) => (
                      <TableRow key={item.id ?? index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}>
                        <TableCell>{getUserName(item.user)}</TableCell>
                        <TableCell>{getEmail(item.user)}</TableCell>
                        <TableCell>{getCurrentInfo(item)}</TableCell>
                        <TableCell>{getRequestedChange(item)}</TableCell>
                        <TableCell><ActionButtons id={item.id} status={item.status} /></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <Pagination page={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} disabled={loading} />
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default UnitChangeRequestPage;