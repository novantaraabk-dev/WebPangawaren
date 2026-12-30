'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { collection, orderBy, query } from 'firebase/firestore';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, UserCircle2 } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, HairlineDivider } from './MicroMotion';
import { SplitTextReveal, TrackingBlurText } from './TypographyEffects';

type OfficialItem = {
  id: string;
  name: string;
  position: string;
  imageUrl?: string;
  category: 'perangkat' | 'bpd' | 'rtrw' | 'linmas' | 'posyandu';
};

function getPerangkatRank(pos: string): number {
  const p = (pos || '').toLowerCase();
  if (p.includes('staf') || p.includes('staff')) return 5;
  if (p.includes('kepala desa') || p.includes('kades')) return 1;
  if (p.includes('sekretaris') || p.includes('sekdes')) return 2;
  if (p.includes('kasi') || p.includes('kaur')) return 3;
  if (p.includes('kadus') || p.includes('kepala dusun')) return 4;
  return 6;
}

export function KenaliKamiSection() {
  const firestore = useFirestore();
  const prefersReduced = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const manualPauseRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const officialsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'officials'), orderBy('name', 'asc'));
  }, [firestore]);

  const { data: officials, isLoading } = useCollection<OfficialItem>(officialsQuery, {
    suppressGlobalError: true,
  });

  const perangkatList = useMemo(() => {
    if (!officials) return [];
    return officials
      .filter((o) => o.category === 'perangkat')
      .sort((a, b) => getPerangkatRank(a.position) - getPerangkatRank(b.position));
  }, [officials]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || prefersReduced || perangkatList.length === 0) return;

    if (el.scrollLeft === 0 && el.scrollWidth > 0) {
      el.scrollLeft = el.scrollWidth / 2;
    }

    let rafId = 0;
    let carry = 0;
    let isInView = true;
    const speedPxPerFrame = 0.65;

    const step = () => {
      if (!isInView || document.hidden) {
        rafId = 0;
        return;
      }
      if (!isPaused && !manualPauseRef.current) {
        carry += speedPxPerFrame;
        if (carry >= 1) {
          const delta = Math.floor(carry);
          carry -= delta;
          el.scrollLeft -= delta;
          const halfWidth = el.scrollWidth / 2;
          if (halfWidth > 0 && el.scrollLeft <= 1) {
            el.scrollLeft += halfWidth;
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    const start = () => {
      if (!rafId && isInView && !document.hidden) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) {
          start();
        } else if (rafId) {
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
      } else {
        start();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    start();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [perangkatList.length, isPaused, prefersReduced]);

  const handleSlide = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;

    manualPauseRef.current = true;
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);

    const halfWidth = el.scrollWidth / 2;
    const stepAmount = 320;

    if (direction === 'left') {
      if (el.scrollLeft <= stepAmount && halfWidth > 0) {
        el.scrollLeft += halfWidth;
      }
      el.scrollBy({ left: -stepAmount, behavior: 'smooth' });
    } else {
      if (halfWidth > 0 && el.scrollLeft + stepAmount >= halfWidth * 1.85) {
        el.scrollLeft -= halfWidth;
      }
      el.scrollBy({ left: stepAmount, behavior: 'smooth' });
    }

    resumeTimerRef.current = setTimeout(() => {
      manualPauseRef.current = false;
      setIsPaused(false);
    }, 2200);
  };

  if (!isLoading && perangkatList.length === 0) {
    return null;
  }

  return (
    <section
      id="kenali-kami"
      aria-label="Kenali Kami — Perangkat Desa Pangawaren"
      className="relative bg-[#F5EFE6] dark:bg-[#0F2147] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-24 overflow-x-clip scroll-mt-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-80"
        style={{
          background:
            'radial-gradient(ellipse 60% 70% at 50% 50%, rgba(180, 210, 234, 0.16) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 sm:pb-6">
          <EyebrowPill>APARATUR PEMERINTAHAN • DESA PANGAWAREN</EyebrowPill>
          <Link
            href="/profil-desa/?tab=kenali"
            className="group valen-link-draw inline-flex items-center gap-2 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.16em] text-[#1E40AF] dark:text-[#DFC9A8] hover:text-[#0F2147] dark:hover:text-[#F5EFE6] transition-colors"
          >
            <span>LIHAT SEMUA LEMBAGA</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <HairlineDivider className="mb-7 sm:mb-10" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <h2 className="font-sans font-bold text-2xl sm:text-4xl lg:text-5xl tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6] leading-[1.08]">
              <SplitTextReveal text="Kenali Kami" />
            </h2>
            <TrackingBlurText className="text-xs sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed">
              Jajaran Perangkat Desa Pangawaren yang mengemban amanah pelayanan administrasi, tata kelola pemerintahan, dan pemberdayaan masyarakat desa.
            </TrackingBlurText>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-end">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FCF9F4] dark:bg-white/[0.05] border border-[#0F2147]/12 dark:border-white/12 font-mono text-[10px] uppercase tracking-[0.14em] text-[#3B5075] dark:text-[#D2E4F4]">
              {isPaused ? (
                <>
                  <Pause className="h-3 w-3 text-[#1E40AF] dark:text-[#DFC9A8]" />
                  <span className="text-[#1E40AF] dark:text-[#DFC9A8]">Dijeda • Mode Baca</span>
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E40AF] dark:bg-[#B4D2EA] animate-pulse" />
                  <span>Arahkan kursor untuk menjeda</span>
                </>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSlide('left')}
                aria-label="Geser perangkat ke kiri"
                className="h-9 w-9 rounded-full bg-[#FCF9F4] dark:bg-white/[0.06] hover:bg-[#1E40AF] dark:hover:bg-[#B4D2EA] text-[#0F2147] dark:text-[#F5EFE6] hover:text-[#F5EFE6] dark:hover:text-[#0F2147] border border-[#0F2147]/15 dark:border-white/15 flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSlide('right')}
                aria-label="Geser perangkat ke kanan"
                className="h-9 w-9 rounded-full bg-[#FCF9F4] dark:bg-white/[0.06] hover:bg-[#1E40AF] dark:hover:bg-[#B4D2EA] text-[#0F2147] dark:text-[#F5EFE6] hover:text-[#F5EFE6] dark:hover:text-[#0F2147] border border-[#0F2147]/15 dark:border-white/15 flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        className="relative z-10 w-full py-2"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          if (!manualPauseRef.current) setIsPaused(false);
        }}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => {
          if (!manualPauseRef.current) setIsPaused(false);
        }}
      >
        {!isLoading && perangkatList.length > 0 && (
          <>
            <button
              type="button"
              onClick={() => handleSlide('left')}
              aria-label="Geser daftar perangkat ke kiri"
              className="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-30 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-[#0F2147]/92 hover:bg-[#1E40AF] text-[#F5EFE6] border border-[#B4D2EA]/40 backdrop-blur-md shadow-[0_12px_28px_-6px_rgba(4,10,26,0.65)] flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <button
              type="button"
              onClick={() => handleSlide('right')}
              aria-label="Geser daftar perangkat ke kanan"
              className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-30 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-[#0F2147]/92 hover:bg-[#1E40AF] text-[#F5EFE6] border border-[#B4D2EA]/40 backdrop-blur-md shadow-[0_12px_28px_-6px_rgba(4,10,26,0.65)] flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </>
        )}

        {isLoading ? (
          <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[22px] bg-[#FCF9F4] dark:bg-[#162C5B]/80 border border-[#0F2147]/10 dark:border-white/10 p-2.5 space-y-2.5"
              >
                <Skeleton className="aspect-[3/4] w-full rounded-2xl bg-[#0F2147]/10 dark:bg-white/10" />
                <Skeleton className="h-3.5 w-3/4 rounded bg-[#0F2147]/10 dark:bg-white/10" />
                <Skeleton className="h-3 w-1/2 rounded bg-[#0F2147]/10 dark:bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.65, ease: EASE_LUXE }}
            className="w-full"
          >
            <div
              ref={trackRef}
              className="flex items-stretch overflow-x-auto scrollbar-none no-scrollbar py-8 sm:py-10 -my-5 sm:-my-7"
            >
              {[0, 1].map((dupIndex) => (
                <div
                  key={dupIndex}
                  aria-hidden={dupIndex === 1}
                  className="flex items-stretch gap-3.5 sm:gap-5 pr-3.5 sm:pr-5 shrink-0"
                >
                  {perangkatList.map((official, idx) => (
                    <Link
                      key={`${dupIndex}-${official.id}`}
                      href="/profil-desa/?tab=kenali"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      className="group relative z-0 hover:z-40 w-[168px] sm:w-[215px] lg:w-[235px] shrink-0 rounded-[22px] bg-[#FCF9F4] dark:bg-[#162C5B]/95 border border-[#0F2147]/12 dark:border-[#B4D2EA]/20 hover:border-[#1E40AF] dark:hover:border-[#DFC9A8] origin-center transition-all duration-300 ease-out hover:scale-[1.07] overflow-hidden flex flex-col shadow-[0_18px_40px_-20px_rgba(15,33,71,0.22)] hover:shadow-[0_22px_44px_-14px_rgba(15,33,71,0.34)]"
                    >
                      <div className="relative aspect-[3/4] w-full bg-[#0F2147] overflow-hidden">
                        {official.imageUrl ? (
                          <img
                            src={official.imageUrl}
                            alt={official.name}
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#162C5B] to-[#0F2147]">
                            <UserCircle2 className="h-14 w-14 text-[#B4D2EA]/40" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147] via-[#0F2147]/18 to-transparent opacity-80" />
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#0F2147]/85 backdrop-blur-md border border-[#B4D2EA]/25 font-mono text-[9px] font-bold tracking-[0.14em] text-[#DFC9A8]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-1.5 bg-[#FCF9F4] dark:bg-[#162C5B]">
                        <div className="space-y-1">
                          <div className="w-7 h-0.5 rounded-full bg-[#1E40AF] dark:bg-[#DFC9A8] transition-all duration-300 group-hover:w-14" />
                          <h3 className="font-sans font-bold text-xs sm:text-sm uppercase tracking-tight text-[#0F2147] dark:text-[#F5EFE6] group-hover:text-[#1E40AF] dark:group-hover:text-[#DFC9A8] transition-colors line-clamp-2 leading-snug">
                            {official.name}
                          </h3>
                        </div>
                        <p className="font-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.08em] text-[#3B5075] dark:text-[#B4D2EA] line-clamp-2 leading-snug">
                          {official.position}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
