import { PotensiLandingInfo } from './types';

export const POTENSI_CONFIG_DOC = { collection: 'settings', id: 'potensiDesa' } as const;
export const POTENSI_LANDING_DOC = { collection: 'villageProfile', id: 'potensiLanding' } as const;

export type PotensiCategoryId =
  | 'pariwisata-kebudayaan'
  | 'umkm-industri'
  | 'bumdes'
  | 'pertanian-perkebunan'
  | 'sda-lingkungan';

export interface PotensiTabConfig {
  label: string;
  visible: boolean;
}

export interface PotensiDesaPageConfig {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  tabs: Record<PotensiCategoryId, PotensiTabConfig>;
}

export const POTENSI_CATEGORY_IDS: PotensiCategoryId[] = [
  'pariwisata-kebudayaan',
  'umkm-industri',
  'bumdes',
  'pertanian-perkebunan',
  'sda-lingkungan',
];

export const DEFAULT_POTENSI_CONFIG: PotensiDesaPageConfig = {
  heroEyebrow: 'Potensi & Keunggulan Desa',
  heroTitle: 'Kekayaan Desa Pangawaren',
  heroSubtitle:
    'Menelusuri keanekaragaman pariwisata, produk kreatif lokal, pertanian subur, BUMDes, serta tata kelola lingkungan hidup di Desa Pangawaren.',
  emptyTitle: 'Belum Ada Informasi',
  emptyDescription:
    'Informasi untuk kategori ini sedang dalam proses penyusunan oleh Pemerintah Desa. Silakan periksa kembali beberapa waktu mendatang.',
  tabs: {
    'pariwisata-kebudayaan': { label: 'Pariwisata & Kebudayaan', visible: true },
    'umkm-industri': { label: 'UMKM & Industri Kreatif', visible: true },
    bumdes: { label: 'BUMDes Pangawaren', visible: true },
    'pertanian-perkebunan': { label: 'Pertanian & Perkebunan', visible: true },
    'sda-lingkungan': { label: 'Sumber Daya Alam & Lingkungan', visible: true },
  },
};

export function mergePotensiConfig(
  stored?: Partial<PotensiDesaPageConfig> | null
): PotensiDesaPageConfig {
  const d = DEFAULT_POTENSI_CONFIG;
  if (!stored) return d;
  const tabs = { ...d.tabs };
  POTENSI_CATEGORY_IDS.forEach((id) => {
    tabs[id] = { ...d.tabs[id], ...(stored.tabs?.[id] || {}) };
  });
  return {
    heroEyebrow: stored.heroEyebrow ?? d.heroEyebrow,
    heroTitle: stored.heroTitle ?? d.heroTitle,
    heroSubtitle: stored.heroSubtitle ?? d.heroSubtitle,
    emptyTitle: stored.emptyTitle ?? d.emptyTitle,
    emptyDescription: stored.emptyDescription ?? d.emptyDescription,
    tabs,
  };
}

export const DEFAULT_POTENSI_LANDING: PotensiLandingInfo = {
  isActive: true,
  autoSyncFromPotensiList: true,
  eyebrow: 'POTENSI UNGGULAN • DESA PANGAWAREN',
  title: 'Potensi Desa Pangawaren',
  subtitle: 'Pertanian & Biofarmaka, UMKM Kreatif, BUMDes & Pesona Alam Pedesaan',
  description:
    'Desa Pangawaren (luas 8,85 km², 10 RW / 30 RT, 5.867 jiwa dengan 67,94% penduduk usia produktif) memiliki beragam potensi unggulan di Kecamatan Karangpucung, Kabupaten Cilacap. Sektor pertanian pangan, hortikultura, dan biofarmaka (kapulaga, kunyit, jahe, pisang) menjadi penggerak utama ketahanan pangan warga.\n\nKekayaan tersebut diperkuat oleh geliat UMKM & ekonomi kreatif, kelembagaan BUMDes, serta harmoni alam dan budaya lokal yang terus dikembangkan melalui transformasi digital dan pemberdayaan masyarakat.',
  youtubeUrl: '',
  videoTitle: 'Pesona & Potensi Unggulan Desa Pangawaren',
  videoCaption:
    'Tonton langsung geliat pertanian, UMKM kreatif, BUMDes, dan keindahan alam pedesaan Desa Pangawaren.',
  videoPosterUrl: '/images/hero/hero-pangawaren-3-potensi.webp',
  operatingHours: 'Layanan Informasi & Kemitraan • Senin–Jumat 08:00–16:00 WIB',
  locationText: 'Desa Pangawaren, Kec. Karangpucung, Kab. Cilacap 53255',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Pangawaren+Karangpucung+Cilacap',
  whatsappContact: '',
  ticketInfo: '8,85 KM² • 10 RW / 30 RT • KEC. KARANGPUCUNG',
  highlights: [
    {
      id: 'hl-pertanian',
      title: 'Pertanian, Hortikultura & Biofarmaka',
      subtitle: 'Basis pangan serta komoditas hortikultura & biofarmaka unggulan wilayah Karangpucung.',
      icon: 'sprout',
    },
    {
      id: 'hl-umkm',
      title: 'UMKM & Industri Kreatif Warga',
      subtitle: 'Produk olahan pangan, kerajinan lokal, serta perdagangan di 10 RW / 30 RT.',
      icon: 'store',
    },
    {
      id: 'hl-bumdes-wisata',
      title: 'BUMDes, Wisata & Kearifan Lokal',
      subtitle: 'Penguatan ekonomi desa, pesona alam pedesaan, seni tradisi, dan gotong royong.',
      icon: 'landmark',
    },
  ],
  photos: [
    {
      id: 'photo-pertanian',
      url: '/images/hero/hero-pangawaren-3-potensi.webp',
      title: 'Pertanian & Ketahanan Pangan',
      tag: 'PERTANIAN',
      caption: 'Lahan pertanian, hortikultura, dan biofarmaka penopang utama ekonomi warga Desa Pangawaren.',
    },
    {
      id: 'photo-umkm',
      url: '/images/layanan/card_sentra_umkm.webp',
      title: 'UMKM & Ekonomi Kreatif',
      tag: 'UMKM KREATIF',
      caption: 'Ragam usaha mikro, kuliner khas, dan produk unggulan karya masyarakat Desa Pangawaren.',
    },
    {
      id: 'photo-alam-budaya',
      url: '/images/hero/hero-pangawaren-2-profil.webp',
      title: 'Pesona Alam & Budaya Desa',
      tag: 'ALAM & BUDAYA',
      caption: 'Suasana asri pedesaan, kearifan lokal, dan potensi wisata keluarga di Kecamatan Karangpucung.',
    },
  ],
};

export function mergePotensiLandingData(
  remote?: Partial<PotensiLandingInfo> | null
): PotensiLandingInfo {
  if (!remote) return DEFAULT_POTENSI_LANDING;
  return {
    ...DEFAULT_POTENSI_LANDING,
    ...remote,
    isActive: remote.isActive !== undefined ? Boolean(remote.isActive) : true,
    autoSyncFromPotensiList:
      remote.autoSyncFromPotensiList !== undefined
        ? Boolean(remote.autoSyncFromPotensiList)
        : true,
    highlights:
      Array.isArray(remote.highlights) && remote.highlights.length > 0
        ? remote.highlights
        : DEFAULT_POTENSI_LANDING.highlights,
    photos:
      Array.isArray(remote.photos) && remote.photos.length > 0
        ? remote.photos
        : DEFAULT_POTENSI_LANDING.photos,
  };
}
