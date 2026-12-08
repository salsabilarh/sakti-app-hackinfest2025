/**
 * components/common/SearchInput.jsx
 * Kolom pencarian dengan ikon. Debounce dilakukan oleh pemanggil (useDebouncedValue).
 */

import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils/cn';

export default function SearchInput({ value, onChange, placeholder = 'Cari…', label, className, ...props }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label || placeholder}
        className="pl-9"
        {...props}
      />
    </div>
  );
}
