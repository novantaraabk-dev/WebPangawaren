import {
  DemografiDisabilitasItem,
  DemografiGenerasiItem,
  PemiluPilkadaCategory,
  PemiluPilkadaMeta,
} from './types';
import { containsHtmlTags, sanitizeRichTextHtml } from './sanitize-rich-text';

export const PEMILU_META_COLLECTION = 'settings';
export const PEMILU_META_DOC_ID = 'pemilu_pilkada_meta';
export const PEMILU_PUBLIC_DATA_COLLECTION = 'settings';
export const MIN_ELECTION_YEAR = 1990;

export function getPublicElectionDocId(
  category: PemiluPilkadaCategory,
  year: number
): string {
  return `pemilu_data_${category}_${year}`;
}

export function createDefaultDemografiGenerasi(): DemografiGenerasiItem[] {
  return [
    { nama: 'Generasi Z', rentangUsia: '17 - 27 Tahun', jumlah: 0, persen: 0, color: '#10b981' },
    { nama: 'Milenial (Gen Y)', rentangUsia: '28 - 43 Tahun', jumlah: 0, persen: 0, color: '#0284c7' },
    { nama: 'Generasi X', rentangUsia: '44 - 59 Tahun', jumlah: 0, persen: 0, color: '#f59e0b' },
    { nama: 'Baby Boomer & Lansia', rentangUsia: '60+ Tahun', jumlah: 0, persen: 0, color: '#8b5cf6' },
  ];
}

export function createDefaultDemografiDisabilitas(): DemografiDisabilitasItem[] {
  return [
    { jenis: 'Disabilitas Fisik (Daksa)', jumlah: 0, color: '#059669' },
    { jenis: 'Disabilitas Sensorik Netra', jumlah: 0, color: '#0284c7' },
    { jenis: 'Disabilitas Sensorik Rungu/Wicara', jumlah: 0, color: '#eab308' },
    { jenis: 'Disabilitas Mental / Intelektual', jumlah: 0, color: '#ec4899' },
  ];
}
export const MAX_ELECTION_YEAR = 2100;

export const DEFAULT_ELECTION_YEARS: number[] = [2025, 2024, 2019, 2018];

export const DEFAULT_ACTIVE_YEAR_BY_CATEGORY: Record<PemiluPilkadaCategory, number> = {
  pemilu: 2024,
  pilkada: 2024,
  pilkades: 2025,
};

export function isValidElectionYear(year: number): boolean {
  return Number.isInteger(year) && year >= MIN_ELECTION_YEAR && year <= MAX_ELECTION_YEAR;
}

export function sanitizeYearsList(years?: unknown[]): number[] {
  if (!Array.isArray(years)) return [];
  const unique = new Set<number>();
  for (const item of years) {
    const parsed = typeof item === 'number' ? item : Number(item);
    if (isValidElectionYear(parsed)) {
      unique.add(parsed);
    }
  }
  return Array.from(unique).sort((a, b) => b - a);
}

export function getYearsForCategory(
  meta: PemiluPilkadaMeta | null | undefined,
  category: PemiluPilkadaCategory
): number[] {
  const configured = sanitizeYearsList(meta?.yearsByCategory?.[category]);
  if (configured.length > 0) return configured;
  return [...DEFAULT_ELECTION_YEARS];
}

export function getDefaultYearForCategory(
  meta: PemiluPilkadaMeta | null | undefined,
  category: PemiluPilkadaCategory
): number {
  const years = getYearsForCategory(meta, category);
  const configuredDefault = meta?.defaultYearByCategory?.[category];
  if (typeof configuredDefault === 'number' && years.includes(configuredDefault)) {
    return configuredDefault;
  }
  const fallback = DEFAULT_ACTIVE_YEAR_BY_CATEGORY[category];
  if (years.includes(fallback)) {
    return fallback;
  }
  return years[0] ?? fallback;
}

export function parseYearParam(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d{4}$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return isValidElectionYear(parsed) ? parsed : null;
}

function escapeBasicHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Memformat Visi & Misi Calon Kepala Desa menjadi HTML aman yang rapi.
 * - Jika sudah berupa HTML dari RichTextEditor (bold, italic, ul, ol), langsung disanitasi.
 * - Jika masih teks polos lama (misal "Visi : ... Misi : 1. ... 2. ..."), otomatis dirapikan menjadi
 *   heading tebal Visi/Misi dan daftar bernomor <ol><li> agar langsung terbaca rapi.
 */
export function formatVisiMisiHtml(raw?: string): string {
  if (!raw || !raw.trim()) return '';
  if (containsHtmlTags(raw)) {
    return sanitizeRichTextHtml(raw);
  }

  const text = raw.trim();
  // Deteksi pola teks polos "Visi : ... Misi : ..."
  const misiSplitMatch = text.match(/^(.*?)\b(Misi\s*:)\s*([\s\S]+)$/i);

  const buildNumberedOrParagraphHtml = (segment: string): string => {
    const cleanSeg = segment.trim();
    if (!cleanSeg) return '';

    // Deteksi daftar bernomor seperti "1. ... 2. ... 3. ..."
    const hasNumberedItems = /(?:^|\s)1\.\s+/.test(cleanSeg) && /\s2\.\s+/.test(cleanSeg);
    if (hasNumberedItems) {
      const firstNumIdx = cleanSeg.search(/(?:^|\s)1\.\s+/);
      const intro = cleanSeg.slice(0, firstNumIdx).trim();
      const listPart = cleanSeg.slice(firstNumIdx).trim();
      const items = listPart
        .split(/(?:^|\s)\d+\.\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const introHtml = intro ? `<p>${escapeBasicHtml(intro)}</p>` : '';
      const olHtml =
        items.length > 0
          ? `<ol>${items.map((item) => `<li>${escapeBasicHtml(item)}</li>`).join('')}</ol>`
          : '';
      return `${introHtml}${olHtml}`;
    }

    return cleanSeg
      .split(/\n{2,}/)
      .map((p) => `<p>${escapeBasicHtml(p.trim()).replace(/\n/g, '<br />')}</p>`)
      .join('');
  };

  if (misiSplitMatch) {
    const beforeMisi = misiSplitMatch[1].trim();
    const misiBody = misiSplitMatch[3].trim();

    let visiHtml = '';
    if (beforeMisi) {
      const visiMatch = beforeMisi.match(/^Visi\s*:\s*([\s\S]+)$/i);
      if (visiMatch) {
        visiHtml = `<p><strong>Visi:</strong> ${escapeBasicHtml(visiMatch[1].trim())}</p>`;
      } else {
        visiHtml = buildNumberedOrParagraphHtml(beforeMisi);
      }
    }

    const misiHtml = `<p><strong>Misi:</strong></p>${buildNumberedOrParagraphHtml(misiBody)}`;
    return sanitizeRichTextHtml(`${visiHtml}${misiHtml}`);
  }

  return sanitizeRichTextHtml(buildNumberedOrParagraphHtml(text));
}
