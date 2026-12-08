/**
 * features/dashboard/hooks/useBotpressWebchat.js
 *
 * Memuat webchat Botpress hanya saat Dashboard dibuka.
 *
 * Alur Botpress v3.7: inject.js menyediakan window.botpress, lalu file konfigurasi
 * (dikelola dari Botpress Studio) memanggil window.botpress.init(). Setelah itu
 * tampilan ditimpa dengan BOTPRESS.STYLE agar sesuai identitas SAKTI. Karena konfigurasi
 * memuat embeddedChatId, widget menempel ke elemen dengan id BOTPRESS.HOST_ID dan
 * dilepas saat elemen itu hilang dari DOM. Halaman lain (termasuk login dan
 * registrasi) tidak memuat script ini dan tidak punya elemen host.
 */

import { useEffect } from 'react';
import { BOTPRESS } from '@/constants';

let loadPromise = null;

function appendScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false; // jaga urutan eksekusi: inject.js dulu, lalu konfigurasi
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Script gagal dimuat: ${src}`));
    document.body.appendChild(script);
  });
}

/** Menimpa tema bawaan konfigurasi hosted dengan tampilan SAKTI. */
function applySaktiStyle() {
  window.botpress.config({ configuration: BOTPRESS.STYLE });
}

/**
 * Memuat kedua script sekali per sesi halaman. Gagal memuat boleh dicoba ulang.
 * Handler gaya didaftarkan sebelum CONFIG_URL dijalankan (file itu memanggil init),
 * sehingga tema SAKTI langsung dipakai tanpa kedipan tema bawaan.
 */
function loadWebchat() {
  if (!loadPromise) {
    loadPromise = appendScript(BOTPRESS.INJECT_URL)
      .then(() => {
        window.botpress.on('webchat:initialized', applySaktiStyle);
        return appendScript(BOTPRESS.CONFIG_URL);
      })
      .catch((error) => {
        loadPromise = null;
        throw error;
      });
  }
  return loadPromise;
}

/** Panggil di halaman yang merender elemen dengan id BOTPRESS.HOST_ID. */
export function useBotpressWebchat() {
  useEffect(() => {
    // Chatbot opsional: dashboard tetap berfungsi bila script gagal dimuat.
    loadWebchat().catch(() => {});
  }, []);
}
