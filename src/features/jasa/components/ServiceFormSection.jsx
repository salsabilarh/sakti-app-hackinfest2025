/**
 * features/jasa/components/ServiceFormSection.jsx
 * Elemen tata letak form layanan: kartu section dan baris label-field.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Label } from '@/components/ui/label.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';

export function FormSection({ icon, title, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Card className="border border-gray-200/70 shadow-sm hover:shadow-md rounded-2xl transition-shadow duration-300 h-full">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-[#000476]">
            {icon}
            <span>{title}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">{children}</CardContent>
      </Card>
    </motion.div>
  );
}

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
