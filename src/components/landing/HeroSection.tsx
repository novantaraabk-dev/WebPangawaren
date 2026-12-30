'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ChevronRight, Play } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { HeroSlide, HeroSliderInfo, PotensiLandingInfo } from '@/lib/types';
import { POTENSI_LANDING_DOC, mergePotensiLandingData } from '@/lib/potensi-desa-config';
import { useVillageIdentity } from '@/lib/village-identity';
import { computeLandingDemographics } from '@/lib/landing-stats-utils';
import { AnimatedCounter, MountSplitText, ScrollSplitText } from './MicroMotion';
import { EASE_LUXE } from './motion-variants';

const HeroAtmosphereCanvas = dynamic(
  () => import('./HeroAtmosphereCanvas').then((m) => m.HeroAtmosphereCanvas),
  { ssr: false }
);

const HERO_IMG_BERANDA = '/images/hero/hero-pangawaren-1-beranda.webp';
const HERO_IMG_PROFIL = '/images/hero/hero-pangawaren-2-profil.webp';
const HERO_IMG_POTENSI = '/images/hero/hero-pangawaren-3-potensi.webp';
const HERO_IMG_PELAYANAN = '/images/hero/hero-pangawaren-4-pelayanan.webp';

const LOCAL_WEBP_MAP: Record<string, string> = {
  '/images/hero-sawah-layansari.jpg': HERO_IMG_BERANDA,
  '/images/hero-sawah-layansari.webp': HERO_IMG_BERANDA,
  '/images/hero-profil-layansari.jpg': HERO_IMG_PROFIL,
  '/images/hero-profil-layansari.webp': HERO_IMG_PROFIL,
  '/images/bg-pengumuman-layansari.jpg': '/images/bg-pengumuman-layansari.webp',
  '/images/layanan/card_surat_mandiri.jpg': HERO_IMG_PELAYANAN,
  '/images/layanan/card_surat_mandiri.webp': HERO_IMG_PELAYANAN,
  '/images/layanan/card_standar_pelayanan.jpg': '/images/layanan/card_standar_pelayanan.webp',
  '/images/layanan/card_pajak_pbb.jpg': '/images/layanan/card_pajak_pbb.webp',
  '/images/layanan/card_statistik_data.jpg': '/images/layanan/card_statistik_data.webp',
  '/images/layanan/card_kabar_desa.jpg': '/images/layanan/card_kabar_desa.webp',
  '/images/layanan/card_aduan_aspirasi.jpg': '/images/layanan/card_aduan_aspirasi.webp',
  '/images/layanan/card_pengumuman_resmi.jpg': '/images/layanan/card_pengumuman_resmi.webp',
  '/images/layanan/card_sentra_umkm.jpg': '/images/layanan/card_sentra_umkm.webp',
  '/images/layanan/plate_statistik_layansari.jpg': '/images/layanan/plate_statistik_layansari.webp',
};

function optimizeHeroImageUrl(url: string): string {
  if (!url) return url;
  if (LOCAL_WEBP_MAP[url]) {
    return LOCAL_WEBP_MAP[url];
  }
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/') && !url.includes('f_auto')) {
    return url.replace('/image/upload/', '/image/upload/f_auto,q_auto:good,w_1600/');
  }
  return url;
}

export function HeroSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const containerRef = useRef<HTMLDivElement>(null);

  // Sinkronisasi langsung dengan dokumen yang disimpan oleh Admin Website (/admin/settings)
  const sliderRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'heroSlider');
  }, [firestore]);

  const legacyHeroRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'heroImage', 'default');
  }, [firestore]);

  const potensiRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, POTENSI_LANDING_DOC.collection, POTENSI_LANDING_DOC.id);
  }, [firestore]);

  const statsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'statistics');
  }, [firestore]);

  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: sliderData } = useDoc<HeroSliderInfo>(sliderRef, { suppressGlobalError: true });
  const { data: legacyHeroData } = useDoc<any>(legacyHeroRef, { suppressGlobalError: true });
  const { data: remotePotensi } = useDoc<PotensiLandingInfo>(potensiRef, { suppressGlobalError: true });
  const { data: statsDoc } = useDoc<any>(statsRef, { suppressGlobalError: true });
  const { data: profileDoc } = useDoc<Record<string, any>>(profileRef, {
    suppressGlobalError: true,
  });

  // Tunda mount gambar slide 2–4 & canvas dekoratif hingga user mulai scroll agar tidak berebut bandwidth dengan LCP
  const [mountSecondaryLayers, setMountSecondaryLayers] = useState(false);
  useEffect(() => {
    if (mountSecondaryLayers) return;
    const enable = () => setMountSecondaryLayers(true);
    window.addEventListener('scroll', enable, { passive: true, once: true });
    const timer = window.setTimeout(enable, 3200);
    return () => {
      window.removeEventListener('scroll', enable);
      window.clearTimeout(timer);
    };
  }, [mountSecondaryLayers]);

  const potensiData = useMemo(() => mergePotensiLandingData(remotePotensi), [remotePotensi]);
  const demo = useMemo(
    () => computeLandingDemographics(statsDoc, profileDoc),
    [statsDoc, profileDoc]
  );

  // Ekstrak 4 tahap visual Hero (1: Beranda/Sawah, 2: Profil Desa, 3: Potensi Desa, 4: Pelayanan)
  // Semua gambar dan teks dapat disesuaikan langsung dari /admin/settings (villageProfile/heroSlider)
  const { profilSlide, potensiSlide, pelayananSlide, stageImages } = useMemo(() => {
    const slides: HeroSlide[] = Array.isArray(sliderData?.slides) ? sliderData.slides : [];

    const matchedProfil =
      slides.find(
        (s) =>
          s?.actionUrl?.includes('profil-desa') ||
          s?.title?.toLowerCase().includes('profil') ||
          s?.tag?.toLowerCase().includes('sejarah')
      ) || slides[1];

    const matchedPotensi =
      slides.find(
        (s) =>
          s?.actionUrl?.includes('potensi-desa') ||
          s?.title?.toLowerCase().includes('potensi') ||
          s?.tag?.toLowerCase().includes('potensi')
      ) || slides[2];

    const matchedPelayanan =
      slides.find(
        (s) =>
          s?.actionUrl?.includes('layanan-surat') ||
          s?.actionUrl?.includes('pelayanan-desa') ||
          s?.title?.toLowerCase().includes('pelayanan') ||
          s?.tag?.toLowerCase().includes('pelayanan') ||
          s?.tag?.toLowerCase().includes('smart gov')
      ) || slides[3];

    const rawProfilImg = matchedProfil?.imageUrl || '';
    const isOldBorobudurFallback = rawProfilImg.includes('photo-1596402184320-417e7178b2cd');

    const profil: HeroSlide = {
      id: matchedProfil?.id || 'slide-profil-desa',
      tag: matchedProfil?.tag || `PROFIL DESA PANGAWAREN • ${demo.rwRtShortLabel}`,
      title: matchedProfil?.title || 'Mengenal Sejarah & Tata Kelola Desa',
      subtitle: matchedProfil?.subtitle || 'Kecamatan Karangpucung • Kabupaten Cilacap',
      description:
        matchedProfil?.description ||
        `Menelusuri sejarah wilayah seluas ${demo.areaKmLabel} km², visi misi pemerintahan, data ${demo.totalNum.toLocaleString('id-ID')} jiwa penduduk sistem desa, serta 39 ruas jalan desa yang terdata presisi.`,
      imageUrl: optimizeHeroImageUrl(
        rawProfilImg && !isOldBorobudurFallback ? rawProfilImg : HERO_IMG_PROFIL
      ),
      actionText: matchedProfil?.actionText || 'Buka Profil Desa',
      actionUrl: matchedProfil?.actionUrl || '/profil-desa/',
    };

    const rawPotensiImg = matchedPotensi?.imageUrl || '';
    const isLegacyPotensiImg =
      !rawPotensiImg ||
      rawPotensiImg.includes('hero-sawah-layansari') ||
      rawPotensiImg.includes('photo-1501785888041-af3ef285b470');
    const customPotensiPoster =
      potensiData.videoPosterUrl &&
      !potensiData.videoPosterUrl.includes('hero-sawah-layansari') &&
      !potensiData.videoPosterUrl.includes('hero-pangawaren-3-potensi') &&
      potensiData.videoPosterUrl.startsWith('http')
        ? potensiData.videoPosterUrl
        : '';

    const potensi: HeroSlide = {
      id: matchedPotensi?.id || 'slide-potensi-desa',
      tag: matchedPotensi?.tag || potensiData.eyebrow || 'POTENSI UNGGULAN • DESA PANGAWAREN',
      title: matchedPotensi?.title || potensiData.title || 'Potensi Desa Pangawaren',
      subtitle: matchedPotensi?.subtitle || potensiData.subtitle,
      description:
        matchedPotensi?.description ||
        'Keunggulan pertanian, hortikultura & biofarmaka, UMKM kreatif, kelembagaan BUMDes, serta pesona alam dan budaya lokal Desa Pangawaren.',
      imageUrl: optimizeHeroImageUrl(
        !isLegacyPotensiImg ? rawPotensiImg : customPotensiPoster || HERO_IMG_POTENSI
      ),
      actionText: matchedPotensi?.actionText || 'Jelajahi Potensi Desa',
      actionUrl: matchedPotensi?.actionUrl || '#potensi-desa',
    };

    const pelayanan: HeroSlide = {
      id: matchedPelayanan?.id || 'slide-pelayanan-desa',
      tag: matchedPelayanan?.tag || 'PEMERINTAH DESA PANGAWAREN • MADE TO SERVE',
      title: matchedPelayanan?.title || 'Pelayanan yang mendekatkan warga',
      subtitle: matchedPelayanan?.subtitle || 'Kantor Balai Desa & Pelayanan Terpadu',
      description:
        matchedPelayanan?.description ||
        'Perpaduan ketulusan gotong royong pedesaan dengan sistem informasi modern — melayani warga sekaligus memperkenalkan potensi unggulan Desa Pangawaren.',
      imageUrl: optimizeHeroImageUrl(
        matchedPelayanan?.imageUrl || HERO_IMG_PELAYANAN
      ),
      actionText: matchedPelayanan?.actionText || 'Ajukan Layanan Surat',
      actionUrl: matchedPelayanan?.actionUrl || '/layanan-surat/',
    };

    const rawSlide0 = slides[0]?.imageUrl || legacyHeroData?.imageUrl || '';
    const isOldSlide0 =
      !rawSlide0 ||
      rawSlide0.includes('photo-1500382017468-9049fed747ef') ||
      rawSlide0.startsWith('data:image/');
    const img0 = !isOldSlide0 ? optimizeHeroImageUrl(rawSlide0) : HERO_IMG_BERANDA;
    const img1 = profil.imageUrl;
    const img2 = potensi.imageUrl;
    const img3 = pelayanan.imageUrl;

    return {
      profilSlide: profil,
      potensiSlide: potensi,
      pelayananSlide: pelayanan,
      stageImages: { img0, img1, img2, img3 },
    };
  }, [sliderData, legacyHeroData, potensiData, demo]);

  // Raw scroll + damped spring inertia
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 105,
    damping: 26,
    mass: 0.45,
  });

  // Lapisan Visual Progresif (Beranda -> Profil Desa -> Potensi Desa -> Pelayanan Desa)
  const baseScale = useTransform(smoothProgress, [0, 1], [1.0, 1.1]);
  const layer1Opacity = useTransform(smoothProgress, [0.14, 0.32], [0, 1]);
  const layer1Scale = useTransform(smoothProgress, [0.14, 0.52], [1.06, 1.0]);
  const layer2Opacity = useTransform(smoothProgress, [0.39, 0.58], [0, 1]);
  const layer2Scale = useTransform(smoothProgress, [0.39, 0.78], [1.06, 1.0]);
  const layer3Opacity = useTransform(smoothProgress, [0.68, 0.84], [0, 1]);
  const layer3Scale = useTransform(smoothProgress, [0.68, 1.0], [1.06, 1.0]);

  const warmGlowOpacity = useTransform(smoothProgress, [0.55, 0.72, 1], [0.12, 0.85, 0.7]);
  const railScaleY = useTransform(smoothProgress, [0, 1], [0.06, 1]);

  // Beat 0: Centered Intro — GPU-composited only (tanpa animasi letter-spacing agar CLS = 0 & nol forced reflow)
  const prefersReducedMotion = useReducedMotion();

  const beat0Opacity = useTransform(smoothProgress, [0, 0.14, 0.21], [1, 0.9, 0]);
  const beat0Y = useTransform(smoothProgress, [0, 0.21], [0, -22]);
  const beat0TitleScale = useTransform(smoothProgress, [0, 0.2], [1, 1.04]);

  // Beat 1: Profil Desa Pangawaren
  const beat1Opacity = useTransform(smoothProgress, [0.19, 0.24, 0.38, 0.45], [0, 1, 1, 0]);
  const beat1Y = useTransform(smoothProgress, [0.19, 0.28, 0.45], [20, 0, -18]);

  // Beat 2: Potensi Desa Pangawaren
  const beat2Opacity = useTransform(smoothProgress, [0.42, 0.47, 0.6, 0.67], [0, 1, 1, 0]);
  const beat2Y = useTransform(smoothProgress, [0.42, 0.51, 0.67], [20, 0, -18]);

  // Beat 3: Lighting Breathing Beat
  const beat3BadgeOpacity = useTransform(smoothProgress, [0.66, 0.71, 0.76], [0, 0.85, 0]);

  // Beat 4: Final Hero Reveal
  const beat4Opacity = useTransform(smoothProgress, [0.74, 0.8, 1], [0, 1, 1]);
  const beat4Y = useTransform(smoothProgress, [0.74, 0.86], [24, 0]);

  // Stable Split Text line arrays untuk Slide 2, 3, dan 4 Hero
  const beat1Lines = useMemo(() => [profilSlide.title], [profilSlide.title]);
  const beat2Lines = useMemo(() => [potensiSlide.title], [potensiSlide.title]);
  const beat4Lines = useMemo(() => {
    const trimmed = pelayananSlide.title.trim();
    if (trimmed.toLowerCase() === 'pelayanan yang mendekatkan warga') {
      return ['Pelayanan yang', 'mendekatkan warga'];
    }
    return [trimmed];
  }, [pelayananSlide.title]);

  const stat1Y = useTransform(smoothProgress, [0.78, 0.89], [28, 0]);
  const stat2Y = useTransform(smoothProgress, [0.81, 0.92], [34, 0]);
  const stat3Y = useTransform(smoothProgress, [0.84, 0.95], [40, 0]);
  const stat1Op = useTransform(smoothProgress, [0.78, 0.89], [0, 1]);
  const stat2Op = useTransform(smoothProgress, [0.81, 0.92], [0, 1]);
  const stat3Op = useTransform(smoothProgress, [0.84, 0.95], [0, 1]);

  return (
    <section
      ref={containerRef}
      aria-label="Beranda Utama Desa Pangawaren"
      className="relative w-full max-w-none overflow-x-clip md:h-[300vh] bg-[#0F2147]"
    >
      {/* Sticky Full-Screen Stage */}
      <div className="relative md:sticky md:top-0 w-full min-h-[100svh] md:h-[100svh] overflow-hidden flex items-center">
        {/* 1. Background Visuals: Scroll-Scrubbed Layers (Beranda -> Profil Desa -> Potensi Desa) */}
        <motion.div style={{ scale: baseScale }} className="absolute inset-0 z-0">
          <Image
            src={stageImages.img0}
            alt={`Bentang Alam ${identity.sebutanDesa} ${identity.namaDesa}`}
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-center brightness-[0.64] contrast-[1.05]"
          />
        </motion.div>

        {mountSecondaryLayers && (
          <>
            <motion.div
              style={{ opacity: layer1Opacity, scale: layer1Scale }}
              className="hidden md:block absolute inset-0 z-0"
            >
              <Image
                src={stageImages.img1}
                alt={profilSlide.title}
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover object-center brightness-[0.54] contrast-[1.06]"
              />
            </motion.div>

            <motion.div
              style={{ opacity: layer2Opacity, scale: layer2Scale }}
              className="hidden md:block absolute inset-0 z-0"
            >
              <Image
                src={stageImages.img2}
                alt={potensiSlide.title}
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover object-center brightness-[0.54] contrast-[1.08]"
              />
            </motion.div>

            <motion.div
              style={{ opacity: layer3Opacity, scale: layer3Scale }}
              className="hidden md:block absolute inset-0 z-0"
            >
              <Image
                src={stageImages.img3}
                alt={pelayananSlide.title}
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover object-center brightness-[0.54] contrast-[1.06]"
              />
            </motion.div>
          </>
        )}

        {/* 2. Warm Brass Lighting Bloom + Three.js Atmospheric Motes */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: warmGlowOpacity }}
          className="absolute inset-0 z-[1] pointer-events-none"
        >
          <div
            className="w-full h-full"
            style={{
              background:
                'radial-gradient(ellipse 62% 46% at 54% 38%, rgba(230, 190, 118, 0.30) 0%, rgba(223, 201, 168, 0.10) 45%, transparent 75%)',
            }}
          />
        </motion.div>

        {mountSecondaryLayers && <HeroAtmosphereCanvas />}

        {/* Architectural Dark Forest Gradient Framing */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[3] pointer-events-none bg-gradient-to-b from-[#0F2147]/65 via-[#0F2147]/25 to-[#0F2147]/95"
        />

        {/* Vertical Scroll Progress Rail di kanan layar (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col items-center gap-2.5 absolute right-7 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
        >
          <span className="font-mono text-[9px] tracking-[0.2em] text-[#DFC9A8]">01</span>
          <div className="w-[2px] h-24 rounded-full bg-white/15 overflow-hidden">
            <motion.div
              style={{ scaleY: railScaleY }}
              className="w-full h-full bg-[#DFC9A8] origin-top"
            />
          </div>
          <span className="font-mono text-[9px] tracking-[0.2em] text-white/50">04</span>
        </div>

        {/* ─── DESKTOP 5-BEAT CHOREOGRAPHY (md+) ─── */}
        <div className="hidden md:block relative z-10 w-full h-full max-w-[1360px] mx-auto px-8 lg:px-12">
          {/* BEAT 0: Centered Intro — GPU-only Entrance (CLS 0) */}
          <motion.div
            style={{ opacity: beat0Opacity, y: beat0Y }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6"
          >
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE_LUXE }}
              className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] uppercase text-[#DFC9A8] mb-4 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#DFC9A8]" />
              {identity.sebutanDesa} {identity.namaDesa} • KODE {identity.kodeDesa || '33.01.12.2002'}
            </motion.span>
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.05, ease: EASE_LUXE }}
              style={{ scale: beat0TitleScale }}
              className="font-sans font-bold text-5xl lg:text-[66px] tracking-[-0.02em] text-[#F6EFE4] leading-[1.06] will-change-transform"
            >
              <span className="block whitespace-nowrap">Gulir untuk menelusuri</span>
              <span className="block whitespace-nowrap">wajah Desa Pangawaren</span>
            </motion.h1>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.12, ease: EASE_LUXE }}
              className="mt-5 text-sm lg:text-[15px] tracking-[0.01em] text-[#F6EFE4]/85 leading-relaxed will-change-transform"
            >
              <span className="block whitespace-nowrap">
                Layanan surat digital, profil desa, dan data desa terpadu
              </span>
              <span className="block whitespace-nowrap">
                dalam satu portal resmi Pemerintah Desa Pangawaren.
              </span>
            </motion.p>
          </motion.div>

          {/* BEAT 1: Slide Profil Desa Pangawaren */}
          <motion.div
            style={{ opacity: beat1Opacity, y: beat1Y }}
            className="absolute left-8 lg:left-12 bottom-20 max-w-xl pointer-events-none space-y-3"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#DFC9A8]">
              01 — {profilSlide.tag}
            </p>
            <h2 className="font-sans font-bold text-4xl lg:text-5xl tracking-[-0.025em] text-[#F6EFE4] leading-[1.08]">
              <ScrollSplitText
                lines={beat1Lines}
                progress={smoothProgress}
                enterRange={[0.2, 0.3]}
                exitRange={[0.37, 0.44]}
              />
            </h2>
            <p className="text-sm text-[#F6EFE4]/85 leading-relaxed">
              {profilSlide.description}
            </p>
            <div className="pt-2 flex items-center gap-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#DFC9A8]">
              <span>{demo.rwRtShortLabel.replace('/', '&')}</span>
              <span>•</span>
              <span>39 JALAN DESA • BPS 2025</span>
            </div>
          </motion.div>

          {/* BEAT 2: Slide Potensi Desa Pangawaren */}
          <motion.div
            style={{ opacity: beat2Opacity, y: beat2Y }}
            className="absolute left-8 lg:left-12 bottom-20 max-w-xl pointer-events-none space-y-3"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#DFC9A8]">
              02 — {potensiSlide.tag}
            </p>
            <h2 className="font-sans font-bold text-4xl lg:text-5xl tracking-[-0.025em] text-[#F6EFE4] leading-[1.08]">
              <ScrollSplitText
                lines={beat2Lines}
                progress={smoothProgress}
                enterRange={[0.43, 0.53]}
                exitRange={[0.59, 0.66]}
              />
            </h2>
            <p className="text-sm text-[#F6EFE4]/85 leading-relaxed">
              {potensiSlide.description}
            </p>
            <div className="pt-2 flex items-center gap-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#DFC9A8]">
              <span>PERTANIAN &amp; BIOFARMAKA</span>
              <span>•</span>
              <span>UMKM KREATIF</span>
              <span>•</span>
              <span>BUMDES &amp; ALAM DESA</span>
            </div>
          </motion.div>

          {/* BEAT 3: Lighting Breathing Beat */}
          <motion.div
            style={{ opacity: beat3BadgeOpacity }}
            className="absolute left-8 lg:left-12 bottom-16 pointer-events-none"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#DFC9A8]/90">
              • MENYATUKAN PELAYANAN, PROFIL &amp; POTENSI DESA
            </span>
          </motion.div>

          {/* BEAT 4: Final Hero Reveal + Dual CTAs + 3 Staggered Counter Cards */}
          <motion.div
            style={{ opacity: beat4Opacity, y: beat4Y }}
            className="absolute inset-x-8 lg:inset-x-12 bottom-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <div className="max-w-xl space-y-4">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#DFC9A8]">
                <span className="w-6 h-px bg-[#DFC9A8]" />
                <span>{pelayananSlide.tag}</span>
              </div>
              <h2 className="font-sans font-bold text-4xl lg:text-[58px] tracking-[-0.03em] text-[#F6EFE4] leading-[1.04]">
                <ScrollSplitText
                  lines={beat4Lines}
                  progress={smoothProgress}
                  enterRange={[0.75, 0.87]}
                />
              </h2>
              <p className="text-sm text-[#F6EFE4]/85 leading-relaxed max-w-md">
                {pelayananSlide.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/layanan-surat/"
                  className="group inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#F6EFE4] hover:bg-[#DFC9A8] text-[#0F2147] font-semibold text-xs uppercase tracking-[0.14em] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.5)]"
                >
                  <span>Ajukan Layanan Surat</span>
                  <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <a
                  href="#potensi-desa"
                  className="group inline-flex items-center gap-2.5 h-12 px-4 rounded-full text-[#F6EFE4] hover:text-[#DFC9A8] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  <span className="h-9 w-9 rounded-full bg-white/10 group-hover:bg-[#DFC9A8]/20 border border-white/25 group-hover:border-[#DFC9A8] flex items-center justify-center transition-all duration-300 group-hover:scale-105">
                    <Play className="h-3 w-3 fill-current ml-0.5" />
                  </span>
                  <span>Jelajahi Potensi Desa</span>
                </a>
              </div>
            </div>

            {/* 3 Staggered Counter Stat Pills */}
            <div className="flex flex-wrap items-center gap-3">
              <motion.div
                style={{ opacity: stat1Op, y: stat1Y }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#0F2147]/78 backdrop-blur-md border border-white/15"
              >
                <span className="h-8 w-8 rounded-lg bg-[#DFC9A8]/18 border border-[#DFC9A8]/40 font-mono text-[10px] font-bold text-[#DFC9A8] flex items-center justify-center">
                  {demo.shortPopBadge}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#F6EFE4] leading-tight">
                    <AnimatedCounter target={demo.totalNum} suffix=" Jiwa" />
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#B4D2EA]">
                    PENDUDUK SISTEM DESA
                  </p>
                </div>
              </motion.div>

              <motion.div
                style={{ opacity: stat2Op, y: stat2Y }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#0F2147]/78 backdrop-blur-md border border-white/15"
              >
                <span className="h-8 w-8 rounded-lg bg-[#DFC9A8]/18 border border-[#DFC9A8]/40 font-mono text-[10px] font-bold text-[#DFC9A8] flex items-center justify-center">
                  {demo.shortAreaBadge}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#F6EFE4] leading-tight">
                    <AnimatedCounter target={demo.areaKmNum} decimals={2} suffix=" km²" />
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#B4D2EA]">
                    {demo.rwRtShortLabel.replace('/', '&')}
                  </p>
                </div>
              </motion.div>

              <motion.div
                style={{ opacity: stat3Op, y: stat3Y }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#0F2147]/78 backdrop-blur-md border border-white/15"
              >
                <span className="h-8 w-8 rounded-lg bg-[#DFC9A8]/18 border border-[#DFC9A8]/40 font-mono text-[10px] font-bold text-[#DFC9A8] flex items-center justify-center">
                  39+
                </span>
                <div>
                  <p className="text-sm font-bold text-[#F6EFE4] leading-tight">
                    <AnimatedCounter target={39} suffix=" Ruas" />
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#B4D2EA]">
                    JALAN DESA &amp; 1 KAB.
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* ─── MOBILE ENTRANCE CHOREOGRAPHY (< md) ─── */}
        <div className="md:hidden relative z-10 w-full px-4 pt-24 pb-24 flex flex-col justify-end min-h-[100svh] space-y-4">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_LUXE }}
            className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#DFC9A8]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#DFC9A8]" />
            DESA PANGAWAREN • KODE {identity.kodeDesa || '33.01.12.2002'}
          </motion.span>
          <h1 className="font-sans font-bold text-[32px] tracking-[-0.03em] text-[#F6EFE4] leading-[1.08]">
            <MountSplitText text={pelayananSlide.title} delayBase={0.1} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: EASE_LUXE }}
            className="text-xs text-[#F6EFE4]/85 leading-relaxed"
          >
            Layanan surat digital, profil desa, dan data desa terpadu dalam satu portal resmi Pemerintah Desa Pangawaren.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: EASE_LUXE }}
            className="grid grid-cols-2 gap-2.5 pt-1"
          >
            <Link
              href="/layanan-surat/"
              className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-full bg-[#F6EFE4] text-[#0F2147] font-semibold text-[11px] uppercase tracking-[0.1em] active:scale-95 transition-transform"
            >
              <span>Ajukan Surat</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href="#potensi-desa"
              className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-full border border-white/25 bg-white/[0.05] text-[#F6EFE4] text-[11px] font-semibold uppercase tracking-[0.08em] active:scale-95 transition-transform"
            >
              Potensi Desa
            </a>
          </motion.div>
          <div className="grid grid-cols-3 gap-2 pt-3">
            <div className="p-2.5 rounded-xl bg-[#0F2147]/78 backdrop-blur-md border border-white/12 text-center">
              <p className="text-xs font-bold text-[#F6EFE4]">
                <AnimatedCounter target={demo.totalNum} />
              </p>
              <p className="font-mono text-[8px] uppercase text-[#B4D2EA] mt-0.5">JIWA</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0F2147]/78 backdrop-blur-md border border-white/12 text-center">
              <p className="text-xs font-bold text-[#F6EFE4]">
                <AnimatedCounter target={demo.areaKmNum} decimals={2} suffix=" km²" />
              </p>
              <p className="font-mono text-[8px] uppercase text-[#B4D2EA] mt-0.5">{demo.rwRtShortLabel}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0F2147]/78 backdrop-blur-md border border-white/12 text-center">
              <p className="text-xs font-bold text-[#F6EFE4]">
                <AnimatedCounter target={39} suffix="+ Ruas" />
              </p>
              <p className="font-mono text-[8px] uppercase text-[#B4D2EA] mt-0.5">JALAN DESA</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
