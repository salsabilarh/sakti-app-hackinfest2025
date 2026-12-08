/**
 * utils/permissions.js
 *
 * Aturan akses di UI. Harus selalu sama dengan middleware backend
 * (middlewares/auth.js: authorize, authorizeAdvanced, denyRole) agar user
 * tidak melihat tombol yang pasti ditolak server (403).
 *
 * | Aksi                                   | Backend                                   |
 * |----------------------------------------|-------------------------------------------|
 * | Kelola layanan, master data, kit       | admin, atau management di unit sbu/ppk    |
 * | Hapus layanan                          | admin                                     |
 * | Lihat & unduh marketing kit            | semua role kecuali viewer                 |
 * | Panel admin                            | admin                                     |
 */

import { ROLES, MARKETING_KIT_ROLES, WRITE_UNIT_TYPES } from '@/constants';

/** @param {object|null} user - profil dari GET /auth/profile */
export function isAdmin(user) {
  return user?.role === ROLES.ADMIN;
}

/** Membuat/mengubah layanan, revenue, portfolio, sektor, dan marketing kit. */
export function canManageCatalog(user) {
  if (isAdmin(user)) return true;
  return user?.role === ROLES.MANAGEMENT && WRITE_UNIT_TYPES.includes(user?.unit_kerja?.type);
}

/** Hapus layanan bersifat permanen sehingga khusus admin. */
export function canDeleteService(user) {
  return isAdmin(user);
}

export function canAccessMarketingKit(user) {
  return MARKETING_KIT_ROLES.includes(user?.role);
}
