/**
 * lib/errors.js
 *
 * Satu cara membaca pesan error dari respons API.
 *
 * Backend SAKTI mengirim pesan di kunci `pesan` (sebagian endpoint lama memakai
 * `error` atau `message`). Pesan mentah axios seperti
 * "Request failed with status code 409" tidak pernah ditampilkan ke user.
 */

const NETWORK_ERROR_MESSAGE = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
const DEFAULT_ERROR_MESSAGE = 'Terjadi kesalahan. Silakan coba lagi.';

/**
 * @param {unknown} error - Error dari axios atau Error biasa
 * @param {string} [fallback] - Pesan jika server tidak mengirim pesan
 * @returns {string} Pesan yang aman ditampilkan ke user
 */
export function getErrorMessage(error, fallback = DEFAULT_ERROR_MESSAGE) {
  const data = error?.response?.data;
  const serverMessage = data?.pesan ?? data?.error ?? data?.message;

  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }
  if (error?.request && !error?.response) {
    return NETWORK_ERROR_MESSAGE;
  }
  return fallback;
}
