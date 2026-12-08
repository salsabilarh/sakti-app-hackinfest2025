import React, { useState, useEffect } from 'react';
import { Upload, Search, Check, FileText, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/utils/cn';
import { getServices } from '@/services/servicesService';
import { uploadMarketingKits } from '@/services/marketingKitService';
import { UPLOAD, PAGINATION } from '@/constants';
import { getErrorMessage } from '@/utils/errors';

function UploadFile({ onUploadSuccess, onClose }) {
  const { toast } = useToast();

  const [uploadFiles, setUploadFiles] = useState([]); // { file, fileType, displayName }
  const [serviceIds, setServiceIds] = useState([]);
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const result = await getServices({ limit: PAGINATION.MAX_LIMIT });
        setServices(result.layanan);
      } catch (err) {
        toast({ title: 'Gagal memuat daftar layanan', description: getErrorMessage(err), variant: 'destructive' });
      }
    };
    fetchServices();
  }, [toast]);

  const handleFileChange = (e) => {
    const incoming = Array.from(e.target.files);
    const maxFiles = UPLOAD?.MAX_FILES_PER_BATCH || 10;
    const remaining = maxFiles - uploadFiles.length;

    if (incoming.length > remaining) {
      toast({
        title: `Maks. ${maxFiles} file per upload`,
        description: `Anda sudah punya ${uploadFiles.length} file. Hanya ${remaining} slot tersisa.`,
        variant: 'destructive',
      });
    }

    const toAdd = incoming.slice(0, remaining);
    const valid = [];
    const maxSize = UPLOAD?.MAX_FILE_SIZE_BYTES || 10 * 1024 * 1024;
    const maxSizeMB = UPLOAD?.MAX_FILE_SIZE_MB || 10;

    toAdd.forEach((f) => {
      if (f.size > maxSize) {
        toast({
          title: 'File terlalu besar',
          description: `"${f.name}" melebihi ${maxSizeMB}MB.`,
          variant: 'destructive',
        });
      } else {
        // default display name = nama file tanpa ekstensi
        const defaultName = f.name.replace(/\.[^/.]+$/, '');
        valid.push({ file: f, fileType: '', displayName: defaultName });
      }
    });

    if (valid.length > 0) setUploadFiles((prev) => [...prev, ...valid]);
    e.target.value = '';
  };

  const removeFile = (idx) => setUploadFiles((prev) => prev.filter((_, i) => i !== idx));
  const setFileType = (idx, val) => setUploadFiles((prev) => prev.map((item, i) => i === idx ? { ...item, fileType: val } : item));
  const setDisplayName = (idx, val) => setUploadFiles((prev) => prev.map((item, i) => i === idx ? { ...item, displayName: val } : item));

  const toggleService = (id) => {
    const strId = id.toString();
    setServiceIds((prev) =>
      prev.includes(strId) ? prev.filter((s) => s !== strId) : [...prev, strId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadedFiles([]);

    if (uploadFiles.length === 0) {
      toast({ title: 'Pilih minimal 1 file', variant: 'destructive' });
      return;
    }
    const missingType = uploadFiles.some((f) => !f.fileType);
    if (missingType) {
      toast({ title: 'Tipe file belum dipilih', description: 'Pilih tipe untuk setiap file sebelum upload.', variant: 'destructive' });
      return;
    }

    const formData = new FormData();
    uploadFiles.forEach((item) => {
      formData.append('files', item.file);
      formData.append('file_types[]', item.fileType);
      formData.append('names[]', item.displayName || item.file.name.replace(/\.[^/.]+$/, ''));
    });
    serviceIds.forEach((id) => formData.append('service_ids[]', id));

    setLoading(true);
    try {
      const result = await uploadMarketingKits(formData);
      toast({ title: 'Upload Berhasil', description: result.pesan });
      setUploadedFiles(result.data);
      setUploadFiles([]);
      setServiceIds([]);
      if (onUploadSuccess) onUploadSuccess();
      if (onClose) onClose();
    } catch (err) {
      toast({
        title: 'Upload Gagal',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = services.filter((s) => {
    const kw = searchTerm.trim().toLowerCase();
    return !kw || s.name?.toLowerCase().includes(kw) || s.code?.toLowerCase().includes(kw);
  });

  const fileTypeOptions = UPLOAD?.FILE_TYPES || ['Flyer', 'Brochure', 'Pitch Deck', 'Technical Document', 'Others'];

  return (
    <Card className="border-0 shadow-xl bg-white rounded-2xl">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Layanan Terkait */}
          <div>
            <Label className="font-medium text-gray-700 mb-2 block">
              Layanan Terkait <span className="text-gray-400 font-normal ml-1">(opsional)</span>
            </Label>
            <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" role="combobox" className="w-full min-h-[3.5rem] flex flex-wrap items-center gap-2 text-left rounded-xl border-gray-300 hover:border-[#000476]">
                  {serviceIds.length > 0 ? (
                    serviceIds.map((id) => {
                      const svc = services.find((s) => s.id.toString() === id);
                      if (!svc) return null;
                      return (
                        <span key={svc.id} className="inline-flex items-center bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full text-xs font-medium">
                          {svc.code || svc.name}
                          <button type="button" onClick={(e) => { e.stopPropagation(); toggleService(svc.id); }} className="ml-1 text-blue-500 hover:text-blue-800">
                            <XCircle size={13} />
                          </button>
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-gray-400 text-sm">Pilih layanan terkait…</span>
                  )}
                  <Search className="ml-auto h-4 w-4 opacity-40 shrink-0" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0 shadow-md rounded-xl">
                <Command>
                  <CommandInput placeholder="Cari layanan…" onValueChange={(v) => setSearchTerm(v.toLowerCase())} />
                  <CommandList className="max-h-64 overflow-y-auto">
                    <CommandEmpty>Layanan tidak ditemukan.</CommandEmpty>
                    <CommandGroup>
                      {filteredServices.map((svc) => {
                        const selected = serviceIds.includes(svc.id.toString());
                        return (
                          <CommandItem key={svc.id} value={`${svc.id}-${svc.name}`} onSelect={() => toggleService(svc.id)} className="cursor-pointer">
                            <Check className={cn('mr-2 h-4 w-4', selected ? 'opacity-100' : 'opacity-0')} />
                            <div className="flex flex-col min-w-0">
                              <span className="font-medium truncate">{svc.name}</span>
                              {svc.code && <span className="text-xs text-gray-500">{svc.code}</span>}
                            </div>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Pilih File */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="font-medium text-gray-700">Pilih File <span className="text-red-500">*</span></Label>
              <span className="text-xs text-gray-500">{uploadFiles.length} / {UPLOAD?.MAX_FILES_PER_BATCH || 10} file</span>
            </div>
            <Input
              id="file-input"
              type="file"
              multiple
              accept={UPLOAD?.ACCEPTED_FORMATS || ".pdf,.doc,.docx,.ppt,.pptx"}
              onChange={handleFileChange}
              disabled={uploadFiles.length >= (UPLOAD?.MAX_FILES_PER_BATCH || 10)}
              className="rounded-xl border-gray-300 hover:border-[#000476] transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">
              Format: PDF, DOC, DOCX, PPT, PPTX · Maks. {UPLOAD?.MAX_FILE_SIZE_MB || 10}MB/file · Maks. {UPLOAD?.MAX_FILES_PER_BATCH || 10} file
            </p>

            {/* List file dengan input nama */}
            {uploadFiles.length > 0 && (
              <div className="mt-4 space-y-3">
                {uploadFiles.map((item, idx) => (
                  <div key={idx} className="border p-3 rounded-xl bg-gray-50">
                    <div className="flex items-center gap-3 mb-2">
                      <FileText className="text-blue-600 w-5 h-5 shrink-0" />
                      <span className="flex-1 text-sm font-medium truncate">{item.file.name}</span>
                      <button type="button" onClick={() => removeFile(idx)} className="text-red-500 hover:text-red-700">
                        <XCircle size={18} />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Select value={item.fileType} onValueChange={(val) => setFileType(idx, val)}>
                        <SelectTrigger className="w-full rounded-lg">
                          <SelectValue placeholder="Tipe File *" />
                        </SelectTrigger>
                        <SelectContent>
                          {fileTypeOptions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input
                        value={item.displayName}
                        onChange={(e) => setDisplayName(idx, e.target.value)}
                        placeholder="Nama File (opsional)"
                        className="rounded-lg"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-4 border-t">
            <Button type="submit" className="bg-[#000476] hover:bg-[#1919b3] text-white px-6 rounded-xl" disabled={loading || uploadFiles.length === 0}>
              {loading ? 'Mengunggah…' : <> <Upload className="w-4 h-4 mr-2" /> Upload {uploadFiles.length > 0 ? `(${uploadFiles.length} file)` : 'File'} </>}
            </Button>
          </div>

          {/* Hasil upload */}
          {uploadedFiles.length > 0 && (
            <div className="p-4 rounded-xl bg-green-50 border border-green-200">
              <p className="text-sm text-green-700 font-medium mb-2">{uploadedFiles.length} file berhasil diunggah:</p>
              <ul className="space-y-1">
                {uploadedFiles.map((file) => (
                  // File hanya bisa diunduh lewat menu Marketing Kit agar tercatat di log download
                  <li key={file.id} className="text-sm text-green-800">{file.name}</li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

export default UploadFile;