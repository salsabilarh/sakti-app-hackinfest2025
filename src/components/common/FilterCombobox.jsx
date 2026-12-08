/**
 * components/common/FilterCombobox.jsx
 * Filter dengan pencarian untuk daftar panjang (mis. ratusan layanan bernama panjang).
 * Berbeda dengan <select> native yang posisinya diatur browser, panel ini dibatasi
 * lebarnya dan otomatis bergeser agar selalu berada di dalam layar.
 */

import React, { useMemo, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/utils/cn';

const VIEWPORT_GAP = 16;

/**
 * @param {object} props
 * @param {string} props.value - nilai terpilih; string kosong berarti tanpa filter
 * @param {(value: string) => void} props.onChange
 * @param {{ value: string, label: string }[]} props.options
 * @param {string} props.allLabel - label tanpa filter, mis. "Semua Layanan"
 * @param {string} props.label - label aksesibilitas
 * @param {string} [props.searchPlaceholder]
 */
export default function FilterCombobox({ value, onChange, options, allLabel, label, searchPlaceholder = 'Cari…' }) {
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => options.find((option) => option.value === value), [options, value]);

  const choose = (next) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label={label}
          title={selected?.label}
          className="flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-left text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="truncate">{selected?.label || allLabel}</span>
          <ChevronDown className="size-4 shrink-0 text-gray-500" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={VIEWPORT_GAP}
        className="w-[min(32rem,calc(100vw-2rem))] p-0"
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList className="max-h-72 overflow-y-auto overscroll-contain">
            <CommandEmpty>Tidak ditemukan.</CommandEmpty>
            <CommandGroup>
              <CommandItem value={allLabel} onSelect={() => choose('')} className="cursor-pointer">
                <Check className={cn('mr-2 size-4 shrink-0', value ? 'opacity-0' : 'opacity-100')} aria-hidden="true" />
                {allLabel}
              </CommandItem>
              {options.map((option) => (
                <CommandItem key={option.value} value={option.label} onSelect={() => choose(option.value)} className="cursor-pointer">
                  <Check className={cn('mr-2 size-4 shrink-0', option.value === value ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                  <span className="min-w-0 truncate" title={option.label}>{option.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
