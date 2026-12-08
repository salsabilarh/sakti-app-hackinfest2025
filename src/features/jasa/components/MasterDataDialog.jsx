/**
 * features/jasa/components/MasterDataDialog.jsx
 *
 * Dialog generik untuk menambah data master (portfolio, sub portfolio,
 * sektor, sub sektor) dari dalam form layanan.
 */

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog.jsx';
import { useToast } from '@/components/ui/use-toast.js';
import { getErrorMessage } from '@/utils/errors';

const SELECT_CLASS = 'w-full h-10 rounded-md border border-input bg-background px-3 text-sm';
const EMPTY_VALUES = { parentId: '', code: '', name: '' };

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {string} props.title
 * @param {{label: string, options: {id: string, label: string}[], defaultId?: string}} [props.parent]
 *        Pilihan induk (untuk sub portfolio / sub sektor)
 * @param {boolean} [props.withCode] - tampilkan input kode (wajib)
 * @param {number} [props.nameMaxLength] - sesuai panjang kolom name di database
 * @param {(values: {parentId: string, code?: string, name: string}) => Promise<object>} props.onSubmit
 * @param {(created: object, parentId: string) => void} [props.onCreated]
 */
export default function MasterDataDialog({
  open, onOpenChange, title, parent, withCode = false, nameMaxLength = 100, onSubmit, onCreated,
}) {
  const { toast } = useToast();
  const [values, setValues] = useState(EMPTY_VALUES);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setValues({ ...EMPTY_VALUES, parentId: parent?.defaultId ?? '' });
  }, [open, parent?.defaultId]);

  const setField = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = values.name.trim();
    const code = values.code.trim();
    if ((parent && !values.parentId) || !name || (withCode && !code)) {
      toast({ variant: 'destructive', title: 'Form belum lengkap', description: 'Lengkapi semua kolom.' });
      return;
    }
    setSaving(true);
    try {
      const created = await onSubmit({ parentId: values.parentId, name, ...(withCode && { code }) });
      toast({ title: `${title.replace(/^Tambah /, '')} berhasil dibuat` });
      onCreated?.(created, values.parentId);
      onOpenChange(false);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal menyimpan', description: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {parent && (
            <div className="space-y-1.5">
              <Label htmlFor="master-parent">{parent.label}</Label>
              <select id="master-parent" value={values.parentId} onChange={setField('parentId')} className={SELECT_CLASS}>
                <option value="">-- Pilih {parent.label} --</option>
                {parent.options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </div>
          )}
          {withCode && (
            <div className="space-y-1.5">
              <Label htmlFor="master-code">Kode</Label>
              <Input id="master-code" value={values.code} onChange={setField('code')} maxLength={20} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="master-name">Nama</Label>
            <Input id="master-name" value={values.name} onChange={setField('name')} maxLength={nameMaxLength} autoFocus />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Batal</Button>
            <Button type="submit" disabled={saving} className="bg-[#000476] hover:bg-indigo-900 text-white">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
