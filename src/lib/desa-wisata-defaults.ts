import { DesaWisataInfo } from './types';

export const DEFAULT_DESA_WISATA: DesaWisataInfo = {
  isActive: true,
  eyebrow: 'DESA WISATA PANGAWAREN • WISATA KELUARGA',
  title: 'Desa Wisata Pangawaren',
  subtitle: 'Oase Wisata Keluarga: Pemancingan, Wahana Bebek Air & Gazebo Tepi Kolam',
  description:
    'Desa Wisata Pangawaren merupakan destinasi wisata keluarga kebanggaan Desa Pangawaren, Kecamatan Karangpucung, Kabupaten Cilacap, yang memadukan kesejukan alam pedesaan dengan ruang rekreasi air yang ramah bagi semua usia.\n\nPengunjung dapat menikmati keseruan memancing ikan air tawar langsung di kolam yang tertata rapi, mengajak buah hati berkeliling kolam menggunakan wahana bebek air, hingga bersantai menikmati semilir angin sawah di deretan gazebo tepi kolam bersama keluarga besar maupun rombongan komunitas.',
  youtubeUrl: '',
  videoTitle: 'Pesona Wisata Keluarga Desa Wisata Pangawaren',
  videoCaption:
    'Tonton suasana langsung kolam pemancingan, wahana bebek air, dan gazebo santai di Desa Pangawaren.',
  videoPosterUrl:
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=85',
  operatingHours: 'Setiap Hari • 08:00 – 17:30 WIB',
  locationText: 'Desa Pangawaren, Kec. Karangpucung, Kab. Cilacap',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Pangawaren+Karangpucung+Cilacap',
  whatsappContact: '',
  ticketInfo: 'Ramah Keluarga • Area Parkir Luas',
  highlights: [
    {
      id: 'hl-pemancingan',
      title: 'Pemancingan Keluarga',
      subtitle: 'Kolam ikan air tawar tertata rapi, nyaman untuk pemancing pemula maupun hobi.',
      icon: 'fish',
    },
    {
      id: 'hl-bebek-air',
      title: 'Wahana Bebek Air',
      subtitle: 'Permainan perahu kayuh bebek air yang aman dan menyenangkan untuk anak & keluarga.',
      icon: 'waves',
    },
    {
      id: 'hl-gazebo',
      title: 'Gazebo Tepi Kolam',
      subtitle: 'Deretan saung & gazebo teduh untuk bersantai, berkumpul, dan bersantap bersama.',
      icon: 'tent',
    },
  ],
  photos: [
    {
      id: 'photo-pemancingan',
      url: 'https://images.unsplash.com/photo-1504472478235-9bc48ba4d60f?auto=format&fit=crop&w=1200&q=85',
      title: 'Area Kolam Pemancingan',
      tag: 'PEMANCINGAN',
      caption: 'Spot memancing teduh dengan suasana perairan yang tenang dan asri.',
    },
    {
      id: 'photo-bebek-air',
      url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85',
      title: 'Wahana Perahu Bebek Air',
      tag: 'BEBEK AIR',
      caption: 'Rekreasi perairan ramah anak untuk menikmati pemandangan kolam bersama keluarga.',
    },
    {
      id: 'photo-gazebo',
      url: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85',
      title: 'Deretan Gazebo Santai',
      tag: 'GAZEBO',
      caption: 'Gazebo tepi kolam dengan angin sepoi-sepoi khas pedesaan Desa Pangawaren.',
    },
  ],
};

export function mergeDesaWisataData(remote?: Partial<DesaWisataInfo> | null): DesaWisataInfo {
  if (!remote) return DEFAULT_DESA_WISATA;
  return {
    ...DEFAULT_DESA_WISATA,
    ...remote,
    isActive: remote.isActive !== undefined ? Boolean(remote.isActive) : true,
    highlights:
      Array.isArray(remote.highlights) && remote.highlights.length > 0
        ? remote.highlights
        : DEFAULT_DESA_WISATA.highlights,
    photos:
      Array.isArray(remote.photos) && remote.photos.length > 0
        ? remote.photos
        : DEFAULT_DESA_WISATA.photos,
  };
}
