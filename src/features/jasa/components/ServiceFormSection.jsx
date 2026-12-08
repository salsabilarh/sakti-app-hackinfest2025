/**
 * features/jasa/components/ServiceFormSection.jsx
 * Baris label-field pada form layanan.
 */

import React from 'react';
import { Label } from '@/components/ui/label.jsx';

export function FormRow({ label, htmlFor, required = false, hint, children }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[160px,1fr] gap-3 items-start">
      <Label htmlFor={htmlFor} className="font-medium text-gray-700 pt-2">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div>
        {children}
        {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}
