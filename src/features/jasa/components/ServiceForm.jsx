/**
 * features/jasa/components/ServiceForm.jsx
 *
 * Form layanan yang dipakai halaman Tambah dan Edit Layanan.
 * Halaman hanya menyiapkan nilai awal dan aksi simpan; seluruh UI,
 * validasi, dan data master ada di sini.
 */

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Check, FileText, Globe, Info, LayoutDashboard,
  Loader2, Package, Save, ScrollText, Search, Star, Video,
} from 'lucide-react';

import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover.jsx';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command.jsx';
import { useToast } from '@/components/ui/use-toast.js';
import { cn } from '@/utils/cn';
import { getErrorMessage } from '@/utils/errors';
import { getYoutubeEmbedUrl } from '@/utils/youtube';

import { FormRow, FormSection } from './ServiceFormSection';
import MasterDataDialog from './MasterDataDialog';
import { useServiceFormOptions } from '../hooks/useServiceFormOptions';
import { toServicePayload, validateServiceForm } from '../utils/serviceForm';

const SELECT_CLASS = 'w-full h-10 rounded-md border border-input bg-background px-3 text-sm disabled:bg-gray-100 disabled:text-gray-500';
const NEW_OPTION = '__new__';
const ICON_CLASS = 'w-5 h-5 text-indigo-600';

/** Dialog data master yang sedang terbuka */
const DIALOG = { PORTFOLIO: 'portfolio', SUB_PORTFOLIO: 'subPortfolio', SECTOR: 'sector', SUB_SECTOR: 'subSector' };

/**
 * @param {object} props
 * @param {'create'|'edit'} props.mode
 * @param {string} props.title - judul hero
 * @param {object} props.initialValues - lihat EMPTY_SERVICE_FORM
 * @param {{code: string, portfolio: string, subPortfolio: string}} [props.locked]
 *        Edit: kode, portfolio, sub portfolio ditampilkan read-only
 * @param {string} props.backTo
 * @param {string} props.backLabel
 * @param {string} props.submitLabel
 * @param {boolean} props.canCreateMasterData
 * @param {(payload: object) => Promise<void>} props.onSubmit
 */
export default function ServiceForm({
  mode, title, initialValues, locked, backTo, backLabel, submitLabel, canCreateMasterData, onSubmit,
}) {
  const isEdit = mode === 'edit';
  const { toast } = useToast();
  const options = useServiceFormOptions();
  const [form, setForm] = useState(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [openDialog, setOpenDialog] = useState(null);
  const [sectorPickerOpen, setSectorPickerOpen] = useState(false);

  const selectedPortfolio = options.portfolios.find((portfolio) => portfolio.id === form.portfolio_id);
  const availableSubSectors = useMemo(
    () => options.sectors.filter((sector) => form.sectors.includes(sector.id)).flatMap((sector) => sector.sub_sectors ?? []),
    [options.sectors, form.sectors],
  );
  const videoEmbedUrl = getYoutubeEmbedUrl(form.intro_video_url);

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const handleInput = (e) => setField(e.target.name, e.target.value);

  const handlePortfolioChange = (e) => {
    if (e.target.value === NEW_OPTION) return setOpenDialog(DIALOG.PORTFOLIO);
    setForm((prev) => ({ ...prev, portfolio_id: e.target.value, sub_portfolio_id: '' }));
  };

  const handleSubPortfolioChange = (e) => {
    if (e.target.value === NEW_OPTION) return setOpenDialog(DIALOG.SUB_PORTFOLIO);
    setField('sub_portfolio_id', e.target.value);
  };

  const toggleSector = (sector) => {
    setForm((prev) => {
      if (!prev.sectors.includes(sector.id)) return { ...prev, sectors: [...prev.sectors, sector.id] };
      const removedSubIds = new Set((sector.sub_sectors ?? []).map((sub) => sub.id));
      return {
        ...prev,
        sectors: prev.sectors.filter((id) => id !== sector.id),
        sub_sectors: prev.sub_sectors.filter((id) => !removedSubIds.has(id)),
      };
    });
  };

  const toggleSubSector = (subSectorId, checked) => {
    setForm((prev) => ({
      ...prev,
      sub_sectors: checked ? [...prev.sub_sectors, subSectorId] : prev.sub_sectors.filter((id) => id !== subSectorId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateServiceForm(form, { isEdit });
    if (validationError) {
      toast({ variant: 'destructive', title: 'Form belum lengkap', description: validationError });
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(toServicePayload(form, { isEdit }));
    } catch (err) {
      toast({ variant: 'destructive', title: 'Gagal menyimpan layanan', description: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  if (options.loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-[#000476] animate-spin" aria-label="Memuat" />
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex justify-between items-center mb-3">
          <Button asChild variant="outline" className="shadow-sm">
            <Link to={backTo}><ArrowLeft className="w-4 h-4 mr-2" /> {backLabel}</Link>
          </Button>
          <Button type="submit" form="service-form" disabled={submitting} className="bg-[#000476] hover:bg-indigo-900 text-white">
            {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {submitting ? 'Menyimpan...' : submitLabel}
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#000476] to-indigo-800 p-6 sm:p-8 text-white shadow-lg"
        >
          <h1 className="relative text-2xl sm:text-3xl font-bold leading-tight">{title}</h1>
          {locked?.code && <p className="relative mt-1 text-blue-100 text-sm">Kode layanan: {locked.code}</p>}
        </motion.div>

        {options.error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{options.error}</p>
        )}

        <form id="service-form" onSubmit={handleSubmit} className="mt-6 grid lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <FormSection icon={<Info className={ICON_CLASS} />} title="Informasi Dasar">
              <div className="space-y-4">
                <FormRow label="Nama Layanan" htmlFor="name" required>
                  <Input id="name" name="name" value={form.name} onChange={handleInput} maxLength={500} placeholder="Masukkan nama layanan" />
                </FormRow>
                <FormRow label="Unit Pemilik (SBU)" htmlFor="sbu_owner_id" required>
                  <select id="sbu_owner_id" name="sbu_owner_id" value={form.sbu_owner_id} onChange={handleInput} className={SELECT_CLASS}>
                    <option value="">-- Pilih Unit --</option>
                    {options.sbuUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                  </select>
                </FormRow>
                <FormRow label="Group Layanan" htmlFor="group">
                  <Input id="group" name="group" value={form.group} onChange={handleInput} maxLength={50} placeholder="Contoh: Inspeksi / Sertifikasi" />
                </FormRow>
                <FormRow label="Deskripsi" htmlFor="overview">
                  <Textarea id="overview" name="overview" value={form.overview} onChange={handleInput} rows={4} placeholder="Gambaran singkat layanan" className="resize-none" />
                </FormRow>
              </div>
            </FormSection>

            <FormSection icon={<Package className={ICON_CLASS} />} title="Portfolio & Sub Portfolio">
              {isEdit ? (
                <div className="space-y-4">
                  <FormRow label="Portfolio" htmlFor="portfolio_locked">
                    <Input id="portfolio_locked" value={locked?.portfolio || '-'} disabled />
                  </FormRow>
                  <FormRow label="Sub Portfolio" htmlFor="sub_portfolio_locked" hint="Tidak dapat diubah karena kode layanan dibuat dari sub portfolio.">
                    <Input id="sub_portfolio_locked" value={locked?.subPortfolio || '-'} disabled />
                  </FormRow>
                </div>
              ) : (
                <div className="space-y-4">
                  <FormRow label="Portfolio" htmlFor="portfolio_id" required>
                    <select id="portfolio_id" value={form.portfolio_id} onChange={handlePortfolioChange} className={SELECT_CLASS}>
                      <option value="">-- Pilih Portfolio --</option>
                      {options.portfolios.map((portfolio) => <option key={portfolio.id} value={portfolio.id}>{portfolio.name}</option>)}
                      {canCreateMasterData && <option value={NEW_OPTION}>+ Tambah Portfolio Baru</option>}
                    </select>
                  </FormRow>
                  <FormRow label="Sub Portfolio" htmlFor="sub_portfolio_id" required hint="Kode layanan dibuat otomatis dari kode sub portfolio.">
                    <select id="sub_portfolio_id" value={form.sub_portfolio_id} onChange={handleSubPortfolioChange} disabled={!selectedPortfolio} className={SELECT_CLASS}>
                      <option value="">{selectedPortfolio ? '-- Pilih Sub Portfolio --' : 'Pilih portfolio terlebih dahulu'}</option>
                      {selectedPortfolio?.sub_portfolios?.map((sub) => <option key={sub.id} value={sub.id}>{sub.code} - {sub.name}</option>)}
                      {canCreateMasterData && selectedPortfolio && <option value={NEW_OPTION}>+ Tambah Sub Portfolio Baru</option>}
                    </select>
                  </FormRow>
                </div>
              )}
            </FormSection>

            <FormSection icon={<Globe className={ICON_CLASS} />} title="Sektor & Sub Sektor">
              <div className="space-y-4">
                <FormRow label="Sektor">
                  <div className="space-y-2">
                    <Popover open={sectorPickerOpen} onOpenChange={setSectorPickerOpen}>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="outline" role="combobox" aria-expanded={sectorPickerOpen} className="w-full h-auto flex-wrap justify-start gap-2 text-left min-h-[2.75rem]">
                          {form.sectors.length > 0
                            ? options.sectors.filter((sector) => form.sectors.includes(sector.id)).map((sector) => (
                              <Badge key={sector.id} variant="secondary" className="bg-indigo-50 text-indigo-800">{sector.code} - {sector.name}</Badge>
                            ))
                            : <span className="text-muted-foreground">Pilih sektor...</span>}
                          <Search className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Cari sektor..." />
                          <CommandList>
                            <CommandEmpty>Sektor tidak ditemukan.</CommandEmpty>
                            <CommandGroup>
                              {options.sectors.map((sector) => {
                                const isSelected = form.sectors.includes(sector.id);
                                return (
                                  <CommandItem key={sector.id} value={`${sector.code} ${sector.name}`} onSelect={() => toggleSector(sector)}>
                                    <Check className={cn('mr-2 h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                                    <span className="font-medium">{sector.name}</span>
                                    <span className="ml-2 text-xs text-gray-500">{sector.code}</span>
                                  </CommandItem>
                                );
                              })}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    {canCreateMasterData && (
                      <Button type="button" onClick={() => setOpenDialog(DIALOG.SECTOR)} size="sm" variant="outline">+ Tambah Sektor</Button>
                    )}
                  </div>
                </FormRow>
                {form.sectors.length > 0 && (
                  <FormRow label="Sub Sektor">
                    <div className="space-y-2 border rounded-xl p-3 bg-gray-50 max-h-48 overflow-auto">
                      {availableSubSectors.length === 0 && <p className="text-sm text-gray-500">Sektor terpilih belum memiliki sub sektor.</p>}
                      {availableSubSectors.map((sub) => (
                        <label key={sub.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={form.sub_sectors.includes(sub.id)}
                            onChange={(e) => toggleSubSector(sub.id, e.target.checked)}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm">{sub.code} - {sub.name}</span>
                        </label>
                      ))}
                      {canCreateMasterData && (
                        <Button type="button" onClick={() => setOpenDialog(DIALOG.SUB_SECTOR)} size="sm" variant="outline">+ Tambah Sub Sektor</Button>
                      )}
                    </div>
                  </FormRow>
                )}
              </div>
            </FormSection>

            <FormSection icon={<Star className="w-5 h-5 text-amber-500" />} title="Manfaat Layanan">
              <Textarea name="benefit" value={form.benefit} onChange={handleInput} rows={6} placeholder="Satu baris untuk satu manfaat" className="resize-none" />
            </FormSection>
            <FormSection icon={<FileText className={ICON_CLASS} />} title="Output Layanan">
              <Textarea name="output" value={form.output} onChange={handleInput} rows={6} placeholder="Satu baris untuk satu output" className="resize-none" />
            </FormSection>
            <FormSection icon={<LayoutDashboard className={ICON_CLASS} />} title="Ruang Lingkup">
              <Textarea name="scope" value={form.scope} onChange={handleInput} rows={10} placeholder="Tulis ruang lingkup (boleh memakai penomoran)" className="resize-none" />
            </FormSection>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6 self-start">
            <FormSection icon={<Video className="w-5 h-5 text-red-600" />} title="Video Pengantar">
              <Input name="intro_video_url" type="url" value={form.intro_video_url} onChange={handleInput} placeholder="https://youtu.be/..." />
              {form.intro_video_url && !videoEmbedUrl && (
                <p className="mt-2 text-xs text-red-600">URL belum dikenali sebagai video YouTube.</p>
              )}
              {videoEmbedUrl && (
                <div className="mt-3 aspect-video rounded-xl overflow-hidden border">
                  <iframe src={videoEmbedUrl} title="Pratinjau video" className="w-full h-full" allowFullScreen />
                </div>
              )}
            </FormSection>
            <FormSection icon={<ScrollText className={ICON_CLASS} />} title="Regulasi Terkait">
              <Textarea name="regulation_ref" value={form.regulation_ref} onChange={handleInput} rows={6} placeholder="Regulasi atau standar acuan" className="resize-none" />
            </FormSection>
          </aside>
        </form>
      </div>

      {canCreateMasterData && (
        <>
          <MasterDataDialog
            open={openDialog === DIALOG.PORTFOLIO}
            onOpenChange={(open) => setOpenDialog(open ? DIALOG.PORTFOLIO : null)}
            title="Tambah Portfolio"
            nameMaxLength={50}
            onSubmit={({ name }) => options.addPortfolio({ name })}
            onCreated={(created) => setForm((prev) => ({ ...prev, portfolio_id: created.id, sub_portfolio_id: '' }))}
          />
          <MasterDataDialog
            open={openDialog === DIALOG.SUB_PORTFOLIO}
            onOpenChange={(open) => setOpenDialog(open ? DIALOG.SUB_PORTFOLIO : null)}
            title="Tambah Sub Portfolio"
            withCode
            nameMaxLength={255}
            parent={{
              label: 'Portfolio Induk',
              defaultId: form.portfolio_id,
              options: options.portfolios.map((portfolio) => ({ id: portfolio.id, label: portfolio.name })),
            }}
            onSubmit={({ parentId, name, code }) => options.addSubPortfolio(parentId, { name, code })}
            onCreated={(created, parentId) => setForm((prev) => ({ ...prev, portfolio_id: parentId, sub_portfolio_id: created.id }))}
          />
          <MasterDataDialog
            open={openDialog === DIALOG.SECTOR}
            onOpenChange={(open) => setOpenDialog(open ? DIALOG.SECTOR : null)}
            title="Tambah Sektor"
            withCode
            onSubmit={({ name, code }) => options.addSector({ name, code })}
            onCreated={(created) => setForm((prev) => ({ ...prev, sectors: [...prev.sectors, created.id] }))}
          />
          <MasterDataDialog
            open={openDialog === DIALOG.SUB_SECTOR}
            onOpenChange={(open) => setOpenDialog(open ? DIALOG.SUB_SECTOR : null)}
            title="Tambah Sub Sektor"
            withCode
            parent={{
              label: 'Sektor Induk',
              defaultId: form.sectors.length === 1 ? form.sectors[0] : '',
              options: options.sectors
                .filter((sector) => form.sectors.includes(sector.id))
                .map((sector) => ({ id: sector.id, label: `${sector.code} - ${sector.name}` })),
            }}
            onSubmit={({ parentId, name, code }) => options.addSubSector(parentId, { name, code })}
            onCreated={(created) => setForm((prev) => ({ ...prev, sub_sectors: [...prev.sub_sectors, created.id] }))}
          />
        </>
      )}
    </>
  );
}
