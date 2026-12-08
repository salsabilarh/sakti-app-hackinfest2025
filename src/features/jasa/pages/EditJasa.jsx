/**
 * features/jasa/pages/EditJasa.jsx
 * Halaman edit layanan. Akses: canManageCatalog (dijaga di App.jsx).
 */

import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { useToast } from '@/components/ui/use-toast.js';
import { useAuth } from '@/store/AuthContext';
import { getServiceById, updateService } from '@/services/servicesService';
import { canManageCatalog } from '@/utils/permissions';
import { getErrorMessage } from '@/utils/errors';
import ServiceForm from '../components/ServiceForm';
import { toServiceForm } from '../utils/serviceForm';

export default function EditJasa() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [service, setService] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setService(null);
    setLoadError(null);
    getServiceById(id)
      .then((data) => !cancelled && setService(data))
      .catch((err) => !cancelled && setLoadError(getErrorMessage(err, 'Layanan tidak dapat dimuat.')));
    return () => { cancelled = true; };
  }, [id]);

  const handleSubmit = async (payload) => {
    await updateService(id, payload);
    toast({ title: 'Layanan diperbarui', description: `${payload.name} berhasil disimpan.` });
    navigate(`/jasa/${id}`);
  };

  if (loadError) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-gray-700">{loadError}</p>
        <Button asChild variant="outline"><Link to="/daftar-jasa">Kembali ke Daftar Layanan</Link></Button>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="size-10 animate-spin text-primary" aria-label="Memuat" />
      </div>
    );
  }

  return (
    <>
      <Helmet><title>Ubah {service.name} | SAKTI Platform</title></Helmet>
      <ServiceForm
        key={service.id}
        mode="edit"
        title={`Ubah Layanan: ${service.name}`}
        initialValues={toServiceForm(service)}
        locked={{
          code: service.code,
          portfolio: service.portfolio?.name,
          subPortfolio: service.sub_portfolio ? `${service.sub_portfolio.code} - ${service.sub_portfolio.name}` : null,
        }}
        backTo={`/jasa/${id}`}
        backLabel="Kembali ke Detail"
        submitLabel="Simpan Perubahan"
        canCreateMasterData={canManageCatalog(user)}
        onSubmit={handleSubmit}
      />
    </>
  );
}
