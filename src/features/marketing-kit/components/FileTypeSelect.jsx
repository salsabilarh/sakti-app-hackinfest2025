/**
 * features/marketing-kit/components/FileTypeSelect.jsx
 * Pilihan tipe file marketing kit dengan label Bahasa Indonesia.
 */

import React from 'react';
import { NativeSelect } from '@/components/ui/native-select';
import { FILE_TYPE_LABELS, UPLOAD } from '@/constants';

export default function FileTypeSelect({ value, onChange, ...props }) {
  return (
    <NativeSelect value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">Pilih tipe file</option>
      {UPLOAD.FILE_TYPES.map((type) => (
        <option key={type} value={type}>{FILE_TYPE_LABELS[type]}</option>
      ))}
    </NativeSelect>
  );
}
