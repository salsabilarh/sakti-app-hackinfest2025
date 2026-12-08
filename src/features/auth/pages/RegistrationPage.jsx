/**
 * @file features/auth/pages/RegistrationPage.jsx
 * @description Pendaftaran akun mandiri. Akun aktif setelah disetujui admin.
 */

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { useToast } from '@/components/ui/use-toast';
import { getUnits } from '@/services/referenceService';
import { register } from '@/services/authService';
import { PASSWORD_RULE_HINT, STRONG_PASSWORD_REGEX } from '@/utils/passwordUtils';
import { REGISTRABLE_ROLES } from '@/constants';
import { formatRole } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';
import AuthLayout from '../components/AuthLayout';
import FormField from '@/components/common/FormField';
import PasswordInput from '@/components/common/PasswordInput';

const INITIAL_FORM = { fullName: '', email: '', password: '', confirmPassword: '', role: '', workUnit: '' };

/** @returns {Record<string, string>} pesan error per field; kosong bila valid */
function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Nama lengkap wajib diisi.';
  if (!form.email.trim()) errors.email = 'Email wajib diisi.';
  if (!STRONG_PASSWORD_REGEX.test(form.password)) errors.password = PASSWORD_RULE_HINT;
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Konfirmasi password tidak cocok.';
  if (!form.role) errors.role = 'Pilih peran.';
  if (!form.workUnit) errors.workUnit = 'Pilih unit kerja.';
  return errors;
}

function RegistrationPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getUnits()
      .then(setUnits)
      .catch((err) => toast({ title: 'Gagal memuat unit kerja', description: getErrorMessage(err), variant: 'destructive' }))
      .finally(() => setLoadingUnits(false));
  }, [toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await register({
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirm_password: form.confirmPassword,
        full_name: form.fullName.trim(),
        unit_kerja_id: form.workUnit,
        role: form.role,
      });
      toast({ title: 'Pendaftaran berhasil', description: result.pesan });
      navigate('/login');
    } catch (err) {
      toast({ title: 'Gagal mendaftar', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      pageTitle="Daftar"
      title="Buat akun baru"
      description="Akun dapat digunakan setelah disetujui oleh admin."
      footer={(
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">Masuk</Link>
        </>
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField id="fullName" label="Nama Lengkap" error={errors.fullName}>
          {(aria) => (
            <Input {...aria} name="fullName" autoComplete="name" placeholder="Nama sesuai data pegawai"
              value={form.fullName} onChange={handleChange} className="h-11" />
          )}
        </FormField>

        <FormField id="email" label="Email" error={errors.email}>
          {(aria) => (
            <Input {...aria} name="email" type="email" autoComplete="email" placeholder="nama@sucofindo.co.id"
              value={form.email} onChange={handleChange} className="h-11" />
          )}
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="password" label="Password" error={errors.password} hint={errors.password ? undefined : PASSWORD_RULE_HINT}>
            {(aria) => (
              <PasswordInput {...aria} name="password" autoComplete="new-password" placeholder="Buat password"
                value={form.password} onChange={handleChange} className="h-11" />
            )}
          </FormField>
          <FormField id="confirmPassword" label="Konfirmasi Password" error={errors.confirmPassword}>
            {(aria) => (
              <PasswordInput {...aria} name="confirmPassword" autoComplete="new-password" placeholder="Ulangi password"
                value={form.confirmPassword} onChange={handleChange} className="h-11" />
            )}
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="role" label="Peran" error={errors.role}>
            {(aria) => (
              <NativeSelect {...aria} name="role" value={form.role} onChange={handleChange} className="h-11">
                <option value="">Pilih peran</option>
                {REGISTRABLE_ROLES.map((role) => <option key={role} value={role}>{formatRole(role)}</option>)}
              </NativeSelect>
            )}
          </FormField>
          <FormField id="workUnit" label="Unit Kerja" error={errors.workUnit}>
            {(aria) => (
              <NativeSelect {...aria} name="workUnit" value={form.workUnit} onChange={handleChange} disabled={loadingUnits} className="h-11">
                <option value="">{loadingUnits ? 'Memuat unit…' : 'Pilih unit kerja'}</option>
                {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </NativeSelect>
            )}
          </FormField>
        </div>

        <Button type="submit" disabled={submitting} className="h-11 w-full">
          {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
          {submitting ? 'Memproses…' : 'Daftar'}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default RegistrationPage;
