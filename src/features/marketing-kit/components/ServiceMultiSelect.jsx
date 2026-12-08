/**
 * features/marketing-kit/components/ServiceMultiSelect.jsx
 * Pemilih banyak layanan dengan pencarian. Dipakai form unggah dan dialog edit kit.
 *
 * Nilai disimpan sebagai objek layanan ({ id, name, code }), bukan hanya id, sehingga
 * layanan terpilih selalu tampil lengkap walau belum ada di daftar opsi.
 * Popover dibuat `modal` agar scroll (roda mouse dan touchpad) bekerja di dalam Dialog.
 */

import React, { useState } from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/utils/cn';

const serviceLabel = (service) => (service.code ? `${service.code} - ${service.name}` : service.name);

/**
 * @param {object} props
 * @param {string} props.id - id tombol pemicu, untuk dihubungkan dengan <Label htmlFor>
 * @param {{id: string, name: string, code?: string}[]} props.value
 * @param {(services: object[]) => void} props.onChange
 * @param {{id: string, name: string, code?: string}[]} props.options
 */
export default function ServiceMultiSelect({ id, value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const selectedIds = new Set(value.map((service) => service.id));

  const toggle = (service) => {
    onChange(selectedIds.has(service.id)
      ? value.filter((item) => item.id !== service.id)
      : [...value, service]);
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full min-w-0 justify-between font-normal text-gray-700"
          >
            {value.length > 0 ? `${value.length} layanan dipilih` : 'Pilih layanan terkait'}
            <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
          <Command>
            <CommandInput placeholder="Cari nama atau kode layanan…" />
            <CommandList className="max-h-64 overflow-y-auto overscroll-contain">
              <CommandEmpty>Layanan tidak ditemukan.</CommandEmpty>
              <CommandGroup>
                {options.map((service) => {
                  const selected = selectedIds.has(service.id);
                  return (
                    <CommandItem
                      key={service.id}
                      value={`${service.name} ${service.code || ''}`}
                      onSelect={() => toggle(service)}
                      className="cursor-pointer"
                    >
                      <Check className={cn('mr-2 size-4 shrink-0', selected ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{service.name}</span>
                        {service.code && <span className="block text-xs text-gray-500">{service.code}</span>}
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <ul className="flex max-h-40 min-w-0 flex-wrap gap-1.5 overflow-y-auto overflow-x-hidden" aria-label="Layanan terpilih">
          {value.map((service) => (
            <li key={service.id} className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-full bg-blue-50 py-1 pl-2.5 pr-1 text-xs font-medium text-blue-700">
              <span className="min-w-0 truncate" title={serviceLabel(service)}>{serviceLabel(service)}</span>
              <button
                type="button"
                onClick={() => toggle(service)}
                className="shrink-0 rounded-full p-0.5 text-blue-500 hover:bg-blue-100 hover:text-blue-800"
                aria-label={`Hapus ${service.name}`}
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
