/**
 * features/profile/components/ChangeRequestDialog.jsx
 * Pengajuan perubahan role dan/atau unit kerja ke admin.
 */

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/store/AuthContext';
import { submitChangeRequest } from '@/services/authService';
import { getUnits } from '@/services/referenceService';
import { REQUESTABLE_ROLES } from '@/constants';
import { formatRole } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

const SUCCESS_MESSAGE = {
  both: 'Permintaan perubahan role dan unit kerja berhasil diajukan.',
  role: 'Permintaan perubahan role berhasil diajukan.',
  unit: 'Permintaan perubahan unit kerja berhasil diajukan.',
};

export default function ChangeRequestDialog({ open, onOpenChange }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [units, setUnits] = useState([]);
  const [requestedRole, setRequestedRole] = useState('');
  const [requestedUnitId, setRequestedUnitId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const roleOptions = REQUESTABLE_ROLES.filter((role) => role !== user?.role);
  const unitOptions = units.filter((unit) => unit.id !== user?.unit_kerja?.id);

  // Kosongkan pilihan setiap kali dialog dibuka
  useEffect(() => {
    if (!open) return;
    setRequestedRole('');
    setRequestedUnitId('');
  }, [open]);

  // Muat daftar unit sekali, saat dialog pertama kali dibuka
  const shouldLoadUnits = open && units.length === 0;
  useEffect(() => {
    if (!shouldLoadUnits) return;
    getUnits()
      .then(setUnits)
      .catch((err) => toast({ title: 'Gagal memuat unit kerja', description: getErrorMessage(err), variant: 'destructive' }));
  }, [shouldLoadUnits, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitChangeRequest({ requestedRole, requestedUnitId });
      const kind = requestedRole && requestedUnitId ? 'both' : requestedRole ? 'role' : 'unit';
      toast({ title: 'Permintaan terkirim', description: SUCCESS_MESSAGE[kind] });
      onOpenChange(false);
    } catch (err) {
      toast({ title: 'Gagal mengirim permintaan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !submitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ajukan Perubahan Role atau Unit</DialogTitle>
          <DialogDescription>Isi minimal salah satu. Perubahan berlaku setelah disetujui admin.</DialogDescription>
        </DialogHeader>
        <form id="change-request-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="requested-role">Role Baru</Label>
            <NativeSelect id="requested-role" value={requestedRole} onChange={(e) => setRequestedRole(e.target.value)} disabled={roleOptions.length === 0}>
              <option value="">{roleOptions.length === 0 ? 'Tidak ada role lain' : 'Tidak mengubah role'}</option>
              {roleOptions.map((role) => <option key={role} value={role}>{formatRole(role)}</option>)}
            </NativeSelect>
          </div>
          <div className="space-y-2">
            <Label htmlFor="requested-unit">Unit Kerja Baru</Label>
            <NativeSelect id="requested-unit" value={requestedUnitId} onChange={(e) => setRequestedUnitId(e.target.value)}>
              <option value="">Tidak mengubah unit</option>
              {unitOptions.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </NativeSelect>
          </div>
        </form>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Batal</Button>
          <Button type="submit" form="change-request-form" disabled={submitting || (!requestedRole && !requestedUnitId)}>
            {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            Kirim Permintaan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
