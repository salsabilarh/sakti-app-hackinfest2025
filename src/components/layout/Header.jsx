/**
 * @file components/layout/Header.jsx
 * @description Header sticky yang menampilkan identitas pengguna dan tombol
 *   aksi (edit profil, logout). Hanya tersedia di dalam DashboardLayout.
 */

import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, User, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.jsx';
import { useAuth } from '@/store/AuthContext';
import { getInitials } from '@/utils/stringUtils';

/** Chip warna untuk setiap role yang mempermudah identifikasi visual. */
function RoleChip({ role }) {
  if (!role) return null;

  const colorMap = {
    admin:      'bg-rose-100 text-rose-700',
    management: 'bg-emerald-100 text-emerald-700',
    viewer:     'bg-gray-100 text-gray-700',
  };

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
        colorMap[role] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {role}
    </span>
  );
}

function Header({ onToggleMobile }) {
  const { user, logout } = useAuth();
  const navigate          = useNavigate();

  const initials = useMemo(() => getInitials(user?.full_name || ''), [user?.full_name]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white px-4 py-3 sm:px-6 md:px-8 lg:pl-72">
      <div className="flex items-center gap-3">
        {/* Tombol menu hanya tampil di mobile */}
        <button
          className="lg:hidden text-gray-700 hover:text-gray-900 active:scale-95 transition"
          onClick={onToggleMobile}
          aria-label="Toggle Menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="group h-9 px-2 sm:px-3 border border-transparent hover:border-gray-200 rounded-xl transition"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="size-7 rounded-lg grid place-items-center bg-gradient-to-br from-indigo-100 to-blue-50 text-[#000476] text-xs font-bold ring-1 ring-indigo-200/70"
                    aria-hidden="true"
                  >
                    {initials || <User className="w-4 h-4" />}
                  </div>
                  <div className="hidden sm:flex flex-col items-start leading-tight">
                    <span className="text-xs text-gray-500">Masuk sebagai</span>
                    <span className="text-sm font-medium text-gray-800 truncate max-w-[180px]">
                      {user?.full_name || 'User'}
                    </span>
                  </div>
                  <RoleChip role={user?.role} />
                </div>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="flex items-center gap-2">
                <div className="size-8 rounded-md grid place-items-center bg-indigo-50 text-[#000476] text-xs font-bold">
                  {initials || <User className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{user?.full_name}</div>
                  <div className="text-xs text-gray-500 truncate">{user?.email}</div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/edit-profil')}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Profil Saya</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-rose-600 focus:text-rose-700"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Keluar</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

export default Header;