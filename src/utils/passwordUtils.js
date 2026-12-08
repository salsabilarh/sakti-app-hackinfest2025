/**
 * @file utils/passwordUtils.js
 * @description Helper untuk mengevaluasi kekuatan password.
 *   Digunakan oleh komponen PasswordStrengthBar dan validasi form registrasi.
 */

/**
 * Kelas Tailwind untuk setiap level kekuatan password (indeks = skor).
 * Skor 0 = kosong/tidak valid, skor 5 = sangat kuat.
 */
export const STRENGTH_BAR_CLASSES = [
  'bg-gray-200',   // 0 – belum diisi
  'bg-rose-400',   // 1 – sangat lemah
  'bg-amber-400',  // 2 – lemah
  'bg-yellow-400', // 3 – cukup
  'bg-lime-500',   // 4 – kuat
  'bg-emerald-600',// 5 – sangat kuat
];

/**
 * Menghitung skor kekuatan password dari 0 hingga 5.
 * Setiap kriteria berikut terpenuhi menambah 1 poin:
 *   - Panjang ≥ 8 karakter
 *   - Mengandung huruf besar
 *   - Mengandung huruf kecil
 *   - Mengandung angka
 *   - Mengandung simbol (@$!%*?&)
 *
 * @param {string} password
 * @returns {number} Skor antara 0–5
 */
export function getPasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8)          score++;
  if (/[A-Z]/.test(password))        score++;
  if (/[a-z]/.test(password))        score++;
  if (/\d/.test(password))           score++;
  if (/[\W_]/.test(password))        score++;
  return score;
}

/**
 * Regex validasi password kuat. HARUS sama dengan isStrongPassword() di backend
 * (utils/validators.js): minimal 8 karakter, huruf besar, huruf kecil, angka, dan simbol apa pun.
 */
export const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

export const PASSWORD_RULE_HINT = 'Minimal 8 karakter dengan huruf besar, huruf kecil, angka, dan simbol.';
