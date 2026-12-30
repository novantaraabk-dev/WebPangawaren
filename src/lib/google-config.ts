/**
 * @fileOverview Konfigurasi terpusat untuk integrasi layanan Google (Apps Script, Drive, Calendar).
 * Membaca pengaturan secara dinamis dari Firestore (`driveSettings/default`) yang diatur
 * melalui menu Admin `/admin/settings` — tanpa perlu menaruh URL Apps Script di `.env`.
 */

import { firebaseConfig } from '@/firebase/config';

export interface GoogleConfig {
  /** URL hasil deploy Google Apps Script Web App (`/exec`). */
  appsScriptUrl: string;
  /** ID Kalender Google untuk manajemen agenda (default: `'primary'`). */
  calendarId: string;
  /** ID folder utama Google Drive (`rootFolderId`). */
  parentFolderId: string;
}

/** Nilai default aman (kosong — wajib diisi melalui `/admin/settings`). */
export const GOOGLE_CONFIG: GoogleConfig = {
  appsScriptUrl: '',
  calendarId: 'primary',
  parentFolderId: '',
};

const CACHE_TTL_MS = 60_000; // 1 menit
let cachedConfig: { data: GoogleConfig; ts: number } | null = null;

function readFirestoreString(fields: Record<string, any> | undefined, key: string): string {
  const val = fields?.[key]?.stringValue;
  return typeof val === 'string' ? val.trim() : '';
}

/**
 * Mengambil konfigurasi Google Apps Script & Drive terbaru dari Firestore (`driveSettings/default`).
 * Bekerja seragam di sisi Client (browser) maupun Server (Next.js API Routes) tanpa memerlukan `.env`.
 */
export async function getGoogleConfig(forceRefresh = false): Promise<GoogleConfig> {
  if (!forceRefresh && cachedConfig && Date.now() - cachedConfig.ts < CACHE_TTL_MS) {
    return cachedConfig.data;
  }

  const projectId = firebaseConfig.projectId;
  if (!projectId) {
    return { ...GOOGLE_CONFIG };
  }

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/driveSettings/default`;
    const res = await fetch(url, { cache: 'no-store' });

    if (res.ok) {
      const json = await res.json();
      const fields = json?.fields as Record<string, any> | undefined;
      const resolved: GoogleConfig = {
        appsScriptUrl: readFirestoreString(fields, 'appsScriptUrl'),
        calendarId: readFirestoreString(fields, 'calendarId') || 'primary',
        parentFolderId: readFirestoreString(fields, 'rootFolderId'),
      };
      cachedConfig = { data: resolved, ts: Date.now() };
      return resolved;
    }
  } catch (err) {
    console.warn('[google-config] Gagal memuat driveSettings/default dari Firestore:', err);
  }

  return cachedConfig?.data || { ...GOOGLE_CONFIG };
}

/** Hapus cache in-memory setelah admin menyimpan perubahan di `/admin/settings`. */
export function invalidateGoogleConfigCache() {
  cachedConfig = null;
}

/**
 * Mengekstrak Google Calendar ID bersih dari input email/ID, URL embed Google Calendar,
 * atau potongan tag `<iframe src="...">`.
 */
export function extractGoogleCalendarId(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  let value = raw.trim();
  if (!value) return '';

  // Jika user menempelkan kode <iframe ... src="...">
  const iframeSrcMatch = value.match(/src=["']([^"']+)["']/i);
  if (iframeSrcMatch?.[1]) {
    value = iframeSrcMatch[1].trim();
  }

  // Jika user menempelkan URL Google Calendar embed atau cid
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      const srcParam = parsed.searchParams.get('src') || parsed.searchParams.get('cid');
      if (srcParam) {
        return decodeURIComponent(srcParam).trim();
      }
    } catch {
      // Fallback regex jika URL tidak standar
      const paramMatch = value.match(/[?&](?:src|cid)=([^&]+)/i);
      if (paramMatch?.[1]) {
        try {
          return decodeURIComponent(paramMatch[1]).trim();
        } catch {
          return paramMatch[1].trim();
        }
      }
    }
  }

  return value;
}

/**
 * Memilih Google Calendar ID terbaik dari beberapa sumber pengaturan.
 * Memprioritaskan ID spesifik (mengandung `@`, mis. email / group calendar ID)
 * dibanding `'primary'` agar kompatibel dengan API sekaligus iframe embed.
 */
export function resolveCalendarId(...candidates: Array<string | null | undefined>): string {
  const cleaned = candidates
    .map((item) => extractGoogleCalendarId(item))
    .filter(Boolean);

  const specific = cleaned.find((id) => id.includes('@'));
  return specific || cleaned[0] || GOOGLE_CONFIG.calendarId;
}

/**
 * Membentuk URL iframe embed Google Calendar untuk ID kalender yang valid.
 * Mengembalikan `null` jika ID kosong atau hanya `'primary'` (tidak bisa di-embed publik).
 */
export function buildGoogleCalendarEmbedUrl(
  calendarId?: string | null,
  timeZone = 'Asia/Jakarta'
): string | null {
  const cleanId = extractGoogleCalendarId(calendarId);
  if (!cleanId || cleanId.toLowerCase() === 'primary' || !cleanId.includes('@')) {
    return null;
  }
  return `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(cleanId)}&ctz=${encodeURIComponent(timeZone)}`;
}
