/**
 * features/jasa/pages/TambahJasa.jsx
 * Halaman tambah layanan. Akses: canManageCatalog (dijaga di App.jsx).
 */

import React from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast.js';
import { useAuth } from '@/store/AuthContext';
import { createService } from '@/services/servicesService';
import { canManageCatalog } from '@/utils/permissions';
import ServiceForm from '../components/ServiceForm';
import { EMPTY_SERVICE_FORM } from '../utils/serviceForm';

export default function TambahJasa() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (payload) => {
    const created = await createService(payload);
    toast({ title: 'Layanan ditambahkan', description: `${created.name} (${created.code}) berhasil disimpan.` });
    navigate(`/jasa/${created.id}`);
  };

  return (
    <>
      <Helmet><title>Tambah Layanan | SAKTI Platform</title></Helmet>
      <ServiceForm
        mode="create"
        title="Tambah Layanan"
        initialValues={EMPTY_SERVICE_FORM}
        backTo="/daftar-jasa"
        backLabel="Kembali ke Daftar Layanan"
        submitLabel="Simpan Layanan"
        canCreateMasterData={canManageCatalog(user)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
