/**
 * @file constants/index.js
 * @description Sumber kebenaran tunggal (single source of truth) untuk seluruh
 *   konstanta aplikasi SAKTI. Semua nilai yang mungkin berubah atau dipakai di
 *   lebih dari satu tempat wajib didefinisikan di sini - tidak boleh hardcode di
 *   komponen atau hooks.
 *
 * Kategori:
 *   - API base URL
 *   - Kunci localStorage
 *   - Definisi role pengguna
 *   - Pemetaan field Backend (snake_case)
 *   - Batasan upload
 *   - Kode HTTP
 */

// ─── API BASE URL ─────────────────────────────────────────────────────────────
/**
 * URL dasar API Backend. Semua request harus menggunakan konstanta ini;
 * tidak ada yang boleh hardcode 'localhost:3000' di tempat lain.
 */
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// ─── LOCALSTORAGE KEYS ────────────────────────────────────────────────────────
/**
 * Kunci penyimpanan localStorage. Dipusatkan di sini agar perubahan nama key
 * cukup dilakukan satu kali dan otomatis berlaku di seluruh aplikasi.
 */
export const TOKEN_KEYS = {
  ACCESS:  'sakti_token',         // JWT access token (kedaluwarsa 1 jam)
  REFRESH: 'sakti_refresh_token', // Refresh token (kedaluwarsa 7 hari)
  USER:    'sakti_user',          // Objek user yang di-cache
};

// ─── ROLE DEFINITIONS ─────────────────────────────────────────────────────────
/**
 * Role valid sesuai authMiddleware Backend. Jangan tambahkan role baru
 * tanpa sinkronisasi dengan tim Backend terlebih dahulu.
 */
export const ROLES = {
  ADMIN:      'admin',      // Akses penuh ke semua fitur termasuk panel admin
  MANAGEMENT: 'management', // Dapat membuat dan mengedit layanan & marketing kit
  VIEWER:     'viewer',     // Hanya dapat membaca; tidak bisa akses marketing kit
};

/** Label role yang ditampilkan di UI. */
export const ROLE_LABELS = Object.freeze({
  [ROLES.ADMIN]:      'Admin',
  [ROLES.MANAGEMENT]: 'Manajemen',
  [ROLES.VIEWER]:     'Viewer',
});

/** Role yang boleh dipilih saat registrasi mandiri (admin hanya dibuat oleh admin). Sama dengan backend constants/roles.js */
export const REGISTRABLE_ROLES = [ROLES.MANAGEMENT, ROLES.VIEWER];

/** Role yang boleh diajukan lewat change request. Sama dengan backend constants/roles.js */
export const REQUESTABLE_ROLES = [ROLES.MANAGEMENT, ROLES.VIEWER];

/** Role yang diizinkan mengakses halaman Marketing Kit */
export const MARKETING_KIT_ROLES = [ROLES.ADMIN, ROLES.MANAGEMENT];

/**
 * Tipe unit yang diizinkan untuk operasi write selain admin.
 * Unit 'cabang' hanya dapat membaca.
 */
export const WRITE_UNIT_TYPES = ['sbu', 'ppk'];

// ─── PAGINATION ───────────────────────────────────────────────────────────────
/** Satu ukuran halaman untuk semua tabel agar pengalaman antar menu seragam. */
export const PAGINATION = Object.freeze({
  DEFAULT_LIMIT: 10,
});

// ─── UPLOAD CONSTRAINTS ───────────────────────────────────────────────────────
/** Batasan upload sesuai konfigurasi Backend (uploadCloudinary.js). */
export const UPLOAD = {
  MAX_FILE_SIZE_MB:    10,
  MAX_FILE_SIZE_BYTES: 10 * 1024 * 1024,
  MAX_FILES_PER_BATCH: 10,
  ACCEPTED_FORMATS:    '.pdf,.doc,.docx,.ppt,.pptx',
  ACCEPTED_MIME: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ],
  FILE_TYPES: ['Flyer', 'Pitch Deck', 'Brochure', 'Technical Document', 'Others'],
};

/** Label tampilan tipe file. Nilai (key) tetap sama dengan yang tersimpan di database. */
export const FILE_TYPE_LABELS = Object.freeze({
  Flyer:                'Flyer',
  'Pitch Deck':         'Pitch Deck',
  Brochure:             'Brosur',
  'Technical Document': 'Dokumen Teknis',
  Others:               'Lainnya',
});

// ─── RATE LIMIT MESSAGES ──────────────────────────────────────────────────────
/** Pesan yang ditampilkan saat Backend mengembalikan status 429. */
export const RATE_LIMIT_MESSAGES = {
  LOGIN:          'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.',
  FORGOT_PASSWORD:'Terlalu banyak permintaan. Coba lagi dalam 15 menit.',
  GLOBAL:         'Terlalu banyak permintaan. Harap tunggu sebentar.',
};

// ─── HTTP STATUS CODES ────────────────────────────────────────────────────────
/** Named constant untuk status code HTTP yang sering dicek secara manual. */
export const HTTP = {
  OK:                    200,
  CREATED:               201,
  BAD_REQUEST:           400,
  UNAUTHORIZED:          401,
  FORBIDDEN:             403,
  NOT_FOUND:             404,
  CONFLICT:              409,
  TOO_MANY_REQUESTS:     429,
  INTERNAL_SERVER_ERROR: 500,
};
// ─── BOTPRESS (chatbot, hanya di Dashboard) ───────────────────────────────────
// Konfigurasi bot (botId, clientId, tema, nama) ada di file CONFIG_URL yang dikelola
// dari Botpress Studio, jadi tidak diduplikasi di sini. Domain kedua script sudah
// diizinkan di CSP vercel.json (script-src: cdn.botpress.cloud dan *.bpcontent.cloud).
export const BOTPRESS = Object.freeze({
  INJECT_URL: 'https://cdn.botpress.cloud/webchat/v3.7/inject.js',
  CONFIG_URL: 'https://files.bpcontent.cloud/2025/07/27/08/20250727081827-EZLBQHOG.js',
  // Harus sama dengan embeddedChatId di CONFIG_URL. Widget tampil selama elemen
  // dengan id ini ada di halaman, dan dilepas otomatis saat elemennya hilang.
  HOST_ID:    'bp-embedded-webchat',
  // Tampilan khas SAKTI yang menimpa tema dari CONFIG_URL (bot dan perilakunya tetap
  // dari Botpress Studio). Hanya berisi properti tampilan.
  STYLE: Object.freeze({
    color:           '#000476',
    variant:         'solid',
    headerVariant:   'solid',
    themeMode:       'dark',
    fontFamily:      'inter',
    radius:          4,
    feedbackEnabled: false,
    footer:          '',
  }),
});
