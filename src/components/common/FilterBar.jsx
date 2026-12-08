/**
 * components/common/FilterBar.jsx
 * Baris filter tabel: pencarian di kiri, filter tambahan, dan tombol reset.
 * Tata letak sama di semua menu.
 */

import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * @param {object} props
 * @param {React.ReactNode} props.search - biasanya <SearchInput />
 * @param {React.ReactNode} [props.children] - filter tambahan (FilterSelect)
 * @param {boolean} [props.canReset] - aktifkan tombol reset bila ada filter terisi
 * @param {() => void} [props.onReset]
 */
export default function FilterBar({ search, children, canReset = false, onReset }) {
  return (
    <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center">
      <div className="w-full lg:max-w-sm">{search}</div>
      {children && <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-1 lg:[&>*]:max-w-60">{children}</div>}
      {onReset && (
        <Button variant="ghost" size="sm" onClick={onReset} disabled={!canReset} className="self-start lg:ml-auto lg:self-center">
          <RotateCcw className="mr-1.5 size-4" aria-hidden="true" />
          Reset
        </Button>
      )}
    </div>
  );
}
