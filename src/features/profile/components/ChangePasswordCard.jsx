/**
 * features/profile/components/ChangePasswordCard.jsx
 * Formulir ubah password dengan indikator kekuatan.
 */

import React, { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import FormField from '@/components/common/FormField';
import PasswordInput from '@/components/common/PasswordInput';
import { changePassword } from '@/services/authService';
import { getPasswordStrength, PASSWORD_RULE_HINT, STRENGTH_BAR_CLASSES, STRONG_PASSWORD_REGEX } from '@/utils/passwordUtils';
import { getErrorMessage } from '@/utils/errors';

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' };
const STRENGTH_LEVELS = 5;

function validate(form) {
  const errors = {};
  if (!form.currentPassword) errors.currentPassword = 'Password saat ini wajib diisi.';
  if (!STRONG_PASSWORD_REGEX.test(form.newPassword)) errors.newPassword = PASSWORD_RULE_HINT;
  if (form.confirmPassword !== form.newPassword) errors.confirmPassword = 'Konfirmasi password tidak cocok.';
  return errors;
}

export default function ChangePasswordCard() {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const strength = useMemo(() => getPasswordStrength(form.newPassword), [form.newPassword]);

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

    setSaving(true);
    try {
      await changePassword(form);
      toast({ title: 'Password diubah', description: 'Gunakan password baru saat masuk berikutnya.' });
      setForm(EMPTY_FORM);
    } catch (err) {
      toast({ title: 'Gagal mengubah password', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Ubah Password</CardTitle>
        <CardDescription>{PASSWORD_RULE_HINT}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <FormField id="currentPassword" label="Password Saat Ini" error={errors.currentPassword}>
            {(aria) => <PasswordInput {...aria} name="currentPassword" autoComplete="current-password" value={form.currentPassword} onChange={handleChange} />}
          </FormField>
          <FormField id="newPassword" label="Password Baru" error={errors.newPassword}>
            {(aria) => (
              <div className="space-y-2">
                <PasswordInput {...aria} name="newPassword" autoComplete="new-password" value={form.newPassword} onChange={handleChange} />
                <div className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: STRENGTH_LEVELS }, (_, i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded ${i < strength ? STRENGTH_BAR_CLASSES[strength] : 'bg-gray-200'}`} />
                  ))}
                </div>
              </div>
            )}
          </FormField>
          <FormField id="confirmPassword" label="Konfirmasi Password Baru" error={errors.confirmPassword}>
            {(aria) => <PasswordInput {...aria} name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} />}
          </FormField>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            Ubah Password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
