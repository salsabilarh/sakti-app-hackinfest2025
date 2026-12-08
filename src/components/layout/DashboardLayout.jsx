/**
 * @file components/layout/DashboardLayout.jsx
 * @description Kerangka halaman setelah login: sidebar, header mobile, dan area konten.
 */

import React, { useCallback, useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

function DashboardLayout({ children }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const openMobile = useCallback(() => setIsMobileOpen(true), []);
  const closeMobile = useCallback(() => setIsMobileOpen(false), []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isMobileOpen={isMobileOpen} onCloseMobile={closeMobile} />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header onOpenMobile={openMobile} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
