// src/components/admin/DownloadLogs.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import { Input }    from '@/components/ui/input';
import { Search }   from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { getDownloadLogs } from '@/services/adminService';
import { PAGINATION } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import Pagination from '@/components/common/Pagination.jsx';

const DownloadLogs = () => {
  const { toast } = useToast();
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [inputSearch, setInputSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setSearchTerm(inputSearch), 350);
    return () => clearTimeout(t);
  }, [inputSearch]);

  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  const fetchDownloadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getDownloadLogs({
        page: currentPage, limit: PAGINATION.ADMIN_LIMIT, search: searchTerm || undefined,
      });
      setLogs(result.logs);
      setPagination(result.pagination);
    } catch (err) {
      toast({ title: 'Gagal memuat log download', description: getErrorMessage(err), variant: 'destructive' });
    } finally { setLoading(false); }
  }, [currentPage, searchTerm, toast]);

  useEffect(() => { fetchDownloadLogs(); }, [fetchDownloadLogs]);


  // Loading skeleton dalam bentuk baris tabel (6 baris, 5 kolom)
  const LoadingSkeleton = () => (
    Array.from({ length: 6 }).map((_, i) => (
      <TableRow key={`skeleton-${i}`} className="animate-pulse">
        {Array.from({ length: 5 }).map((__, j) => (
          <TableCell key={j}><div className="h-4 bg-gray-200 rounded" /></TableCell>
        ))}
      </TableRow>
    ))
  );

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader><CardTitle>Log Download Marketing Kit</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input placeholder="Cari file, user, atau tujuan…" value={inputSearch} onChange={(e) => setInputSearch(e.target.value)} className="pl-10" />
        </div>
        <div className="rounded-xl border border-gray-100 overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50 sticky top-0 z-10">
              <TableRow>
                <TableHead>Nama File</TableHead>
                <TableHead>Diunduh Oleh</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Tujuan</TableHead>
                <TableHead>Tanggal & Waktu</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <LoadingSkeleton />
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    {searchTerm ? 'Tidak ada hasil untuk pencarian ini.' : 'Belum ada log download.'}
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log, idx) => (
                  <TableRow key={log.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}>
                    <TableCell className="font-medium">{log.marketing_kit?.name || '-'}</TableCell>
                    <TableCell>{log.user?.full_name || '-'}</TableCell>
                    <TableCell className="text-gray-600">{log.user?.email || '-'}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={log.purpose}>{log.purpose || '-'}</TableCell>
                    <TableCell className="text-gray-600 whitespace-nowrap">{log.created_at ? new Date(log.created_at).toLocaleString('id-ID') : '-'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {pagination && (
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setCurrentPage} disabled={loading} />
        )}
      </CardContent>
    </Card>
  );
};

export default DownloadLogs;