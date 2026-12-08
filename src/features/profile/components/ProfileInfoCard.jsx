/**
 * features/profile/components/ProfileInfoCard.jsx
 * Data akun dan formulir ubah nama lengkap.
 */

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import FormField from '@/components/common/FormField';
import { useAuth } from '@/store/AuthContext';
import { updateProfile } from '@/services/authService';
import { EMPTY_VALUE, formatRole } from '@/utils/format';
import { getErrorMessage } from '@/utils/errors';

export default function ProfileInfoCard() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { setFullName(user?.full_name || ''); }, [user?.full_name]);

  const trimmed = fullName.trim();
  const unchanged = trimmed === user?.full_name;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trimmed) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      updateUser(await updateProfile({ fullName: trimmed }));
      toast({ title: 'Profil diperbarui', description: 'Nama berhasil disimpan.' });
    } catch (err) {
      toast({ title: 'Gagal memperbarui profil', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const readOnly = [
    { id: 'email', label: 'Email', value: user?.email },
    { id: 'role', label: 'Role', value: formatRole(user?.role) },
    { id: 'unit_kerja', label: 'Unit Kerja', value: user?.unit_kerja?.name },
  ];

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Informasi Akun</CardTitle>
        <CardDescription>Email, role, dan unit kerja dikelola oleh admin.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <FormField id="name" label="Nama Lengkap" error={error}>
            {(aria) => <Input {...aria} value={fullName} onChange={(e) => { setFullName(e.target.value); setError(''); }} autoComplete="name" />}
          </FormField>
          <dl className="grid gap-4 sm:grid-cols-2">
            {readOnly.map(({ id, label, value }) => (
              <div key={id} className={id === 'unit_kerja' ? 'sm:col-span-2' : undefined}>
                <dt className="text-sm font-medium text-gray-700">{label}</dt>
                <dd id={id} className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700">{value || EMPTY_VALUE}</dd>
              </div>
            ))}
          </dl>
          <Button type="submit" disabled={saving || unchanged}>
            {saving && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            Simpan Perubahan
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
