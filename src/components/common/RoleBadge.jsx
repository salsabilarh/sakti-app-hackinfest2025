/**
 * components/common/RoleBadge.jsx
 * Badge role dengan warna dan label yang sama di seluruh aplikasi.
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { ROLES } from '@/constants';
import { formatRole } from '@/utils/format';

const ROLE_VARIANT = {
  [ROLES.ADMIN]: 'default',
  [ROLES.MANAGEMENT]: 'info',
  [ROLES.VIEWER]: 'muted',
};

export default function RoleBadge({ role, className }) {
  if (!role) return null;
  return <Badge variant={ROLE_VARIANT[role] || 'muted'} className={className}>{formatRole(role)}</Badge>;
}
