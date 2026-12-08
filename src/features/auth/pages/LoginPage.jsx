/**
 * @file features/auth/pages/LoginPage.jsx
 * @description Halaman masuk. Autentikasi lewat useAuth (AuthContext).
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/store/AuthContext';
import AuthLayout from '../components/AuthLayout';
import FormField from '@/components/common/FormField';
import PasswordInput from '@/components/common/PasswordInput';

const HOME_PATH = '/dashboard';

function LoginPage() {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  // Kembali ke halaman yang diminta sebelum login (deep link), atau dashboard.
  const redirectTo = location.state?.from?.pathname || HOME_PATH;

  const handleChange = (e) => setCredentials((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await login(credentials.email.trim(), credentials.password);
      if (result.success) {
        navigate(redirectTo, { replace: true });
        return;
      }
      toast({ title: 'Gagal masuk', description: result.error || 'Email atau password salah.', variant: 'destructive' });
    } catch {
      toast({ title: 'Terjadi kesalahan', description: 'Silakan coba lagi.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      pageTitle="Masuk"
      title="Selamat datang kembali"
      description="Masuk dengan akun SAKTI Anda untuk melanjutkan."
      footer={(
        <>
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">Daftar sekarang</Link>
        </>
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField id="email" label="Email">
          {(aria) => (
            <Input
              {...aria} name="email" type="email" autoComplete="email" autoFocus required
              placeholder="nama@sucofindo.co.id" value={credentials.email} onChange={handleChange} className="h-11"
            />
          )}
        </FormField>

        <FormField
          id="password"
          label="Password"
          labelAction={<Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">Lupa password?</Link>}
        >
          {(aria) => (
            <PasswordInput
              {...aria} name="password" autoComplete="current-password" required
              placeholder="Masukkan password" value={credentials.password} onChange={handleChange} className="h-11"
            />
          )}
        </FormField>

        <Button type="submit" disabled={submitting} className="h-11 w-full">
          {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
          {submitting ? 'Memproses…' : 'Masuk'}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;
