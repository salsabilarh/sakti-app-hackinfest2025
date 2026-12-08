/**
 * components/common/PageHeader.jsx
 * Header halaman yang seragam di semua menu: ikon, judul, deskripsi, dan aksi utama.
 */

import React from 'react';

/**
 * @param {object} props
 * @param {React.ElementType} props.icon
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {React.ReactNode} [props.actions] - tombol aksi utama di sisi kanan
 */
export default function PageHeader({ icon: Icon, title, description, actions }) {
  return (
    <header className="relative mb-6 overflow-hidden rounded-2xl bg-primary px-6 py-7 text-white shadow-sm sm:px-8">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_circle_at_15%_-20%,rgba(255,255,255,0.14),transparent)]"
        aria-hidden="true"
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          {Icon && (
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10" aria-hidden="true">
              <Icon className="size-5" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {description && <p className="mt-1 text-sm text-blue-100">{description}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}
