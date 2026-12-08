/**
 * features/dashboard/hooks/useBotpressWebchat.js
 *
 * Menyematkan webchat Botpress ke dalam elemen host di Dashboard.
 *
 * Botpress hanya bisa di-init sekali per halaman dan menempel ke satu elemen DOM.
 * Agar chat tidak hilang saat user pindah halaman lalu kembali ke Dashboard,
 * container #webchat dibuat sekali dan dipindahkan (bukan dibuat ulang) ke host
 * setiap kali Dashboard dirender. Riwayat percakapan ikut terjaga.
 * Styling container ada di index.css (#webchat ...).
 */

import { useEffect } from 'react';
import { BOTPRESS } from '@/constants';

const OPEN_DELAY_MS = 400;

let scriptPromise = null;
let container = null;

function getContainer() {
  if (!container) {
    container = document.createElement('div');
    container.id = BOTPRESS.CONTAINER_ID;
    container.className = 'absolute inset-0 w-full h-full';
  }
  return container;
}

function loadScript() {
  if (window.botpress) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = BOTPRESS.SCRIPT_URL;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        scriptPromise = null; // izinkan percobaan ulang di kunjungan berikutnya
        reject(new Error('Script Botpress gagal dimuat'));
      };
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

function initOnce() {
  if (!window.botpress || window.__botpressInitialized) return;
  window.__botpressInitialized = true;
  window.botpress.init({
    botId:         BOTPRESS.BOT_ID,
    clientId:      BOTPRESS.CLIENT_ID,
    selector:      `#${BOTPRESS.CONTAINER_ID}`,
    configuration: BOTPRESS.CONFIGURATION,
  });
}

const openWidget = () => window.botpress?.open();

/** @param {React.RefObject<HTMLElement>} hostRef - elemen tempat webchat ditampilkan */
export function useBotpressWebchat(hostRef) {
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    host.appendChild(getContainer());

    let cancelled = false;
    let openTimer;
    loadScript()
      .then(() => {
        if (cancelled) return;
        initOnce();
        openTimer = setTimeout(openWidget, OPEN_DELAY_MS);
      })
      .catch(() => { /* Chatbot opsional: dashboard tetap berfungsi tanpa widget */ });

    // Botpress kadang menutup widget saat window tidak aktif
    const reopenWhenVisible = () => document.visibilityState === 'visible' && openWidget();
    window.addEventListener('focus', openWidget);
    document.addEventListener('visibilitychange', reopenWhenVisible);

    return () => {
      cancelled = true;
      clearTimeout(openTimer);
      window.removeEventListener('focus', openWidget);
      document.removeEventListener('visibilitychange', reopenWhenVisible);
      getContainer().remove();
    };
  }, [hostRef]);
}
