import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Konfigurasi Vite SAKTI.
 *
 * Plugin editor visual Hostinger Horizons dan skrip inline-nya dihapus:
 * tidak dipakai di proyek ini, menambah skrip inline ke halaman produksi,
 * dan sempat membungkam semua warning build (console.warn dikosongkan).
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  resolve: {
    extensions: ['.jsx', '.js', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Pisahkan library besar agar bundle utama lebih kecil dan cache browser lebih awet
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          ui: ['framer-motion', 'lucide-react'],
        },
      },
    },
  },
});
