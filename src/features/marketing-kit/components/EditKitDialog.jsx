/**
 * features/marketing-kit/components/EditKitDialog.jsx
 * Dialog ubah marketing kit: nama, tipe, layanan terkait, dan (opsional) file pengganti.
 * Layanan terkait diisi dari data kit itu sendiri, sehingga selalu lengkap.
 */

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { updateMarketingKit } from '@/services/marketingKitService';
import { UPLOAD } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import FileTypeSelect from './FileTypeSelect';
import ServiceMultiSelect from './ServiceMultiSelect';
import { appendServiceIds } from './kitFormData';

/**
 * @param {object} props
 * @param {object|null} props.kit - kit yang diubah; dialog terbuka bila tidak null
 * @param {() => void} props.onClose
 * @param {object[]} props.serviceOptions
 * @param {() => void} props.onSaved
 */
export default function EditKitDialog({ kit, onClose, serviceOptions, onSaved }) {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [fileType, setFileType] = useState('');
  const [services, setServices] = useState([]);
  const [replacement, setReplacement] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!kit) return;
    setName(kit.name || '');
    setFileType(kit.file_type || '');
    setServices(kit.services || []);
    setReplacement(null);
  }, [kit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !fileType) {
      toast({ title: 'Data belum lengkap', description: 'Nama dan tipe file wajib diisi.', variant: 'destructive' });
      return;
    }
    if (replacement && replacement.size > UPLOAD.MAX_FILE_SIZE_BYTES) {
      toast({ title: 'File terlalu besar', description: `Maksimal ${UPLOAD.MAX_FILE_SIZE_MB} MB.`, variant: 'destructive' });
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('file_type', fileType);
    appendServiceIds(formData, services);
    if (replacement) formData.append('file', replacement);

    setSubmitting(true);
    try {
      await updateMarketingKit(kit.id, formData);
      toast({ title: 'Perubahan disimpan', description: `${name.trim()} berhasil diperbarui.` });
      onSaved();
    } catch (err) {
      toast({ title: 'Gagal menyimpan', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={Boolean(kit)} onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Ubah Marketing Kit</DialogTitle>
          <DialogDescription>Perbarui informasi atau unggah versi file yang baru.</DialogDescription>
        </DialogHeader>

        <form id="edit-kit-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="edit-kit-name">Nama File</Label>
            <Input id="edit-kit-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-kit-type">Tipe File</Label>
            <FileTypeSelect id="edit-kit-type" value={fileType} onChange={setFileType} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-kit-services">Layanan Terkait</Label>
            <ServiceMultiSelect id="edit-kit-services" value={services} onChange={setServices} options={serviceOptions} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-kit-file">Ganti File <span className="font-normal text-gray-400">(opsional)</span></Label>
            <Input id="edit-kit-file" type="file" accept={UPLOAD.ACCEPTED_FORMATS} onChange={(e) => setReplacement(e.target.files[0] || null)} />
          </div>
        </form>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={submitting}>Batal</Button>
          <Button type="submit" form="edit-kit-form" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Menyimpan…' : 'Simpan Perubahan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
