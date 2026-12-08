/**
 * features/marketing-kit/components/kitFormData.js
 * Helper pembentuk payload multipart untuk unggah dan ubah marketing kit.
 */

/** Daftar layanan dikirim sebagai JSON agar daftar kosong ([]) tetap terkirim dan menghapus relasi. */
export function appendServiceIds(formData, services) {
  formData.append('service_ids', JSON.stringify(services.map((service) => service.id)));
}

/** Nama file tanpa ekstensi, dipakai sebagai nama tampilan bawaan. */
export function stripExtension(fileName) {
  return fileName.replace(/\.[^/.]+$/, '');
}
