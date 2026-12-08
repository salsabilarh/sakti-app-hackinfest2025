/**
 * @file features/auth/pages/LoginPage.jsx
 * @description Halaman login. Mengelola form state secara lokal karena
 *   logika loginnya sederhana dan hanya dipakai di satu tempat.
 *   Aksi autentikasi dilakukan melalui useAuth dari AuthContext.
 */

import React, { useState, useEffect } from 'react';
import { Helmet }                    from 'react-helmet';
import { motion }                    from 'framer-motion';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Eye, EyeOff }               from 'lucide-react';
import { Button }                    from '@/components/ui/button.jsx';
import { Input }                     from '@/components/ui/input.jsx';
import { Label }                     from '@/components/ui/label.jsx';
import { useToast }                  from '@/components/ui/use-toast.js';
import { useAuth }                   from '@/store/AuthContext';

function LoginPage() {
  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading,      setLoading]      = useState(false);

  const { login } = useAuth();
  const navigate                   = useNavigate();
  const location                   = useLocation();
  const { toast }                  = useToast();

  // Tujuan redirect setelah login berhasil (deep link sebelum login, atau dashboard).
  // User yang sudah login tidak sampai ke halaman ini (lihat GuestPage di App.jsx).
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  // Tambah class ke body untuk override CSS global halaman login jika diperlukan
  useEffect(() => {
    document.body.classList.add('login-page');
    return () => document.body.classList.remove('login-page');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        toast({
          title:       'Login berhasil!',
          description: 'Selamat datang di SAKTI Platform',
          variant:     'success',
          duration:    3000,
        });
        navigate(redirectTo, { replace: true });
      } else {
        toast({
          title:       'Login gagal',
          description: result.error || 'Email atau password salah',
          variant:     'destructive',
        });
      }
    } catch {
      toast({
        title:       'Terjadi kesalahan',
        description: 'Silakan coba lagi',
        variant:     'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login | SAKTI Platform</title>
        <meta
          name="description"
          content="Masuk ke SAKTI - Service Knowledge Platform dengan asisten chatbot terintegrasi."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center bg-white px-8 md:px-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md space-y-6"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <img
              src="/sakti.png"
              alt="SAKTI Logo"
              className="h-32 mx-auto mb-3 object-contain"
            />
            <h2 className="text-3xl font-bold text-gray-900">Selamat Datang</h2>
            <p className="text-gray-600 mt-2">
              Masuk ke akun Anda untuk mengakses <b>SAKTI Platform</b>.
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 space-y-5"
          >
            <div>
              <Label htmlFor="email" className="text-gray-700 font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@sucofindo.co.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 mt-2"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-gray-700 font-medium">Password</Label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-[#000476] hover:underline"
                >
                  Lupa Password?
                </Link>
              </div>
              <div className="relative mt-2">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 text-white font-medium bg-[#000476] hover:bg-[#0202a3] transition-all"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>

          <div className="text-center">
            <Link to="/register">
              <Button
                variant="outline"
                className="w-full h-11 border-[#000476] text-[#000476] hover:bg-blue-50 transition-colors"
              >
                Belum punya akun? Daftar di sini
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </>
  );
}

export default LoginPage;