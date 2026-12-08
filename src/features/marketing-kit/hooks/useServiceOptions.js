/**
 * features/marketing-kit/hooks/useServiceOptions.js
 * Memuat seluruh layanan (id, name, code) untuk filter dan pemilih layanan terkait.
 */

import { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { getServiceOptions } from '@/services/servicesService';
import { getErrorMessage } from '@/utils/errors';

export function useServiceOptions() {
  const { toast } = useToast();
  const [options, setOptions] = useState([]);

  useEffect(() => {
    let active = true;
    getServiceOptions()
      .then((data) => active && setOptions(data))
      .catch((err) => toast({ title: 'Gagal memuat daftar layanan', description: getErrorMessage(err), variant: 'destructive' }));
    return () => { active = false; };
  }, [toast]);

  return options;
}
