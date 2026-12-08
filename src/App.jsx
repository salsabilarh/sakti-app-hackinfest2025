/**
 * App.jsx
 * Root aplikasi: provider, router, dan aturan akses tiap halaman.
 * Aturan akses memakai utils/permissions.js agar sama dengan middleware backend.
 */

import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, useAuth } from '@/store/AuthContext.jsx';
import DashboardLayout from '@/components/layout/DashboardLayout.jsx';
import LoginPage from '@/features/auth/pages/LoginPage.jsx';
import RegistrationPage from '@/features/auth/pages/RegistrationPage.jsx';
import ForgotPasswordPage from '@/features/auth/pages/ForgotPasswordPage.jsx';
import Dashboard from '@/features/dashboard/pages/Dashboard.jsx';
import DaftarJasa from '@/features/jasa/pages/DaftarJasa.jsx';
import DetailService from '@/features/jasa/pages/DetailService.jsx';
import TambahJasa from '@/features/jasa/pages/TambahJasa.jsx';
import EditJasa from '@/features/jasa/pages/EditJasa.jsx';
import MarketingKit from '@/features/marketing-kit/pages/MarketingKit.jsx';
import AdminPanel from '@/features/admin/pages/AdminPanel.jsx';
import EditProfilePage from '@/features/profile/pages/EditProfilePage.jsx';
import { canAccessMarketingKit, canManageCatalog, isAdmin } from '@/utils/permissions';

const HOME_PATH = '/dashboard';
const LOGIN_PATH = '/login';

/**
 * Halaman yang butuh login, dirender di dalam DashboardLayout.
 * @param {{ allow?: (user: object) => boolean, children: React.ReactNode }} props
 *        allow: syarat tambahan; jika gagal, user diarahkan ke dashboard
 */
function PrivatePage({ allow, children }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to={LOGIN_PATH} state={{ from: location }} replace />;
  if (allow && !allow(user)) return <Navigate to={HOME_PATH} replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
}

/**
 * Halaman publik (login, daftar, lupa password). User yang sudah login diarahkan
 * ke halaman asal (deep link sebelum login) atau dashboard.
 */
function GuestPage({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return children;
  return <Navigate to={location.state?.from?.pathname || HOME_PATH} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<GuestPage><LoginPage /></GuestPage>} />
      <Route path="/register" element={<GuestPage><RegistrationPage /></GuestPage>} />
      <Route path="/forgot-password" element={<GuestPage><ForgotPasswordPage /></GuestPage>} />

      <Route path="/dashboard" element={<PrivatePage><Dashboard /></PrivatePage>} />
      <Route path="/daftar-jasa" element={<PrivatePage><DaftarJasa /></PrivatePage>} />
      <Route path="/jasa/:id" element={<PrivatePage><DetailService /></PrivatePage>} />
      <Route path="/tambah-jasa" element={<PrivatePage allow={canManageCatalog}><TambahJasa /></PrivatePage>} />
      <Route path="/edit-jasa/:id" element={<PrivatePage allow={canManageCatalog}><EditJasa /></PrivatePage>} />
      <Route path="/edit-profil" element={<PrivatePage><EditProfilePage /></PrivatePage>} />
      <Route path="/marketing-kit" element={<PrivatePage allow={canAccessMarketingKit}><MarketingKit /></PrivatePage>} />
      <Route path="/admin" element={<PrivatePage allow={isAdmin}><AdminPanel /></PrivatePage>} />

      <Route path="/" element={<Navigate to={HOME_PATH} replace />} />
      <Route path="*" element={<Navigate to={HOME_PATH} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen w-full bg-gray-50">
          <AppRoutes />
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}
