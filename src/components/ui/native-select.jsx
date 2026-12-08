import { cn } from '@/utils/cn';
import React from 'react';

/**
 * Select native dengan tampilan identik dengan <Input>.
 * Dipakai untuk semua pilihan tunggal (form dan filter): aksesibel, ramah mobile,
 * dan aman di dalam dialog.
 *
 * @example
 * <NativeSelect value={role} onChange={(e) => setRole(e.target.value)}>
 *   <option value="">Pilih peran</option>
 * </NativeSelect>
 */
const NativeSelect = React.forwardRef(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'native-select flex h-10 w-full appearance-none truncate rounded-md border border-input bg-background py-2 pl-3 pr-9 text-sm ring-offset-background',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
      'aria-[invalid=true]:border-red-400',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
NativeSelect.displayName = 'NativeSelect';

export { NativeSelect };
