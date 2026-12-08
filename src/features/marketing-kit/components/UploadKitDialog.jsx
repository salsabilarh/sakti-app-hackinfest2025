/**
 * features/marketing-kit/components/UploadKitDialog.jsx
 * Dialog unggah satu atau beberapa file marketing kit sekaligus.
 */

import React, { useState } from 'react';
import { FileText, Loader2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { uploadMarketingKits } from '@/services/marketingKitService';
import { UPLOAD } from '@/constants';
import { getErrorMessage } from '@/utils/errors';
import FileTypeSelect from './FileTypeSelect';
import ServiceMultiSelect from './ServiceMultiSelect';
import { appendServiceIds, stripExtension } from './kitFormData';

const FORMAT_HINT = `PDF, DOC, DOCX, PPT, PPTX · maks. ${UPLOAD.MAX_FILE_SIZE_MB} MB per file · maks. ${UPLOAD.MAX_FILES_PER_BATCH} file`;

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {object[]} props.serviceOptions
 * @param {() => void} props.onUploaded
 */
export default function UploadKitDialog({ open, onOpenChange, serviceOptions, onUploaded }) {
  const { toast } = useToast();
  const [entries, setEntries] = useState([]); // { file, fileType, name }
  const [services, setServices] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => { setEntries([]); setServices([]); };

  const handleOpenChange = (next) => {
    if (submitting) return;
    if (!next) reset();
    onOpenChange(next);
  };

  const handleFiles = (e) => {
    const incoming = Array.from(e.target.files);
    e.target.value = '';
    const slots = UPLOAD.MAX_FILES_PER_BATCH - entries.length;
    if (incoming.length > slots) {
      toast({ title: `Maksimal ${UPLOAD.MAX_FILES_PER_BATCH} file per unggahan`, description: `Hanya ${slots} file pertama yang ditambahkan.`, variant: 'destructive' });
    }
    const accepted = incoming.slice(0, slots).filter((file) => {
      if (file.size <= UPLOAD.MAX_FILE_SIZE_BYTES) return true;
      toast({ title: 'File terlalu besar', description: `"${file.name}" melebihi ${UPLOAD.MAX_FILE_SIZE_MB} MB.`, variant: 'destructive' });
      return false;
    });
    setEntries((prev) => [...prev, ...accepted.map((file) => ({ file, fileType: '', name: stripExtension(file.name) }))]);
  };

  const updateEntry = (index, patch) =>
    setEntries((prev) => prev.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)));
  const removeEntry = (index) => setEntries((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (services.length === 0) {
      toast({ title: 'Layanan terkait belum dipilih', description: 'Pilih minimal satu layanan.', variant: 'destructive' });
      return;
    }
    if (entries.some((entry) => !entry.fileType)) {
      toast({ title: 'Tipe file belum dipilih', description: 'Pilih tipe untuk setiap file.', variant: 'destructive' });
      return;
    }

    const formData = new FormData();
    entries.forEach((entry) => {
      formData.append('files', entry.file);
      formData.append('file_types[]', entry.fileType);
      formData.append('names[]', entry.name.trim() || stripExtension(entry.file.name));
    });
    appendServiceIds(formData, services);

    setSubmitting(true);
    try {
      const result = await uploadMarketingKits(formData);
      toast({ title: 'Unggahan berhasil', description: result.pesan });
      reset();
      onOpenChange(false);
      onUploaded();
    } catch (err) {
      toast({ title: 'Unggahan gagal', description: getErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Unggah Marketing Kit</DialogTitle>
          <DialogDescription>Tambahkan materi pemasaran dan hubungkan dengan layanan terkait.</DialogDescription>
        </DialogHeader>

        <form id="upload-kit-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="kit-files">File</Label>
              <span className="text-xs text-gray-500">{entries.length}/{UPLOAD.MAX_FILES_PER_BATCH} file</span>
            </div>
            <Input
              id="kit-files" type="file" multiple accept={UPLOAD.ACCEPTED_FORMATS}
              onChange={handleFiles} disabled={entries.length >= UPLOAD.MAX_FILES_PER_BATCH}
            />
            <p className="text-xs text-gray-500">{FORMAT_HINT}</p>
          </div>

          {entries.length > 0 && (
            <ul className="space-y-3">
              {entries.map((entry, index) => (
                <li key={`${entry.file.name}-${index}`} className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <div className="mb-3 flex items-center gap-2">
                    <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="flex-1 truncate text-sm font-medium text-gray-800">{entry.file.name}</span>
                    <button type="button" onClick={() => removeEntry(index)} className="rounded p-1 text-gray-500 hover:bg-gray-200 hover:text-gray-800" aria-label={`Batalkan ${entry.file.name}`}>
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={entry.name} onChange={(ev) => updateEntry(index, { name: ev.target.value })}
                      placeholder="Nama tampilan" aria-label={`Nama tampilan ${entry.file.name}`}
                    />
                    <FileTypeSelect
                      value={entry.fileType} onChange={(fileType) => updateEntry(index, { fileType })}
                      aria-label={`Tipe file ${entry.file.name}`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2">
            <Label htmlFor="upload-kit-services">Layanan Terkait</Label>
            <ServiceMultiSelect id="upload-kit-services" value={services} onChange={setServices} options={serviceOptions} />
            <p className="text-xs text-gray-500">Pilih minimal satu layanan. Berlaku untuk semua file dalam unggahan ini.</p>
          </div>
        </form>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={submitting}>Batal</Button>
          <Button type="submit" form="upload-kit-form" disabled={submitting || entries.length === 0}>
            {submitting ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : <Upload className="mr-2 size-4" aria-hidden="true" />}
            {submitting ? 'Mengunggah…' : `Unggah${entries.length ? ` ${entries.length} File` : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
