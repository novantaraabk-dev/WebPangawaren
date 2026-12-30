'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { doc } from 'firebase/firestore';
import { ArrowRight, ExternalLink, Film, Play, X, Youtube } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { getYouTubeThumbnailUrl, getYouTubeVideoId } from '@/lib/video-utils';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, HairlineDivider, SpotlightCard } from './MicroMotion';
import { SplitTextReveal, TrackingBlurText } from './TypographyEffects';

type VillageProfileVideoDoc = {
  youtubeVideoUrl?: string;
  videoTitle?: string;
  videoDescription?: string;
};

export function VideoProfilSection() {
  const firestore = useFirestore();
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [thumbFallback, setThumbFallback] = useState(false);

  const profileVideoRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profileVideoDoc } = useDoc<VillageProfileVideoDoc>(profileVideoRef, {
    suppressGlobalError: true,
  });

  const videoInfo = useMemo(() => {
    const rawUrl = profileVideoDoc?.youtubeVideoUrl?.trim() || '';
    const ytId = getYouTubeVideoId(rawUrl);
    if (!ytId) return null;
    return {
      rawUrl,
      ytId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`,
      maxResThumb:
        getYouTubeThumbnailUrl(rawUrl, 'maxresdefault') ||
        `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
      hqThumb:
        getYouTubeThumbnailUrl(rawUrl, 'hqdefault') ||
        `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      title: profileVideoDoc?.videoTitle?.trim() || 'Video Profil Resmi Desa Pangawaren',
      description:
        profileVideoDoc?.videoDescription?.trim() ||
        'Dokumentasi potensi alam, dinamika perdesaan, dan transformasi tata kelola Pemerintah Desa Pangawaren.',
    };
  }, [profileVideoDoc]);

  if (!videoInfo) {
    return null;
  }

  return (
    <section
      id="video-profil-desa"
      data-dark-surface="true"
      aria-label="Video Profil Resmi Desa Pangawaren"
      className="relative bg-[#0F2147] border-t border-[#B4D2EA]/20 py-12 sm:py-24 overflow-hidden scroll-mt-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="/images/hero-profil-layansari.webp"
          alt=""
          loading="lazy"
          className="w-full h-full object-cover object-center scale-105 brightness-[0.28] contrast-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F2147]/95 via-[#0F2147]/80 to-[#0F2147]/96" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(180, 210, 234, 0.14) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 sm:pb-6">
          <EyebrowPill className="bg-[#B4D2EA]/16 border-[#B4D2EA]/40 text-[#DFC9A8]">
            PROFIL AUDIOVISUAL • DESA PANGAWAREN
          </EyebrowPill>
          <Link
            href="/profil-desa/?tab=galeri"
            className="group valen-link-draw inline-flex items-center gap-2 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.16em] text-[#DFC9A8] hover:text-[#F5EFE6] transition-colors"
          >
            <span>BUKA GALERI PROFIL DESA</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <HairlineDivider className="mb-7 sm:mb-10 bg-white/15" />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-10">
          <div className="space-y-2.5 max-w-3xl">
            <h2 className="font-sans font-bold text-2xl sm:text-4xl lg:text-5xl tracking-[-0.025em] text-[#F5EFE6] leading-[1.08]">
              <SplitTextReveal text={videoInfo.title} />
            </h2>
            <TrackingBlurText className="text-xs sm:text-sm md:text-base text-[#D2E4F4] leading-relaxed">
              {videoInfo.description}
            </TrackingBlurText>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              data-light-btn="true"
              onClick={() => setIsPlayingVideo((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-[#F5EFE6] hover:bg-[#1E40AF] text-[#0F2147] hover:text-[#F5EFE6] font-sans font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
            >
              {isPlayingVideo ? (
                <>
                  <X className="h-3.5 w-3.5" />
                  <span>Tutup Video</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Putar Video</span>
                </>
              )}
            </button>
            <a
              href={videoInfo.rawUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-[#F5EFE6] border border-[#B4D2EA]/30 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
            >
              <Youtube className="h-3.5 w-3.5 text-[#DFC9A8]" />
              <span>YouTube</span>
              <ExternalLink className="h-3 w-3 opacity-75" />
            </a>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.65, ease: EASE_LUXE }}
          className="w-full"
        >
          <SpotlightCard className="w-full rounded-[24px] sm:rounded-[32px] border-[#B4D2EA]/35 bg-[#162C5B] overflow-hidden hover:translate-y-0 shadow-[0_28px_70px_-18px_rgba(4,10,26,0.72)]">
            <div className="relative w-full aspect-video bg-[#0B1836] overflow-hidden">
              {isPlayingVideo ? (
                <div className="absolute inset-0">
                  <iframe
                    src={videoInfo.embedUrl}
                    title={videoInfo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                  <button
                    type="button"
                    onClick={() => setIsPlayingVideo(false)}
                    aria-label="Tutup pemutar video profil desa"
                    className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 h-10 w-10 rounded-full bg-[#0F2147]/90 hover:bg-[#DFC9A8] text-[#F5EFE6] hover:text-[#0F2147] border border-white/20 flex items-center justify-center transition-colors cursor-pointer shadow-lg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsPlayingVideo(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setIsPlayingVideo(true);
                    }
                  }}
                  aria-label={`Putar ${videoInfo.title}`}
                  className="group/vid relative w-full h-full cursor-pointer"
                >
                  <img
                    src={thumbFallback ? videoInfo.hqThumb : videoInfo.maxResThumb}
                    onError={() => {
                      if (!thumbFallback) setThumbFallback(true);
                    }}
                    alt={videoInfo.title}
                    loading="lazy"
                    className={
                      thumbFallback
                        ? 'w-full h-full object-cover object-center scale-[1.16] transition-transform duration-700 ease-out group-hover/vid:scale-[1.2]'
                        : 'w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover/vid:scale-[1.03]'
                    }
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147]/90 via-[#0F2147]/22 to-[#0F2147]/35" />

                  <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-7 z-10 flex flex-wrap items-center justify-between gap-2">
                    <span
                      data-light-btn="true"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] shadow-lg"
                    >
                      <Youtube className="h-3.5 w-3.5" />
                      <span>Video Profil Resmi • YouTube</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5EFE6]">
                      <Film className="h-3 w-3 text-[#DFC9A8]" />
                      <span>HD • 16:9</span>
                    </span>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <span className="relative flex items-center justify-center">
                      <span className="absolute h-24 w-24 sm:h-32 sm:w-32 rounded-full bg-[#B4D2EA]/25 animate-ping" />
                      <span
                        data-light-btn="true"
                        className="relative h-16 w-16 sm:h-24 sm:w-24 rounded-full bg-[#F5EFE6] group-hover/vid:bg-[#1E40AF] text-[#0F2147] group-hover/vid:text-[#F5EFE6] flex items-center justify-center shadow-[0_20px_50px_rgba(4,10,26,0.65)] transition-all duration-300 group-hover/vid:scale-110"
                      >
                        <Play className="h-7 w-7 sm:h-10 sm:w-10 fill-current ml-1" />
                      </span>
                    </span>
                  </div>

                  <div className="absolute bottom-4 inset-x-4 sm:bottom-7 sm:inset-x-8 z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                    <div className="space-y-1 max-w-2xl">
                      <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#DFC9A8]">
                        KLIK TOMBOL PUTAR UNTUK MENONTON
                      </p>
                      <p className="font-sans font-bold text-base sm:text-2xl text-[#F5EFE6] leading-snug line-clamp-1">
                        {videoInfo.title}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 sm:px-8 py-4 bg-[#0F2147]/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[10.5px] sm:text-[11px] font-mono uppercase tracking-[0.14em] text-[#D2E4F4]">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DFC9A8]" />
                <span>DOKUMENTASI RESMI PEMERINTAH DESA PANGAWAREN</span>
              </span>
              <div className="flex items-center gap-4">
                <Link
                  href="/profil-desa/?tab=galeri"
                  className="inline-flex items-center gap-1.5 text-[#DFC9A8] hover:text-[#F5EFE6] transition-colors"
                >
                  <span>GALERI MEDIA</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <a
                  href={videoInfo.rawUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#D2E4F4] hover:text-[#F5EFE6] transition-colors"
                >
                  <span>BUKA DI YOUTUBE</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
