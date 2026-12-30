'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, where, limit } from 'firebase/firestore';
import { ArrowRight, Star, Calendar, User, Camera, PlayCircle } from 'lucide-react';
import { News } from '@/lib/types';
import { formatDisplayDate } from './landing-utils';
import { EASE_LUXE, SPRING_TACTILE } from './motion-variants';
import { EyebrowPill, HairlineDivider, SpotlightCard } from './MicroMotion';
import { StrokeFillText, TrackingBlurText } from './TypographyEffects';

type NormalizedNewsItem = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  author: string;
  dateLabel: string;
  imageUrl: string;
  galleryUrls: string[];
  photoCount: number;
  isVideo: boolean;
  isPinned: boolean;
  searchBlob: string;
  sortDayMs: number;
  sortTieMs: number;
};

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=1200&auto=format&fit=crop';

const DEFAULT_NEWS_RAW: Array<Partial<News> & { id: string; category?: string }> = [
  {
    id: 'hero-jalan-poros',
    title: 'Pembangunan Jalan Poros Penghubung Antar Dusun Selesai Direalisasikan',
    subtitle:
      'Akses transportasi antar dusun kini semakin lancar dan aman, memacu pertumbuhan ekonomi komoditas pertanian serta mobilitas warga Desa Pangawaren.',
    category: 'INFRASTRUKTUR',
    author: 'Pemerintah Desa Pangawaren',
    date: '10 Desember 2026',
    isHeadline: true,
    imageUrl:
      'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=1200&auto=format&fit=crop',
    imageUrls: [
      'https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop',
    ],
  },
  {
    id: 'panen-organik',
    title: 'Panen Raya Padi Organik Meningkat Signifikan Musim Tanam Ini',
    subtitle:
      'Inovasi penerapan pupuk organik cair buatan kelompok tani lokal berhasil mendongkrak produktivitas lahan sawah Desa Pangawaren.',
    category: 'PERTANIAN',
    author: 'Tim Peliput Desa',
    date: '08 Desember 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'pelatihan-umkm',
    title: 'Pelatihan Literasi Digital & Etalase Online Bagi Usaha Mikro Warga',
    subtitle:
      'Pelaku UMKM dibekali keterampilan promosi dan katalog digital untuk memperluas jangkauan pasar produk khas desa.',
    category: 'EKONOMI',
    author: 'Kasi Kesejahteraan',
    date: '06 Desember 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'adminduk-keliling',
    title: 'Layanan Jemput Bola Administrasi Kependudukan Keliling Dusun',
    subtitle:
      'Perekaman KTP-el, pembaruan Kartu Keluarga, dan pendampingan surat mandiri dilayani langsung di tiap pos RW.',
    category: 'PELAYANAN',
    author: 'Sekretariat Desa',
    date: '04 Desember 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1200&auto=format&fit=crop',
  },
  {
    id: 'musrenbang-rkpdes',
    title: 'Musyawarah Perencanaan Pembangunan Desa Tetapkan Prioritas Warga',
    subtitle:
      'Seluruh ketua RT/RW, BPD, dan tokoh masyarakat menyepakati arah pembangunan infrastruktur serta pemberdayaan warga.',
    category: 'PELAYANAN',
    author: 'Pemerintah Desa Pangawaren',
    date: '01 Desember 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop',
  },
];

const CATEGORIES = ['SEMUA', 'INFRASTRUKTUR', 'PERTANIAN', 'EKONOMI', 'PELAYANAN'] as const;

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  INFRASTRUKTUR: [
    'jalan', 'jembatan', 'drainase', 'irigasi', 'pembangunan', 'rabat', 'beton',
    'talud', 'aspal', 'gorong', 'infrastruktur', 'gedung',
  ],
  PERTANIAN: [
    'tani', 'padi', 'panen', 'jagung', 'pupuk', 'sawah', 'pangan',
    'gapoktan', 'bibit', 'ternak', 'pertanian', 'kebun',
  ],
  EKONOMI: [
    'umkm', 'ekonomi', 'bumdes', 'pasar', 'usaha', 'dagang',
    'koperasi', 'wirausaha', 'produk', 'katalog',
  ],
  PELAYANAN: [
    'pelayanan', 'surat', 'adminduk', 'ktp', 'kk', 'blt', 'bansos',
    'posyandu', 'kesehatan', 'musrenbang', 'musdes', 'pemilihan', 'karnaval', 'warga',
  ],
};

function getTimestampMs(val: any): number {
  if (!val) return 0;
  if (typeof val?.toMillis === 'function') return val.toMillis();
  if (typeof val?.toDate === 'function') return val.toDate().getTime();
  if (typeof val?.seconds === 'number') return val.seconds * 1000;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'number') return val;
  return 0;
}

function parseNewsDateMs(rawDate: any): number {
  if (!rawDate) return 0;
  const ts = getTimestampMs(rawDate);
  if (ts > 0) return ts;
  if (typeof rawDate !== 'string') return 0;

  const raw = rawDate.trim();
  if (!raw) return 0;

  const monthsMap: Record<string, number> = {
    jan: 0, januari: 0, feb: 1, februari: 1, mar: 2, maret: 2, apr: 3, april: 3,
    mei: 4, jun: 5, juni: 5, jul: 6, juli: 6, agu: 7, agustus: 7,
    sep: 8, september: 8, okt: 9, oktober: 9, nop: 10, nov: 10, november: 10,
    des: 11, desember: 11,
  };

  const parts = raw.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let day: number | null = null;
  let month: number | null = null;
  let year: number | null = null;

  for (const p of parts) {
    if (/^\d{4}$/.test(p)) year = parseInt(p, 10);
    else if (/^\d{1,2}$/.test(p) && day === null) day = parseInt(p, 10);
    else if (monthsMap[p] !== undefined && month === null) month = monthsMap[p];
  }

  if (day !== null && month !== null && year !== null) {
    const d = new Date(year, month, day);
    if (!Number.isNaN(d.getTime())) return d.getTime();
  }

  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    return new Date(parseInt(isoMatch[1], 10), parseInt(isoMatch[2], 10) - 1, parseInt(isoMatch[3], 10)).getTime();
  }

  const dmyMatch = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmyMatch) {
    return new Date(parseInt(dmyMatch[3], 10), parseInt(dmyMatch[2], 10) - 1, parseInt(dmyMatch[1], 10)).getTime();
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
}

function inferCategory(rawCat: string | undefined, textBlob: string): string {
  if (rawCat && rawCat.trim()) return rawCat.trim().toUpperCase();
  const lower = textBlob.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return cat;
  }
  return 'WARTA DESA';
}

function optimizeImage(url: string, width = 1200): string {
  if (!url) return FALLBACK_IMAGE;
  if (url.includes('res.cloudinary.com') && !url.includes('/f_auto')) {
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

function normalizeNewsDoc(item: any, fallbackOffsetIdx = 0): NormalizedNewsItem {
  const gallery: string[] =
    Array.isArray(item.imageUrls) && item.imageUrls.length > 0
      ? item.imageUrls.filter(Boolean)
      : item.imageUrl
        ? [item.imageUrl]
        : [];

  const primaryRaw = gallery[0] || item.imageUrl || FALLBACK_IMAGE;
  const title = item.title || 'Kabar Desa Pangawaren';
  const subtitle =
    item.subtitle ||
    item.excerpt ||
    'Dokumentasi resmi kegiatan pembangunan, pemberdayaan, dan pelayanan masyarakat Pemerintah Desa Pangawaren.';
  const searchBlob = `${title} ${subtitle} ${item.content || ''} ${item.category || ''}`;
  const category = inferCategory(item.category, searchBlob);

  const createdMs = getTimestampMs(item.createdAt);
  const updatedMs = getTimestampMs(item.updatedAt);
  const parsedDateMs = parseNewsDateMs(item.date);

  const sortDayMs = parsedDateMs || createdMs || updatedMs || Date.now() - fallbackOffsetIdx * 86400000;
  const sortTieMs = createdMs || updatedMs || sortDayMs;

  const dateLabel =
    typeof item.date === 'string' && item.date.trim()
      ? formatDisplayDate(item.date)
      : formatDisplayDate(item.createdAt || item.updatedAt || new Date(sortDayMs));

  return {
    id: item.id,
    title,
    subtitle,
    category,
    author: item.author || 'Pemerintah Desa Pangawaren',
    dateLabel,
    imageUrl: optimizeImage(primaryRaw, 1200),
    galleryUrls: gallery.map((u) => optimizeImage(u, 400)),
    photoCount: gallery.length || 1,
    isVideo: item.mediaType === 'video' || Boolean(item.videoUrl),
    isPinned: Boolean(item.isHeadline || item.isPinned || item.featured),
    searchBlob: searchBlob.toLowerCase(),
    sortDayMs,
    sortTieMs,
  };
}

export function NewsSection() {
  const firestore = useFirestore();
  const [selectedCat, setSelectedCat] = useState<string>('SEMUA');

  const recentNewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'news'), orderBy('updatedAt', 'desc'), limit(24));
  }, [firestore]);

  const pinnedHeadlineQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'news'), where('isHeadline', '==', true), limit(2));
  }, [firestore]);

  const { data: remoteRecent, isLoading: isLoadingRecent } = useCollection<News>(recentNewsQuery, { realtime: true });
  const { data: remotePinned, isLoading: isLoadingPinned } = useCollection<News>(pinnedHeadlineQuery, { realtime: true });

  const allSortedItems = useMemo<NormalizedNewsItem[]>(() => {
    const hasRemote = (remoteRecent && remoteRecent.length > 0) || (remotePinned && remotePinned.length > 0);
    if (!hasRemote) {
      return [];
    }

    const mergedMap = new Map<string, any>();
    (remotePinned || []).forEach((docItem) => mergedMap.set(docItem.id, docItem));
    (remoteRecent || []).forEach((docItem) => {
      const existing = mergedMap.get(docItem.id);
      mergedMap.set(docItem.id, existing ? { ...docItem, ...existing } : docItem);
    });

    const normalized = Array.from(mergedMap.values()).map((item, idx) =>
      normalizeNewsDoc(item, idx)
    );

    normalized.sort((a, b) => {
      if (b.sortDayMs !== a.sortDayMs) return b.sortDayMs - a.sortDayMs;
      return b.sortTieMs - a.sortTieMs;
    });

    return normalized;
  }, [remoteRecent, remotePinned]);

  const { featuredItem, latestItems, totalFilteredCount } = useMemo(() => {
    const filtered =
      selectedCat === 'SEMUA'
        ? allSortedItems
        : allSortedItems.filter((item) => {
            if (item.category === selectedCat) return true;
            const kws = CATEGORY_KEYWORDS[selectedCat] || [selectedCat.toLowerCase()];
            return kws.some((kw) => item.searchBlob.includes(kw));
          });

    if (filtered.length === 0) {
      return { featuredItem: null, latestItems: [], totalFilteredCount: 0 };
    }

    const pinnedMatch = filtered.find((item) => item.isPinned);
    const primary = pinnedMatch || filtered[0];
    const others = filtered.filter((item) => item.id !== primary.id).slice(0, 5);

    return { featuredItem: primary, latestItems: others, totalFilteredCount: 1 + others.length };
  }, [allSortedItems, selectedCat]);

  const rightStackItems = latestItems.slice(0, 2);
  const bottomRowItems = latestItems.slice(2, 5);

  const featuredColSpanClass =
    rightStackItems.length === 0
      ? 'lg:col-span-12'
      : rightStackItems.length === 1
        ? 'lg:col-span-7'
        : 'lg:col-span-7 lg:row-span-2';

  const bottomCardColSpanClass =
    bottomRowItems.length === 1
      ? 'md:col-span-12 lg:col-span-12'
      : bottomRowItems.length === 2
        ? 'md:col-span-6 lg:col-span-6'
        : 'md:col-span-6 lg:col-span-4';

  if (!isLoadingRecent && !isLoadingPinned && allSortedItems.length === 0) {
    return null;
  }

  return (
    <section
      id="berita-desa"
      aria-label="Kabar Desa Pangawaren"
      className="bg-[#EFE7DA] dark:bg-[#162C5B] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
          <div className="space-y-3">
            <EyebrowPill>WARTA &amp; DOKUMENTASI DESA</EyebrowPill>
            <h2 className="font-sans font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6]">
              <StrokeFillText text="Kabar Desa" />
            </h2>
          </div>

          <div className="max-w-sm md:text-right space-y-2.5">
            <TrackingBlurText className="text-xs sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed">
              Sorotan utama berita yang ditandai serta rangkaian kabar terbaru pembangunan dan kegiatan warga Desa Pangawaren.
            </TrackingBlurText>
            <Link
              href="/BeritaDesa/"
              className="group valen-link-draw inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#0F2147] dark:text-[#F5EFE6] hover:text-[#1E40AF] dark:hover:text-[#DFC9A8] transition-colors"
            >
              <span>ARSIP SELURUH KABAR DESA</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <HairlineDivider />

        {/* Filter Kategori dengan Sliding Royal Blue Pill */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  data-sliding-pill-active={active ? 'true' : undefined}
                  onClick={() => setSelectedCat(cat)}
                  className={`relative px-4 h-9 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    active
                      ? 'text-[#F5EFE6] dark:text-[#0F2147] font-bold'
                      : 'border border-[#0F2147]/18 dark:border-white/20 text-[#0F2147]/80 dark:text-[#F5EFE6]/80 hover:border-[#1E40AF] hover:text-[#1E40AF] dark:hover:border-[#DFC9A8] dark:hover:text-[#DFC9A8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="valenNewsFilterPill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-full bg-[#1E40AF] dark:bg-[#F5EFE6] z-0"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#3B5075] dark:text-[#D2E4F4]">
            {featuredItem?.isPinned ? '1 SOROTAN UTAMA' : 'SOROTAN TERKINI'}
            {latestItems.length > 0 ? ` + ${latestItems.length} BERITA TERBARU` : ''}
          </span>
        </div>

        {!featuredItem ? (
          <div className="rounded-[24px] border border-[#0F2147]/12 dark:border-white/12 bg-[#FCF9F4] dark:bg-white/[0.04] p-10 text-center space-y-3">
            <p className="text-sm text-[#0F2147] dark:text-[#F5EFE6] font-medium">
              Belum ada kabar desa pada kategori <span className="text-[#1E40AF] dark:text-[#DFC9A8]">{selectedCat}</span>.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCat('SEMUA')}
              className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-[#0F2147] dark:bg-[#F5EFE6] text-[#F5EFE6] dark:text-[#0F2147] font-mono text-[10px] font-bold uppercase tracking-[0.16em] cursor-pointer hover:bg-[#1E40AF] transition-colors"
            >
              Tampilkan Semua Kabar Desa
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-2 md:grid-cols-12 lg:grid-cols-12 gap-2.5 sm:gap-5 lg:gap-6"
          >
            <AnimatePresence mode="popLayout">
              {/* Featured Headline Card */}
              <motion.div
                layout
                key={`featured-${featuredItem.id}`}
                initial={{ opacity: 0, y: 22, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.55, ease: EASE_LUXE }}
                className={`col-span-2 md:col-span-12 ${featuredColSpanClass}`}
              >
                <Link href={`/BeritaDesa/detail/?id=${featuredItem.id}`} className="group block h-full">
                  <SpotlightCard
                    data-dark-surface="true"
                    className={`h-full rounded-[22px] sm:rounded-[24px] overflow-hidden bg-[#0F2147] ${
                      featuredItem.isPinned
                        ? 'border-[#B4D2EA]/55 shadow-[0_24px_60px_rgba(15,33,71,0.32)]'
                        : 'border-[#B4D2EA]/25'
                    }`}
                  >
                    <div
                      data-dark-surface="true"
                      className="relative h-full min-h-[265px] sm:min-h-[500px] lg:min-h-[580px] flex flex-col justify-between overflow-hidden"
                    >
                      <Image
                        src={featuredItem.imageUrl}
                        alt={featuredItem.title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147] via-[#0F2147]/72 to-[#0F2147]/22 transition-opacity duration-300 group-hover:opacity-95" />

                      {/* Top Bar */}
                      <div className="relative z-10 p-5 sm:p-7 flex flex-wrap items-center justify-between gap-2.5">
                        {featuredItem.isPinned ? (
                          <span
                            data-light-btn="true"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[10px] font-bold uppercase tracking-[0.16em] shadow-lg"
                          >
                            <Star className="h-3 w-3 fill-[#0F2147] text-[#0F2147]" />
                            <span>BERITA DITANDAI • UTAMA</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F2147]/85 backdrop-blur-md border border-[#B4D2EA]/45 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#DFC9A8]">
                            <Star className="h-3 w-3 text-[#DFC9A8]" />
                            <span>SOROTAN TERBARU</span>
                          </span>
                        )}

                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5EFE6]">
                            {featuredItem.isVideo ? (
                              <>
                                <PlayCircle className="h-3 w-3 text-[#DFC9A8]" />
                                <span>VIDEO</span>
                              </>
                            ) : (
                              <>
                                <Camera className="h-3 w-3 text-[#DFC9A8]" />
                                <span>{featuredItem.photoCount} FOTO</span>
                              </>
                            )}
                          </span>
                          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFC9A8]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#DFC9A8]" />
                            PANGAWAREN
                          </span>
                        </div>
                      </div>

                      {/* Center Hover Pill */}
                      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                        <span
                          data-light-btn="true"
                          className="px-5 py-2.5 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[10px] font-bold uppercase tracking-[0.18em] shadow-[0_14px_34px_rgba(4,10,26,0.5)] opacity-0 scale-90 translate-y-2 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300"
                        >
                          BACA SOROTAN UTAMA →
                        </span>
                      </div>

                      {/* Bottom Content */}
                      <div className="relative z-10 p-6 sm:p-8 lg:p-9 space-y-4">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#DFC9A8]">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#B4D2EA]/18 border border-[#B4D2EA]/40 text-[#DFC9A8]">
                            {featuredItem.category}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[#F5EFE6]/90">
                            <Calendar className="h-3 w-3 text-[#DFC9A8]" />
                            {featuredItem.dateLabel}
                          </span>
                          <span className="hidden sm:inline text-white/30">•</span>
                          <span className="hidden sm:inline-flex items-center gap-1.5 text-[#D2E4F4] truncate max-w-[220px]">
                            <User className="h-3 w-3 text-[#DFC9A8] shrink-0" />
                            {featuredItem.author}
                          </span>
                        </div>

                        <h3 className="font-sans font-bold text-2xl sm:text-3xl lg:text-[34px] leading-[1.15] tracking-[-0.02em] text-[#F5EFE6] group-hover:text-[#DFC9A8] transition-colors line-clamp-3">
                          {featuredItem.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#D2E4F4] leading-relaxed line-clamp-2 sm:line-clamp-3 max-w-2xl">
                          {featuredItem.subtitle}
                        </p>

                        <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-4">
                          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5EFE6] group-hover:text-[#DFC9A8] transition-colors">
                            <span>BACA LIPUTAN LENGKAP</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
                          </span>

                          {featuredItem.galleryUrls.length > 1 && (
                            <div className="hidden sm:flex items-center gap-1.5">
                              {featuredItem.galleryUrls.slice(0, 3).map((thumb, tIdx) => (
                                <div
                                  key={`${featuredItem.id}-thumb-${tIdx}`}
                                  className="relative h-8 w-11 rounded-md overflow-hidden border border-white/25 bg-[#0F2147]"
                                >
                                  <Image src={thumb} alt="" fill sizes="48px" className="object-cover" />
                                </div>
                              ))}
                              {featuredItem.galleryUrls.length > 3 && (
                                <span className="px-2 h-8 rounded-md bg-white/12 border border-white/20 inline-flex items-center justify-center font-mono text-[9px] text-[#DFC9A8]">
                                  +{featuredItem.galleryUrls.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              </motion.div>

              {/* Right Stack Horizontal Splits */}
              {rightStackItems.map((item, idx) => {
                const orderNum = idx + 1;
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 20, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, delay: 0.06 * (idx + 1), ease: EASE_LUXE }}
                    className="md:col-span-6 lg:col-span-5"
                  >
                    <Link href={`/BeritaDesa/detail/?id=${item.id}`} className="group block h-full">
                      <SpotlightCard className="h-full rounded-[22px] bg-[#FCF9F4] dark:bg-white/[0.04] overflow-hidden">
                        <div className="h-full flex flex-col sm:flex-row lg:flex-row">
                          <div className="relative aspect-[16/10] sm:aspect-auto sm:w-[43%] min-h-[190px] sm:min-h-[250px] shrink-0 overflow-hidden bg-[#0F2147]">
                            <Image
                              src={item.imageUrl}
                              alt={item.title}
                              fill
                              sizes="(max-width: 1024px) 100vw, 25vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147]/75 via-transparent to-transparent" />
                            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#0F2147]/88 backdrop-blur-md border border-[#B4D2EA]/25 font-mono text-[9px] font-bold uppercase tracking-[0.15em] text-[#DFC9A8]">
                              TERBARU 0{orderNum}
                            </span>
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span
                                data-light-btn="true"
                                className="px-3.5 py-1.5 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[9px] font-bold uppercase tracking-[0.16em] shadow-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300"
                              >
                                BACA →
                              </span>
                            </div>
                          </div>

                          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3.5">
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#3B5075] dark:text-[#D2E4F4]">
                                <span className="text-[#1E40AF] dark:text-[#DFC9A8] truncate">{item.category}</span>
                                <span className="shrink-0">{item.dateLabel}</span>
                              </div>
                              <h3 className="font-sans font-semibold text-base sm:text-lg text-[#0F2147] dark:text-[#F5EFE6] group-hover:text-[#1E40AF] dark:group-hover:text-[#DFC9A8] transition-colors leading-snug line-clamp-2">
                                {item.title}
                              </h3>
                              <p className="text-xs text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed line-clamp-2">
                                {item.subtitle}
                              </p>
                            </div>
                            <div className="pt-3 border-t border-[#0F2147]/10 dark:border-white/10 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#0F2147]/80 dark:text-[#F5EFE6]/80 group-hover:text-[#1E40AF] dark:group-hover:text-[#DFC9A8] transition-colors">
                              <span className="truncate">{item.author}</span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                            </div>
                          </div>
                        </div>
                      </SpotlightCard>
                    </Link>
                  </motion.div>
                );
              })}

              {/* Bottom Row Cards */}
              {bottomRowItems.map((item, idx) => {
                const orderNum = idx + 3;
                const isWideHorizontal = bottomRowItems.length <= 2;

                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 20, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, delay: 0.06 * orderNum, ease: EASE_LUXE }}
                    className={bottomCardColSpanClass}
                  >
                    <Link href={`/BeritaDesa/detail/?id=${item.id}`} className="group block h-full">
                      <SpotlightCard className="h-full rounded-[22px] bg-[#FCF9F4] dark:bg-white/[0.04] overflow-hidden">
                        <div className={`h-full flex ${isWideHorizontal ? 'flex-col sm:flex-row' : 'flex-col'}`}>
                          <div
                            className={`relative overflow-hidden bg-[#0F2147] shrink-0 ${
                              isWideHorizontal
                                ? 'aspect-[16/10] sm:aspect-auto sm:w-[40%] min-h-[185px]'
                                : 'aspect-[16/10] w-full'
                            }`}
                          >
                            <Image
                              src={item.imageUrl}
                              alt={item.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147]/80 via-transparent to-transparent" />
                            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-[#0F2147]/88 backdrop-blur-md border border-[#B4D2EA]/25 font-mono text-[9px] font-bold uppercase tracking-[0.15em] text-[#DFC9A8]">
                              TERBARU 0{orderNum}
                            </span>
                            {item.photoCount > 1 && (
                              <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[9px] text-[#F5EFE6]">
                                <Camera className="h-2.5 w-2.5 text-[#DFC9A8]" />
                                {item.photoCount}
                              </span>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span
                                data-light-btn="true"
                                className="px-4 py-2 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[9px] font-bold uppercase tracking-[0.16em] shadow-lg opacity-0 scale-90 translate-y-1.5 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300"
                              >
                                BACA BERITA →
                              </span>
                            </div>
                          </div>

                          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#3B5075] dark:text-[#D2E4F4]">
                                <span className="text-[#1E40AF] dark:text-[#DFC9A8]">{item.category}</span>
                                <span>{item.dateLabel}</span>
                              </div>
                              <h3 className="font-sans font-semibold text-base sm:text-lg text-[#0F2147] dark:text-[#F5EFE6] group-hover:text-[#1E40AF] dark:group-hover:text-[#DFC9A8] transition-colors leading-snug line-clamp-2">
                                {item.title}
                              </h3>
                              <p className="text-xs text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed line-clamp-2">
                                {item.subtitle}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-[#0F2147]/10 dark:border-white/10 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-[#0F2147]/80 dark:text-[#F5EFE6]/80 group-hover:text-[#1E40AF] dark:group-hover:text-[#DFC9A8] transition-colors">
                              <span>BACA SELENGKAPNYA</span>
                              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                            </div>
                          </div>
                        </div>
                      </SpotlightCard>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {totalFilteredCount > 0 && (
          <div className="mt-6 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.15em] text-[#3B5075] dark:text-[#D2E4F4]/85">
            <span>
              MENAMPILKAN {totalFilteredCount} DARI {allSortedItems.length} KABAR DESA TERPUBLIKASI
            </span>
            <Link
              href="/BeritaDesa/"
              className="text-[#1E40AF] dark:text-[#DFC9A8] hover:text-[#0F2147] dark:hover:text-[#F5EFE6] transition-colors inline-flex items-center gap-1.5"
            >
              <span>LIHAT SEMUA DI HALAMAN BERITA</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
