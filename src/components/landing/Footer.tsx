'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { FooterLogoItem, FooterLogosInfo, SocialLinksInfo } from '@/lib/types';
import { useVillageIdentity } from '@/lib/village-identity';
import { VisitorCounter } from './VisitorCounter';
import { EyebrowPill } from './MicroMotion';

const DEFAULT_FACEBOOK_URL = '';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/pemdespangawaren';
const DEFAULT_TIKTOK_URL = 'https://www.tiktok.com/@pemdes.pangawaren';
const DEFAULT_YOUTUBE_URL = '';

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.82.94 1.93 1.63 3.16 2.01v3.74c-1.39-.02-2.77-.42-3.95-1.16-.72-.45-1.36-1.02-1.87-1.7v7.66c0 1.25-.26 2.47-.79 3.6-1.06 2.22-3.15 3.8-5.6 4.21-1.35.23-2.74.15-4.05-.24-2.26-.67-4.14-2.31-5.11-4.47-.6-1.34-.84-2.82-.7-4.29.28-2.9 2.06-5.46 4.81-6.42 1.27-.45 2.64-.5 3.94-.16v3.83c-.8-.28-1.68-.28-2.47.01-1.33.49-2.28 1.77-2.39 3.18-.12 1.63.89 3.16 2.46 3.51.68.15 1.39.11 2.05-.12.98-.35 1.72-1.19 1.92-2.2.06-.31.08-.63.08-.94V0h.02z" />
    </svg>
  );
}

function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V6.65c0-1.05.29-1.73 1.76-1.73Z" />
    </svg>
  );
}

function YouTubeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function PartnerLogoMarquee({ items }: { items: FooterLogoItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const repeatedItems = useMemo(() => {
    const valid = items.filter((item) => Boolean(item?.url));
    if (valid.length === 0) return [];
    const repeatPerHalf = Math.max(2, Math.ceil(8 / valid.length));
    const half: FooterLogoItem[] = [];
    for (let i = 0; i < repeatPerHalf; i++) half.push(...valid);
    return [...half, ...half];
  }, [items]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || repeatedItems.length === 0) return;

    let rafId = 0;
    let carry = 0;
    let isInView = true;
    const speedPxPerFrame = 0.55;

    const step = () => {
      if (!isInView || document.hidden) {
        rafId = 0;
        return;
      }
      if (!pausedRef.current && !isHovered) {
        carry += speedPxPerFrame;
        if (carry >= 1) {
          const delta = Math.floor(carry);
          carry -= delta;
          el.scrollLeft += delta;
          const halfWidth = el.scrollWidth / 2;
          if (halfWidth > 0 && el.scrollLeft >= halfWidth) el.scrollLeft -= halfWidth;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    const start = () => {
      if (!rafId && isInView && !document.hidden) rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) start();
        else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    start();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [repeatedItems.length, isHovered]);

  const handleNudge = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    const halfWidth = el.scrollWidth / 2;
    const stepAmount = 240;
    if (direction === 'left') {
      if (el.scrollLeft <= stepAmount && halfWidth > 0) el.scrollLeft += halfWidth;
      el.scrollBy({ left: -stepAmount, behavior: 'smooth' });
    } else {
      if (halfWidth > 0 && el.scrollLeft + stepAmount >= halfWidth) el.scrollLeft -= halfWidth;
      el.scrollBy({ left: stepAmount, behavior: 'smooth' });
    }
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, 1800);
  };

  if (repeatedItems.length === 0) return null;

  return (
    <div className="mx-auto max-w-[1360px] mb-5 sm:mb-6">
      <div
        data-footer-card="true"
        className="relative rounded-[20px] sm:rounded-[24px] bg-[#162C5B] border border-[#B4D2EA]/25 px-3 sm:px-5 py-3.5 sm:py-4 flex items-center gap-2.5 sm:gap-4"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button
          type="button"
          onClick={() => handleNudge('left')}
          aria-label="Geser logo mitra ke kiri"
          className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-[#0F2147] hover:bg-[#B4D2EA] text-[#F5EFE6] hover:text-[#0F2147] border border-white/15 flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer shadow-sm active:scale-95"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <div className="relative flex-1 overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-12 z-10 bg-gradient-to-r from-[#162C5B] to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-12 z-10 bg-gradient-to-l from-[#162C5B] to-transparent" />

          <div
            ref={trackRef}
            onTouchStart={() => {
              pausedRef.current = true;
            }}
            onTouchEnd={() => {
              if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
              resumeTimerRef.current = setTimeout(() => {
                pausedRef.current = false;
              }, 1500);
            }}
            className="flex items-center gap-6 sm:gap-10 overflow-x-auto scrollbar-none no-scrollbar px-4 py-1"
          >
            {repeatedItems.map((logo, idx) => {
              const content = (
                <div className="relative h-10 w-28 sm:h-12 sm:w-32 shrink-0 flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.1] px-3 py-1.5 opacity-85 hover:opacity-100 hover:border-[#DFC9A8]/45 transition-all duration-200">
                  <Image src={logo.url} alt={logo.name || 'Logo Mitra'} fill sizes="128px" className="object-contain p-1.5" />
                </div>
              );
              if (logo.link) {
                return (
                  <a
                    key={`${logo.id || 'logo'}-${idx}`}
                    href={logo.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={logo.name || 'Kunjungi Mitra'}
                    className="shrink-0"
                  >
                    {content}
                  </a>
                );
              }
              return (
                <div key={`${logo.id || 'logo'}-${idx}`} title={logo.name || 'Mitra'} className="shrink-0">
                  {content}
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleNudge('right')}
          aria-label="Geser logo mitra ke kanan"
          className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-[#0F2147] hover:bg-[#B4D2EA] text-[#F5EFE6] hover:text-[#0F2147] border border-white/15 flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer shadow-sm active:scale-95"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
      </div>
    </div>
  );
}

export function Footer() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const footerRef = useRef<HTMLElement>(null);

  const footerLogosRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'footerLogos', 'default');
  }, [firestore]);
  const { data: footerLogosData } = useDoc<FooterLogosInfo>(footerLogosRef, {
    suppressGlobalError: true,
  });

  const socialLinksRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'socialLinks');
  }, [firestore]);
  const { data: socialLinksData } = useDoc<SocialLinksInfo>(socialLinksRef, {
    suppressGlobalError: true,
  });

  const hasSavedSocial = Boolean(socialLinksData);
  const igUrl = hasSavedSocial
    ? socialLinksData?.instagram?.trim() || ''
    : DEFAULT_INSTAGRAM_URL;
  const tiktokUrl = hasSavedSocial
    ? socialLinksData?.tiktok?.trim() || ''
    : DEFAULT_TIKTOK_URL;
  const fbUrl = hasSavedSocial
    ? socialLinksData?.facebook?.trim() || ''
    : DEFAULT_FACEBOOK_URL;
  const ytUrl = hasSavedSocial
    ? socialLinksData?.youtube?.trim() || ''
    : DEFAULT_YOUTUBE_URL;

  const socialItems = [
    {
      id: 'instagram',
      label: 'Instagram',
      url: igUrl,
      icon: InstagramIcon,
      badgeClass:
        'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-[0_6px_16px_-4px_rgba(221,42,123,0.55)]',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      url: tiktokUrl,
      icon: TikTokIcon,
      badgeClass:
        'bg-[#0B0F14] text-white border border-white/20 shadow-[0_6px_16px_-4px_rgba(0,0,0,0.65)]',
    },
    {
      id: 'facebook',
      label: 'Facebook',
      url: fbUrl,
      icon: FacebookIcon,
      badgeClass:
        'bg-[#1877F2] text-white shadow-[0_6px_16px_-4px_rgba(24,119,242,0.55)]',
    },
    {
      id: 'youtube',
      label: 'YouTube',
      url: ytUrl,
      icon: YouTubeIcon,
      badgeClass:
        'bg-[#FF0000] text-white shadow-[0_6px_16px_-4px_rgba(255,0,0,0.55)]',
    },
  ].filter((item) => Boolean(item.url));

  const villageName = (identity.namaDesa || 'PANGAWAREN').toUpperCase();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const smoothFooter = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const wordmarkY = useTransform(smoothFooter, [0.25, 1], [76, 6]);
  const wordmarkOpacity = useTransform(smoothFooter, [0.25, 0.95], [0.22, 1]);
  const glowOpacity = useTransform(smoothFooter, [0.35, 1], [0.08, 1]);
  const glowScale = useTransform(smoothFooter, [0.35, 1], [0.75, 1.05]);

  return (
    <footer
      id="footer-desa"
      data-dark-surface="true"
      ref={footerRef}
      className="relative z-20 isolate bg-[#0F2147] text-[#F5EFE6] pt-8 sm:pt-10 pb-28 md:pb-10 px-3.5 sm:px-8 lg:px-12"
    >
      {footerLogosData?.items && footerLogosData.items.length > 0 && (
        <PartnerLogoMarquee items={footerLogosData.items} />
      )}

      <div
        data-footer-card="true"
        className="relative mx-auto max-w-[1360px] rounded-[24px] sm:rounded-[28px] bg-[#162C5B] border border-[#B4D2EA]/25 overflow-hidden"
      >
        <div className="px-5 sm:px-10 lg:px-14 pt-8 sm:pt-14 pb-6 sm:pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-10 pb-8 sm:pb-12 border-b border-white/12">
            <div className="lg:col-span-5 space-y-4">
              <EyebrowPill className="bg-[#B4D2EA]/16 border-[#B4D2EA]/40 text-[#DFC9A8]">
                PEMERINTAH DESA • KODE {identity.kodeDesa || '33.01.12.2002'}
              </EyebrowPill>
              <p className="font-sans font-bold text-2xl sm:text-3xl tracking-[0.14em] uppercase text-[#F5EFE6]">
                {villageName}
              </p>
              <p className="text-xs sm:text-sm text-[#D2E4F4] leading-relaxed max-w-sm">
                Portal resmi pelayanan publik mandiri, keterbukaan informasi pemerintahan, dan etalase potensi warga Pemerintah {identity.sebutanDesa} {identity.namaDesa}, Kecamatan {identity.namaKecamatan}, Kabupaten {identity.namaKabupaten}.
              </p>
              <p className="text-xs text-[#B4D2EA]">
                {identity.alamatDesa || 'Desa Pangawaren, Kec. Karangpucung, Kab. Cilacap 53255'}
              </p>

              {socialItems.length > 0 && (
                <div className="flex flex-col items-start gap-2.5 pt-2" aria-label="Media Sosial Resmi Desa">
                  <p className="text-xs font-semibold tracking-wide text-[#F5EFE6]">
                    Ikuti Sosial Media Kami
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {socialItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.id}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${item.label} Resmi ${identity.sebutanDesa} ${identity.namaDesa}`}
                          title={item.label}
                          className={`group inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:scale-105 active:scale-95 ${item.badgeClass}`}
                        >
                          <Icon className="h-6 w-6" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#F5EFE6]">Layanan</p>
                  <ul className="space-y-2 text-xs text-[#D2E4F4]">
                    <li><Link href="/layanan-surat/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Layanan Surat</Link></li>
                    <li><Link href="/cek-pbb/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Cek PBB-P2</Link></li>
                    <li><Link href="/pengaduan/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Pengaduan</Link></li>
                    <li><Link href="/nomor-penting/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Kontak Siaga</Link></li>
                    <li><Link href="/bantuan/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Bantuan &amp; FAQ</Link></li>
                    <li><Link href="/pelayanan-desa/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Semua Layanan</Link></li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#F5EFE6]">Profil &amp; Data</p>
                  <ul className="space-y-2 text-xs text-[#D2E4F4]">
                    <li><Link href="/profil-desa/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Profil Desa</Link></li>
                    <li><Link href="/potensi-desa/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Potensi Desa</Link></li>
                    <li><Link href="/statistik/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Statistik Desa</Link></li>
                    <li><Link href="/BeritaDesa/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Warta Desa</Link></li>
                    <li><Link href="/pengumuman/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Pengumuman</Link></li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#F5EFE6]">Transparansi</p>
                  <ul className="space-y-2 text-xs text-[#D2E4F4]">
                    <li><Link href="/ppid/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">PPID &amp; KIP</Link></li>
                    <li><Link href="/unduhan/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Pusat Unduhan</Link></li>
                    <li><Link href="/tata-kelola-desa/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Tata Kelola</Link></li>
                    <li><Link href="/desa-anti-korupsi/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Anti Korupsi</Link></li>
                    <li><Link href="/umkm-dan-industri-kreatif/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Etalase UMKM</Link></li>
                    <li><Link href="/login/" className="valen-link-draw hover:text-[#DFC9A8] transition-colors">Portal Login</Link></li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#F5EFE6]">Kanal Resmi</p>
                  <ul className="space-y-2 text-xs text-[#D2E4F4]">
                    {socialItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="valen-link-draw hover:text-[#DFC9A8] transition-colors"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                    <li>
                      <a href={`mailto:${identity.emailDesa}`} className="valen-link-draw hover:text-[#DFC9A8] transition-colors">
                        Email Desa
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-start lg:justify-end pt-2">
                <VisitorCounter />
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#D2E4F4]">
            <p>© {new Date().getFullYear()} Pemerintah {identity.sebutanDesa} {identity.namaDesa}. Seluruh hak cipta dilindungi.</p>
            <p data-accent="royal" className="font-mono uppercase tracking-[0.14em] text-[#DFC9A8]">
              Kec. {identity.namaKecamatan} • Kab. {identity.namaKabupaten}
            </p>
          </div>
        </div>

        {/* Scroll-Linked Rising Warm Beige + Powder Blue Metallic Wordmark */}
        <div
          aria-hidden="true"
          className="relative w-full overflow-hidden select-none pt-3 pb-1 text-center pointer-events-none"
        >
          <motion.div
            style={{ opacity: glowOpacity, scale: glowScale }}
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none origin-bottom"
          >
            <div
              className="w-full h-full"
              style={{
                background:
                  'radial-gradient(ellipse 52% 95% at 50% 100%, rgba(180, 210, 234, 0.34) 0%, transparent 72%)',
              }}
            />
          </motion.div>
          <motion.p
            style={{ y: wordmarkY, opacity: wordmarkOpacity }}
            className="valen-gold-wordmark font-sans font-black uppercase tracking-[0.04em] leading-[0.82] text-[13vw] sm:text-[10.8vw] lg:text-[9.4rem]"
          >
            {villageName}
          </motion.p>
        </div>
      </div>
    </footer>
  );
}
