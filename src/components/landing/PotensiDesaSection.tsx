'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  MapPin,
  Clock,
  MessageCircle,
  Sprout,
  Store,
  Landmark,
  Compass,
  Leaf,
  Fish,
  Waves,
  Tent,
  Utensils,
  Sparkles,
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Youtube,
} from 'lucide-react';
import { collection, doc, limit, orderBy, query } from 'firebase/firestore';
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  PotensiDesa,
  PotensiLandingHighlightIcon,
  PotensiLandingInfo,
  PotensiLandingPhoto,
} from '@/lib/types';
import {
  DEFAULT_POTENSI_CONFIG,
  POTENSI_LANDING_DOC,
  PotensiCategoryId,
  mergePotensiLandingData,
} from '@/lib/potensi-desa-config';
import { stripHtmlToPlainText } from '@/lib/sanitize-rich-text';
import { getVideoEmbedUrl, getYouTubeThumbnailUrl } from '@/lib/video-utils';
import { normalizePhoneToWa, useVillageIdentity } from '@/lib/village-identity';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { SpotlightCard } from './MicroMotion';

function optimizeImg(url: string, width = 1200): string {
  if (!url) return url;
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/') && !url.includes('/f_auto')) {
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

function HighlightIcon({ icon }: { icon: PotensiLandingHighlightIcon }) {
  switch (icon) {
    case 'sprout':
      return <Sprout className="h-4 w-4 text-[#DFC9A8]" />;
    case 'store':
      return <Store className="h-4 w-4 text-[#DFC9A8]" />;
    case 'landmark':
      return <Landmark className="h-4 w-4 text-[#DFC9A8]" />;
    case 'compass':
      return <Compass className="h-4 w-4 text-[#DFC9A8]" />;
    case 'leaf':
      return <Leaf className="h-4 w-4 text-[#DFC9A8]" />;
    case 'fish':
      return <Fish className="h-4 w-4 text-[#DFC9A8]" />;
    case 'waves':
      return <Waves className="h-4 w-4 text-[#DFC9A8]" />;
    case 'tent':
      return <Tent className="h-4 w-4 text-[#DFC9A8]" />;
    case 'utensils':
      return <Utensils className="h-4 w-4 text-[#DFC9A8]" />;
    default:
      return <Sparkles className="h-4 w-4 text-[#DFC9A8]" />;
  }
}

export function PotensiDesaSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const landingRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, POTENSI_LANDING_DOC.collection, POTENSI_LANDING_DOC.id);
  }, [firestore]);

  const { data: remoteLanding, isLoading: isLoadingLanding } = useDoc<PotensiLandingInfo>(landingRef, {
    suppressGlobalError: true,
  });

  const data = useMemo(() => mergePotensiLandingData(remoteLanding), [remoteLanding]);

  // Ambil konten terbaru dari koleksi potensiDesa jika fitur sinkron otomatis aktif
  const potensiListQuery = useMemoFirebase(() => {
    if (!firestore || data.autoSyncFromPotensiList === false) return null;
    return query(collection(firestore, 'potensiDesa'), orderBy('createdAt', 'desc'), limit(6));
  }, [firestore, data.autoSyncFromPotensiList]);

  const { data: potensiItems, isLoading: isLoadingPotensi } = useCollection<PotensiDesa>(potensiListQuery, {
    suppressGlobalError: true,
  });

  const galleryPhotos: PotensiLandingPhoto[] = useMemo(() => {
    if (data.autoSyncFromPotensiList !== false && Array.isArray(potensiItems) && potensiItems.length > 0) {
      const fromList = potensiItems
        .filter((item) => Array.isArray(item.imageUrls) && item.imageUrls.length > 0 && item.imageUrls[0])
        .map((item) => {
          const catLabel =
            DEFAULT_POTENSI_CONFIG.tabs[item.category as PotensiCategoryId]?.label || 'POTENSI DESA';
          return {
            id: item.id,
            url: item.imageUrls[0],
            title: item.title,
            tag: catLabel.toUpperCase(),
            caption: item.subtitle || stripHtmlToPlainText(item.narrative || '').slice(0, 110),
          };
        });
      if (fromList.length > 0) return fromList;
    }
    return data.photos;
  }, [data.autoSyncFromPotensiList, data.photos, potensiItems]);

  const embedUrl = useMemo(() => getVideoEmbedUrl(data.youtubeUrl), [data.youtubeUrl]);
  const ytThumb = useMemo(() => getYouTubeThumbnailUrl(data.youtubeUrl, 'hqdefault'), [data.youtubeUrl]);
  const posterUrl = useMemo(() => {
    if (data.videoPosterUrl && data.videoPosterUrl.trim()) {
      return optimizeImg(data.videoPosterUrl.trim(), 1600);
    }
    if (ytThumb) return ytThumb;
    return optimizeImg(
      galleryPhotos[0]?.url || '/images/hero-sawah-layansari.webp',
      1600
    );
  }, [data.videoPosterUrl, ytThumb, galleryPhotos]);

  const paragraphs = useMemo(() => {
    return (data.description || '')
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [data.description]);

  const waDigits = useMemo(() => {
    const raw = data.whatsappContact?.trim() || identity.whatsappSiaga || '';
    return normalizePhoneToWa(raw).replace(/[^0-9]/g, '');
  }, [data.whatsappContact, identity.whatsappSiaga]);

  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Halo Pemerintah Desa ${identity.namaDesa}, saya ingin menanyakan informasi / kemitraan terkait Potensi Desa ${identity.namaDesa}.`
      )}`
    : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % galleryPhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, galleryPhotos.length]);

  if (!data.isActive) return null;
  if (!isLoadingLanding && !isLoadingPotensi && !remoteLanding && (!potensiItems || potensiItems.length === 0)) {
    return null;
  }

  const getPhotoSpanClass = (idx: number, total: number): string => {
    if (total === 1) return 'md:col-span-12 lg:col-span-12';
    if (total === 2) return 'md:col-span-6 lg:col-span-6';
    if (total === 3) {
      if (idx === 0) return 'md:col-span-12 lg:col-span-5';
      if (idx === 1) return 'md:col-span-6 lg:col-span-4';
      return 'md:col-span-6 lg:col-span-3';
    }
    if (total === 4) return 'md:col-span-6 lg:col-span-3';
    if (idx === 0) return 'md:col-span-12 lg:col-span-5';
    if (idx === 1) return 'md:col-span-6 lg:col-span-4';
    if (idx === 2) return 'md:col-span-6 lg:col-span-3';
    const rem = total - 3;
    if (rem === 1) return 'md:col-span-12 lg:col-span-12';
    if (rem === 2) return 'md:col-span-6 lg:col-span-6';
    return 'md:col-span-6 lg:col-span-4';
  };

  return (
    <section
      id="potensi-desa"
      aria-label={`${data.title} — ${identity.sebutanDesa} ${identity.namaDesa}`}
      className="relative bg-[#F5EFE6] dark:bg-[#0F2147] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-24 scroll-mt-20"
    >
      {/* Anchor kompatibilitas untuk bookmark lama #desa-wisata */}
      <span id="desa-wisata" className="sr-only" aria-hidden="true" />

      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="relative z-10 rounded-[2.5rem] border border-[#0F2147]/12 dark:border-[#B4D2EA]/20 bg-[#FCF9F4] dark:bg-[#162C5B] p-6 sm:p-10 lg:p-12 shadow-[0_25px_60px_rgba(15,33,71,0.06)] overflow-hidden">
          {/* Soft Corner Glow */}
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#B4D2EA]/25 blur-3xl pointer-events-none"
          />

          {/* Header Seksi */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#0F2147]/10 dark:border-white/10">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E4EFF8] border border-[#1E40AF]/20 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#1E40AF]">
                <Sparkles className="h-3.5 w-3.5" />
                {data.eyebrow}
              </span>
              <h2 className="font-display font-black text-3xl sm:text-4xl tracking-tight text-[#0F2147] dark:text-[#F5EFE6]">
                {data.title}
              </h2>
            </div>

            <div className="max-w-md md:text-right space-y-1.5">
              <p className="text-sm text-[#3B5075] dark:text-[#D2E4F4] font-medium leading-relaxed">
                {data.subtitle}
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1E40AF] dark:text-[#DFC9A8]">
                {data.ticketInfo || '8,85 KM² • 10 RW / 30 RT • KEC. KARANGPUCUNG'}
              </p>
            </div>
          </div>

          {/* BENTO GRID UTAMA */}
          <div className="relative z-10 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* KARTU KIRI: JUDUL, REDAKSI LENGKAP & 3 PILAR POTENSI */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.55, ease: EASE_LUXE }}
              className="lg:col-span-5 flex"
            >
              <div className="w-full rounded-[2rem] bg-[#F5EFE6] dark:bg-[#0F2147]/70 border border-[#0F2147]/10 dark:border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#1E40AF] dark:text-[#DFC9A8]">
                    <span className="w-5 h-0.5 bg-[#1E40AF] dark:bg-[#DFC9A8]" />
                    <span>Profil Potensi Unggulan Desa</span>
                  </div>

                  <h3 className="font-display font-bold text-2xl leading-snug text-[#0F2147] dark:text-[#F5EFE6]">
                    {data.title} — {identity.sebutanDesa} {identity.namaDesa}
                  </h3>

                  <div className="space-y-3 text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed">
                    {paragraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <div className="pt-2 grid grid-cols-3 sm:grid-cols-1 gap-2 sm:gap-2.5">
                    {data.highlights.slice(0, 3).map((hl) => (
                      <div
                        key={hl.id}
                        className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-1.5 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-[#FCF9F4] dark:bg-white/[0.06] border border-[#0F2147]/10 dark:border-white/12 hover:border-[#1E40AF]/30 transition-colors"
                      >
                        <span className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-[#0F2147] text-[#DFC9A8] flex items-center justify-center shrink-0 sm:mt-0.5">
                          <HighlightIcon icon={hl.icon} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] sm:text-sm font-bold text-[#0F2147] dark:text-[#F5EFE6] leading-tight">
                            {hl.title}
                          </p>
                          <p className="hidden sm:block text-xs text-[#3B5075] dark:text-[#D2E4F4] leading-snug mt-0.5">
                            {hl.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#0F2147]/10 dark:border-white/10 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#3B5075] dark:text-[#D2E4F4]">
                    <div className="flex items-start gap-2">
                      <Clock className="h-4 w-4 text-[#1E40AF] dark:text-[#DFC9A8] shrink-0 mt-0.5" />
                      <span>{data.operatingHours}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-[#1E40AF] dark:text-[#DFC9A8] shrink-0 mt-0.5" />
                      <span>{data.locationText}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href="/potensi-desa/"
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-bold text-xs uppercase tracking-wider transition-all active:scale-[0.98]"
                    >
                      <span>Jelajahi Potensi Desa</span>
                      <ExternalLink className="h-3 w-3 opacity-85" />
                    </Link>
                    {data.mapsUrl && (
                      <a
                        href={data.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#FCF9F4] hover:bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/20 font-bold text-xs uppercase tracking-wider transition-all active:scale-[0.98]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#1E40AF]" />
                        <span>Rute Lokasi</span>
                      </a>
                    )}
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 text-[#1E40AF] font-bold text-xs uppercase tracking-wider transition-all active:scale-[0.98]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Info &amp; Kemitraan</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* KARTU KANAN: VIDEO YOUTUBE / SOROTAN VISUAL POTENSI DESA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_LUXE }}
              className="lg:col-span-7 flex"
            >
              <div
                data-dark-surface="true"
                className="w-full rounded-[2rem] border border-[#0F2147]/15 dark:border-[#B4D2EA]/25 bg-[#0F2147] overflow-hidden shadow-[0_24px_60px_rgba(15,33,71,0.18)] flex flex-col"
              >
                <div className="relative flex-1 min-h-[300px] sm:min-h-[420px] lg:min-h-[460px] w-full bg-[#0B1938] overflow-hidden">
                  {isPlayingVideo && embedUrl ? (
                    <div className="absolute inset-0">
                      <iframe
                        src={`${embedUrl}?autoplay=1&rel=0`}
                        title={data.videoTitle || data.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                      <button
                        type="button"
                        onClick={() => setIsPlayingVideo(false)}
                        aria-label="Tutup pemutar video"
                        className="absolute top-3 right-3 z-20 h-9 w-9 rounded-full bg-[#0F2147]/85 hover:bg-[#DFC9A8] text-[#F6EFE4] hover:text-[#0F2147] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="group relative w-full h-full min-h-[300px] sm:min-h-[420px] lg:min-h-[460px]">
                      <Image
                        src={posterUrl}
                        alt={data.videoTitle || data.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1938] via-[#0F2147]/35 to-[#0F2147]/30" />

                      <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-6 flex flex-wrap items-center justify-between gap-2 z-10">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#DFC9A8] text-[#0F2147] font-mono text-[10px] font-bold uppercase tracking-[0.16em] shadow-lg">
                          <Youtube className="h-3.5 w-3.5" />
                          <span>{embedUrl ? 'VIDEO UTAMA • YOUTUBE' : 'SOROTAN POTENSI DESA'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2147]/75 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F6EFE4]">
                          <Camera className="h-3 w-3 text-[#DFC9A8]" />
                          <span>{galleryPhotos.length} DOKUMENTASI FOTO</span>
                        </span>
                      </div>

                      <div className="absolute inset-0 flex items-center justify-center z-10">
                        {embedUrl ? (
                          <button
                            type="button"
                            onClick={() => setIsPlayingVideo(true)}
                            className="group/play relative flex items-center justify-center cursor-pointer"
                            aria-label={`Putar video ${data.videoTitle || data.title}`}
                          >
                            <span className="absolute h-24 w-24 rounded-full bg-[#DFC9A8]/25 animate-ping" />
                            <span className="relative h-20 w-20 rounded-full bg-[#F6EFE4] group-hover/play:bg-[#DFC9A8] text-[#0F2147] flex items-center justify-center shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover/play:scale-110">
                              <Play className="h-8 w-8 fill-current ml-1" />
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setLightboxIdx(0)}
                            data-light-btn="true"
                            className="px-5 py-2.5 rounded-full bg-[#F6EFE4] hover:bg-[#DFC9A8] text-[#0F2147] font-mono text-[10px] font-bold uppercase tracking-[0.16em] shadow-xl transition-all hover:scale-105 cursor-pointer"
                          >
                            LIHAT GALERI POTENSI →
                          </button>
                        )}
                      </div>

                      <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 z-10 space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DFC9A8]">
                          {embedUrl ? 'KLIK TOMBOL PUTAR UNTUK MENONTON' : 'KEUNGGULAN DESA PANGAWAREN'}
                        </p>
                        <h3 className="font-sans font-bold text-xl sm:text-2xl text-[#F6EFE4]">
                          {data.videoTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#D2E4F4] line-clamp-2 max-w-xl">
                          {data.videoCaption}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-5 sm:px-7 py-3.5 bg-[#0F2147]/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.15em] text-[#B4D2EA]">
                  <span>FOKUS: PERTANIAN • UMKM KREATIF • BUMDES &amp; ALAM</span>
                  {data.youtubeUrl ? (
                    <a
                      href={data.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#DFC9A8] hover:text-[#F6EFE4] transition-colors"
                    >
                      <span>BUKA DI YOUTUBE</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href="/potensi-desa/"
                      className="inline-flex items-center gap-1.5 text-[#DFC9A8] hover:text-[#F6EFE4] transition-colors"
                    >
                      <span>BUKA HALAMAN POTENSI</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* BARIS BAWAH BENTO: GALERI FOTO POTENSI DESA */}
          {galleryPhotos.length > 0 && (
            <div className="relative z-10 mt-6 grid grid-cols-2 md:grid-cols-12 gap-3 sm:gap-5">
              {galleryPhotos.map((photo, idx) => (
                <motion.div
                  key={photo.id || `photo-${idx}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ duration: 0.55, delay: idx * 0.07, ease: EASE_LUXE }}
                  className={getPhotoSpanClass(idx, galleryPhotos.length)}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group block w-full h-full text-left cursor-pointer"
                  >
                    <SpotlightCard
                      data-dark-surface="true"
                      className="h-full rounded-[22px] bg-[#0F2147] border-white/12 overflow-hidden"
                    >
                      <div className="relative h-[240px] sm:h-[265px] w-full overflow-hidden bg-[#0B1938]">
                        <Image
                          src={optimizeImg(photo.url, 1000)}
                          alt={photo.title || `Foto ${data.title} ${idx + 1}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 35vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1938]/92 via-[#0F2147]/25 to-transparent" />

                        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#DFC9A8]">
                          {photo.tag || `POTENSI 0${idx + 1}`}
                        </span>

                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span
                            data-light-btn="true"
                            className="px-4 py-2 rounded-full bg-[#F6EFE4] text-[#0F2147] font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] shadow-lg opacity-0 scale-90 translate-y-1.5 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300"
                          >
                            PERBESAR FOTO
                          </span>
                        </div>

                        <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 space-y-1">
                          <h4 className="font-sans font-semibold text-sm sm:text-base text-[#F6EFE4] group-hover:text-[#DFC9A8] transition-colors line-clamp-1">
                            {photo.title}
                          </h4>
                          {photo.caption && (
                            <p className="text-[11px] text-[#D2E4F4]/85 line-clamp-2 leading-snug">
                              {photo.caption}
                            </p>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* LIGHTBOX MODAL PRATINJAU FOTO PENUH */}
      <AnimatePresence>
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-[#0F2147]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              data-dark-surface="true"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE_LUXE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-[24px] bg-[#0F2147] border border-[#DFC9A8]/40 overflow-hidden shadow-2xl"
            >
              <div className="relative aspect-[16/10] w-full bg-[#0B1938]">
                <Image
                  src={optimizeImg(galleryPhotos[lightboxIdx].url, 1600)}
                  alt={galleryPhotos[lightboxIdx].title}
                  fill
                  sizes="100vw"
                  className="object-contain"
                />

                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Tutup pratinjau foto"
                  className="absolute top-3.5 right-3.5 h-10 w-10 rounded-full bg-[#0F2147]/85 hover:bg-[#DFC9A8] text-[#F6EFE4] hover:text-[#0F2147] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>

                {galleryPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length
                        )
                      }
                      aria-label="Foto sebelumnya"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#0F2147]/80 hover:bg-[#DFC9A8] text-[#F6EFE4] hover:text-[#0F2147] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length)}
                      aria-label="Foto berikutnya"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#0F2147]/80 hover:bg-[#DFC9A8] text-[#F6EFE4] hover:text-[#0F2147] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFC9A8]">
                    {galleryPhotos[lightboxIdx].tag} • {lightboxIdx + 1} / {galleryPhotos.length}
                  </span>
                  <h4 className="font-sans font-bold text-lg text-[#F6EFE4] mt-0.5">
                    {galleryPhotos[lightboxIdx].title}
                  </h4>
                  {galleryPhotos[lightboxIdx].caption && (
                    <p className="text-xs text-[#B4D2EA] mt-1">
                      {galleryPhotos[lightboxIdx].caption}
                    </p>
                  )}
                </div>
                <Link
                  href="/potensi-desa/"
                  data-light-btn="true"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6EFE4] hover:bg-[#DFC9A8] text-[#0F2147] font-bold text-[11px] uppercase tracking-wider shrink-0 transition-colors"
                >
                  <span>Selengkapnya</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
