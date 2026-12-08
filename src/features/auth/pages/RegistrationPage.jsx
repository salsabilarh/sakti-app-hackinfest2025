/**
 * @file features/auth/pages/RegistrationPage.jsx
 * @description Halaman pendaftaran akun baru. Mengambil daftar unit kerja
 *   dari Backend untuk dropdown, dan mengirimkan data registrasi ke endpoint
 *   /auth/register.
 */

import React, { useState, useEffect } from 'react';
import { Helmet }         from 'react-helmet';
import { motion }         from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button }         from '@/components/ui/button';
import { Input }          from '@/components/ui/input';
import { Label }          from '@/components/ui/label';
import { useToast }       from '@/components/ui/use-toast';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { getUnits }  from '@/services/referenceService';
import { register }  from '@/services/authService';
import { PASSWORD_RULE_HINT, STRONG_PASSWORD_REGEX } from '@/utils/passwordUtils';
import { toTitleCase } from '@/utils/stringUtils';
import { REGISTRABLE_ROLES } from '@/constants';
import { getErrorMessage } from '@/utils/errors';

const INITIAL_FORM = {
  email:           '',
  password:        '',
  confirmPassword: '',
  fullName:        '',
  workUnit:        '',
  role:            '',
};

function RegistrationPage() {
  const navigate      = useNavigate();
  const { toast }     = useToast();

  const [formData,             setFormData]             = useState(INITIAL_FORM);
  const [workUnits,            setWorkUnits]            = useState([]);
  const [loadingUnits,         setLoadingUnits]         = useState(false);
  const [loading,              setLoading]              = useState(false);
  const [showPassword,         setShowPassword]         = useState(false);
  const [showConfirmPassword,  setShowConfirmPassword]  = useState(false);

  useEffect(() => {
    document.body.classList.add('login-page');
    return () => document.body.classList.remove('login-page');
  }, []);

  // Ambil daftar unit kerja dari Backend saat komponen mount
  useEffect(() => {
    const fetchWorkUnits = async () => {
      setLoadingUnits(true);
      try {
        const units = await getUnits();
        setWorkUnits(units);
      } catch (err) {
        toast({
          title:       'Gagal memuat unit kerja',
          description: getErrorMessage(err),
          variant:     'destructive',
        });
      } finally {
        setLoadingUnits(false);
      }
    };
    fetchWorkUnits();
  }, [toast]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validasi sisi klien sebelum mengirim ke server
    if (formData.password !== formData.confirmPassword) {
      toast({ title: 'Konfirmasi password tidak cocok', variant: 'destructive' });
      setLoading(false);
      return;
    }
    if (!STRONG_PASSWORD_REGEX.test(formData.password)) {
      toast({
        title:       'Password tidak kuat',
        description: PASSWORD_RULE_HINT,
        variant:     'destructive',
      });
      setLoading(false);
      return;
    }
    if (!formData.role || !formData.workUnit) {
      toast({
        title:       'Data belum lengkap',
        description: 'Pilih peran dan unit kerja.',
        variant:     'destructive',
      });
      setLoading(false);
      return;
    }

    try {
      const result = await register({
        email:          formData.email.trim().toLowerCase(),
        password:       formData.password,
        confirm_password: formData.confirmPassword,
        full_name:      formData.fullName.trim(),
        unit_kerja_id:  formData.workUnit,
        role:           formData.role,
      });

      toast({
        title:       'Pendaftaran berhasil!',
        description: result.pesan,
      });
      navigate('/login');
    } catch (err) {
      toast({
        title:       'Gagal mendaftar',
        description: getErrorMessage(err),
        variant:     'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Registrasi | SAKTI Platform</title>
        <meta name="description" content="Buat akun SAKTI - Service Knowledge Platform" />
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center px-8 md:px-16 bg-gray-50">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100 space-y-6"
        >
          <div className="text-center mb-4">
            <img src="/sakti.png" alt="SAKTI Logo" className="h-32 mx-auto mb-3 object-contain" />
            <h2 className="text-3xl font-bold text-gray-900">Buat Akun Baru</h2>
            <p className="text-gray-600 mt-2">
              Daftarkan diri Anda untuk mulai menggunakan <b>SAKTI Platform</b>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Nama Lengkap</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap"
                required
                className="h-11 mt-1"
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="nama@sucofindo.co.id"
                required
                className="h-11 mt-1"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Masukkan password"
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

            <div>
              <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
              <div className="relative mt-1">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Ulangi password"
                  required
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label={showConfirmPassword ? 'Sembunyikan' : 'Tampilkan'}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <Label>Peran</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value }))}
                required
              >
                <SelectTrigger className="h-11 mt-1">
                  <SelectValue placeholder="Pilih peran" />
                </SelectTrigger>
                <SelectContent>
                  {REGISTRABLE_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>{toTitleCase(role)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Unit Kerja</Label>
              <Select
                value={formData.workUnit}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, workUnit: value }))}
                required
                disabled={loadingUnits}
              >
                <SelectTrigger className="h-11 mt-1">
                  <SelectValue placeholder={loadingUnits ? 'Memuat unit...' : 'Pilih unit kerja'} />
                </SelectTrigger>
                <SelectContent className="max-h-60 overflow-y-auto">
                  {workUnits.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id.toString()}>
                      {unit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-white font-medium bg-[#000476] hover:bg-[#0202a3] transition-all"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" /> Memproses...
                </>
              ) : (
                'Daftar'
              )}
            </Button>
          </form>

          <Link to="/login">
            <Button
              variant="outline"
              className="w-full h-11 border-[#000476] text-[#000476] hover:bg-blue-50 transition-colors"
            >
              Sudah punya akun? Masuk di sini
            </Button>
          </Link>
        </motion.div>
      </div>
    </>
  );
}

export default RegistrationPage;