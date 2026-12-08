/**
 * components/common/FilterSelect.jsx
 * Dropdown filter dengan opsi "Semua" sebagai nilai kosong.
 */

import React from 'react';
import { NativeSelect } from '@/components/ui/native-select';

/**
 * @param {object} props
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {{ value: string, label: string }[]} props.options
 * @param {string} props.allLabel - label opsi tanpa filter, mis. "Semua Portfolio"
 * @param {string} props.label - label aksesibilitas
 */
export default function FilterSelect({ value, onChange, options, allLabel, label, ...props }) {
  return (
    <NativeSelect value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} {...props}>
      <option value="">{allLabel}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </NativeSelect>
  );
}
