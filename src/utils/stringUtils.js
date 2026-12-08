/**
 * @file utils/stringUtils.js
 * @description Fungsi helper murni (pure functions) untuk manipulasi string.
 *   Tidak ada efek samping; setiap fungsi hanya bergantung pada argumennya.
 */

/**
 * Mengubah string menjadi format Title Case.
 * Contoh: "senior manager" → "Senior Manager"
 *
 * @param {string} str
 * @returns {string}
 */
export function toTitleCase(str) {
  if (!str) return '';
  return str.replace(/\w\S*/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );
}

/**
 * Menghasilkan inisial dari nama lengkap (maksimal 2 kata pertama).
 * Contoh: "Faris Handifa" → "FH", "Admin" → "A"
 *
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}