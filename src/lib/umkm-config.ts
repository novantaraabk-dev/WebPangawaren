import type { UmkmAdminSettings } from '@/lib/types';

export const UMKM_CONFIG_COLLECTION = 'settings';
export const UMKM_CONFIG_DOC_ID = 'umkm_config';

export const DEFAULT_UMKM_ADMIN_WHATSAPP = '62895321109179';
export const DEFAULT_UMKM_REGISTRATION_MESSAGE =
  'Halo Admin Desa Pangawaren, saya ingin mendaftarkan produk UMKM saya ke Katalog Produk Desa.';

/**
 * Normalisasi nomor HP / WhatsApp Indonesia ke format internasional `628...` tanpa simbol.
 */
export function normalizeUmkmWaNumber(raw?: string | null): string {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Membangun URL WhatsApp pendaftaran produk UMKM menggunakan data dari Firestore (atau fallback default).
 */
export function buildUmkmRegistrationWaUrl(config?: Partial<UmkmAdminSettings> | null): string {
  const normalizedPhone =
    normalizeUmkmWaNumber(config?.adminWhatsapp) || DEFAULT_UMKM_ADMIN_WHATSAPP;
  const message =
    config?.registrationMessage?.trim() || DEFAULT_UMKM_REGISTRATION_MESSAGE;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
