/**
 * features/admin/components/CredentialDialog.jsx
 * Menampilkan email dan password sementara untuk diberikan ke pengguna.
 * Password tersembunyi secara bawaan dan bisa disalin.
 */

import React, { useEffect, useState } from 'react';
import { Copy, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';

const MASK = '••••••••••••';

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {string} props.title
 * @param {string} props.description
 * @param {{ email: string, password: string }|null} props.credential - null saat masih dimuat
 */
export default function CredentialDialog({ open, onOpenChange, title, description, credential }) {
  const { toast } = useToast();
  const [visible, setVisible] = useState(false);

  useEffect(() => { if (open) setVisible(false); }, [open]);

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(credential.password);
      toast({ title: 'Password disalin' });
    } catch {
      toast({ title: 'Gagal menyalin', description: 'Salin password secara manual.', variant: 'destructive' });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {!credential ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-500">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Mengambil data…
          </div>
        ) : (
          <dl className="space-y-4">
            <div>
              <dt className="text-xs font-medium text-gray-500">Email</dt>
              <dd className="mt-1 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-900">{credential.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-gray-500">Password Sementara</dt>
              <dd className="mt-1 flex items-center gap-2">
                <span className="flex-1 rounded-md bg-gray-50 px-3 py-2 font-mono text-sm tracking-wider text-gray-900">
                  {visible ? credential.password : MASK}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}>
                  {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={copyPassword}>
                  <Copy className="mr-1.5 size-4" aria-hidden="true" /> Salin
                </Button>
              </dd>
            </div>
          </dl>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
