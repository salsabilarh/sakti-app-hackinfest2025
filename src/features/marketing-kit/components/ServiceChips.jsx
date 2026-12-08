/**
 * features/marketing-kit/components/ServiceChips.jsx
 * Menampilkan layanan terkait di sel tabel: beberapa pertama sebagai chip, sisanya
 * dapat dibuka dalam daftar lengkap yang bisa di-scroll.
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { EMPTY_VALUE } from '@/utils/format';

const VISIBLE_COUNT = 3;

export default function ServiceChips({ services = [] }) {
  if (services.length === 0) return <span className="text-gray-400">{EMPTY_VALUE}</span>;

  const visible = services.slice(0, VISIBLE_COUNT);
  const hiddenCount = services.length - visible.length;

  return (
    <div className="flex max-w-md flex-wrap gap-1">
      {visible.map((service) => (
        <Badge key={service.id} variant="info" className="max-w-[14rem]" title={service.name}>
          <span className="truncate">{service.code || service.name}</span>
        </Badge>
      ))}
      {hiddenCount > 0 && (
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Lihat semua ${services.length} layanan terkait`}
            >
              +{hiddenCount} lainnya
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-80 p-0">
            <p className="border-b px-3 py-2 text-xs font-semibold text-gray-600">{services.length} layanan terkait</p>
            <ul className="max-h-64 overflow-y-auto overscroll-contain py-1">
              {services.map((service) => (
                <li key={service.id} className="px-3 py-1.5 text-sm">
                  <span className="block text-gray-900">{service.name}</span>
                  {service.code && <span className="block text-xs text-gray-500">{service.code}</span>}
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
