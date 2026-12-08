/**
 * features/marketing-kit/components/DownloadKitDialog.jsx
 * Formulir tujuan penggunaan sebelum membuka file. Backend mencatat tujuan ke log
 * download lalu mengembalikan tautan file bertoken berumur 60 detik. Tautan dibuka
 * di tab baru: PDF ditampilkan, format Word dan PowerPoint diunduh.
 */

import React, { useEffect, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/store/AuthContext';
import { requestFileUrl } from '@/services/marketingKitService';
import { HTTP } from '@/constants';
import { getErrorMessage } from '@/utils/errors';

const PURPOSE_MIN_LENGTH = 5;
const PURPOSE_MAX_LENGTH = 255;

const STATUS_MESSAGES = {
  [HTTP.UNAUTHORIZED]: 'Sesi Anda telah berakhir. Silakan masuk kembali.',
  [HTTP.FORBIDDEN]: 'Anda tidak memiliki akses untuk mengunduh file ini.',
  [HTTP.NOT_FOUND]: 'File tidak ditemukan atau sudah dihapus.',
  [HTTP.TOO_MANY_REQUESTS]: 'Terlalu banyak permintaan. Coba lagi dalam beberapa menit.',
};

/**
 * @param {object} props
 * @param {object|null} props.kit - kit yang diunduh; dialog terbuka bila tidak null
 * @param {() => void} props.onClose
 */
export default function DownloadKitDialog({ kit, onClose }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { setPurpose(''); setError(''); }, [kit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = purpose.trim();
    if (trimmed.length < PURPOSE_MIN_LENGTH) {
      setError(`Tujuan penggunaan minimal ${PURPOSE_MIN_LENGTH} karakter.`);
      return;
    }

    setSubmitting(true);
    // Tab dibuka sekarang, selagi masih di dalam aksi klik user. Bila dibuka setelah await,
    // browser memperlakukannya sebagai pop-up dan memblokirnya.
    const fileTab = window.open('', '_blank');
    if (fileTab) fileTab.opener = null;

    try {
      const fileUrl = await requestFileUrl(kit.id, trimmed);
      if (fileTab) {
        fileTab.location.replace(fileUrl);
      } else {
        // Pop-up diblokir: buka di tab ini agar file tetap bisa diakses
        window.location.assign(fileUrl);
      }
      toast({
        title: 'File sedang dibuka',
        description: `"${kit.name}" dibuka di tab baru. File Word dan PowerPoint akan diunduh.`,
      });
      onClose();
    } catch (err) {
      if (fileTab) fileTab.close();
      const message = STATUS_MESSAGES[err.response?.status] || getErrorMessage(err, 'Gagal memproses unduhan.');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={Boolean(kit)} onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Unduh File</DialogTitle>
          <DialogDescription className="[overflow-wrap:anywhere]">{kit?.name}</DialogDescription>
        </DialogHeader>

        <form id="download-kit-form" onSubmit={handleSubmit} className="space-y-4">
          <dl className="rounded-lg bg-gray-50 px-3 py-2 text-sm">
            <dt className="text-xs text-gray-500">Diunduh oleh</dt>
            <dd className="font-medium text-gray-900 [overflow-wrap:anywhere]">{user?.full_name}</dd>
            <dd className="text-gray-600 [overflow-wrap:anywhere]">{user?.email}</dd>
          </dl>
          <div className="space-y-2">
            <Label htmlFor="purpose">Tujuan Penggunaan</Label>
            <Input
              id="purpose" value={purpose} autoFocus maxLength={PURPOSE_MAX_LENGTH}
              onChange={(e) => { setPurpose(e.target.value); setError(''); }}
              placeholder="Contoh: presentasi ke klien, proposal penawaran"
              aria-invalid={error ? true : undefined} aria-describedby="purpose-message"
            />
            <p id="purpose-message" className={error ? 'text-xs text-red-600' : 'text-xs text-gray-500'}>
              {error || `Tercatat di log unduhan. ${purpose.length}/${PURPOSE_MAX_LENGTH} karakter.`}
            </p>
          </div>
        </form>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={submitting}>Batal</Button>
          <Button type="submit" form="download-kit-form" disabled={submitting || !purpose.trim()}>
            {submitting ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : <Download className="mr-2 size-4" aria-hidden="true" />}
            {submitting ? 'Memproses…' : 'Unduh'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
