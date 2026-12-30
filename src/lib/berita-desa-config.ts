export const BERITA_CONFIG_DOC = {
  collection: 'settings',
  id: 'beritaDesa',
} as const;

export interface BeritaDesaPageConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  storiesSectionTitle: string;
  showStoriesSection: boolean;
  infoPentingTitle: string;
  infoPentingHighlight: string;
  infoPentingBadge: string;
  popularTagsTitle: string;
  popularTags: string[];
  latestTitle: string;
  latestHighlight: string;
  latestSubtitle: string;
  searchPlaceholder: string;
  showRealtimeClock: boolean;
  showCalendarWidget: boolean;
  showArchiveWidget: boolean;
  archiveTitle: string;
  archiveSubtitle: string;
  detailBadgeText: string;
  detailPhotoCaption: string;
  detailFooterBadge: string;
}

export const DEFAULT_BERITA_CONFIG: BeritaDesaPageConfig = {
  heroEyebrow: 'WARTA & DOKUMENTASI RESMI DESA',
  heroTitle: 'Kabar Desa Pangawaren',
  heroSubtitle:
    'Liputan terbaru kegiatan pembangunan, pemberdayaan masyarakat, kalender publikasi berita, dan arsip warta resmi Desa Pangawaren.',
  storiesSectionTitle: 'Dokumentasi & Warta Kegiatan',
  showStoriesSection: true,
  infoPentingTitle: 'INFO',
  infoPentingHighlight: 'PENTING',
  infoPentingBadge: 'PANGAWAREN',
  popularTagsTitle: 'TOPIK POPULER',
  popularTags: [
    'PERTANIAN',
    'PEMBANGUNAN',
    'CILACAP',
    'DESA DIGITAL',
    'GOTONG ROYONG',
    'KESEHATAN',
  ],
  latestTitle: 'BERITA',
  latestHighlight: 'TERBARU',
  latestSubtitle:
    'Kumpulan dokumentasi kegiatan, informasi resmi, dan artikel pembangunan Desa Pangawaren.',
  searchPlaceholder: 'Cari berita desa...',
  showRealtimeClock: true,
  showCalendarWidget: true,
  showArchiveWidget: true,
  archiveTitle: 'ARSIP BERITA TERBARU',
  archiveSubtitle: 'Pilih tanggal di kalender atau baca arsip di bawah',
  detailBadgeText: 'Kabar & Warta Desa Pangawaren',
  detailPhotoCaption: 'Dokumentasi Resmi Pemerintah Desa Pangawaren',
  detailFooterBadge: 'Redaksi Pangawaren Digital',
};

export function mergeBeritaConfig(
  raw?: Partial<BeritaDesaPageConfig> | null
): BeritaDesaPageConfig {
  if (!raw) return DEFAULT_BERITA_CONFIG;

  const parsedTags = Array.isArray(raw.popularTags)
    ? raw.popularTags.map((t) => String(t).trim()).filter(Boolean)
    : DEFAULT_BERITA_CONFIG.popularTags;

  return {
    heroEyebrow: raw.heroEyebrow?.trim() || DEFAULT_BERITA_CONFIG.heroEyebrow,
    heroTitle: raw.heroTitle?.trim() || DEFAULT_BERITA_CONFIG.heroTitle,
    heroSubtitle: raw.heroSubtitle?.trim() || DEFAULT_BERITA_CONFIG.heroSubtitle,
    storiesSectionTitle:
      raw.storiesSectionTitle?.trim() || DEFAULT_BERITA_CONFIG.storiesSectionTitle,
    showStoriesSection:
      typeof raw.showStoriesSection === 'boolean'
        ? raw.showStoriesSection
        : DEFAULT_BERITA_CONFIG.showStoriesSection,
    infoPentingTitle:
      raw.infoPentingTitle?.trim() || DEFAULT_BERITA_CONFIG.infoPentingTitle,
    infoPentingHighlight:
      raw.infoPentingHighlight?.trim() || DEFAULT_BERITA_CONFIG.infoPentingHighlight,
    infoPentingBadge:
      raw.infoPentingBadge?.trim() || DEFAULT_BERITA_CONFIG.infoPentingBadge,
    popularTagsTitle:
      raw.popularTagsTitle?.trim() || DEFAULT_BERITA_CONFIG.popularTagsTitle,
    popularTags: parsedTags,
    latestTitle: raw.latestTitle?.trim() || DEFAULT_BERITA_CONFIG.latestTitle,
    latestHighlight:
      raw.latestHighlight?.trim() || DEFAULT_BERITA_CONFIG.latestHighlight,
    latestSubtitle:
      raw.latestSubtitle?.trim() || DEFAULT_BERITA_CONFIG.latestSubtitle,
    searchPlaceholder:
      raw.searchPlaceholder?.trim() || DEFAULT_BERITA_CONFIG.searchPlaceholder,
    showRealtimeClock:
      typeof raw.showRealtimeClock === 'boolean'
        ? raw.showRealtimeClock
        : DEFAULT_BERITA_CONFIG.showRealtimeClock,
    showCalendarWidget:
      typeof raw.showCalendarWidget === 'boolean'
        ? raw.showCalendarWidget
        : DEFAULT_BERITA_CONFIG.showCalendarWidget,
    showArchiveWidget:
      typeof raw.showArchiveWidget === 'boolean'
        ? raw.showArchiveWidget
        : DEFAULT_BERITA_CONFIG.showArchiveWidget,
    archiveTitle: raw.archiveTitle?.trim() || DEFAULT_BERITA_CONFIG.archiveTitle,
    archiveSubtitle:
      raw.archiveSubtitle?.trim() || DEFAULT_BERITA_CONFIG.archiveSubtitle,
    detailBadgeText:
      raw.detailBadgeText?.trim() || DEFAULT_BERITA_CONFIG.detailBadgeText,
    detailPhotoCaption:
      raw.detailPhotoCaption?.trim() || DEFAULT_BERITA_CONFIG.detailPhotoCaption,
    detailFooterBadge:
      raw.detailFooterBadge?.trim() || DEFAULT_BERITA_CONFIG.detailFooterBadge,
  };
}
