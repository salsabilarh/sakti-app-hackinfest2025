/**
 * @file components/layout/DashboardLayout.jsx
 * @description Layout wrapper untuk semua halaman yang membutuhkan
 *   sidebar + header. Mengelola state buka/tutup sidebar di mobile.
 */

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header  from './Header';

function DashboardLayout({ children }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleMobile = () => setIsMobileOpen((prev) => !prev);

  return (
    <div className="flex min-h-screen">
      <Sidebar isMobileOpen={isMobileOpen} onToggleMobile={toggleMobile} />

      <div className="flex flex-col flex-1 lg:ml-64">
        <Header onToggleMobile={toggleMobile} />
        <main className="flex-1 overflow-auto bg-gray-50 p-5">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;