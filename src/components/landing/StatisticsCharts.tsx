'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList,
} from 'recharts';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  Home,
  MapPin,
  Map,
  Layers,
  Sparkles,
  Activity,
  PieChart as PieIcon,
  BarChart2,
} from 'lucide-react';
import { VIEWPORT_ONCE, SPRING_TACTILE, staggerContainer, cardFadeUp } from './motion-variants';
import { SpotlightCard } from './MicroMotion';
import { computeLandingDemographics } from '@/lib/landing-stats-utils';
import { useVillageIdentity } from '@/lib/village-identity';

// Palet 3 warna resmi: Powder Blue · Warm Beige · Classic Royal Blue
const GENDER_COLORS = ['#7FB3E3', '#DFC9A8', '#3B82F6'];

interface StatisticsChartsProps {
  statsDoc?: any;
  isLoading?: boolean;
}

const CustomTooltip = ({ active, payload, label, unit = 'jiwa' }: any) => {
  if (active && payload && payload.length) {
    const dataObj = payload[0].payload;
    return (
      <div className="rounded-2xl bg-[#0F2147]/95 backdrop-blur-md p-3.5 text-[#F5EFE6] text-xs space-y-1 z-50 border border-[#B4D2EA]/45 shadow-[0_14px_30px_rgba(4,10,26,0.5)]">
        <p className="font-mono font-bold uppercase tracking-[0.14em] text-[#DFC9A8] text-[10px]">
          {label || dataObj?.name || payload[0].name}
        </p>
        <p className="text-sm sm:text-base font-mono font-bold text-[#F5EFE6]">
          {Number(payload[0].value).toLocaleString('id-ID')}{' '}
          <span className="text-xs font-sans font-normal text-[#D2E4F4]">{unit}</span>
        </p>
        {dataObj?.pct && (
          <p className="text-[11px] font-mono text-[#D2E4F4]">
            Proporsi: <span className="text-[#B4D2EA] font-semibold">{dataObj.pct}</span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

export function StatisticsCharts({ statsDoc, isLoading }: StatisticsChartsProps) {
  const [chartView, setChartView] = useState<'dusun' | 'umur'>('dusun');
  const { identity } = useVillageIdentity();

  const firestore = useFirestore();
  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profile } = useDoc<Record<string, any>>(profileRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const demo = useMemo(
    () => computeLandingDemographics(statsDoc, profile),
    [statsDoc, profile]
  );

  const population = demo.totalNum;
  const areaKm = demo.areaKmLabel;
  const totalKK = demo.kkNum;
  const male = demo.male;
  const female = demo.female;
  const malePct = demo.malePct;
  const femalePct = demo.femalePct;
  const sexRatio = demo.sexRatio;

  const genderData = useMemo(() => {
    const other = demo.other;
    return [
      { name: `Laki-laki (${malePct}%)`, value: male, pct: `${malePct}%` },
      { name: `Perempuan (${femalePct}%)`, value: female, pct: `${femalePct}%` },
      ...(other > 0 ? [{ name: 'Lainnya', value: other, pct: '0%' }] : []),
    ];
  }, [demo.other, male, female, malePct, femalePct]);

  const dusunDistribution = demo.regionDistribution;
  const ageDistribution = demo.ageDistribution;
  const dusunTotalValue = dusunDistribution.reduce((sum, item) => sum + item.count, 0);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        <Skeleton className="col-span-1 md:col-span-2 lg:col-span-1 h-[360px] rounded-[22px] bg-[#0F2147]/15 dark:bg-white/10" />
        <Skeleton className="col-span-1 h-[360px] rounded-[22px] bg-[#0F2147]/15 dark:bg-white/10" />
        <Skeleton className="col-span-1 h-[360px] rounded-[22px] bg-[#0F2147]/15 dark:bg-white/10" />
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer(0.1, 0.04)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
    >
      {/* ═══════════ CARD 1: KILAS DATA WILAYAH & DEMOGRAFI ═══════════ */}
      <motion.div variants={cardFadeUp} className="col-span-1 md:col-span-2 lg:col-span-1">
        <SpotlightCard
          data-dark-surface="true"
          data-stats-card="navy"
          className="h-full rounded-[22px] bg-[#0F2147] border-[#B4D2EA]/22 p-5 sm:p-6"
        >
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div
                  data-stats-icon="royal"
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#B4D2EA]/35 bg-[#B4D2EA]/14 text-[#DFC9A8] shrink-0"
                >
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <span
                    data-stats-pill="royal"
                    className="px-2.5 py-0.5 rounded-full border border-[#B4D2EA]/35 bg-[#B4D2EA]/14 text-[#B4D2EA] font-mono text-[9px] font-bold uppercase tracking-[0.16em] inline-block"
                  >
                    Demografi Resmi
                  </span>
                  <h4 className="text-sm font-sans font-semibold uppercase tracking-tight text-[#F5EFE6] mt-1">
                    Kilas Data Wilayah &amp; Penduduk
                  </h4>
                </div>
              </div>

              <div className="space-y-2">
                <div
                  data-stats-row="true"
                  className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="h-4 w-4 text-[#DFC9A8] shrink-0" data-accent="royal" />
                    <span data-accent="muted" className="text-xs font-medium text-[#D2E4F4]">
                      Total Penduduk
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono font-bold text-[#F5EFE6] tabular-nums">
                      {population.toLocaleString('id-ID')}
                    </span>
                    <span data-accent="muted" className="text-xs text-[#D2E4F4] ml-1">
                      Jiwa
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div data-stats-row="true" className="p-3 rounded-xl border border-white/10 bg-white/[0.05]">
                    <p data-accent="sage" className="text-[9.5px] font-mono font-bold uppercase tracking-wider text-[#B4D2EA]">
                      Laki-laki
                    </p>
                    <p className="text-sm font-mono font-bold text-[#F5EFE6] mt-1 tabular-nums">
                      {male.toLocaleString('id-ID')}{' '}
                      <span data-accent="sage" className="text-[11px] font-normal text-[#B4D2EA]">
                        ({malePct}%)
                      </span>
                    </p>
                  </div>
                  <div data-stats-row="true" className="p-3 rounded-xl border border-white/10 bg-white/[0.05]">
                    <p data-accent="royal" className="text-[9.5px] font-mono font-bold uppercase tracking-wider text-[#DFC9A8]">
                      Perempuan
                    </p>
                    <p className="text-sm font-mono font-bold text-[#F5EFE6] mt-1 tabular-nums">
                      {female.toLocaleString('id-ID')}{' '}
                      <span data-accent="royal" className="text-[11px] font-normal text-[#DFC9A8]">
                        ({femalePct}%)
                      </span>
                    </p>
                  </div>
                </div>

                <div
                  data-stats-row="true"
                  className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2.5">
                    <Home className="h-4 w-4 text-[#DFC9A8] shrink-0" data-accent="royal" />
                    <span data-accent="muted" className="text-xs font-medium text-[#D2E4F4]">
                      Kepala Keluarga (KK)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono font-bold text-[#F5EFE6] tabular-nums">
                      {totalKK.toLocaleString('id-ID')}
                    </span>
                    <span data-accent="muted" className="text-xs text-[#D2E4F4] ml-1">
                      KK
                    </span>
                  </div>
                </div>

                <div
                  data-stats-row="true"
                  className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2.5">
                    <Map className="h-4 w-4 text-[#DFC9A8] shrink-0" data-accent="royal" />
                    <span data-accent="muted" className="text-xs font-medium text-[#D2E4F4]">
                      Wilayah Administratif
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#F5EFE6]">
                    {demo.rwRtShortLabel}
                  </span>
                </div>

                <div
                  data-stats-row="true"
                  className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#DFC9A8] shrink-0" data-accent="royal" />
                    <span data-accent="muted" className="text-xs font-medium text-[#D2E4F4]">
                      Luas &amp; Kepadatan
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#F5EFE6]">
                    {areaKm} km² · {demo.densityNum.toLocaleString('id-ID')} /km²
                  </span>
                </div>

                <div
                  data-stats-row="true"
                  className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2.5">
                    <Activity className="h-4 w-4 text-[#DFC9A8] shrink-0" data-accent="royal" />
                    <span data-accent="muted" className="text-xs font-medium text-[#D2E4F4]">
                      Sex Ratio (Rasio Gender)
                    </span>
                  </div>
                  <span data-accent="royal" className="text-sm font-mono font-bold text-[#DFC9A8] tabular-nums">
                    {sexRatio}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3.5 flex items-center justify-between gap-2 text-xs border-t border-white/10">
              <span className="flex items-center gap-1.5 text-[#D2E4F4] text-xs font-medium" data-accent="muted">
                <Sparkles className="h-3.5 w-3.5 text-[#DFC9A8]" data-accent="royal" />
                Desa {identity.namaDesa}
              </span>
              <span
                data-stats-pill="neutral"
                className="px-2.5 py-0.5 rounded-full border border-white/20 bg-white/10 text-[#D2E4F4] font-mono text-[9px] uppercase tracking-wider shrink-0"
              >
                Kode {identity.kodeDesa || '33.01.12.2002'}
              </span>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>

      {/* ═══════════ CARD 2: KOMPOSISI JENIS KELAMIN ═══════════ */}
      <motion.div variants={cardFadeUp} className="col-span-1">
        <SpotlightCard
          data-dark-surface="true"
          data-stats-card="navy"
          className="h-full rounded-[22px] bg-[#0F2147] border-[#B4D2EA]/22 p-5 sm:p-6"
        >
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    data-stats-icon="royal"
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#B4D2EA]/35 bg-[#B4D2EA]/14 text-[#DFC9A8] shrink-0"
                  >
                    <PieIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <span
                      data-stats-pill="royal"
                      className="px-2.5 py-0.5 rounded-full border border-[#B4D2EA]/35 bg-[#B4D2EA]/14 text-[#B4D2EA] font-mono text-[9px] font-bold uppercase tracking-[0.16em] inline-block"
                    >
                      Persentase
                    </span>
                    <h4 className="text-sm font-sans font-semibold uppercase tracking-tight text-[#F5EFE6] mt-1 leading-tight">
                      Jenis Kelamin
                    </h4>
                  </div>
                </div>
                <span
                  data-stats-pill="neutral"
                  className="px-3 py-1 rounded-full border border-white/20 bg-white/10 text-[#D2E4F4] font-mono text-[10px] font-bold uppercase shrink-0"
                >
                  {population.toLocaleString('id-ID')} Jiwa
                </span>
              </div>

              <div
                data-stats-well="true"
                className="relative p-3 rounded-2xl border border-[#B4D2EA]/18 bg-[#162C5B] w-full h-[240px] my-2"
              >
                <div className="pointer-events-none absolute inset-x-0 top-3 bottom-[36px] flex flex-col items-center justify-center z-0">
                  <span className="font-mono text-xl font-bold text-[#F5EFE6] leading-none tabular-nums">
                    {population.toLocaleString('id-ID')}
                  </span>
                  <span
                    data-accent="royal"
                    className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#DFC9A8]"
                  >
                    Jiwa
                  </span>
                </div>

                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <Pie
                      data={genderData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius="84%"
                      innerRadius="58%"
                      paddingAngle={4}
                      startAngle={90}
                      endAngle={-270}
                      stroke="#162C5B"
                      strokeWidth={2.5}
                      animationDuration={850}
                      animationEasing="ease-out"
                    >
                      {genderData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={GENDER_COLORS[index % GENDER_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip wrapperStyle={{ zIndex: 30 }} content={<CustomTooltip unit="jiwa" />} />
                    <Legend
                      verticalAlign="bottom"
                      height={32}
                      wrapperStyle={{ fontSize: 11, bottom: 0 }}
                      formatter={(value) => (
                        <span data-accent="muted" className="text-[#D2E4F4] font-sans font-medium text-[11px]">
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-4 pt-3.5 grid grid-cols-2 gap-2.5 border-t border-white/10 text-center">
              <div data-stats-row="true" className="p-2.5 rounded-xl border border-white/10 bg-white/[0.05]">
                <p data-accent="sage" className="text-[9.5px] font-mono font-bold text-[#B4D2EA] uppercase tracking-wider">
                  Laki-Laki
                </p>
                <p className="text-sm font-mono font-bold text-[#F5EFE6] mt-0.5 tabular-nums">
                  {male.toLocaleString('id-ID')}{' '}
                  <span data-accent="sage" className="text-[11px] font-normal text-[#B4D2EA]">
                    ({malePct}%)
                  </span>
                </p>
              </div>
              <div data-stats-row="true" className="p-2.5 rounded-xl border border-white/10 bg-white/[0.05]">
                <p data-accent="royal" className="text-[9.5px] font-mono font-bold text-[#DFC9A8] uppercase tracking-wider">
                  Perempuan
                </p>
                <p className="text-sm font-mono font-bold text-[#F5EFE6] mt-0.5 tabular-nums">
                  {female.toLocaleString('id-ID')}{' '}
                  <span data-accent="royal" className="text-[11px] font-normal text-[#DFC9A8]">
                    ({femalePct}%)
                  </span>
                </p>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>

      {/* ═══════════ CARD 3: SEBARAN DUSUN & KELOMPOK USIA ═══════════ */}
      <motion.div variants={cardFadeUp} className="col-span-1">
        <SpotlightCard
          data-dark-surface="true"
          data-stats-card="navy"
          className="h-full rounded-[22px] bg-[#0F2147] border-[#B4D2EA]/22 p-5 sm:p-6"
        >
          <div className="h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    data-stats-icon="royal"
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#B4D2EA]/35 bg-[#B4D2EA]/14 text-[#DFC9A8] shrink-0"
                  >
                    <BarChart2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span
                      data-stats-pill="royal"
                      className="px-2.5 py-0.5 rounded-full border border-[#B4D2EA]/35 bg-[#B4D2EA]/14 text-[#B4D2EA] font-mono text-[9px] font-bold uppercase tracking-[0.16em] inline-block"
                    >
                      Distribusi
                    </span>
                    <h4 className="text-sm font-sans font-semibold uppercase tracking-tight text-[#F5EFE6] mt-1 leading-tight">
                      {chartView === 'dusun' ? demo.regionLabel : 'Kelompok Usia'}
                    </h4>
                  </div>
                </div>

                <div
                  data-stats-toggle="container"
                  className="p-1 rounded-full border border-[#B4D2EA]/25 bg-[#162C5B] flex items-center gap-0.5 shrink-0"
                >
                  {(
                    [
                      { id: 'dusun', label: 'Dusun' },
                      { id: 'umur', label: 'Usia' },
                    ] as const
                  ).map((sub) => {
                    const active = chartView === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        data-light-btn={active ? 'true' : undefined}
                        onClick={() => setChartView(sub.id)}
                        className={`relative px-3 py-1 rounded-full font-mono text-[9.5px] uppercase tracking-wider transition-colors cursor-pointer ${active ? 'text-[#0F2147] font-bold' : 'text-[#D2E4F4] hover:text-white'
                          }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="valenChartSubTab"
                            transition={SPRING_TACTILE}
                            className="absolute inset-0 rounded-full bg-[#F5EFE6] z-0"
                          />
                        )}
                        <span className="relative z-10">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                data-stats-well="true"
                className="p-3 rounded-2xl border border-[#B4D2EA]/18 bg-[#162C5B] w-full h-[240px] my-2"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    key={chartView}
                    data={chartView === 'dusun' ? dusunDistribution : ageDistribution}
                    margin={{ top: 22, right: 8, left: 0, bottom: 16 }}
                  >
                    <defs>
                      <linearGradient id="pangawarenPowderBarGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#B4D2EA" stopOpacity={1} />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.85} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(245, 239, 230, 0.12)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10.5, fill: '#D2E4F4', fontWeight: 600 }}
                      tickFormatter={(val: string) => val.replace(/\s*\([^)]*\)/g, '')}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      angle={chartView === 'dusun' && dusunDistribution.length <= 4 ? 0 : -14}
                      textAnchor={chartView === 'dusun' && dusunDistribution.length <= 4 ? 'middle' : 'end'}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#D2E4F4' }}
                      tickFormatter={(val: number) =>
                        val >= 1000
                          ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1).replace('.', ',')}rb`
                          : String(val)
                      }
                      axisLine={false}
                      tickLine={false}
                      width={38}
                    />
                    <Tooltip
                      content={<CustomTooltip unit="jiwa" />}
                      cursor={{ fill: 'rgba(180, 210, 234, 0.12)' }}
                    />
                    <Bar
                      dataKey="count"
                      fill="url(#pangawarenPowderBarGradient)"
                      radius={[7, 7, 0, 0]}
                      barSize={chartView === 'dusun' ? 38 : 42}
                      animationDuration={650}
                      animationEasing="ease-out"
                    >
                      <LabelList
                        dataKey="count"
                        position="top"
                        fill="#F5EFE6"
                        fontSize={10.5}
                        fontWeight={700}
                        formatter={(v: any) => Number(v).toLocaleString('id-ID')}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-4 pt-3.5 flex items-center justify-between gap-2 text-xs border-t border-white/10">
              <span
                data-stats-pill="neutral"
                className="px-3 py-1 rounded-full border border-white/20 bg-white/10 text-[#D2E4F4] font-mono text-[9.5px] uppercase tracking-wider truncate"
              >
                {chartView === 'dusun'
                  ? `${dusunDistribution.length} ${demo.regionUnitLabel}`
                  : `${ageDistribution.length} Kategori Usia`}
              </span>
              <span
                data-accent="royal"
                className="font-mono font-bold text-[#DFC9A8] uppercase shrink-0 text-xs tabular-nums"
              >
                {chartView === 'dusun'
                  ? `${dusunTotalValue.toLocaleString('id-ID')} Jiwa`
                  : `${ageDistribution.reduce((sum, item) => sum + item.count, 0).toLocaleString('id-ID')} Jiwa`}
              </span>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>
    </motion.div>
  );
}
