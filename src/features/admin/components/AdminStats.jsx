/**
 * features/admin/components/AdminStats.jsx
 * Ringkasan angka utama di atas Admin Panel.
 */

import React, { useEffect, useState } from 'react';
import { Activity, Clock, Download, KeyRound, Repeat, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { getDashboardStats } from '@/services/adminService';
import { getErrorMessage } from '@/utils/errors';

const NUMBER_FORMAT = new Intl.NumberFormat('id-ID');

const STAT_ITEMS = [
  { key: 'total_pengguna', label: 'Total Pengguna', icon: Users },
  { key: 'pengguna_aktif_30_hari', label: 'Aktif 30 Hari Terakhir', icon: Activity },
  { key: 'total_download', label: 'Total Unduhan', icon: Download },
  { key: 'menunggu_verifikasi', label: 'Menunggu Persetujuan', icon: Clock },
  { key: 'permintaan_pindah', label: 'Permintaan Perubahan', icon: Repeat },
  { key: 'permintaan_reset_password', label: 'Permintaan Reset Password', icon: KeyRound },
];

export default function AdminStats() {
  const { toast } = useToast();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch((err) => toast({ title: 'Gagal memuat statistik', description: getErrorMessage(err), variant: 'destructive' }));
  }, [toast]);

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {STAT_ITEMS.map(({ key, label, icon: Icon }) => (
        <Card key={key} className="flex flex-col border-gray-200 p-4 shadow-sm">
          <div className="flex items-start gap-2 text-gray-500">
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <dt className="text-xs font-medium leading-snug">{label}</dt>
          </div>
          <dd className="mt-auto pt-2 text-2xl font-bold text-primary">
            {stats ? NUMBER_FORMAT.format(stats[key] ?? 0) : <span className="block h-8 w-12 animate-pulse rounded bg-gray-100" />}
          </dd>
        </Card>
      ))}
    </dl>
  );
}
