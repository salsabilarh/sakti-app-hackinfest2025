/**
 * features/admin/components/UserFormDialog.jsx
 * Formulir tambah dan ubah pengguna oleh admin.
 * Admin tidak terikat unit kerja; role lain wajib memilih unit.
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
import { ROLES } from '@/constants';
import { formatRole } from '@/utils/format';

const ROLE_OPTIONS = [ROLES.ADMIN, ROLES.MANAGEMENT, ROLES.VIEWER];
const EMPTY_FORM = { full_name: '', email: '', role: '', unit_kerja_id: '', is_active: true, is_verified: true };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toForm(user) {
  if (!user) return EMPTY_FORM;
  return {
    full_name: user.full_name || '',
    email: user.email || '',
    role: user.role || '',
    unit_kerja_id: user.unit?.id || '',
    is_active: Boolean(user.is_active),
    is_verified: Boolean(user.is_verified),
  };
}

function validate(form) {
  const errors = {};
  if (!form.full_name.trim()) errors.full_name = 'Nama wajib diisi.';
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Format email tidak valid.';
  if (!form.role) errors.role = 'Pilih role.';
  if (form.role && form.role !== ROLES.ADMIN && !form.unit_kerja_id) errors.unit_kerja_id = 'Pilih unit kerja.';
  return errors;
}

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {object|null} props.user - null untuk tambah pengguna
 * @param {object[]} props.units
 * @param {boolean} props.submitting
 * @param {(payload: object) => void} props.onSubmit - payload siap kirim ke API
 */
export default function UserFormDialog({ open, onOpenChange, user, units, submitting, onSubmit }) {
  const isEdit = Boolean(user);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (open) { setForm(toForm(user)); setErrors({}); } }, [open, user]);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value, ...(field === 'role' && value === ROLES.ADMIN ? { unit_kerja_id: '' } : {}) }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
      unit_kerja_id: form.role === ROLES.ADMIN ? null : form.unit_kerja_id,
      is_active: form.is_active,
      ...(isEdit ? { is_verified: form.is_verified } : {}),
    });
  };

  const fieldProps = (field) => ({
    id: `user-${field}`,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `user-${field}-error` : undefined,
  });
  const fieldError = (field) => errors[field] && <p id={`user-${field}-error`} className="text-xs text-red-600">{errors[field]}</p>;

  return (
    <Dialog open={open} onOpenChange={(next) => !submitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Ubah Pengguna' : 'Tambah Pengguna'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Perubahan langsung berlaku setelah disimpan.' : 'Password sementara dibuat otomatis oleh sistem.'}
          </DialogDescription>
        </DialogHeader>

        <form id="user-form" onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="user-full_name">Nama Lengkap</Label>
            <Input {...fieldProps('full_name')} value={form.full_name} onChange={(e) => setField('full_name', e.target.value)} />
            {fieldError('full_name')}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="user-email">Email</Label>
            <Input {...fieldProps('email')} type="email" placeholder="nama@sucofindo.co.id" value={form.email} onChange={(e) => setField('email', e.target.value)} />
            {fieldError('email')}
          </div>
          <div className="space-y-2">
            <Label htmlFor="user-role">Role</Label>
            <NativeSelect {...fieldProps('role')} value={form.role} onChange={(e) => setField('role', e.target.value)}>
              <option value="">Pilih role</option>
              {ROLE_OPTIONS.map((role) => <option key={role} value={role}>{formatRole(role)}</option>)}
            </NativeSelect>
            {fieldError('role')}
          </div>
          <div className="space-y-2">
            <Label htmlFor="user-unit_kerja_id">Unit Kerja</Label>
            <NativeSelect
              {...fieldProps('unit_kerja_id')}
              value={form.unit_kerja_id}
              onChange={(e) => setField('unit_kerja_id', e.target.value)}
              disabled={!form.role || form.role === ROLES.ADMIN}
            >
              <option value="">{form.role === ROLES.ADMIN ? 'Tidak diperlukan' : 'Pilih unit kerja'}</option>
              {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </NativeSelect>
            {fieldError('unit_kerja_id')}
          </div>
          <div className="space-y-2">
            <Label htmlFor="user-is_active">Status Akun</Label>
            <NativeSelect id="user-is_active" value={String(form.is_active)} onChange={(e) => setField('is_active', e.target.value === 'true')}>
              <option value="true">Aktif</option>
              <option value="false">Nonaktif</option>
            </NativeSelect>
          </div>
          {isEdit && (
            <div className="space-y-2">
              <Label htmlFor="user-is_verified">Verifikasi</Label>
              <NativeSelect id="user-is_verified" value={String(form.is_verified)} onChange={(e) => setField('is_verified', e.target.value === 'true')}>
                <option value="true">Terverifikasi</option>
                <option value="false">Belum terverifikasi</option>
              </NativeSelect>
            </div>
          )}
        </form>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Batal</Button>
          <Button type="submit" form="user-form" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            {isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
