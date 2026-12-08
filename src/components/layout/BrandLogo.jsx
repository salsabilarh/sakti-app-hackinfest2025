/**
 * components/layout/BrandLogo.jsx
 * Logo SAKTI (wordmark) yang dipakai di sidebar, header mobile, dan halaman autentikasi.
 * Aset sudah dipotong rapat tanpa area transparan, sehingga cukup diatur tingginya.
 */

import React from 'react';
import { cn } from '@/utils/cn';

export const LOGO_SRC = '/sakti-logo.png';

export default function BrandLogo({ className }) {
  return (
    <img
      src={LOGO_SRC}
      alt="SAKTI - Intelligence in Every Interaction"
      width={458}
      height={120}
      className={cn('h-10 w-auto select-none', className)}
      draggable={false}
    />
  );
}
