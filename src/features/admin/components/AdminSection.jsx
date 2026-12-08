/**
 * features/admin/components/AdminSection.jsx
 * Judul, deskripsi, dan aksi untuk setiap tab Admin Panel.
 */

import React, { useId } from 'react';

export default function AdminSection({ title, description, actions, children }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id={headingId} className="text-lg font-semibold text-gray-900">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-gray-600">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
