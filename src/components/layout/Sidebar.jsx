/**
 * @file components/layout/Sidebar.jsx
 * @description Sidebar navigasi utama aplikasi SAKTI.
 *   Menampilkan menu yang relevan berdasarkan role pengguna.
 *   Mendukung mode mobile (slide-in overlay) dan desktop (fixed sidebar).
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Briefcase, FolderDown, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/store/AuthContext';
import { ROLES } from '@/constants';

// ─── KONFIGURASI NAVIGASI ─────────────────────────────────────────────────────
/**
 * Daftar lengkap item navigasi. Setiap item hanya ditampilkan jika nama-nya
 * tercantum dalam `NAV_BY_ROLE` untuk role pengguna yang bersangkutan.
 */
const ALL_NAV_ITEMS = [
  { name: 'Dashboard',      href: '/dashboard',     icon: LayoutDashboard },
  { name: 'Daftar Layanan', href: '/daftar-jasa',   icon: Briefcase       },
  { name: 'Marketing Kit',  href: '/marketing-kit', icon: FolderDown      },
  { name: 'Admin Panel',    href: '/admin',          icon: ShieldCheck     },
];

/**
 * Item navigasi yang dapat diakses per role.
 * Gunakan ROLES dari constants - jangan hardcode string role di sini.
 */
const NAV_BY_ROLE = {
  [ROLES.ADMIN]:      ['Dashboard', 'Daftar Layanan', 'Marketing Kit', 'Admin Panel'],
  [ROLES.MANAGEMENT]: ['Dashboard', 'Daftar Layanan', 'Marketing Kit'],
  [ROLES.VIEWER]:     ['Dashboard', 'Daftar Layanan'],
};

// ─── SUB-KOMPONEN ─────────────────────────────────────────────────────────────
/** Kartu mini yang menampilkan identitas singkat pengguna di bagian bawah sidebar. */
function UserMiniCard({ user }) {
  if (!user) return null;

  const initials = (user.full_name || '')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="m-3 p-3 rounded-2xl border border-gray-100 bg-gradient-to-b from-white to-gray-50">
      <div className="flex items-center gap-3">
        <div className="size-9 rounded-xl grid place-items-center bg-indigo-50 text-[#000476] font-bold">
          {initials || '?'}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{user.full_name}</div>
          <div className="text-[11px] text-gray-500 truncate">{user.email}</div>
        </div>
      </div>
      <div className="mt-2">
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-blue-50 text-[#000476]">
          {user.role || 'user'}
        </span>
      </div>
    </div>
  );
}

/** Item navigasi tunggal dengan highlight aktif dan animasi. */
function NavItem({ item, onClick }) {
  const location = useLocation();
  const isActive =
    location.pathname === item.href ||
    location.pathname.startsWith(item.href + '/');

  return (
    <Link
      to={item.href}
      onClick={onClick}
      className={cn(
        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
        isActive
          ? 'bg-[#000476] text-white shadow-sm'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      )}
    >
      <item.icon
        className={cn(
          'h-5 w-5 flex-shrink-0 transition-colors',
          isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'
        )}
        aria-hidden="true"
      />
      {item.name}
    </Link>
  );
}

// ─── KOMPONEN UTAMA ───────────────────────────────────────────────────────────
function Sidebar({ isMobileOpen, onToggleMobile }) {
  const { user } = useAuth();

  const allowedNames = (user?.role && NAV_BY_ROLE[user.role]) || [];
  const visibleItems = ALL_NAV_ITEMS.filter((item) => allowedNames.includes(item.name));

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
        <img src="/simbol.png" alt="SAKTI Logo" className="h-8 w-8 object-contain" />
        <span className="font-bold text-[#000476] text-lg tracking-tight">SAKTI</span>
      </div>

      {/* Navigasi */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleItems.map((item) => (
          <NavItem key={item.name} item={item} onClick={onToggleMobile} />
        ))}
      </nav>

      {/* Info pengguna */}
      <div className="border-t border-gray-100">
        <UserMiniCard user={user} />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-white border-r border-gray-200 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-gray-900/50"
            onClick={onToggleMobile}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative flex h-full w-64 flex-col bg-white shadow-xl"
          >
            {sidebarContent}
          </motion.aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;