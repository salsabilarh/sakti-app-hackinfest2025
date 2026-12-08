// src/components/admin/AdminStats.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, Repeat, KeyRound, Activity, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { getDashboardStats } from '@/services/adminService';
import { getErrorMessage } from '@/utils/errors';

function AdminStats() {
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStats(await getDashboardStats());
      } catch (error) {
        toast({
          title: 'Gagal memuat statistik',
          description: getErrorMessage(error, 'Terjadi kesalahan saat memuat data dashboard.'),
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [toast]);

  // Mapping properti dari response ke label & icon
  const statsList = stats ? [
    { label: 'Total Pengguna', value: stats.total_pengguna ?? 0, icon: Users },
    { label: 'Menunggu Verifikasi', value: stats.menunggu_verifikasi ?? 0, icon: Clock },
    { label: 'Pengguna Aktif (30 hari)', value: stats.pengguna_aktif_30_hari ?? 0, icon: Activity },
    { label: 'Total Download', value: stats.total_download ?? 0, icon: Download },
    { label: 'Permintaan Perubahan', value: stats.permintaan_pindah ?? 0, icon: Repeat },
    { label: 'Permintaan Reset Password', value: stats.permintaan_reset_password ?? 0, icon: KeyRound },
  ] : [];

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="border-0 shadow-lg rounded-2xl animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-gray-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {statsList.map((stat, i) => (
        <Card key={i} className="border-0 shadow-lg hover:shadow-xl transition-shadow rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-3xl font-bold text-[#000476]">{stat.value}</p>
              </div>
              <stat.icon className="w-8 h-8 text-[#000476]" />
            </div>
          </CardContent>
        </Card>
      ))}
    </motion.div>
  );
}

export default AdminStats;