/**
 * components/common/SectionCard.jsx
 * Kartu berjudul untuk mengelompokkan informasi, dipakai di detail dan form layanan.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/utils/cn';

/**
 * @param {object} props
 * @param {React.ReactNode} [props.icon] - elemen ikon (mis. <Info className="size-5" />)
 * @param {string} props.title
 * @param {string} [props.className]
 */
export default function SectionCard({ icon, title, className, children }) {
  return (
    <Card className={cn('h-full border-gray-200 shadow-sm', className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-gray-900">
          {icon && <span className="text-primary [&>svg]:size-5" aria-hidden="true">{icon}</span>}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  );
}
