/**
 * features/jasa/utils/serviceForm.js
 * Bentuk state form layanan dan konversinya dari/ke kontrak backend.
 *
 * Catatan kontrak backend (controllers/serviceController.js):
 * - Kode layanan dibuat otomatis dari sub_portfolio.code saat create, tidak bisa diisi manual.
 * - Portfolio & sub portfolio wajib saat create dan tidak bisa diubah saat update
 *   (kode layanan bergantung padanya).
 */

export const EMPTY_SERVICE_FORM = Object.freeze({
  name: '',
  group: '',
  intro_video_url: '',
  overview: '',
  scope: '',
  benefit: '',
  output: '',
  regulation_ref: '',
  portfolio_id: '',
  sub_portfolio_id: '',
  sbu_owner_id: '',
  sectors: [],
  sub_sectors: [],
});

const TEXT_FIELDS = ['group', 'intro_video_url', 'overview', 'scope', 'benefit', 'output', 'regulation_ref'];
/** Kolom teks yang NOT NULL di database: dikirim sebagai string (boleh kosong). Sisanya null jika kosong. */
const NOT_NULL_TEXT_FIELDS = new Set(['group', 'overview', 'scope', 'benefit', 'output']);

/** Detail layanan (GET /services/:id) → state form. */
export function toServiceForm(service) {
  return {
    ...EMPTY_SERVICE_FORM,
    ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, service[field] ?? ''])),
    name: service.name ?? '',
    portfolio_id: service.portfolio?.id ?? '',
    sub_portfolio_id: service.sub_portfolio?.id ?? '',
    sbu_owner_id: service.sbu_owner?.id ?? '',
    sectors: (service.sectors ?? []).map((sector) => sector.id),
    sub_sectors: (service.sub_sectors ?? []).map((subSector) => subSector.id),
  };
}

/** @returns {string|null} Pesan error pertama, atau null jika valid */
export function validateServiceForm(form, { isEdit }) {
  if (!form.name.trim()) return 'Nama layanan wajib diisi.';
  if (!form.sbu_owner_id) return 'Unit pemilik (SBU) wajib dipilih.';
  if (!isEdit && (!form.portfolio_id || !form.sub_portfolio_id)) {
    return 'Portfolio dan sub portfolio wajib dipilih. Kode layanan dibuat dari sub portfolio.';
  }
  return null;
}

/** State form → body request. Kolom opsional yang kosong dikirim sebagai null. */
export function toServicePayload(form, { isEdit }) {
  const payload = {
    name: form.name.trim(),
    sbu_owner_id: form.sbu_owner_id,
    sectors: form.sectors,
    sub_sectors: form.sub_sectors,
    ...Object.fromEntries(TEXT_FIELDS.map((field) => {
      const value = form[field].trim();
      return [field, value || (NOT_NULL_TEXT_FIELDS.has(field) ? '' : null)];
    })),
  };
  if (!isEdit) {
    payload.portfolio_id = form.portfolio_id;
    payload.sub_portfolio_id = form.sub_portfolio_id;
  }
  return payload;
}
