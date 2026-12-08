// features/marketing-kit/components/DownloadFormModal.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Card, CardContent } from '@/components/ui/card.jsx';
import { useToast } from '@/components/ui/use-toast.js';
import { useAuth } from '@/store/AuthContext.jsx';
import { requestDownloadUrl } from '@/services/marketingKitService';
import { HTTP } from '@/constants';
import { getErrorMessage } from '@/utils/errors';

function DownloadFormModal({ file, onClose }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [purpose, setPurpose] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedPurpose = purpose.trim();
    if (!trimmedPurpose) {
      setError('Tujuan penggunaan wajib diisi.');
      return;
    }
    if (trimmedPurpose.length < 5) {
      setError('Tujuan terlalu singkat. Minimal 5 karakter.');
      return;
    }

    setIsDownloading(true);
    try {
      const downloadUrl = await requestDownloadUrl(file.id, trimmedPurpose);
      // Signed URL berumur 60 detik: langsung dinavigasi agar browser mengunduh file
      window.location.assign(downloadUrl);

      toast({
        title: 'Download Dimulai',
        description: `"${file.name}" sedang diunduh.`,
      });
      onClose();
    } catch (err) {
      const status = err.response?.status;
      const messages = {
        [HTTP.UNAUTHORIZED]: 'Sesi Anda telah berakhir. Silakan login kembali.',
        [HTTP.FORBIDDEN]: 'Anda tidak memiliki akses untuk mengunduh file ini.',
        [HTTP.NOT_FOUND]: 'File tidak ditemukan atau sudah dihapus.',
        [HTTP.TOO_MANY_REQUESTS]: 'Terlalu banyak permintaan. Coba lagi dalam beberapa menit.',
      };
      const message = messages[status] || getErrorMessage(err, 'Gagal memproses permintaan download.');

      setError(message);
      toast({
        title: 'Gagal Mengunduh',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  // Tutup dengan tombol Escape (kecuali saat proses download berjalan)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isDownloading) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isDownloading, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.93, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.93, opacity: 0, y: 10 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md"
      >
        <Card className="border-0 shadow-2xl bg-white rounded-2xl overflow-hidden">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <FileText className="w-5 h-5 text-[#000476]" />
              </div>
              <div className="min-w-0">
                <h3 id="download-modal-title" className="font-semibold text-[#000476] text-base leading-tight">
                  Unduh File
                </h3>
                <p
                  className="text-xs text-gray-500 truncate mt-0.5"
                  title={file?.name}
                >
                  {file?.name || '-'}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-gray-500">Diunduh sebagai</Label>
              <p className="text-sm font-medium text-gray-800">
                {user?.full_name || '-'}
                <span className="text-gray-400 font-normal ml-2">
                  ({user?.email || '-'})
                </span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="purpose">
                  Tujuan Penggunaan
                  <span className="text-red-500 ml-0.5">*</span>
                </Label>
                <Input
                  id="purpose"
                  value={purpose}
                  onChange={(e) => {
                    setPurpose(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Contoh: Presentasi klien, proposal bisnis…"
                  maxLength={255}
                  autoFocus
                  className={`rounded-xl transition-colors ${
                    error
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-gray-300 hover:border-[#000476] focus:border-[#000476]'
                  }`}
                />
                {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
                <p className="text-xs text-gray-400">
                  {purpose.length}/255 karakter
                </p>
              </div>

              <div className="flex gap-3 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isDownloading}
                  className="flex-1 rounded-xl"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isDownloading || !purpose.trim()}
                  className="flex-1 bg-[#000476] hover:bg-[#1919b3] text-white rounded-xl transition-all"
                >
                  {isDownloading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Memproses…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      Unduh File
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default DownloadFormModal;