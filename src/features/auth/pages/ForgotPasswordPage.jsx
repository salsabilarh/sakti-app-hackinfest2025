/**
 * @file features/auth/pages/ForgotPasswordPage.jsx
 * @description Permintaan reset password. Admin memproses permintaan dan
 *   memberikan password sementara; pengguna diarahkan kembali ke halaman masuk.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { forgotPassword } from '@/services/authService';
import { HTTP, RATE_LIMIT_MESSAGES } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import AuthLayout from '../components/AuthLayout';
import FormField from '@/components/common/FormField';

const REDIRECT_DELAY_MS = 2500;
const SUPPORT_EMAIL = 'customer.service@sucofindo.co.id';
const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim());

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const redirectTimer = useRef(null);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await forgotPassword(email.trim());
      toast({
        title: data.sudah_ada ? 'Permintaan sedang diproses' : 'Permintaan terkirim',
        description: data.pesan,
      });
      redirectTimer.current = setTimeout(() => navigate('/login'), REDIRECT_DELAY_MS);
    } catch (err) {
      const message = err.response?.status === HTTP.TOO_MANY_REQUESTS
        ? RATE_LIMIT_MESSAGES.FORGOT_PASSWORD
        : getErrorMessage(err, 'Terjadi kesalahan. Silakan coba beberapa saat lagi.');
      toast({ title: 'Gagal mengirim permintaan', description: message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      pageTitle="Lupa Password"
      title="Lupa password?"
      description="Masukkan email terdaftar. Admin akan memproses permintaan dan memberikan password sementara."
      footer={(
        <div className="space-y-3">
          <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Kembali ke halaman masuk
          </Link>
          <p className="text-xs text-gray-500">
            Butuh bantuan? <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-primary hover:underline">{SUPPORT_EMAIL}</a>
          </p>
        </div>
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField id="email" label="Email" error={error}>
          {(aria) => (
            <Input
              {...aria} type="email" autoComplete="email" autoFocus placeholder="nama@sucofindo.co.id"
              value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} className="h-11"
            />
          )}
        </FormField>
        <Button type="submit" disabled={submitting} className="h-11 w-full">
          {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
          {submitting ? 'Mengirim…' : 'Kirim Permintaan'}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
