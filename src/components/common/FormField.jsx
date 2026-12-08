/**
 * components/common/FormField.jsx
 * Label + kontrol + teks bantuan/error dengan jarak dan atribut aksesibilitas seragam.
 */

import React from 'react';
import { Label } from '@/components/ui/label';

/**
 * @param {object} props
 * @param {string} props.id - id kontrol; label dan pesan dihubungkan lewat id ini
 * @param {string} props.label
 * @param {React.ReactNode} [props.labelAction] - elemen di kanan label (mis. tautan lupa password)
 * @param {string} [props.hint]
 * @param {string} [props.error]
 * @param {(aria: object) => React.ReactNode} props.children - menerima atribut aria untuk kontrol
 */
export default function FormField({ id, label, labelAction, hint, error, children }) {
  const messageId = error || hint ? `${id}-message` : undefined;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</Label>
        {labelAction}
      </div>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': messageId })}
      {messageId && (
        <p id={messageId} className={error ? 'text-xs text-red-600' : 'text-xs text-gray-500'}>{error || hint}</p>
      )}
    </div>
  );
}
