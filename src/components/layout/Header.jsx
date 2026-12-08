/**
 * @file components/layout/Header.jsx
 * @description Bar atas khusus layar kecil: tombol menu dan logo.
 *   Di desktop tidak ditampilkan karena navigasi dan info akun sudah ada di sidebar.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import BrandLogo from './BrandLogo';

function Header({ onOpenMobile }) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur lg:hidden">
      <button
        type="button"
        onClick={onOpenMobile}
        className="rounded-md p-2 text-gray-700 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Buka menu"
      >
        <Menu className="size-6" />
      </button>
      <Link to="/dashboard" aria-label="SAKTI, kembali ke Dashboard">
        <BrandLogo className="h-9" />
      </Link>
    </header>
  );
}

export default Header;
