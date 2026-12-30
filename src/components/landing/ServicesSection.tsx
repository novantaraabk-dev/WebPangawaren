'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { EASE_LUXE, SPRING_TACTILE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, HairlineDivider, SpotlightCard } from './MicroMotion';
import {
  BlurInText,
  MaskRevealText,
  MorphingWord,
  ScrambleDecodeText,
  TrackingBlurText,
} from './TypographyEffects';

const PHILOSOPHY_CARDS = [
  {
    eyebrow: '01 — PELAYANAN MANDIRI',
    title: 'Administrasi',
    desc: 'Pengajuan surat pengantar KTP, domisili, SKU, hingga SKCK dilakukan daring tanpa antre panjang di balai desa.',
    footer: 'GRATIS RP 0 • AKSES 24 JAM',
    href: '/layanan-surat/',
  },
  {
    eyebrow: '02 — TRANSPARANSI DATA',
    title: 'Keterbukaan',
    desc: 'Pengecekan SPPT PBB-P2 berbasis NOP, publikasi statistik resmi desa, serta keterbukaan APBDes bagi seluruh warga.',
    footer: 'MASTER DHKP • DATA TERBUKA',
    href: '#pbb-section',
  },
  {
    eyebrow: '03 — EKONOMI & WARGA',
    title: 'Pemberdayaan',
    desc: 'Penguatan potensi pertanian pangan, etalase UMKM lokal warga, serta kanal aspirasi transparan di seluruh wilayah Desa Pangawaren.',
    footer: 'INFRASTRUKTUR • UMKM LOKAL',
    href: '/profil-desa/',
  },
];

const CURATED_PLATES = [
  {
    num: '01',
    plate: 'PLATE 01',
    title: 'Surat Mandiri',
    subtitle: 'Layanan Administrasi Online 24 Jam',
    shortDesc: 'Pengajuan surat keterangan & pengantar resmi secara online.',
    composition: 'Kanal: Portal Mandiri 24/7  |  Biaya: Gratis Rp 0  |  Output: Register Nomor Resmi',
    imageUrl: '/images/layanan/card_surat_mandiri.webp',
    href: '/layanan-surat/',
    hotspotX: '24%',
    hotspotY: '48%',
  },
  {
    num: '02',
    plate: 'PLATE 02',
    title: 'Cek Pajak PBB-P2',
    subtitle: 'Sinkronisasi Master DHKP Desa',
    shortDesc: 'Periksa rincian ketetapan & status pelunasan berbasis 18 digit NOP.',
    composition: 'Basis: 18 Digit NOP SPPT  |  Data: Bumi & Bangunan  |  Layanan: Konfirmasi WA',
    imageUrl: '/images/layanan/card_statistik_data.webp',
    href: '#pbb-section',
    hotspotX: '44%',
    hotspotY: '44%',
  },
  {
    num: '03',
    plate: 'PLATE 03',
    title: 'Statistik Desa',
    subtitle: 'Data Kependudukan & Wilayah Terpadu',
    shortDesc: 'Data resmi demografi, pendidikan, kesehatan, SDGs & indeks perkembangan desa.',
    composition: 'Desa: Pangawaren  |  Kec: Karangpucung  |  Kab: Cilacap (33.01.12.2002)',
    imageUrl: '/images/layanan/plate_statistik_layansari.webp',
    href: '/statistik/',
    hotspotX: '34%',
    hotspotY: '52%',
  },
  {
    num: '04',
    plate: 'PLATE 04',
    title: 'Infrastruktur Jalan',
    subtitle: 'Jaringan Jalan Desa & Akses Dusun',
    shortDesc: 'Inventarisasi panjang, perkerasan & kondisi jaringan jalan di Desa Pangawaren.',
    composition: 'Peta: Wilayah & Jalan Desa  |  Akses: Antar Dusun  |  Update: Berkala',
    imageUrl:
      'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1600&q=85',
    href: '/profil-desa/?tab=jalan-desa',
    hotspotX: '54%',
    hotspotY: '46%',
  },
  {
    num: '05',
    plate: 'PLATE 05',
    title: 'Sentra UMKM',
    subtitle: 'Hasil Pertanian & Produk Kreatif Warga',
    shortDesc: 'Beras organik, kopi sangrai, dan olahan kreatif asli warga Desa Pangawaren.',
    composition: 'Komoditas: Pangan & Olahan  |  Produk: Lokal Pangawaren  |  Akses: Direct WhatsApp',
    imageUrl: '/images/layanan/card_sentra_umkm.webp',
    href: '/umkm-dan-industri-kreatif/',
    hotspotX: '38%',
    hotspotY: '50%',
  },
];

export function ServicesPhilosophySection() {
  return (
    <section
      id="layanan-desa"
      aria-label="Filosofi Pelayanan Desa Pangawaren"
      className="relative bg-[#F5EFE6] dark:bg-[#0F2147] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-24 overflow-hidden scroll-mt-20"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-64 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 75% at 50% 100%, rgba(180, 210, 234, 0.22) 0%, transparent 75%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <EyebrowPill>FILOSOFI PELAYANAN DESA</EyebrowPill>
          <Link
            href="/tata-kelola-desa/"
            className="group valen-link-draw inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#0F2147] dark:text-[#F5EFE6]/85 hover:text-[#1E40AF] dark:hover:text-[#DFC9A8] transition-colors"
          >
            <span>PENDEKATAN TATA KELOLA KAMI</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <HairlineDivider className="mb-10" />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5 lg:gap-6">
          {PHILOSOPHY_CARDS.map((card, idx) => {
            const isAnchor = card.href.startsWith('#');
            const isThirdMobile = idx === 2;
            const inner = (
              <SpotlightCard className="h-full p-4 sm:p-8 min-h-0 sm:min-h-[270px]">
                <div className="group h-full flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#1E40AF] dark:text-[#DFC9A8] mb-2 sm:mb-3 truncate">
                      <ScrambleDecodeText text={card.eyebrow} durationMs={640 + idx * 110} />
                    </p>
                    <h3 className="font-sans font-semibold text-lg sm:text-[28px] tracking-[-0.02em] text-[#0F2147] dark:text-[#F5EFE6] mb-1.5 sm:mb-3">
                      <MaskRevealText delay={idx * 0.08}>{card.title}</MaskRevealText>
                    </h3>
                    <BlurInText
                      delay={0.14 + idx * 0.08}
                      className="text-[11px] sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed line-clamp-3 sm:line-clamp-none"
                    >
                      {card.desc}
                    </BlurInText>
                  </div>
                  <div className="pt-3 sm:pt-6 mt-3 sm:mt-6 border-t border-[#0F2147]/10 dark:border-white/[0.08] group-hover:border-[#1E40AF]/30 dark:group-hover:border-[#B4D2EA]/35 transition-colors flex items-center justify-between gap-2">
                    <span className="font-mono text-[8.5px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#3B5075] dark:text-[#D2E4F4] group-hover:text-[#0F2147] dark:group-hover:text-[#F5EFE6] transition-colors truncate">
                      {card.footer}
                    </span>
                    <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E40AF] dark:text-[#DFC9A8] shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </div>
                </div>
              </SpotlightCard>
            );

            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.6, delay: idx * 0.09, ease: EASE_LUXE }}
                className={isThirdMobile ? 'col-span-2 md:col-span-1' : undefined}
              >
                {isAnchor ? (
                  <a href={card.href} className="block h-full">
                    {inner}
                  </a>
                ) : (
                  <Link href={card.href} className="block h-full">
                    {inner}
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServicesShowcaseSection() {
  const [activePlateIdx, setActivePlateIdx] = useState(2);
  const currentPlate = CURATED_PLATES[activePlateIdx] || CURATED_PLATES[0];

  return (
    <section
      data-dark-surface="true"
      aria-label="Etalase Layanan dan Potensi Pilihan Desa Pangawaren"
      className="relative w-full min-h-[450px] sm:min-h-[690px] overflow-hidden border-y border-white/10 bg-[#0F2147] flex flex-col justify-between"
    >
      {/* Crossfading Full-Bleed Stage Photo */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={currentPlate.imageUrl}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: EASE_LUXE }}
            className="absolute inset-0"
          >
            <Image
              src={currentPlate.imageUrl}
              alt={currentPlate.title}
              fill
              sizes="100vw"
              className="object-cover object-center brightness-[0.55] contrast-[1.06]"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F2147]/85 via-[#0F2147]/30 to-[#0F2147]/95" />
      </div>

      {/* Top Header Row */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12 pt-14 sm:pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <EyebrowPill className="bg-[#0F2147]/65 backdrop-blur-sm border-[#B4D2EA]/40 text-[#DFC9A8]">
              LAYANAN &amp; POTENSI PILIHAN
            </EyebrowPill>
            <h2 className="font-sans font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-[#F5EFE6]">
              <MaskRevealText>Dirancang untuk</MaskRevealText>{' '}
              <MorphingWord words={['Warga', 'Kemudahan', 'Transparansi', 'Kemajuan']} />
            </h2>
          </div>

          <div className="max-w-sm md:text-right space-y-2.5">
            <TrackingBlurText className="text-xs sm:text-sm text-[#D2E4F4] leading-relaxed">
              Klik salah satu dari lima kartu di bawah untuk meninjau layanan unggulan &amp; data wilayah Desa Pangawaren secara langsung.
            </TrackingBlurText>
            <Link
              href="/pelayanan-desa/"
              className="group valen-link-draw inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5EFE6] hover:text-[#DFC9A8] transition-colors"
            >
              <span>JELAJAHI ARSIP LAYANAN</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* Dynamic Spring-Moving Floating Hotspot Pill */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] flex-1 min-h-[16px] md:min-h-[140px] px-4 sm:px-8 lg:px-12">
        <motion.div
          animate={{
            left: currentPlate.hotspotX,
            top: currentPlate.hotspotY,
          }}
          transition={{ type: 'spring', stiffness: 190, damping: 24, mass: 0.8 }}
          className="hidden md:inline-flex absolute -translate-y-1/2 items-center gap-3 px-4 py-2 rounded-full bg-[#0F2147]/72 backdrop-blur-xl border border-[#B4D2EA]/35 shadow-[0_14px_34px_rgba(4,10,26,0.5)]"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#DFC9A8] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#DFC9A8]" />
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentPlate.plate}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE_LUXE }}
              className="flex items-center gap-2.5 text-xs"
            >
              <span data-accent="royal" className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#B4D2EA]">
                {currentPlate.plate}
              </span>
              <span className="h-3 w-px bg-white/25" />
              <span className="font-semibold uppercase tracking-wider text-[#F5EFE6]">
                {currentPlate.title}
              </span>
              <span className="text-[#D2E4F4] italic">{currentPlate.subtitle}</span>
            </motion.div>
          </AnimatePresence>

          {currentPlate.href.startsWith('#') ? (
            <a
              href={currentPlate.href}
              data-light-btn="true"
              className="ml-1 px-2.5 py-0.5 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-[#1E40AF] hover:text-[#F5EFE6] transition-colors"
            >
              BUKA →
            </a>
          ) : (
            <Link
              href={currentPlate.href}
              data-light-btn="true"
              className="ml-1 px-2.5 py-0.5 rounded-full bg-[#F5EFE6] text-[#0F2147] font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-[#1E40AF] hover:text-[#F5EFE6] transition-colors"
            >
              BUKA →
            </Link>
          )}
        </motion.div>
      </div>

      {/* Bottom 5-Card Selector Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:px-12 pb-10 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-white/15 text-[10px] font-mono uppercase tracking-[0.14em] text-[#D2E4F4] min-h-[28px]">
          <div className="flex items-center gap-2 overflow-hidden">
            <strong data-accent="royal" className="text-[#DFC9A8] shrink-0">KOMPOSISI AKTIF:</strong>
            <AnimatePresence mode="wait">
              <motion.span
                key={currentPlate.num}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE_LUXE }}
                className="text-[#F5EFE6]/90 truncate"
              >
                <ScrambleDecodeText
                  key={currentPlate.num}
                  text={currentPlate.composition}
                  triggerOnMount
                  durationMs={460}
                />
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="shrink-0">5 LAYANAN TERKURASI</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {CURATED_PLATES.map((plate, idx) => {
            const isActive = idx === activePlateIdx;
            const isFifthMobile = idx === 4;
            return (
              <button
                key={plate.num}
                type="button"
                onClick={() => setActivePlateIdx(idx)}
                className={`group relative text-left p-3 sm:p-4 rounded-2xl bg-[#0F2147]/80 hover:bg-[#162C5B]/92 border border-[#B4D2EA]/20 backdrop-blur-md transition-colors duration-300 cursor-pointer ${isFifthMobile ? 'col-span-2 sm:col-span-1' : ''
                  }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="valenActivePlateBorder"
                    transition={SPRING_TACTILE}
                    className="absolute inset-0 rounded-2xl border-[1.5px] border-[#DFC9A8] bg-[#B4D2EA]/[0.08] shadow-[0_12px_32px_-10px_rgba(180,210,234,0.35)] pointer-events-none"
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
                  <span data-accent="royal" className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#B4D2EA]">
                    <span
                      className={`w-2 h-2 rounded-full transition-colors ${isActive
                          ? 'bg-[#DFC9A8]'
                          : 'border border-white/40 group-hover:border-[#DFC9A8]'
                        }`}
                    />
                    {plate.num}
                  </span>

                  {isActive ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      className="h-4 w-4 rounded-full bg-[#DFC9A8] text-[#0F2147] flex items-center justify-center"
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </motion.span>
                  ) : (
                    <span className="font-mono text-[9px] uppercase tracking-wider text-white/55 group-hover:text-[#DFC9A8] group-hover:translate-x-0.5 transition-all">
                      LIHAT
                    </span>
                  )}
                </div>

                <p className="relative z-10 text-xs sm:text-sm font-semibold text-[#F5EFE6] truncate">
                  {plate.title}
                </p>
                <p className="relative z-10 text-[11px] text-[#D2E4F4] line-clamp-2 mt-1 leading-snug">
                  {plate.shortDesc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServicesSection() {
  return (
    <>
      <ServicesPhilosophySection />
      <ServicesShowcaseSection />
    </>
  );
}
