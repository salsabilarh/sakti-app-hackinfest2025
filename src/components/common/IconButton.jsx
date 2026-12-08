/**
 * components/common/IconButton.jsx
 * Tombol aksi berikon untuk baris tabel. Label wajib diisi: dipakai sebagai
 * aria-label dan tooltip, sehingga aksi tetap jelas tanpa teks.
 * Isi `to` untuk aksi navigasi; komponen merender tautan, bukan tombol.
 */

import React, { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const TONES = {
  default: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
  primary: 'text-primary hover:bg-primary/10',
  success: 'text-emerald-700 hover:bg-emerald-50',
  danger: 'text-red-600 hover:bg-red-50 hover:text-red-700',
};

const IconButton = forwardRef(({ icon: Icon, label, tone = 'default', to, className, ...props }, ref) => {
  const icon = <Icon className="size-4" aria-hidden="true" />;
  return (
    <Button
      ref={ref}
      asChild={Boolean(to)}
      type={to ? undefined : 'button'}
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      className={cn('size-8', TONES[tone], className)}
      {...props}
    >
      {to ? <Link to={to}>{icon}</Link> : icon}
    </Button>
  );
});
IconButton.displayName = 'IconButton';

export default IconButton;
