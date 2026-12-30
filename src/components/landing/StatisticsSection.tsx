'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useMemoFirebase, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { ArrowRight, BarChart3, PieChart } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { computeLandingDemographics } from '@/lib/landing-stats-utils';
import { Skeleton } from '@/components/ui/skeleton';
import { EASE_LUXE, SPRING_TACTILE, VIEWPORT_ONCE } from './motion-variants';
import { AnimatedCounter, EyebrowPill, HairlineDivider, SpotlightCard } from './MicroMotion';
import { ScrambleDecodeText, SplitTextReveal } from './TypographyEffects';

const StatisticsCharts = dynamic(
  () => import('./StatisticsCharts').then((mod) => mod.StatisticsCharts),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl bg-[#0F2147] border border-[#B4D2EA]/20 p-6 text-[#D2E4F4] text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-4 h-4 border-2 border-[#B4D2EA] border-t-transparent rounded-full animate-spin" />
          <span>Memuat Grafik Demografi...</span>
        </div>
      </div>
    ),
  }
);

export function StatisticsSection() {
  const [viewMode, setViewMode] = useState<'summary' | 'charts'>('summary');
  const firestore = useFirestore();

  const statsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'statistics');
  }, [firestore]);

  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: statsDoc, isLoading: isLoadingStats } = useDoc<any>(statsRef, {
    realtime: true,
    suppressGlobalError: true,
  });
  const { data: profileDoc } = useDoc<Record<string, any>>(profileRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const demo = useMemo(
    () => computeLandingDemographics(statsDoc, profileDoc),
    [statsDoc, profileDoc]
  );

  return (
    <section
      id="statistik-desa"
      aria-label="Data Demografi & Wilayah Desa Pangawaren"
      className="bg-[#EFE7DA] dark:bg-[#162C5B] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <EyebrowPill>DATA DEMOGRAFI SISTEM DESA</EyebrowPill>
            <h2 className="font-sans font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6]">
              <SplitTextReveal text="Demografi & Wilayah" />
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FCF9F4] dark:bg-[#0F2147] border border-[#0F2147]/15 dark:border-[#B4D2EA]/25 self-start md:self-auto shadow-sm">
            {(
              [
                { id: 'summary', label: 'Ringkasan', icon: BarChart3 },
                { id: 'charts', label: 'Grafik', icon: PieChart },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-sliding-pill-active={active ? 'true' : undefined}
                  onClick={() => setViewMode(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 px-4 h-9 rounded-full font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'text-[#F5EFE6] dark:text-[#0F2147] font-bold'
                      : 'text-[#3B5075] dark:text-[#D2E4F4] hover:text-[#0F2147] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="valenStatsTabPill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-full bg-[#0F2147] dark:bg-[#F5EFE6] z-0"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <HairlineDivider />

        {viewMode === 'charts' ? (
          <StatisticsCharts statsDoc={statsDoc} isLoading={isLoadingStats} />
        ) : isLoadingStats ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[22px] bg-[#FCF9F4] dark:bg-[#0F2147]/75 border border-[#0F2147]/10 dark:border-white/10 p-4 sm:p-6 min-h-[118px] sm:min-h-[190px] flex flex-col justify-between"
              >
                <Skeleton className="h-3 w-24 rounded bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
                <div className="space-y-2 mt-4">
                  <Skeleton className="h-7 sm:h-9 w-24 sm:w-28 rounded bg-[#0F2147]/10 dark:bg-white/[0.09]" />
                  <Skeleton className="h-3.5 w-28 rounded bg-[#0F2147]/10 dark:bg-white/[0.07]" />
                  <Skeleton className="h-3 w-32 rounded bg-[#0F2147]/10 dark:bg-white/[0.05]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {[
              {
                num: '01',
                target: demo.totalNum,
                decimals: 0,
                suffix: '',
                label: 'Total Penduduk',
                sub: `${demo.maleFormatted} L • ${demo.femaleFormatted} P`,
              },
              {
                num: '02',
                target: demo.kkNum,
                decimals: 0,
                suffix: '',
                label: 'Kepala Keluarga',
                sub: demo.rwRtLabel,
              },
              {
                num: '03',
                target: demo.densityNum,
                decimals: 0,
                suffix: ' /km²',
                label: 'Kepadatan Wilayah',
                sub: demo.areaSubLabel,
              },
              {
                num: '04',
                target: demo.productivePct,
                decimals: 2,
                suffix: '%',
                label: 'Usia Produktif',
                sub: `${demo.productiveCount.toLocaleString('id-ID')} jiwa (15–64 tahun)`,
              },
            ].map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.55, delay: idx * 0.07, ease: EASE_LUXE }}
              >
                <SpotlightCard className="p-3.5 sm:p-6 min-h-[118px] sm:min-h-[190px] bg-[#FCF9F4] dark:bg-[#0F2147]">
                  <div className="h-full flex flex-col justify-between">
                    <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.2em] text-[#1E40AF] dark:text-[#DFC9A8]">
                      <ScrambleDecodeText
                        text={`${item.num} — DATA SISTEM`}
                        durationMs={550 + idx * 100}
                      />
                    </span>
                    <div className="mt-3 sm:mt-6">
                      <p className="font-mono font-bold text-xl sm:text-3xl text-[#0F2147] dark:text-[#F5EFE6]">
                        <AnimatedCounter
                          target={item.target}
                          decimals={item.decimals}
                          suffix={item.suffix}
                        />
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-[#0F2147] dark:text-[#F5EFE6] mt-1">{item.label}</p>
                      <p className="text-[10.5px] sm:text-xs text-[#3B5075] dark:text-[#D2E4F4] mt-0.5 line-clamp-1 sm:line-clamp-none">{item.sub}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-12 sm:pr-16">
          <p className="text-[11px] font-mono text-[#3B5075] dark:text-[#D2E4F4]">
            Sumber: Data Resmi Pemerintah Desa Pangawaren &amp; Statistik Wilayah Kecamatan Karangpucung
          </p>
          <Link
            href="/statistik/"
            className="group valen-link-draw inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#1E40AF] dark:text-[#DFC9A8] hover:text-[#0F2147] dark:hover:text-[#F5EFE6] transition-colors self-start sm:self-auto"
          >
            <span>BUKA PORTAL STATISTIK LENGKAP</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
