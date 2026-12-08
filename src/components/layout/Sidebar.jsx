/**
 * @file components/layout/Sidebar.jsx
 * @description Navigasi utama aplikasi SAKTI dan satu-satunya tempat informasi akun
 *   (nama, email, role) beserta aksi Profil dan Keluar.
 *   Desktop: sidebar tetap. Mobile: panel geser dengan overlay.
 */

import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, Briefcase, FolderDown, ShieldCheck, ChevronsUpDown, LogOut, UserCircle, X,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx';
import RoleBadge from '@/components/common/RoleBadge';
import { useAuth } from '@/store/AuthContext';
import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/stringUtils';
import { canAccessMarketingKit, isAdmin } from '@/utils/permissions';
import BrandLogo from './BrandLogo';

/** Menu navigasi; `visible` memakai aturan yang sama dengan route guard di App.jsx. */
const NAV_ITEMS = [
  { label: 'Dashboard',      href: '/dashboard',     icon: LayoutDashboard },
  { label: 'Daftar Layanan', href: '/daftar-jasa',   icon: Briefcase, matches: ['/jasa', '/tambah-jasa', '/edit-jasa'] },
  { label: 'Marketing Kit',  href: '/marketing-kit', icon: FolderDown, visible: canAccessMarketingKit },
  { label: 'Admin Panel',    href: '/admin',         icon: ShieldCheck, visible: isAdmin },
];

function isPathActive(pathname, item) {
  return [item.href, ...(item.matches || [])].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

function NavItem({ item, active }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'bg-primary text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      )}
    >
      <Icon className={cn('size-5 shrink-0', active ? 'text-white' : 'text-gray-400 group-hover:text-gray-600')} aria-hidden="true" />
      {item.label}
    </Link>
  );
}

/** Kartu akun di bawah sidebar. Klik untuk membuka menu Profil Saya dan Keluar. */
function AccountMenu({ user, onLogout }) {
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl border border-gray-200 p-3 text-left transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Menu akun"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-sm font-bold text-primary" aria-hidden="true">
            {getInitials(user.full_name) || <UserCircle className="size-4" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-gray-900">{user.full_name}</span>
            <span className="block truncate text-xs text-gray-500">{user.email}</span>
            <RoleBadge role={user.role} className="mt-1.5" />
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-gray-400" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-[--radix-dropdown-menu-trigger-width]">
        <DropdownMenuItem onSelect={() => navigate('/edit-profil')}>
          <UserCircle className="mr-2 size-4" aria-hidden="true" />
          Profil Saya
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onLogout} className="text-red-600 focus:bg-red-50 focus:text-red-700">
          <LogOut className="mr-2 size-4" aria-hidden="true" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SidebarContent({ onClose }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const items = NAV_ITEMS.filter((item) => !item.visible || item.visible(user));

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center justify-between border-b border-gray-100 px-5">
        <Link to="/dashboard" aria-label="SAKTI, kembali ke Dashboard" className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <BrandLogo className="h-11" />
        </Link>
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100" aria-label="Tutup menu">
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => (
          <NavItem key={item.href} item={item} active={isPathActive(pathname, item)} />
        ))}
      </nav>

      <div className="border-t border-gray-100 p-3">
        <AccountMenu user={user} onLogout={handleLogout} />
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {boolean} props.isMobileOpen
 * @param {() => void} props.onCloseMobile
 */
function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { pathname } = useLocation();

  // Tutup panel mobile setelah pindah halaman
  useEffect(() => { onCloseMobile(); }, [pathname, onCloseMobile]);

  // Tutup panel mobile dengan tombol Escape
  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const onKeyDown = (event) => event.key === 'Escape' && onCloseMobile();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200 bg-white lg:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
            <motion.div
              className="absolute inset-0 bg-gray-900/50"
              onClick={onCloseMobile}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              aria-hidden="true"
            />
            <motion.aside
              className="relative h-full w-72 max-w-[85vw] bg-white shadow-xl"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            >
              <SidebarContent onClose={onCloseMobile} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;
