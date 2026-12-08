/**
 * features/jasa/components/AddRevenueDialog.jsx
 * Mencatat pelanggan dan pendapatan untuk satu layanan.
 */

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { addRevenue } from '@/services/servicesService';
import { getErrorMessage } from '@/utils/errors';

const EMPTY_FORM = { customer_name: '', revenue: '', unit_id: '' };

function validate(form) {
  const errors = {};
  if (!form.customer_name.trim()) errors.customer_name = 'Nama pelanggan wajib diisi.';
  const amount = Number(form.revenue);
  if (!form.revenue || Number.isNaN(amount) || amount <= 0) errors.revenue = 'Pendapatan harus berupa angka lebih dari 0.';
  if (!form.unit_id) errors.unit_id = 'Pilih unit.';
  return errors;
}

/**
 * @param {object} props
 * @param {{id: string, name: string}|null} props.service - layanan tujuan; dialog terbuka bila tidak null
 * @param {object[]} props.units
 * @param {() => void} props.onClose
 */
export default function AddRevenueDialog({ service, units, onClose }) {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setForm(EMPTY_FORM); setErrors({}); }, [service]);

  const setField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await addRevenue(service.id, {
        customer_name: form.customer_name.trim(),
        revenue: Number(form.revenue),
        unit_id: form.unit_id,
      });
      toast({ title: 'Pendapatan dicatat', description: `Pelanggan ${form.customer_name.trim()} berhasil disimpan.` });
      onClose();
    } catch (err) {
      toast({ title: 'Gagal menyimpan pendapatan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const fieldMessage = (field) => errors[field] && <p id={`${field}-error`} className="text-xs text-red-600">{errors[field]}</p>;
  const aria = (field) => ({ 'aria-invalid': errors[field] ? true : undefined, 'aria-describedby': errors[field] ? `${field}-error` : undefined });

  return (
    <Dialog open={Boolean(service)} onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Pelanggan</DialogTitle>
          <DialogDescription>{service?.name}</DialogDescription>
        </DialogHeader>
        <form id="add-revenue-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="revenue-customer">Nama Pelanggan</Label>
            <Input id="revenue-customer" value={form.customer_name} onChange={setField('customer_name')} {...aria('customer_name')} />
            {fieldMessage('customer_name')}
          </div>
          <div className="space-y-2">
            <Label htmlFor="revenue-amount">Pendapatan (Rp)</Label>
            <Input id="revenue-amount" type="number" inputMode="numeric" min="0" step="1000" value={form.revenue} onChange={setField('revenue')} {...aria('revenue')} />
            {fieldMessage('revenue')}
          </div>
          <div className="space-y-2">
            <Label htmlFor="revenue-unit">Unit</Label>
            <NativeSelect id="revenue-unit" value={form.unit_id} onChange={setField('unit_id')} {...aria('unit_id')}>
              <option value="">Pilih unit</option>
              {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </NativeSelect>
            {fieldMessage('unit_id')}
          </div>
        </form>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={submitting}>Batal</Button>
          <Button type="submit" form="add-revenue-form" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
