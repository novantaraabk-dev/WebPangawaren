'use client';

import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/logo';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { AnimatedCounter, SpotlightCard } from '@/components/landing/MicroMotion';
import {
  BlurInText,
  HighlighterWipeText,
  LetterWaveText,
  MaskRevealText,
  ScrambleDecodeText,
  SplitTextReveal,
  SpringPopText,
  StrokeFillText,
  TrackingBlurText,
} from '@/components/landing/TypographyEffects';
import { EASE_LUXE, SPRING_TACTILE } from '@/components/landing/motion-variants';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Users,
  GraduationCap,
  Activity,
  Heart,
  TrendingUp,
  Building2,
  Target,
  Award,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  Download,
  FileDown,
  Home,
  UserCheck,
  CheckCircle2,
  Calendar,
  MapPin,
  Stethoscope,
  BookOpen,
  Sparkles,
  Layers,
  Coins,
  Store,
  Sprout,
  HeartPulse,
  Scale,
  HandHeart,
  Check,
  Info,
  AlertTriangle,
  Trees,
  Laptop,
  Search,
  Zap,
  Briefcase,
  Truck,
  Sun,
  Filter,
  BarChart3
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { VillageStatisticsData } from '@/lib/types';
import { DEFAULT_VILLAGE_STATISTICS } from '@/lib/statistik-default-data';
import {
  OFFICIAL_INDEKS_DESA_2026,
  OFFICIAL_INDEKS_INDICATORS_2026,
  OFFICIAL_INDEKS_SUBDIMENSIONS_2026,
  OFFICIAL_STRATEGIC_STEPS_2026,
} from '@/lib/indeks-desa-pangawaren';
import type {
  StatistikIndeksData,
  StatistikIndeksDimensi,
  StatistikIndeksIndicator,
  StatistikIndeksSubDimensi,
} from '@/lib/types';
import { OFFICIAL_DUSUN_LIST, OFFICIAL_RW_BREAKDOWN } from '@/lib/layansari-wilayah-data';
import { SosialPublicTab } from './_components/sosial-public-tab';

const COLORS = ['#0F2147', '#1E40AF', '#5B8FD9', '#B4D2EA', '#C9A978', '#8F7344'];

// Formatter angka deterministik standar Indonesia (pemisah ribuan titik)
// Menjamin output string 100% identik pada SSR Server dan Browser Client untuk mencegah React Hydration Mismatch
const formatNumberId = (num: number | string | undefined | null): string => {
  if (num === null || num === undefined) return '0';
  const parts = num.toString().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return parts.join(',');
};

const tabs = [
  { id: 'kependudukan', label: 'Kependudukan', icon: Users, desc: 'Demografi & Sebaran Penduduk 5.867 Jiwa' },
  { id: 'pendidikan', label: 'Pendidikan', icon: GraduationCap, desc: 'Tingkat Pendidikan & Satuan Sekolah Terdaftar' },
  { id: 'kesehatan', label: 'Kesehatan', icon: Activity, desc: 'Fasilitas Kesehatan & Layanan Masyarakat 10 RW' },
  { id: 'sosial', label: 'Sosial & DTSEN', icon: HandHeart, desc: 'Pemetaan DTSEN, Desil & Bantuan Sosial' },
  { id: 'ekonomi', label: 'Ekonomi', icon: TrendingUp, desc: 'Pertanian, Peternakan & Potensi Wilayah' },
  { id: 'pembangunan', label: 'Pembangunan Desa', icon: Building2, desc: 'Infrastruktur Jalan, Aksesibilitas & Wilayah' },
  { id: 'sdgs', label: 'SDGs Desa', icon: Target, desc: '18 Gol Pembangunan Berkelanjutan' },
  { id: 'indeks', label: 'Indeks Desa', icon: Award, desc: 'Evaluasi Capaian Kinerja Desa Menuju Status Mandiri' },
];

const STATISTIK_TAB_BACKDROPS: Record<
  string,
  { image: string; scrim: string; glow: string }
> = {
  kependudukan: {
    image: '/images/statistik/bg-stat-kependudukan.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,18,14,0.74), rgba(9,22,17,0.69), rgba(5,13,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 85% 6%, rgba(223, 201, 168,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 10% 85%, rgba(32,128,96,0.12), transparent 72%)',
  },
  pendidikan: {
    image: '/images/statistik/bg-stat-pendidikan.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,19,20,0.74), rgba(8,23,22,0.69), rgba(5,14,13,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(218,184,118,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(38,142,138,0.13), transparent 72%)',
  },
  kesehatan: {
    image: '/images/statistik/bg-stat-kesehatan.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,20,18,0.73), rgba(8,24,20,0.68), rgba(5,14,12,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 85% 8%, rgba(56,189,180,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(34,148,108,0.13), transparent 72%)',
  },
  sosial: {
    image: '/images/statistik/bg-stat-sosial.webp',
    scrim: 'linear-gradient(to bottom, rgba(13,17,13,0.75), rgba(12,21,16,0.70), rgba(6,13,10,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(224,174,100,0.15), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 84%, rgba(42,126,90,0.12), transparent 72%)',
  },
  ekonomi: {
    image: '/images/profil/bg-potensi-desa.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,20,14,0.72), rgba(9,24,17,0.67), rgba(5,14,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(226,188,110,0.16), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(36,148,96,0.14), transparent 72%)',
  },
  pembangunan: {
    image: '/images/statistik/bg-stat-pembangunan.webp',
    scrim: 'linear-gradient(to bottom, rgba(9,18,16,0.75), rgba(11,22,19,0.70), rgba(6,13,11,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(214,176,112,0.14), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 85%, rgba(45,112,96,0.12), transparent 72%)',
  },
  sdgs: {
    image: '/images/statistik/bg-stat-sdgs.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,20,16,0.72), rgba(8,24,18,0.67), rgba(5,14,11,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(220,188,116,0.15), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(34,158,112,0.14), transparent 72%)',
  },
  indeks: {
    image: '/images/profil/bg-peta-udara.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,19,17,0.74), rgba(9,23,19,0.69), rgba(5,13,11,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(224,186,114,0.16), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(38,136,118,0.13), transparent 72%)',
  },
};

export default function StatistikPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#0F2147]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#DFC9A8]"></div>
      </div>
    }>
      <StatistikContent />
    </Suspense>
  );
}

function StatistikContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryTab = searchParams?.get('tab');
  const initialTab = queryTab && tabs.some(t => t.id === queryTab) ? queryTab : 'kependudukan';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [prevBgImage, setPrevBgImage] = useState<string | null>(null);
  const [activeBgImage, setActiveBgImage] = useState<string>(
    () => (STATISTIK_TAB_BACKDROPS[initialTab] || STATISTIK_TAB_BACKDROPS.kependudukan).image
  );

  // Firestore: Ambil statistik agregat real-time yang dikelola admin
  const firestore = useFirestore();
  const statsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'statistics');
  }, [firestore]);

  const { data: statsData } = useDoc<VillageStatisticsData>(statsRef, { realtime: true, cacheTtl: 0 });

  useEffect(() => {
    if (queryTab && tabs.some(t => t.id === queryTab)) {
      setActiveTab(queryTab);
    }
  }, [queryTab]);

  // Lazy crossfade ringan: hanya simpan gambar lama selama 550ms lalu unmount dari DOM
  useEffect(() => {
    const nextImg = (STATISTIK_TAB_BACKDROPS[activeTab] || STATISTIK_TAB_BACKDROPS.kependudukan).image;
    if (nextImg === activeBgImage) return;
    setPrevBgImage(activeBgImage);
    setActiveBgImage(nextImg);
    const timer = window.setTimeout(() => {
      setPrevBgImage(null);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [activeTab, activeBgImage]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    router.replace(`/statistik?tab=${tabId}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTabObj = tabs.find(t => t.id === activeTab) || tabs[0];
  const currentBackdrop = STATISTIK_TAB_BACKDROPS[activeTab] || STATISTIK_TAB_BACKDROPS.kependudukan;

  const sidebar = statsData?.sidebarInfo || DEFAULT_VILLAGE_STATISTICS.sidebarInfo;
  const currentTotal = statsData?.total || 5867;
  const currentDensity = statsData?.density || 663;
  const currentSexRatio = statsData?.sexRatio || 105.7;

  return (
    <div className="valen-subpage landing-valen relative flex flex-col min-h-screen bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] font-sans overflow-x-clip w-full">
      <SubpageAtmosphericBackdrop image={activeBgImage} />

      <Header />

      <main className="relative z-10 flex-1 pt-28 sm:pt-32 pb-20">
        {/* MAIN CONTAINER */}
        <ValenPageMotion className="mx-auto px-3.5 sm:px-8 lg:px-12 py-1 sm:py-4 max-w-[1360px] w-full min-w-0">
          <ValenSubpageHero
            eyebrow="STATISTIK RESMI BPS CILACAP 2025"
            title="Statistik & Indikator Desa"
            subtitle="Data kependudukan, sosial & DTSEN, pendidikan, kesehatan, ekonomi, pembangunan, serta indeks kemajuan Desa Pangawaren."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start w-full min-w-0">
            {/* SIDEBAR NAVIGATION — MODERN VALEN GLASS DECK */}
            <aside className="lg:col-span-3 lg:sticky lg:top-24 z-30 w-full min-w-0 space-y-5">
              {/* Desktop Navigation List */}
              <SpotlightCard className="hidden lg:block rounded-[22px] bg-[#162C5B]/85 border-white/12 p-4 hover:translate-y-0">
                <div className="flex flex-col gap-1.5">
                  <div className="px-3 pb-2.5 mb-1 border-b border-white/10">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#DFC9A8]">
                      Kategori Statistik
                    </p>
                  </div>
                  {tabs.map((tab) => {
                    const isCurrent = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        data-sliding-pill-active={isCurrent ? 'true' : undefined}
                        onClick={() => handleTabChange(tab.id)}
                        className={cn(
                          'relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors duration-200 whitespace-nowrap w-full group text-left cursor-pointer',
                          isCurrent
                            ? 'text-[#F6EFE4] font-bold'
                            : 'text-[#3B5075] hover:text-[#0F2147] hover:bg-[#E4EFF8] font-medium'
                        )}
                      >
                        {isCurrent && (
                          <motion.span
                            layoutId="valenStatSidebarActive"
                            transition={SPRING_TACTILE}
                            className="absolute inset-0 rounded-xl bg-[#1E40AF] shadow-md z-0"
                          />
                        )}
                        <tab.icon
                          className={cn(
                            'relative z-10 h-4 w-4 shrink-0 transition-transform group-hover:scale-110',
                            isCurrent ? 'text-[#F6EFE4]' : 'text-[#1E40AF]'
                          )}
                        />
                        <span className="relative z-10 font-sans text-xs uppercase tracking-[0.08em] truncate">
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </SpotlightCard>

              {/* Mobile Navigation — Compact One-Screen Grid (Tanpa Geser Kanan) */}
              <div className="block lg:hidden w-full min-w-0 rounded-2xl bg-[#FCF9F4] border border-[#0F2147]/12 p-2.5 space-y-2 shadow-sm">
                <div className="flex items-center justify-between px-1.5 pt-0.5 pb-1.5 border-b border-[#0F2147]/10">
                  <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#1E40AF]">
                    Kategori Statistik
                  </span>
                  <span className="font-mono text-[9.5px] text-[#3B5075] truncate max-w-[55%]">
                    {activeTabObj.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full">
                  {tabs.map((tab) => {
                    const isCurrent = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleTabChange(tab.id)}
                        className={cn(
                          'flex items-center gap-1.5 px-2.5 py-2 rounded-xl font-sans text-[11px] leading-tight transition-all min-w-0 w-full text-left cursor-pointer active:scale-[0.98]',
                          isCurrent
                            ? 'bg-[#1E40AF] text-[#F6EFE4] font-bold shadow-sm'
                            : 'bg-[#E4EFF8] border border-[#0F2147]/12 text-[#0F2147] hover:bg-[#B4D2EA]/60 font-medium'
                        )}
                      >
                        <tab.icon className={cn('h-3.5 w-3.5 shrink-0', isCurrent ? 'text-[#F6EFE4]' : 'text-[#1E40AF]')} />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Indikator Pokok Wilayah (Desktop Only) */}
              <SpotlightCard className="hidden lg:block rounded-[22px] bg-[#162C5B]/85 border-white/12 p-5 hover:translate-y-0">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2 font-mono text-[10px] font-bold text-[#DFC9A8] uppercase tracking-[0.18em]">
                    <MapPin className="h-3.5 w-3.5 text-[#DFC9A8]" />
                    <span>Indikator Pokok Wilayah</span>
                  </div>
                  <div data-valen-dark="true" className="rounded-xl bg-[#0F2147]/70 border border-white/[0.08] p-3.5 space-y-2 text-xs divide-y divide-white/[0.08]">
                    {[
                      { k: 'Penduduk', v: `${formatNumberId(currentTotal)} Jiwa (${sidebar?.pendudukKecPercent || '6,95%'})` },
                      {
                        k: 'Luas Wilayah',
                        v: String(sidebar?.luasWilayah || '8,85 km²').includes('%')
                          ? String(sidebar?.luasWilayah)
                          : `${sidebar?.luasWilayah || '8,85 km²'} (${sidebar?.luasKecPercent || '7,09%'})`,
                      },
                      { k: 'Kepadatan', v: `${formatNumberId(currentDensity)} /km²` },
                      { k: 'Sex Ratio', v: `${currentSexRatio}` },
                      { k: 'RW / RT', v: `${sidebar?.rwRt || '10 RW / 30 RT'}` },
                      { k: 'Ke Kecamatan', v: `${sidebar?.jarakKecamatan || '5 km'}` },
                      { k: 'Ke Kabupaten', v: `${sidebar?.jarakKabupaten || '69 km'}` },
                    ].map((row) => (
                      <div key={row.k} className="flex items-center justify-between gap-2 pt-2 first:pt-0">
                        <span className="text-[#B4D2EA] text-[11px]">{row.k}</span>
                        <span className="font-mono font-semibold text-[#F6EFE4] text-[11px] tabular-nums text-right">
                          {row.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>

              {/* Quick Access Card (Desktop Only) */}
              <SpotlightCard data-valen-dark="true" className="hidden lg:block rounded-[22px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] border-[#DFC9A8]/35 p-5 hover:translate-y-0">
                <div className="relative space-y-3">
                  <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.18em] text-[#DFC9A8] uppercase">
                    <span className="w-4 h-px bg-[#DFC9A8] shrink-0" />
                    <span>Akses Cepat</span>
                  </div>
                  <h4 className="font-sans font-bold text-lg text-[#F6EFE4] leading-snug">
                    Butuh bantuan administrasi desa?
                  </h4>
                  <p className="text-xs text-[#B4D2EA] leading-relaxed">
                    Layanan pengajuan surat keterangan dan dokumen kependudukan aktif 24 jam secara daring.
                  </p>
                  <Link href="/layanan-surat/" className="block pt-1">
                    <Button className="w-full h-10 rounded-full bg-[#F6EFE4] hover:bg-[#DFC9A8] text-[#0F2147] font-mono font-bold uppercase tracking-[0.14em] text-[10px] transition-colors cursor-pointer">
                      Buka Layanan Surat
                    </Button>
                  </Link>
                </div>
              </SpotlightCard>
            </aside>

            {/* MAIN CONTENT AREA dengan Smooth Tab Transition */}
            <section className="lg:col-span-9 w-full min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -10, filter: 'blur(2px)' }}
                  transition={{ duration: 0.32, ease: EASE_LUXE }}
                  className="space-y-5 sm:space-y-6 w-full min-w-0"
                >
                  {activeTab === 'kependudukan' && <KependudukanTab statsDoc={statsData} />}
                  {activeTab === 'pendidikan' && <PendidikanTab data={statsData?.pendidikan} totalPenduduk={currentTotal} />}
                  {activeTab === 'kesehatan' && <KesehatanTab data={statsData?.kesehatan} rwRtLabel={sidebar?.rwRt} />}
                  {activeTab === 'sosial' && <SosialPublicTab />}
                  {activeTab === 'ekonomi' && <EkonomiTab data={statsData?.ekonomi} />}
                  {activeTab === 'pembangunan' && <PembangunanTab data={statsData?.pembangunan} rwRtLabel={sidebar?.rwRt} />}
                  {activeTab === 'sdgs' && <SDGsTab data={statsData?.sdgs} />}
                  {activeTab === 'indeks' && <IndeksTab data={statsData?.indeks} />}
                </motion.div>
              </AnimatePresence>
            </section>
          </div>
        </ValenPageMotion>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}

// ==========================================
// 1. TAB KEPENDUDUKAN
// ==========================================
function KependudukanTab({ statsDoc: propStatsDoc }: { statsDoc?: any } = {}) {
  const [filterDusun, setFilterDusun] = useState('Semua Wilayah');
  const firestore = useFirestore();
  const { toast } = useToast();

  const statsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'statistics');
  }, [firestore]);

  const { data: statsDocLocal, isLoading } = useDoc<any>(statsRef, { realtime: true });
  const statsDoc = propStatsDoc || statsDocLocal;
  const sidebarInfo = statsDoc?.sidebarInfo || DEFAULT_VILLAGE_STATISTICS.sidebarInfo;

  const stats = useMemo(() => {
    // Data resmi BPS Cilacap (Kecamatan Karangpucung Dalam Angka 2025 - Desa Pangawaren)
    const def = DEFAULT_VILLAGE_STATISTICS;
    const defaultData = {
      total: def.total || 5867,
      totalKK: def.totalKK || 1850,
      male: def.maleCount || 2956,
      female: def.femaleCount || 2911,
      density: def.density || 663,
      malePercent: 50.38,
      femalePercent: 49.62,
      sexRatio: def.sexRatio || 101.55,
      rwBreakdown: def.rwBreakdown || OFFICIAL_RW_BREAKDOWN.map(({ rw, rt, label }) => ({ rw, rt, label })),
      ageData: def.ageData || [
        { name: 'Anak (0-14 Th)', value: 1157 },
        { name: 'Produktif (15-64 Th)', value: 3986 },
        { name: 'Lansia (65+ Th)', value: 724 },
      ],
      jobData: def.jobData || [],
      religionData: (def as any).religionData || [],
      mutationData: def.mutationData || [],
    };

    if (!statsDoc) return defaultData;

    let target = statsDoc;
    if (filterDusun !== 'Semua Wilayah' && statsDoc.dusunData?.[filterDusun]) {
      target = statsDoc.dusunData[filterDusun];
    }

    const total = Number(target.total) || defaultData.total;
    const male = Number(target.maleCount ?? target.male) || defaultData.male;
    const female = Number(target.femaleCount ?? target.female) || defaultData.female;
    const malePercent = total > 0 ? Number(((male / total) * 100).toFixed(2)) : defaultData.malePercent;
    const femalePercent = total > 0 ? Number(((female / total) * 100).toFixed(2)) : defaultData.femalePercent;
    const sexRatio = Number(target.sexRatio) || (female > 0 ? Number(((male / female) * 100).toFixed(2)) : defaultData.sexRatio);

    const rawRwBreakdown =
      target.rwBreakdown && target.rwBreakdown.length > 0 ? target.rwBreakdown : defaultData.rwBreakdown;
    const isLegacyUniform7 =
      rawRwBreakdown.length === 8 &&
      rawRwBreakdown.every(
        (item: any) =>
          Number(item.rt) === 7 &&
          (!item.label || String(item.label).startsWith('Wilayah RW'))
      );
    const effectiveRwBreakdown = isLegacyUniform7
      ? OFFICIAL_RW_BREAKDOWN
      : rawRwBreakdown.map((item: any) => {
        const official = OFFICIAL_RW_BREAKDOWN.find(
          (o) => o.rw.toUpperCase() === String(item.rw || '').toUpperCase()
        );
        return {
          ...item,
          dusun: item.dusun || official?.dusun || '',
          ketuaRw: item.ketuaRw || official?.ketuaRw || '',
        };
      });

    return {
      total,
      totalKK: Number(target.totalKK) || defaultData.totalKK,
      male,
      female,
      density: Number(target.density) || defaultData.density,
      malePercent,
      femalePercent,
      sexRatio,
      rwBreakdown: effectiveRwBreakdown,
      ageData: (target.ageData && target.ageData.length > 0) ? target.ageData : defaultData.ageData,
      jobData: (target.jobData && target.jobData.length > 0) ? target.jobData : defaultData.jobData,
      religionData: (target.religionData && target.religionData.length > 0) ? target.religionData : defaultData.religionData,
      mutationData: (statsDoc.mutationData && statsDoc.mutationData.length > 0) ? statsDoc.mutationData : defaultData.mutationData,
    };
  }, [statsDoc, filterDusun]);

  const totalRwCount = (stats.rwBreakdown || []).length || 10;
  const totalRtCount = (stats.rwBreakdown || []).reduce((acc: number, item: any) => acc + (Number(item.rt) || 0), 0) || 30;
  const rwRtDisplay = sidebarInfo?.rwRt || `${totalRwCount} RW / ${totalRtCount} RT`;

  const handleDownloadExcel = () => {
    const dataRows = [
      { Kategori: 'Desa', Nilai: 'Pangawaren', Satuan: 'Kecamatan Karangpucung, Kabupaten Cilacap' },
      { Kategori: 'Luas Wilayah', Nilai: sidebarInfo?.luasWilayah || '8,85 km²', Satuan: `${sidebarInfo?.luasKecPercent || '7,09%'} dari Kec. Karangpucung` },
      { Kategori: 'Total Penduduk', Nilai: stats.total, Satuan: `Jiwa (${sidebarInfo?.pendudukKecPercent || '6,95%'} dari total Kec)` },
      { Kategori: 'Penduduk Laki-Laki', Nilai: stats.male, Satuan: `Jiwa (${stats.malePercent}%)` },
      { Kategori: 'Penduduk Perempuan', Nilai: stats.female, Satuan: `Jiwa (${stats.femalePercent}%)` },
      { Kategori: 'Kepadatan Penduduk', Nilai: stats.density, Satuan: 'Jiwa/km²' },
      { Kategori: 'Rasio Jenis Kelamin', Nilai: stats.sexRatio, Satuan: 'Laki-laki per 100 Perempuan' },
      { Kategori: 'Wilayah Administratif', Nilai: rwRtDisplay, Satuan: 'Desa Pangawaren' },
      { Kategori: 'Jarak ke Ibu Kota Kecamatan', Nilai: sidebarInfo?.jarakKecamatan || '5 km', Satuan: 'Karangpucung' },
      { Kategori: 'Jarak ke Ibu Kota Kabupaten', Nilai: sidebarInfo?.jarakKabupaten || '69 km', Satuan: 'Cilacap' },
      { Kategori: 'Sumber Data Resmi', Nilai: 'BPS Cilacap', Satuan: 'Kecamatan Karangpucung Dalam Angka 2025 (Katalog 1102001.3301050)' },
    ];
    const ws = XLSX.utils.json_to_sheet(dataRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kependudukan");
    XLSX.writeFile(wb, `Statistik_Kependudukan_Pangawaren.xlsx`);
    toast({ title: "Berhasil Unduh", description: "Data statistik resmi telah disimpan dalam format Excel." });
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(15);
    doc.text('Data Statistik Kependudukan Desa Pangawaren', 14, 18);
    doc.setFontSize(9);
    doc.text(`Wilayah: Desa Pangawaren | Kecamatan Karangpucung, Kabupaten Cilacap`, 14, 25);
    doc.text(`Sumber: BPS Kabupaten Cilacap (Kecamatan Karangpucung Dalam Angka 2025)`, 14, 30);

    autoTable(doc, {
      startY: 36,
      head: [['Indikator Kependudukan', 'Jumlah / Nilai', 'Keterangan Resmi']],
      body: [
        ['Total Penduduk', `${formatNumberId(stats.total)} Jiwa`, `${sidebarInfo?.pendudukKecPercent || '6,95%'} dari total penduduk Kecamatan Karangpucung`],
        ['Penduduk Laki-Laki', `${formatNumberId(stats.male)} Jiwa`, `${stats.malePercent}% dari populasi desa`],
        ['Penduduk Perempuan', `${formatNumberId(stats.female)} Jiwa`, `${stats.femalePercent}% dari populasi desa`],
        ['Kepadatan Penduduk', `${formatNumberId(stats.density)} Jiwa/km²`, `Luas wilayah ${sidebarInfo?.luasWilayah || '8,85 km²'}`],
        ['Rasio Jenis Kelamin', `${stats.sexRatio}`, 'Perbandingan penduduk laki-laki per 100 perempuan'],
        ['Wilayah Administrasi', rwRtDisplay, 'Unit pemerintahan kemasyarakatan Desa Pangawaren'],
        ['Jarak ke Pusat Kecamatan', sidebarInfo?.jarakKecamatan || '5 km', 'Akses ke pusat pemerintahan Karangpucung'],
        ['Jarak ke Pusat Kabupaten', sidebarInfo?.jarakKabupaten || '69 km', 'Akses ke ibu kota Kabupaten Cilacap'],
      ],
    });

    doc.save(`Statistik_Kependudukan_Pangawaren.pdf`);
    toast({ title: "Berhasil Cetak", description: "Dokumen PDF kependudukan sedang diunduh." });
  };

  return (
    <div className="space-y-5 sm:space-y-6 w-full min-w-0">
      {/* Header filter & exports */}
      <SpotlightCard className="rounded-[22px] bg-[#162C5B]/85 border-white/12 p-5 sm:p-6 hover:translate-y-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#DFC9A8]">
              BPS KABUPATEN CILACAP 2025
            </span>
            <h2 className="text-xl sm:text-2xl font-sans font-bold tracking-[-0.02em] text-[#F6EFE4]">
              <MaskRevealText>Statistik Kependudukan &amp; Kewilayahan</MaskRevealText>
            </h2>
            <TrackingBlurText className="text-xs text-[#B4D2EA]">
              Data kependudukan &amp; administrasi Desa Pangawaren mengacu pada Kecamatan Karangpucung Dalam Angka 2025.
            </TrackingBlurText>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <Select value={filterDusun} onValueChange={setFilterDusun}>
              <SelectTrigger className="w-full sm:w-[220px] h-10 rounded-full bg-[#0F2147] border border-white/15 text-xs font-mono font-semibold text-[#F6EFE4]">
                <SelectValue placeholder="Pilih Lingkup Wilayah" />
              </SelectTrigger>
              <SelectContent className="bg-[#162C5B] text-[#F6EFE4] rounded-2xl shadow-xl border border-white/15">
                <SelectItem value="Semua Wilayah">Semua Wilayah ({rwRtDisplay})</SelectItem>
                {OFFICIAL_DUSUN_LIST.map((d) => (
                  <SelectItem key={d.id} value={d.name}>
                    {d.name} ({d.totalRw} RW / {d.totalRt} RT)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                type="button"
                onClick={handleDownloadExcel}
                variant="ghost"
                size="sm"
                className="flex-1 sm:flex-initial gap-1.5 rounded-full bg-white/[0.06] hover:bg-[#DFC9A8] border border-white/15 hover:border-[#DFC9A8] text-xs font-mono font-bold text-[#F6EFE4] hover:text-[#0F2147] h-10 px-4 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span>Excel</span>
              </Button>
              <Button
                type="button"
                onClick={handleDownloadPDF}
                variant="ghost"
                size="sm"
                className="flex-1 sm:flex-initial gap-1.5 rounded-full bg-white/[0.06] hover:bg-[#DFC9A8] border border-white/15 hover:border-[#DFC9A8] text-xs font-mono font-bold text-[#F6EFE4] hover:text-[#0F2147] h-10 px-4 cursor-pointer"
              >
                <FileDown className="h-3.5 w-3.5 shrink-0" />
                <span>PDF</span>
              </Button>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* KPI Cards — 4 Kartu Seragam & Presisi */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <SpotlightCard data-valen-dark="true" className="rounded-[22px] bg-gradient-to-br from-[#0F2147] to-[#1E40AF] border-[#DFC9A8]/50 p-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold text-[#DFC9A8] uppercase tracking-[0.16em]">
              Total Penduduk
            </p>
            <h3 className="text-2xl sm:text-3xl font-mono font-bold text-[#F6EFE4] tabular-nums">
              <AnimatedCounter target={stats.total} />
            </h3>
            <p className="text-[11px] text-[#D2E4F4] flex items-center gap-1.5 truncate">
              <Users className="h-3.5 w-3.5 text-[#DFC9A8] shrink-0" /> {sidebarInfo?.pendudukKecPercent || '6,95%'} Penduduk Kec.
            </p>
          </div>
        </SpotlightCard>

        <SpotlightCard className="rounded-[22px] bg-[#162C5B]/85 border-white/12 p-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold text-[#B4D2EA] uppercase tracking-[0.16em]">
              Kepadatan Wilayah
            </p>
            <h3 className="text-2xl sm:text-3xl font-mono font-bold text-[#F6EFE4] tabular-nums">
              <AnimatedCounter target={stats.density} />
            </h3>
            <p className="text-[11px] text-[#B4D2EA] flex items-center gap-1.5 truncate">
              <Home className="h-3.5 w-3.5 text-[#DFC9A8] shrink-0" /> Jiwa/km² ({sidebarInfo?.luasWilayah || '8,85 km²'})
            </p>
          </div>
        </SpotlightCard>

        <SpotlightCard className="rounded-[22px] bg-[#162C5B]/85 border-white/12 p-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold text-[#DFC9A8] uppercase tracking-[0.16em]">
              Laki-Laki
            </p>
            <h3 className="text-2xl sm:text-3xl font-mono font-bold text-[#F6EFE4] tabular-nums">
              <AnimatedCounter target={stats.male} />
            </h3>
            <p className="text-[11px] text-[#B4D2EA] flex items-center gap-1.5 truncate">
              <UserCheck className="h-3.5 w-3.5 text-[#DFC9A8] shrink-0" /> {stats.malePercent}% (Rasio: {stats.sexRatio})
            </p>
          </div>
        </SpotlightCard>

        <SpotlightCard className="rounded-[22px] bg-[#162C5B]/85 border-white/12 p-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold text-[#6EB293] uppercase tracking-[0.16em]">
              Perempuan
            </p>
            <h3 className="text-2xl sm:text-3xl font-mono font-bold text-[#F6EFE4] tabular-nums">
              <AnimatedCounter target={stats.female} />
            </h3>
            <p className="text-[11px] text-[#B4D2EA] flex items-center gap-1.5 truncate">
              <UserCheck className="h-3.5 w-3.5 text-[#6EB293] shrink-0" /> {stats.femalePercent}% Komposisi
            </p>
          </div>
        </SpotlightCard>
      </div>

      {/* Wilayah Administrasi 10 RW dan 30 RT (BPS MFD 2024 — Editable via Admin Website) */}
      <div className="neu-card-elevated p-5 sm:p-6 rounded-[28px] border border-white/60 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Wilayah Administrasi {totalRwCount} RW &amp; {totalRtCount} RT
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
              Berdasarkan Pemutakhiran MFD BPS 2024 (Kecamatan Karangpucung Dalam Angka 2025), Desa Pangawaren terdiri atas {totalRwCount} Rukun Warga (RW) dan {totalRtCount} Rukun Tetangga (RT).
            </p>
          </div>
          <Badge className="neu-btn-dark text-[#d4e157] font-bold text-[9px] sm:text-[10px] w-fit rounded-full px-3 py-1">
            Total {formatNumberId(stats.total)} Jiwa • {rwRtDisplay}
          </Badge>
        </div>

        {/* Rincian RW & Jumlah RT */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(stats.rwBreakdown || []).map((item: any, idx: number) => (
            <div key={idx} className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 space-y-1 text-center">
              <span className="text-[10px] font-condensed font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-0.5 rounded-full inline-block">
                {item.rw}
              </span>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">{item.rt} RT</h4>
              <p className="text-[10px] text-emerald-800 dark:text-emerald-300 font-bold uppercase tracking-tight">
                {item.dusun || 'Desa Pangawaren'}
              </p>
              {item.ketuaRw && (
                <p className="text-[9.5px] text-slate-600 dark:text-slate-400 font-medium line-clamp-1">
                  Ketua RW: {item.ketuaRw}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row: Kelompok Umur & Pekerjaan */}
      <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
        <Card className="rounded-[28px] border border-white/60 neu-card-elevated p-5 sm:p-6 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">Kelompok Usia Penduduk</h3>
            <span className="text-[10px] text-slate-800 dark:text-slate-200 font-bold bg-stone-200/80 dark:bg-stone-800/80 px-2 py-0.5 rounded-md">BPS Cilacap</span>
          </div>
          <div className="h-52 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.ageData} layout="vertical" margin={{ left: 5, right: 10, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="#d5cfc5" />
                <XAxis type="number" tick={{ fontSize: 9, fill: '#334155' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: '#1e293b', fontWeight: 600 }} width={95} />
                <Tooltip formatter={(value: any) => [`${value} Jiwa`, 'Jumlah']} />
                <Bar dataKey="value" fill="#d97706" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-[28px] border border-white/60 neu-card-elevated p-5 sm:p-6 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">Mata Pencaharian Utama</h3>
            <span className="text-[10px] text-slate-800 dark:text-slate-200 font-bold bg-stone-200/80 dark:bg-stone-800/80 px-2 py-0.5 rounded-md">Profil Desa</span>
          </div>
          <div className="h-52 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.jobData} layout="vertical" margin={{ left: 5, right: 10, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="#d5cfc5" />
                <XAxis type="number" tick={{ fontSize: 9, fill: '#334155' }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 8.5, fill: '#1e293b', fontWeight: 600 }} width={105} />
                <Tooltip formatter={(value: any) => [`${value} Orang`, 'Jumlah']} />
                <Bar dataKey="value" fill="#0c1913" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Mutasi Penduduk Bulanan */}
      <Card className="rounded-[28px] border border-white/60 neu-card-elevated p-5 sm:p-6 space-y-3">
        <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-1">
          <div>
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">Dinamika Mutasi Penduduk</h3>
            <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">Pencatatan kelahiran, kematian, kepindahan, dan kedatangan warga.</p>
          </div>
          <Badge className="neu-btn-dark text-[#d4e157] font-bold text-[9px] sm:text-[10px] w-fit rounded-full px-3 py-1">Pembaruan Bulanan</Badge>
        </div>
        <div className="h-52 sm:h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.mutationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d5cfc5" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }} />
              <YAxis tick={{ fontSize: 10, fill: '#334155' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '10px', color: '#1e293b', fontWeight: 600 }} />
              <Line type="monotone" dataKey="lahir" stroke="#059669" name="Lahir" strokeWidth={2.5} />
              <Line type="monotone" dataKey="mati" stroke="#dc2626" name="Mati" strokeWidth={2.5} />
              <Line type="monotone" dataKey="datang" stroke="#0284c7" name="Masuk" strokeWidth={2.5} />
              <Line type="monotone" dataKey="pindah" stroke="#d97706" name="Keluar" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

// ==========================================
// 2. TAB PENDIDIKAN
// ==========================================
function PendidikanTab({ data, totalPenduduk = 5867 }: { data?: any; totalPenduduk?: number } = {}) {
  const def = DEFAULT_VILLAGE_STATISTICS.pendidikan!;
  const eduStats = data?.eduStats || def.eduStats;
  const localSchools = data?.localSchools || def.localSchools;
  const kecamatanSchools = data?.kecamatanSchools || def.kecamatanSchools;
  const educationalPillars = data?.educationalPillars || def.educationalPillars;
  const melekHuruf = data?.melekHuruf || def.melekHuruf;
  const wajibBelajar = data?.wajibBelajar || def.wajibBelajar;
  const satuanDasar = data?.satuanDasar || def.satuanDasar;
  const satuanPaud = data?.satuanPaud || def.satuanPaud;
  const bannerTitle = data?.bannerTitle || def.bannerTitle;
  const bannerDesc = data?.bannerDesc || def.bannerDesc;

  const pendingDataItems = [
    'Jumlah satuan pendidikan menurut jenjang dan status sekolah definitif.',
    'Jumlah peserta didik laki-laki dan perempuan pada setiap jenjang.',
    'Peserta didik berkebutuhan khusus & penerima Program Indonesia Pintar (PIP).',
    'Angka kelulusan, melanjutkan pendidikan, atau putus sekolah.',
    'Jumlah guru dan tenaga kependidikan berdasar status kepegawaian.',
    'Kondisi ruang kelas (baik, rusak ringan, sedang, dan rusak berat).',
    'Ketersediaan perpustakaan, laboratorium, UKS, sanitasi, dan akses internet.',
    'Data akreditasi, sekolah inklusif/sehat, prestasi peserta didik & ekstrakurikuler.',
    'Data pendidikan nonformal (PKBM dan program Paket A, Paket B, serta Paket C).',
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Narrative Header Banner */}
      <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] border border-[#DFC9A8]/35">
        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 h-[2px] bg-[#d4e157] shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#d4e157]">
              Pembangunan Sumber Daya Manusia & Pendidikan
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-condensed font-bold uppercase tracking-tight text-white">
            <SplitTextReveal text={bannerTitle} triggerOnMount />
          </h2>
          <TrackingBlurText triggerOnMount className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {bannerDesc}
          </TrackingBlurText>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card data-valen-dark="true" className="rounded-[22px] p-4 sm:p-5 bg-gradient-to-br from-[#0F2147] to-[#1E40AF] border border-[#DFC9A8]/50 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-[#d4e157] uppercase tracking-wider">Melek Huruf</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-white mt-1">{melekHuruf}</h3>
          <p className="text-[10px] sm:text-xs text-slate-200 mt-0.5 leading-tight font-medium line-clamp-2">Bebas buta aksara</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Wajib Belajar</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-emerald-800 dark:text-emerald-400 mt-1">{wajibBelajar}</h3>
          <p className="text-[10px] sm:text-xs text-emerald-800 dark:text-emerald-400 font-bold mt-0.5 leading-tight line-clamp-2">12 Tahun tuntas</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Pendidikan Dasar</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{satuanDasar}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5 leading-tight line-clamp-2">SDN & MI di Desa</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-blue-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">PAUD & TK</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-blue-800 dark:text-blue-400 mt-1">{satuanPaud}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5 leading-tight line-clamp-2">PAUD, TK &amp; RA Desa Pangawaren</p>
        </Card>
      </div>

      {/* Daftar Sekolah di Desa Pangawaren */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/60 pb-3">
          <div>
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Satuan Pendidikan Teridentifikasi di Desa Pangawaren
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
              Lembaga pendidikan formal dan anak usia dini penopang pemenuhan hak belajar masyarakat Desa Pangawaren.
            </p>
          </div>
          <Badge className="neu-btn-dark text-[#d4e157] font-bold text-[9px] sm:text-[10px] px-3 py-1 rounded-full shrink-0 border border-white/10 self-start sm:self-auto">
            {localSchools.length} Satuan Terdata
          </Badge>
        </div>

        {/* Mobile View: Compact Cards */}
        <div className="block sm:hidden space-y-2">
          {localSchools.map((item: any, idx: number) => (
            <div key={idx} className="p-3.5 neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-800 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className={cn(
                  "px-2.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 border",
                  item.status === 'Negeri' ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-600/40" : "bg-blue-500/10 text-blue-800 dark:text-blue-300 border-blue-300/60 dark:border-blue-600/40"
                )}>
                  {item.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-700 dark:text-slate-300 font-medium pt-0.5">
                <span>{item.jenjang}</span>
                <span className="font-bold text-slate-900 dark:text-white">{item.kategori}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View: Full Table */}
        <div className="hidden sm:block overflow-x-auto neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 p-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-300/40 dark:border-white/10 text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-bold">Nama Lembaga Pendidikan</th>
                <th className="py-3 px-4 font-bold">Jenjang Pendidikan</th>
                <th className="py-3 px-4 font-bold">Kategori</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50 dark:divide-white/10 text-slate-800 dark:text-slate-300">
              {localSchools.map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-white/40 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-950 dark:text-white flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-emerald-800 dark:text-emerald-400 shrink-0" />
                    <span>{item.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 dark:text-slate-300 font-medium">{item.jenjang}</td>
                  <td className="py-3.5 px-4 text-slate-800 dark:text-slate-300 font-medium">{item.kategori}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={cn(
                      "px-3 py-0.5 rounded-full text-[10px] font-bold border",
                      item.status === 'Negeri' ? "bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border-emerald-600/30" : "bg-blue-500/15 text-blue-900 dark:text-blue-300 border-blue-600/30"
                    )}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Catatan Korwilbidik */}
        <div className="p-3.5 sm:p-4 rounded-2xl neu-inset bg-amber-500/10 border border-amber-500/30 dark:bg-amber-950/40 dark:border-amber-700/50 flex items-start gap-2.5 text-amber-950 dark:text-amber-200 text-xs">
          <Info className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
          <p className="text-[10px] sm:text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed font-medium">
            <strong>Catatan Verifikasi:</strong> Lembaga pendidikan anak usia dini lainnya serta rincian lengkap (NPSN, alamat, jumlah siswa, guru, sarpras) perlu dikonfirmasi kembali melalui data resmi Korwilbidik Kecamatan Karangpucung dan Pemerintah Desa Pangawaren.
          </p>
        </div>
      </Card>

      {/* Gambaran Pendidikan Kecamatan Karangpucung (BPS 2025) */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-200/60 pb-3">
          <div>
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Gambaran Pendidikan Kecamatan Karangpucung (TA 2024/2025)
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
              Publikasi <em>Kecamatan Karangpucung Dalam Angka 2025</em> (BPS Kabupaten Cilacap, Vol. 36).
            </p>
          </div>
          <Badge className="text-slate-800 dark:text-slate-200 bg-stone-200/80 dark:bg-stone-800 font-bold text-[9px] sm:text-[10px] px-3 py-1 rounded-full self-start sm:self-auto border border-stone-300/40 dark:border-white/10">
            Data Agregat Kecamatan
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {kecamatanSchools.map((item: any, idx: number) => (
            <div key={idx} className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 text-center space-y-1">
              <span className="text-[10px] text-slate-700 dark:text-slate-300 font-bold block truncate">{item.jenjang}</span>
              <p className="text-xl sm:text-2xl font-condensed font-bold text-slate-950 dark:text-white">{item.jumlah} <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Sekolah</span></p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[#DFC9A8]/10 border border-[#DFC9A8]/35 flex items-start gap-2.5 text-[#F6EFE4] text-xs">
          <Info className="h-4 w-4 text-blue-700 dark:text-blue-300 shrink-0 mt-0.5" />
          <p className="text-[11px] sm:text-xs text-[#D2E4F4] leading-relaxed font-normal">
            <strong>Peringatan Data Agregat:</strong> Angka sekolah pada tabel di atas merupakan total tingkat Kecamatan Karangpucung dan <strong>tidak boleh dianggap sebagai jumlah sekolah yang berada di Desa Pangawaren</strong>. Selain sekolah umum, BPS mencatat lembaga keagamaan (RA, MI, MTs, MA) di mana sebagian data tahun ajaran 2024/2025 dalam tabel BPS ditandai belum tersedia.
          </p>
        </div>
      </Card>

      {/* Tingkat Pendidikan Breakdown Penduduk */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div>
          <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Estimasi Tingkat Pendidikan Terakhir Penduduk
          </h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
            Komposisi jenjang pendidikan warga Desa Pangawaren berdasarkan proporsi profil kependudukan (Populasi {formatNumberId(totalPenduduk)} Jiwa).
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4 neu-inset p-4 sm:p-5 rounded-2xl border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60">
          {eduStats.map((item: any, idx: number) => (
            <div key={idx} className="space-y-1 sm:space-y-1.5">
              <div className="flex justify-between text-[10px] sm:text-xs font-bold">
                <span className="text-slate-800 dark:text-slate-200">{item.label}</span>
                <span className="text-slate-950 dark:text-white">{formatNumberId(item.count)} Jiwa ({item.percent}%)</span>
              </div>
              <div className="w-full bg-stone-200/60 h-2 sm:h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 4 Pilar Kebijakan Pendidikan */}
      <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
        {educationalPillars.map((pillar: any, idx: number) => {
          const PillarIcon = pillar.icon || [GraduationCap, Award, Laptop, Users][idx % 4];
          return (
            <Card key={idx} className="rounded-[28px] p-5 neu-card-elevated border border-white/80 space-y-2 hover:border-emerald-500/40 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-0.5 rounded-full">
                  {pillar.tag}
                </span>
                <PillarIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm">{pillar.title}</h4>
              <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{pillar.desc}</p>
            </Card>
          );
        })}
      </div>

      {/* Data Pendidikan yang Perlu Dihimpun / Dilengkapi */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div>
          <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Agenda Penghimpunan Data Pendidikan Lanjutan
          </h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
            Untuk menyajikan profil pendidikan Desa Pangawaren secara presisi dan komprehensif, data berkut terus dihimpun bersama Korwilbidik Karangpucung dan Pemerintah Desa:
          </p>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {pendingDataItems.map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 flex items-start gap-2.5 text-[11px] text-slate-800 dark:text-slate-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{item}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ==========================================
// 3. TAB KESEHATAN
// ==========================================
function KesehatanTab({ data, rwRtLabel = '10 RW / 30 RT' }: { data?: any; rwRtLabel?: string } = {}) {
  const def = DEFAULT_VILLAGE_STATISTICS.kesehatan!;
  const bpjsPercent = data?.bpjsPercent || def.bpjsPercent;
  const stuntingStatus = data?.stuntingStatus || def.stuntingStatus;
  const posyanduCount = data?.posyanduCount || def.posyanduCount;
  const aksesFaskes = data?.aksesFaskes || def.aksesFaskes;
  const bannerTitle = data?.bannerTitle || def.bannerTitle;
  const bannerDesc = data?.bannerDesc || def.bannerDesc;
  const healthServices = data?.healthServices || def.healthServices;
  const healthInitiatives = data?.healthInitiatives || def.healthInitiatives;

  // Gambaran Fasilitas Kesehatan Kecamatan Karangpucung (Editable via Admin Website; Default BPS Tabel 4.2.1 Podes 2024)
  const kecamatanHealthFacilities =
    Array.isArray(data?.kecamatanFacilities) && data.kecamatanFacilities.length > 0
      ? data.kecamatanFacilities
      : def.kecamatanFacilities || [];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Narrative Header Banner */}
      <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] border border-[#DFC9A8]/35">
        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 h-[2px] bg-emerald-400 shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-emerald-400">
              Pelayanan Promotif, Preventif & Kesehatan Lingkungan
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-condensed font-bold uppercase tracking-tight text-white">
            <LetterWaveText text={bannerTitle} triggerOnMount />
          </h2>
          <BlurInText triggerOnMount className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {bannerDesc}
          </BlurInText>
        </div>
      </div>

      {/* Top Health Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card data-valen-dark="true" className="rounded-[22px] p-4 sm:p-5 bg-gradient-to-br from-[#0F2147] to-[#1E40AF] border border-[#DFC9A8]/50 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-[#d4e157] uppercase tracking-wider">BPJS / KIS</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-white mt-1">{bpjsPercent}</h3>
          <p className="text-[10px] sm:text-xs text-slate-200 mt-0.5 font-medium">Jaminan kesehatan warga</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Stunting</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-emerald-800 dark:text-emerald-400 mt-1">{stuntingStatus}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">Konvergensi RDS & PMT</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Posyandu</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{posyanduCount}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">Melayani {rwRtLabel} di Pangawaren</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Akses Faskes</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{aksesFaskes}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">Ke Puskesmas Karangpucung</p>
        </Card>
      </div>

      {/* Gambaran Fasilitas Kesehatan Kecamatan Karangpucung (BPS 2024) */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-200/60 pb-3">
          <div>
            <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Gambaran Fasilitas Kesehatan Kecamatan Karangpucung (Tahun 2024)
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
              Publikasi BPS Kabupaten Cilacap (<em>Kecamatan Karangpucung Dalam Angka 2025</em>, Tabel 4.2.1).
            </p>
          </div>
          <Badge className="text-slate-800 dark:text-slate-200 bg-stone-200/80 dark:bg-stone-800 font-bold text-[9px] sm:text-[10px] px-3 py-1 rounded-full self-start sm:self-auto border border-stone-300/40 dark:border-white/10">
            Data Agregat Kecamatan
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {kecamatanHealthFacilities.map((item: any, idx: number) => (
            <div key={idx} className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 text-center space-y-1">
              <span className="text-[10px] text-slate-700 dark:text-slate-300 font-bold block truncate">{item.jenis}</span>
              <p className="text-xl sm:text-2xl font-condensed font-bold text-slate-950 dark:text-white">{item.desaMemiliki} <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Desa</span></p>
              <p className="text-[9px] text-slate-600 dark:text-slate-400 font-semibold">{item.keterangan}</p>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-[#DFC9A8]/10 border border-[#DFC9A8]/35 flex items-start gap-2.5 text-[#F6EFE4] text-xs">
          <Info className="h-4 w-4 text-blue-700 dark:text-blue-300 shrink-0 mt-0.5" />
          <p className="text-[11px] sm:text-xs text-[#D2E4F4] leading-relaxed font-normal">
            <strong>Catatan Keterangan BPS:</strong> Angka di atas merupakan jumlah desa di tingkat kecamatan yang memiliki fasilitas sesuai kategori pada tabel BPS, <strong>bukan jumlah fasilitas kesehatan yang berada di Desa Pangawaren</strong>.
          </p>
        </div>
      </Card>

      {/* Sarana & Layanan Kesehatan Desa Pangawaren */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div>
          <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Sarana dan Layanan Kesehatan Masyarakat Desa Pangawaren
          </h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
            Cakupan layanan kesehatan berbasis komunitas yang diselenggarakan secara berkelanjutan di wilayah desa:
          </p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {healthServices.map((srv: any, idx: number) => {
            const ServiceIcon = srv.icon || [Users, Heart, Activity, CheckCircle2, ShieldCheck, Stethoscope][idx % 6];
            return (
              <div key={idx} className="p-4 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-0.5 rounded-full">
                    {srv.tag}
                  </span>
                  <ServiceIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm">{srv.title}</h4>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{srv.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Catatan Verifikasi Pemdes & Instansi Kesehatan */}
        <div className="p-3.5 sm:p-4 rounded-2xl neu-inset bg-amber-500/10 border border-amber-500/30 dark:bg-amber-950/40 dark:border-amber-700/50 flex items-start gap-2.5 text-amber-950 dark:text-amber-200 text-xs">
          <Info className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
          <p className="text-[10px] sm:text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed font-medium">
            <strong>Catatan Verifikasi:</strong> Informasi detail mengenai nama dan titik lokasi posyandu, praktik mandiri bidan, praktik dokter, apotek, poskesdes, serta jadwal operasional layanan kesehatan khusus Desa Pangawaren terus dimutakhirkan melalui koordinasi Pemerintah Desa Pangawaren dan instansi kesehatan terkait.
          </p>
        </div>
      </Card>

      {/* 3 Program Inovasi Kesehatan Unggulan */}
      <div className="space-y-3">
        <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
          Inisiatif Strategis & Pencegahan Kesehatan Komunitas
        </h3>
        <div className="grid md:grid-cols-3 gap-3 sm:gap-4">
          {healthInitiatives.map((item: any, idx: number) => {
            const InitiativeIcon = item.icon || [Activity, Heart, CheckCircle2][idx % 3];
            return (
              <Card key={idx} className="rounded-[28px] p-5 neu-card-elevated border border-white/80 space-y-2.5 hover:border-emerald-500/40 transition-colors">
                <div className="flex items-center justify-between">
                  <span className={cn("text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border", item.color || "bg-emerald-50 text-emerald-800 border-emerald-200")}>
                    {item.badge}
                  </span>
                  <InitiativeIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm">{item.title}</h4>
                <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. TAB SOSIAL
// ==========================================
function SosialTab() {
  const bansosList = [
    { program: 'Program Keluarga Harapan (PKH)', kpm: '480 KPM', desc: 'Bantuan bersyarat bidang kesehatan & pendidikan', budget: 'Kemensos RI' },
    { program: 'Bantuan Pangan Non Tunai (BPNT)', kpm: '640 KPM', desc: 'Penyaluran sembako pangan bergizi', budget: 'Kemensos RI' },
    { program: 'Bantuan Langsung Tunai (BLT Dana Desa)', kpm: '70 KPM', desc: 'Keluarga miskin ekstrem dan lansia tunggal', budget: 'APBDes Pangawaren' },
    { program: 'Penerima Bantuan Iuran JKN (PBI-JK)', kpm: '3.850 Jiwa', desc: 'Iuran jaminan kesehatan BPJS gratis', budget: 'Pemerintah Pusat' },
  ];

  const socialPillars = [
    {
      title: 'Modal Sosial & Gotong Royong',
      desc: 'Kehidupan sosial tumbuh dari kebersamaan dan kepedulian yang mengakar kuat. Menjadi modal sosial penting dalam mendukung pemerintahan, kebersihan lingkungan, dan ketertiban desa.',
      tag: 'Kearifan Lokal',
      icon: HandHeart,
    },
    {
      title: 'Partisipasi Lembaga & Tokoh Masyarakat',
      desc: 'Sinergi aktif Pemerintah Desa, BPD, LKD, tokoh agama, tokoh masyarakat, pemuda (Karang Taruna), perempuan (PKK), serta kelompok warga dalam menjaga keharmonisan.',
      tag: 'Partisipatif',
      icon: Users,
    },
    {
      title: 'Pemberdayaan Inklusif & Kelompok Rentan',
      desc: 'Menciptakan masyarakat yang peduli terhadap kelompok yang membutuhkan perhatian (lansia, disabilitas, dhuafa), peningkatan kapasitas warga, serta penguatan peran perempuan.',
      tag: 'Inklusif',
      icon: Heart,
    },
    {
      title: 'Keamanan Lingkungan (Satkamling 30 RT)',
      desc: 'Ronda malam terpadu di seluruh Pos Ronda/Satkamling aktif untuk menjaga ketenteraman, ketertiban umum, dan kesiapsiagaan sosial warga di 10 RW dan 30 RT Desa Pangawaren.',
      tag: 'Keamanan 100%',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Narrative Header Banner */}
      <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] border border-[#DFC9A8]/35">
        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 h-[2px] bg-blue-400 shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-blue-400">
              Kebersamaan, Gotong Royong & Ketahanan Sosial
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-condensed font-bold uppercase tracking-tight text-white">
            <HighlighterWipeText triggerOnMount>
              Sosial dan Kemasyarakatan
            </HighlighterWipeText>
          </h2>
          <TrackingBlurText triggerOnMount className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            Kehidupan sosial Desa Pangawaren tumbuh dari semangat kebersamaan, kepedulian, dan gotong royong yang menjadi modal sosial utama desa. Pembangunan sosial diarahkan mewujudkan masyarakat yang inklusif, harmonis, serta tangguh menghadapi berbagai dinamika sosial.
          </TrackingBlurText>
        </div>
      </div>

      {/* Overview Cards: Responsive Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
        <Card data-valen-dark="true" className="col-span-2 sm:col-span-1 rounded-[22px] p-4 sm:p-5 bg-gradient-to-br from-[#0F2147] to-[#1E40AF] border border-[#DFC9A8]/50 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-[#d4e157] uppercase tracking-wider">Penerima Bantuan</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-white mt-1">1.190</h3>
          <p className="text-[10px] sm:text-xs text-slate-200 mt-0.5 leading-tight font-medium">KPM Terdata di DTKS Kemensos</p>
        </Card>

        <Card className="rounded-[22px] sm:rounded-[28px] p-3.5 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Lembaga Kemasyarakatan</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">6 LKD</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5 leading-tight">PKK, Karang Taruna, BPD, RT/RW</p>
        </Card>

        <Card className="rounded-[22px] sm:rounded-[28px] p-3.5 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Keamanan Satkamling</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-emerald-800 dark:text-emerald-400 mt-1">100%</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5 leading-tight">Aktif di seluruh 30 RT</p>
        </Card>
      </div>

      {/* 4 Pilar Sosial Kemasyarakatan */}
      <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
        {socialPillars.map((item, idx) => (
          <Card key={idx} className="rounded-[28px] p-5 neu-card-elevated border border-white/80 space-y-2 hover:border-blue-400/80 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 bg-blue-500/15 border border-blue-600/30 px-2.5 py-0.5 rounded-full">
                {item.tag}
              </span>
              <item.icon className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            </div>
            <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm">{item.title}</h4>
            <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{item.desc}</p>
          </Card>
        ))}
      </div>

      {/* Tabel Bantuan Sosial */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div>
          <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">Penyaluran Program Jaring Pengaman Sosial</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">Program bansos resmi terverifikasi DTKS Kemensos di Pangawaren.</p>
        </div>

        {/* Mobile View: Compact Cards (Zero Horizontal Scroll) */}
        <div className="block sm:hidden space-y-2">
          {bansosList.map((item, idx) => (
            <div key={idx} className="p-3.5 neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white truncate">{item.program}</span>
                <span className="font-bold text-emerald-800 dark:text-emerald-400 text-xs shrink-0">{item.kpm}</span>
              </div>
              <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium leading-snug">{item.desc}</p>
              <div className="pt-1 flex items-center justify-between text-[10px]">
                <span className="text-slate-700 dark:text-slate-300 font-semibold">Sumber Anggaran:</span>
                <span className="bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-600/30 px-2.5 py-0.5 rounded-full font-bold">{item.budget}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View: Full Table */}
        <div className="hidden sm:block overflow-x-auto neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 p-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-300/40 dark:border-white/10 text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-bold">Nama Program</th>
                <th className="py-3 px-4 font-bold">Deskripsi Manfaat</th>
                <th className="py-3 px-4 font-bold text-center">Penerima</th>
                <th className="py-3 px-4 font-bold text-right">Sumber Anggaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/50 dark:divide-white/10 text-slate-800 dark:text-slate-300">
              {bansosList.map((item, idx) => (
                <tr key={idx} className="hover:bg-white/40 dark:hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-950 dark:text-white text-xs">
                    {item.program}
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 dark:text-slate-300 font-medium">{item.desc}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-800 dark:text-emerald-400">{item.kpm}</td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-600/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold">{item.budget}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ==========================================
// 5. TAB EKONOMI
// ==========================================
function EkonomiTab({ data }: { data?: any } = {}) {
  const def = DEFAULT_VILLAGE_STATISTICS.ekonomi!;
  const pertanianPercent = data?.pertanianPercent || def.pertanianPercent;
  const padiTahunanTon = data?.padiTahunanTon || def.padiTahunanTon;
  const umkmCount = data?.umkmCount || def.umkmCount;
  const bumdesName = data?.bumdesName || def.bumdesName;
  const bumdesSubtitle = data?.bumdesSubtitle || def.bumdesSubtitle;
  const bumdesUnits = data?.bumdesUnits || def.bumdesUnits;
  const komoditas = data?.komoditas || def.komoditas;
  const ternak = data?.ternak || def.ternak;
  const peluangDesc = data?.peluangDesc || def.peluangDesc;
  const bannerTitle = data?.bannerTitle || def.bannerTitle;
  const bannerDesc = data?.bannerDesc || def.bannerDesc;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Narrative Header Banner */}
      <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] border border-[#DFC9A8]/35">
        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 h-[2px] bg-[#d4e157] shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#d4e157]">
              Pertanian, Peternakan, Perkebunan, UMKM & BUMDes
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-condensed font-bold uppercase tracking-tight text-white">
            <SpringPopText text={bannerTitle} triggerOnMount />
          </h2>
          <TrackingBlurText triggerOnMount className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {bannerDesc}
          </TrackingBlurText>
        </div>
      </div>

      {/* Top Economic Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card data-valen-dark="true" className="rounded-[22px] p-4 sm:p-5 bg-gradient-to-br from-[#0F2147] to-[#1E40AF] border border-[#DFC9A8]/50 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-[#d4e157] uppercase tracking-wider">Pertanian</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-white mt-1">{pertanianPercent}</h3>
          <p className="text-[10px] sm:text-xs text-slate-200 mt-0.5 font-medium">Sektor utama penopang</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Padi Tahunan</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{padiTahunanTon}</h3>
          <p className="text-[10px] sm:text-xs text-emerald-800 dark:text-emerald-400 font-bold mt-0.5">Sawah produktif desa</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">UMKM Terdata</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{umkmCount}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">Usaha mikro & toko warga</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">BUMDes</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-emerald-800 dark:text-emerald-400 mt-1 truncate">{bumdesName}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5 truncate">{bumdesSubtitle}</p>
        </Card>
      </div>

      {/* Program Unggulan BUMDes Mitra Sari Nusantara */}
      <Card className="rounded-[28px] p-5 sm:p-7 neu-card-elevated border border-white/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/60 pb-3">
          <div>
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-600/30 px-3 py-1 rounded-full">
              Kelembagaan Ekonomi Desa Resmi
            </span>
            <h3 className="text-base sm:text-xl font-condensed font-bold uppercase text-slate-900 dark:text-white mt-2">
              {bumdesName} — Motor Kemandirian Ekonomi & Ketahanan Pangan
            </h3>
          </div>
          <Badge className="neu-btn-dark text-[#d4e157] font-bold text-[10px] px-3 py-1 rounded-full self-start sm:self-auto border border-white/10">
            Monitoring Ketahanan Pangan 2026
          </Badge>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs text-slate-700 dark:text-slate-300">
          {bumdesUnits.map((unit: any, idx: number) => {
            const UnitIcon = idx === 0 ? Sprout : Store;
            return (
              <div key={idx} className="p-4 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 space-y-2">
                <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
                  <UnitIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" /> {unit.title}
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  {unit.desc}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Komoditas & Peternakan */}
      <div className="grid md:grid-cols-2 gap-3 sm:gap-6">
        <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
          <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 sm:gap-2">
            <Sprout className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            Komoditas Pertanian, Perkebunan & Pangan
          </h3>
          <div className="space-y-2.5 sm:space-y-3">
            {komoditas.map((item: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 text-[10px] sm:text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                  <p className="text-[9px] text-slate-600 dark:text-slate-400 font-semibold">Estimasi: {item.area}</p>
                </div>
                <span className="font-bold text-emerald-900 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-0.5 rounded-full shrink-0">{item.yield}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
          <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5 sm:gap-2">
            <Store className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            Populasi Peternakan Warga & BUMDes
          </h3>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 text-center">
                <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase">Sapi</p>
                <p className="text-base min-[380px]:text-lg sm:text-xl font-condensed font-bold text-slate-950 dark:text-white mt-0.5 sm:mt-1">{ternak?.sapi ?? 260}</p>
                <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] text-slate-600 dark:text-slate-400 font-bold">Ekor</p>
              </div>
              <div className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 text-center">
                <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase">Kambing</p>
                <p className="text-base min-[380px]:text-lg sm:text-xl font-condensed font-bold text-slate-950 dark:text-white mt-0.5 sm:mt-1">{ternak?.kambing ?? 940}</p>
                <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] text-slate-600 dark:text-slate-400 font-bold">Ekor</p>
              </div>
              <div className="p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 text-center">
                <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase">Unggas</p>
                <p className="text-base min-[380px]:text-lg sm:text-xl font-condensed font-bold text-slate-950 dark:text-white mt-0.5 sm:mt-1">{ternak?.unggas ?? '14K+'}</p>
                <p className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] text-slate-600 dark:text-slate-400 font-bold">Ekor</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl neu-inset border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-950/40 dark:border-emerald-700/50 space-y-1.5">
              <h4 className="font-condensed font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 text-xs sm:text-sm">Peluang Nilai Tambah Ekonomi Desa</h4>
              <p className="text-[11px] sm:text-xs text-emerald-900 dark:text-emerald-300 leading-relaxed font-medium">
                {peluangDesc}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Catatan Statistik Pertanian BPS */}
      <div className="p-3.5 sm:p-4 rounded-2xl neu-inset bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-amber-950 text-xs">
        <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-[10px] sm:text-[11px] text-amber-900 leading-relaxed font-medium">
          <strong>Catatan Rujukan BPS:</strong> Publikasi <em>Kecamatan Karangpucung Dalam Angka 2025</em> memuat statistik pertanian dan perekonomian pada tingkat kecamatan. Angka agregat kecamatan tidak dapat langsung digunakan sebagai angka produksi atau potensi ekonomi Desa Pangawaren secara spesifik. Luas lahan pertanian, komoditas utama, hasil panen, dan kelompok tani di atas mengacu pada estimasi luasan produktif lokal dan konfirmasi Pemdes Pangawaren.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// 6. TAB PEMBANGUNAN DESA
// ==========================================
function PembangunanTab({ data, rwRtLabel = '10 RW / 30 RT' }: { data?: any; rwRtLabel?: string } = {}) {
  const def = DEFAULT_VILLAGE_STATISTICS.pembangunan!;
  const jalanDesaPanjang = data?.jalanDesaPanjang || def.jalanDesaPanjang;
  const aksesKabupaten = data?.aksesKabupaten || def.aksesKabupaten;
  const transportasiDarat = data?.transportasiDarat || def.transportasiDarat;
  const pjuTitik = data?.pjuTitik || def.pjuTitik;
  const bannerTitle = data?.bannerTitle || def.bannerTitle;
  const bannerDesc = data?.bannerDesc || def.bannerDesc;
  const catatanAksesibilitas = data?.catatanAksesibilitas || def.catatanAksesibilitas;
  const tenDirections = data?.tenDirections || def.tenDirections;
  const prioritasInfrastruktur = data?.prioritasInfrastruktur || def.prioritasInfrastruktur;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Narrative Header Banner */}
      <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] border border-[#DFC9A8]/35">
        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 h-[2px] bg-[#d4e157] shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#d4e157]">
              Partisipatif, Transparan, Berkelanjutan & Tepat Kebutuhan
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-condensed font-bold uppercase tracking-tight text-white">
            <ScrambleDecodeText text={bannerTitle} triggerOnMount durationMs={700} />
          </h2>
          <BlurInText triggerOnMount className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {bannerDesc}
          </BlurInText>
        </div>
      </div>

      {/* Overview Indikator Akses & Pembangunan */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card data-valen-dark="true" className="rounded-[22px] p-4 sm:p-5 bg-gradient-to-br from-[#0F2147] to-[#1E40AF] border border-[#DFC9A8]/50 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-[#d4e157] uppercase tracking-wider">Jalan Desa</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-white mt-1">{jalanDesaPanjang}</h3>
          <p className="text-[10px] sm:text-xs text-slate-200 mt-0.5 font-medium">Konektivitas {rwRtLabel}</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Akses Kabupaten</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{aksesKabupaten}</h3>
          <p className="text-[10px] sm:text-xs text-emerald-800 dark:text-emerald-400 font-bold mt-0.5">Ke ibu kota Kab. Cilacap</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Transportasi Darat</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{transportasiDarat}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">14 desa terhubung (BPS)</p>
        </Card>

        <Card className="rounded-[28px] p-4 sm:p-5 neu-card-elevated border border-white/80 space-y-1 hover:border-emerald-500/40 transition-colors">
          <p className="text-[10px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Penerangan Jalan</p>
          <h3 className="text-xl sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white mt-1">{pjuTitik}</h3>
          <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">PJU di {rwRtLabel}</p>
        </Card>
      </div>

      {/* Catatan BPS Aksesibilitas & Transportasi */}
      <div className="p-4 rounded-2xl bg-[#DFC9A8]/10 border border-[#DFC9A8]/35 flex items-start gap-2.5 text-[#F6EFE4] text-xs">
        <Info className="h-4 w-4 text-blue-700 dark:text-blue-300 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-xs text-[#DFC9A8]">Infrastruktur, Transportasi & Aksesibilitas Wilayah (BPS 2024)</p>
          <p className="text-[11px] sm:text-xs text-[#D2E4F4] leading-relaxed font-normal">
            {catatanAksesibilitas}
          </p>
        </div>
      </div>

      {/* 10 Arah Pembangunan Desa Pangawaren */}
      <Card className="rounded-[28px] p-5 sm:p-7 neu-card-elevated border border-white/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-200/60 pb-3">
          <div>
            <h3 className="text-sm sm:text-base font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              10 Arah Kebijakan Pembangunan Desa Pangawaren
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 font-medium">
              Pilar komprehensif mewujudkan Desa Pangawaren yang maju, mandiri, berkarakter, dan sejahtera.
            </p>
          </div>
          <Badge className="neu-btn-dark text-[#d4e157] font-bold text-[10px] px-3 py-1 rounded-full self-start sm:self-auto border border-white/10">
            Roadmap RPJMDes
          </Badge>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          {tenDirections.map((dir: any) => (
            <div key={dir.no} className="p-3.5 sm:p-4 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 space-y-1 hover:border-emerald-500/40 transition-colors">
              <div className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-[#070b10] text-[#d4e157] font-condensed font-bold text-[10px] flex items-center justify-center shrink-0">
                  {dir.no}
                </span>
                <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm">
                  {dir.title}
                </h4>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed pl-7 font-medium">
                {dir.desc}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Program Pembangunan Prioritas */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">Capaian Infrastruktur & Fasilitas Publik</h3>
        <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
          {prioritasInfrastruktur.map((item: any, idx: number) => (
            <div key={idx} className="p-4 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 dark:bg-stone-900/60 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-600/30 px-2.5 py-0.5 rounded-full">
                  {item.tag}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> {item.status}
                </span>
              </div>
              <h4 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-xs sm:text-sm">{item.title}</h4>
              <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ==========================================
// 7. TAB SDGS DESA (18 GOL PEMBANGUNAN)
// ==========================================
function SDGsTab({ data }: { data?: any } = {}) {
  const def = DEFAULT_VILLAGE_STATISTICS.sdgs!;
  const skorTotal = data?.skorTotal ?? def.skorTotal;
  const bannerTitle = data?.bannerTitle || `Skor SDGs Desa: ${skorTotal}`;
  const bannerDesc = data?.bannerDesc || def.bannerDesc;
  const sdgsGoals = data?.goals || def.goals;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Banner SDGs */}
      <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[24px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] relative overflow-hidden shadow-[0_18px_40px_-18px_rgba(0,0,0,0.5)] border border-[#DFC9A8]/35">
        <div className="relative z-10 max-w-2xl space-y-2 sm:space-y-3">
          <div className="inline-flex items-center gap-2">
            <span className="w-5 h-[2px] bg-[#d4e157] shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#d4e157]">
              18 Tujuan Pembangunan Berkelanjutan (SDGs Desa)
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl md:text-3xl font-condensed font-bold uppercase tracking-tight text-white">
            <StrokeFillText text={bannerTitle} triggerOnMount />
          </h2>
          <TrackingBlurText triggerOnMount className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {bannerDesc}
          </TrackingBlurText>
        </div>
      </div>

      {/* 18 Goals Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {sdgsGoals.map((g: any) => (
          <div
            key={g.no}
            className="p-4 sm:p-5 rounded-2xl neu-card-elevated border border-white/80 hover:border-emerald-500/40 transition-all flex flex-col justify-between min-h-[140px] space-y-3 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span
                className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg text-white font-condensed font-bold text-xs flex items-center justify-center shrink-0 shadow-xs"
                style={{ backgroundColor: g.color }}
              >
                {g.no}
              </span>
              <span className="text-[8px] min-[380px]:text-[9px] sm:text-[10px] font-bold text-slate-800 dark:text-slate-200 bg-stone-300/70 dark:bg-stone-800 px-2.5 py-0.5 rounded-full truncate max-w-[85px] sm:max-w-none text-center">
                {g.status}
              </span>
            </div>

            <h4 className="font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white text-xs sm:text-sm leading-snug line-clamp-2">
              {g.title}
            </h4>

            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[9px] sm:text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-300 text-[8px] sm:text-[10px] uppercase tracking-wider font-bold">Capaian</span>
                <span className="text-slate-950 dark:text-white font-condensed font-bold">{g.score}%</span>
              </div>
              <div className="w-full bg-stone-200/60 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${g.score}%`, backgroundColor: g.color }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 8. TAB INDEKS DESA (RESMI KEMENDESA PDT 2026)
// ==========================================
interface DimensiMeta extends StatistikIndeksDimensi {
  icon: any;
}

const DIMENSION_ICONS: Record<number, any> = {
  1: Activity,
  2: HandHeart,
  3: TrendingUp,
  4: Sprout,
  5: Building2,
  6: Scale,
};

function IndeksTab({ data }: { data?: Partial<StatistikIndeksData> } = {}) {
  const { toast } = useToast();
  const [activeSubView, setActiveSubView] = useState<'dashboard' | 'indikator' | 'strategis'>('dashboard');
  const [selectedDimensiFilter, setSelectedDimensiFilter] = useState<string>('all');
  const [selectedScoreFilter, setSelectedScoreFilter] = useState<string>('all');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const def = DEFAULT_VILLAGE_STATISTICS.indeks || OFFICIAL_INDEKS_DESA_2026;
  const tahun = data?.tahun || def.tahun || 2026;
  const tahunSebelumnya = data?.tahunSebelumnya || def.tahunSebelumnya || 2025;
  const kodeDesa = data?.kodeDesa || def.kodeDesa || '33.01.12.2002';
  const dasarHukum = data?.dasarHukum || def.dasarHukum || 'Kepmen Desa PDT No. 728 Tahun 2026';
  const skorTotal = Number(data?.skorTotal ?? def.skorTotal ?? 79.84);
  const skorSebelumnya = Number(data?.skorSebelumnya ?? def.skorSebelumnya ?? 77.64);
  const skorMentah = data?.skorMentah ?? def.skorMentah ?? 507;
  const skorMaks = data?.skorMaks ?? def.skorMaks ?? 635;
  const skorMentahSebelumnya = data?.skorMentahSebelumnya ?? def.skorMentahSebelumnya ?? 493;
  const statusMandiri = data?.status || def.status || 'Desa Mandiri';
  const statusSebelumnya = data?.statusSebelumnya || def.statusSebelumnya || 'Desa Maju';
  const deltaSkor = skorTotal - skorSebelumnya;
  const verifikasiInfo = data?.verifikasiInfo || def.verifikasiInfo || 'Terverifikasi 100% Desa–Provinsi';

  const rawDims: StatistikIndeksDimensi[] =
    Array.isArray(data?.dimensions) && data.dimensions.length > 0
      ? data.dimensions
      : def.dimensions || OFFICIAL_INDEKS_DESA_2026.dimensions;

  const dimensions: DimensiMeta[] = useMemo(() => {
    return rawDims.map((d) => ({
      ...d,
      icon: DIMENSION_ICONS[d.no] || Award,
      fullName: d.fullName || `Dimensi ${d.name}`,
    }));
  }, [rawDims]);

  const subDimensions: StatistikIndeksSubDimensi[] = useMemo(() => {
    return Array.isArray(data?.subDimensions) && data.subDimensions.length > 0
      ? data.subDimensions
      : OFFICIAL_INDEKS_SUBDIMENSIONS_2026;
  }, [data?.subDimensions]);

  const allIndicators: StatistikIndeksIndicator[] = useMemo(() => {
    return Array.isArray(data?.indicators) && data.indicators.length > 0
      ? data.indicators
      : OFFICIAL_INDEKS_INDICATORS_2026;
  }, [data?.indicators]);

  const strategicIcons = [Stethoscope, BookOpen, Store, Sprout, ShieldCheck];
  const strategicSteps = useMemo(() => {
    const source =
      Array.isArray(data?.strategicSteps) && data.strategicSteps.length > 0
        ? data.strategicSteps
        : OFFICIAL_STRATEGIC_STEPS_2026;
    return source.map((s, idx) => ({
      ...s,
      no: s.no || idx + 1,
      icon: strategicIcons[idx % strategicIcons.length],
    }));
  }, [data?.strategicSteps]);

  const priorityCounts = useMemo(() => {
    const sp = allIndicators.filter((i) => i.priority === 'Super Prioritas').length;
    const p = allIndicators.filter((i) => i.priority === 'Prioritas').length;
    const changed = allIndicators.filter(
      (i) => typeof i.score2025 === 'number' && i.score2025 !== i.score
    ).length;
    return { sp, p, changed };
  }, [allIndicators]);

  const filteredIndicators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allIndicators.filter((item) => {
      const matchDimensi = selectedDimensiFilter === 'all' || item.dimensiId === selectedDimensiFilter;
      const matchScore = selectedScoreFilter === 'all' || item.score.toString() === selectedScoreFilter;
      const matchPriority =
        selectedPriorityFilter === 'all' ||
        (selectedPriorityFilter === 'sp' && item.priority === 'Super Prioritas') ||
        (selectedPriorityFilter === 'p' && item.priority === 'Prioritas') ||
        (selectedPriorityFilter === 'changed' &&
          typeof item.score2025 === 'number' &&
          item.score2025 !== item.score);
      const matchSearch =
        q === '' ||
        item.indicator.toLowerCase().includes(q) ||
        item.achievement.toLowerCase().includes(q) ||
        item.dimensiName.toLowerCase().includes(q) ||
        (item.subDimensi || '').toLowerCase().includes(q) ||
        (item.perangkat || '').toLowerCase().includes(q);
      return matchDimensi && matchScore && matchPriority && matchSearch;
    });
  }, [allIndicators, selectedDimensiFilter, selectedScoreFilter, selectedPriorityFilter, searchQuery]);

  const scoreStats = useMemo(() => {
    const s5 = allIndicators.filter((i) => i.score === 5).length;
    const s4 = allIndicators.filter((i) => i.score === 4).length;
    const s3 = allIndicators.filter((i) => i.score === 3).length;
    const s2 = allIndicators.filter((i) => i.score === 2).length;
    const s1 = allIndicators.filter((i) => i.score === 1).length;
    return { s5, s4, s3, s2, s1, total: allIndicators.length || 1 };
  }, [allIndicators]);

  const chartDimensiData = useMemo(() => {
    return dimensions.map((d) => ({
      name: d.name === 'Tata Kelola Pemerintahan Desa' ? 'Tata Kelola' : d.name,
      fullName: d.fullName,
      skor2026: d.percent ?? Number(((d.scoreAvg / 5) * 100).toFixed(2)),
      skor2025: d.percent2025,
      scoreRaw: d.scoreRaw,
      scoreMax: d.scoreMax,
      scoreAvg: d.scoreAvg,
      status: d.status,
    }));
  }, [dimensions]);

  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      const wsDimensi = XLSX.utils.json_to_sheet(
        dimensions.map((d) => ({
          'No Dimensi': d.no,
          'Nama Dimensi': d.fullName,
          'Skor 2025': d.scoreRaw2025 ?? '-',
          'Persen 2025 (%)': d.percent2025 ?? '-',
          'Skor 2026': d.scoreRaw ?? '-',
          'Skor Maks': d.scoreMax ?? d.totalIndicators * 5,
          'Persen 2026 (%)': d.percent ?? Number(((d.scoreAvg / 5) * 100).toFixed(2)),
          'Rata-rata (1-5)': d.scoreAvg,
          'Super Prioritas': d.superPrioritas ?? 0,
          'Prioritas': d.prioritas ?? 0,
          'Status Capaian': d.status,
          'Jumlah Indikator': d.totalIndicators,
          'Keterangan': d.desc,
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsDimensi, `${dimensions.length} Dimensi ${tahun}`);

      const wsSub = XLSX.utils.json_to_sheet(
        subDimensions.map((s, idx) => ({
          'No': idx + 1,
          'Dimensi': s.dimensiName,
          'Sub-Dimensi': s.name,
          'Jml Indikator': s.totalIndicators,
          'Skor Maks': s.scoreMax,
          'Skor 2025': s.score2025,
          'Persen 2025 (%)': s.percent2025,
          'Skor 2026': s.score2026,
          'Persen 2026 (%)': s.percent2026,
          'Delta': s.delta,
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsSub, `${subDimensions.length} Sub-Dimensi`);

      const wsIndikator = XLSX.utils.json_to_sheet(
        allIndicators.map((item, idx) => ({
          'No Urut': idx + 1,
          'Dimensi': item.dimensiName,
          'Sub-Dimensi': item.subDimensi || '-',
          'Perangkat Indikator': item.perangkat || '-',
          'Nama Indikator': item.indicator,
          'Skor 2025': item.score2025 ?? '-',
          'Skor 2026': item.score,
          'Prioritas': item.priority || 'Target',
          'Hasil / Capaian': item.achievement,
          'Rekomendasi Intervensi': item.intervensi || '-',
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsIndikator, `${allIndicators.length} Indikator`);

      XLSX.writeFile(wb, `Indeks_Desa_Pangawaren_${tahun}.xlsx`);
      toast({
        title: 'Ekspor Excel Berhasil',
        description: `Data resmi Indeks Desa ${tahun} (${statusMandiri}) berhasil diunduh.`,
      });
    } catch {
      toast({
        title: 'Gagal Ekspor',
        description: 'Terjadi kesalahan saat mengekspor data Excel.',
        variant: 'destructive',
      });
    }
  };

  const handleExportPDF = () => {
    try {
      const pdf = new jsPDF();
      pdf.setFontSize(15);
      pdf.text(`Laporan Resmi Indeks Desa (ID) ${tahun} — ${statusMandiri.toUpperCase()}`, 14, 18);
      pdf.setFontSize(9.5);
      pdf.text(`Desa: Pangawaren | Kode: ${kodeDesa} | Kec. Karangpucung, Kab. Cilacap, Jawa Tengah`, 14, 25);
      pdf.text(`Skor ${tahun}: ${skorTotal.toFixed(2)} (${skorMentah}/${skorMaks}) | Status ${tahunSebelumnya}: ${statusSebelumnya} (${skorSebelumnya.toFixed(2)})`, 14, 31);
      pdf.text(`Dasar Hukum: ${dasarHukum}`, 14, 37);

      autoTable(pdf, {
        startY: 43,
        head: [['No', 'Dimensi', '2025', '2026', 'Maks', '% 2026', 'SP/P', 'Status']],
        body: dimensions.map((d) => [
          d.no.toString(),
          d.name,
          d.scoreRaw2025 !== undefined ? d.scoreRaw2025.toString() : '-',
          d.scoreRaw !== undefined ? d.scoreRaw.toString() : d.scoreAvg.toFixed(2),
          d.scoreMax !== undefined ? d.scoreMax.toString() : (d.totalIndicators * 5).toString(),
          d.percent !== undefined ? `${d.percent.toFixed(2)}%` : `${((d.scoreAvg / 5) * 100).toFixed(1)}%`,
          `${d.superPrioritas ?? 0}/${d.prioritas ?? 0}`,
          d.status,
        ]),
        headStyles: { fillColor: [15, 33, 71] },
      });

      pdf.save(`Laporan_Indeks_Desa_Pangawaren_${tahun}.pdf`);
      toast({
        title: 'Ekspor PDF Berhasil',
        description: `Dokumen PDF Indeks Desa ${tahun} sedang diunduh.`,
      });
    } catch {
      toast({
        title: 'Gagal Ekspor',
        description: 'Terjadi kesalahan saat menyusun dokumen PDF.',
        variant: 'destructive',
      });
    }
  };

  const getScoreBadge = (score: number) => {
    switch (score) {
      case 5:
        return <Badge className="bg-emerald-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">Skor 5 • Sangat Baik</Badge>;
      case 4:
        return <Badge className="bg-teal-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">Skor 4 • Baik</Badge>;
      case 3:
        return <Badge className="bg-amber-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">Skor 3 • Prioritas</Badge>;
      case 2:
        return <Badge className="bg-orange-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">Skor 2 • Kritis</Badge>;
      case 1:
        return <Badge className="bg-rose-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">Skor 1 • Kritis</Badge>;
      default:
        return <Badge className="bg-slate-600 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full">Skor {score}</Badge>;
    }
  };

  const getPriorityBadge = (priority?: string) => {
    if (priority === 'Super Prioritas') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-400/40 whitespace-nowrap">
          Super Prioritas
        </span>
      );
    }
    if (priority === 'Prioritas') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/40 whitespace-nowrap">
          Prioritas
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* HEADER BANNER: STATUS INDEKS DESA */}
      <div
        data-valen-dark="true"
        className="rounded-[24px] p-6 sm:p-8 bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] shadow-[0_18px_40px_-18px_rgba(15,33,71,0.5)] relative overflow-hidden border border-[#DFC9A8]/35"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Award className="w-56 h-56 text-[#DFC9A8]" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] sm:text-xs font-bold uppercase tracking-widest">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
              Resmi {tahun} • Terverifikasi 100%
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#F6EFE4] text-[10px] sm:text-xs font-semibold">
              <MapPin className="h-3.5 w-3.5 text-[#DFC9A8]" />
              Kode Desa: {kodeDesa} • Karangpucung, Cilacap
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[2px] bg-[#DFC9A8] shrink-0" />
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#DFC9A8]">
                  {dasarHukum}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-condensed font-bold uppercase tracking-tight text-[#F6EFE4] leading-tight">
                {data?.bannerTitle ? (
                  <MaskRevealText triggerOnMount>{data.bannerTitle}</MaskRevealText>
                ) : (
                  <>
                    <MaskRevealText triggerOnMount>Status Desa:</MaskRevealText>{' '}
                    <HighlighterWipeText triggerOnMount delay={0.28} className="text-[#DFC9A8]">
                      {statusMandiri}
                    </HighlighterWipeText>
                  </>
                )}
              </h2>
              <TrackingBlurText triggerOnMount className="text-xs sm:text-sm text-[#D2E4F4] leading-relaxed max-w-2xl font-medium">
                {data?.bannerDesc ||
                  `Data resmi Indeks Desa ${tahun} Kementerian Desa PDT (Kode ${kodeDesa} • ${verifikasiInfo}) mencatat skor total ${skorTotal.toFixed(2)} (${skorMentah}/${skorMaks}) dengan status ${statusMandiri}.`}
              </TrackingBlurText>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <Button
                  onClick={handleExportPDF}
                  size="sm"
                  data-light-btn="true"
                  className="bg-[#DFC9A8] hover:bg-[#F6EFE4] text-[#0F2147] font-bold text-xs rounded-full h-10 px-5 shadow-sm"
                >
                  <FileDown className="h-4 w-4 mr-2" />
                  Unduh Laporan (PDF)
                </Button>
                <Button
                  onClick={handleExportExcel}
                  size="sm"
                  data-light-btn="true"
                  className="bg-[#F6EFE4] hover:bg-[#E4EFF8] text-[#0F2147] font-bold text-xs rounded-full h-10 px-5 shadow-xs transition-colors"
                >
                  <Download className="h-4 w-4 mr-2 shrink-0" />
                  Unduh Data (XLSX)
                </Button>
              </div>
            </div>

            {/* Status Highlight Card */}
            <div className="lg:col-span-4 bg-white/[0.07] backdrop-blur-md rounded-[28px] p-5 border border-white/15 text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#DFC9A8]/20 border border-[#DFC9A8]/35 text-[#DFC9A8] text-[10px] font-black uppercase tracking-wider">
                <Sparkles className="h-3 w-3" /> Indeks Desa {tahun}
              </div>
              <div className="text-3xl sm:text-4xl font-condensed font-bold text-emerald-300 uppercase tracking-wider">
                {statusMandiri.toUpperCase()}
              </div>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-2xl sm:text-3xl font-mono font-black text-[#F6EFE4]">
                  {skorTotal.toFixed(2)}
                </span>
                <span className="text-xs font-mono text-[#D2E4F4]">
                  ({skorMentah}/{skorMaks})
                </span>
              </div>
              <p className="text-[11px] text-[#D2E4F4] font-medium">
                {deltaSkor >= 0 ? 'Naik' : 'Turun'} dari <strong className="text-[#F6EFE4]">{statusSebelumnya}</strong> ({skorSebelumnya.toFixed(2)}, {tahunSebelumnya}) •{' '}
                <strong className={deltaSkor >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                  {deltaSkor >= 0 ? '+' : ''}{deltaSkor.toFixed(2)} poin
                </strong>
              </p>

              <div className="pt-3 border-t border-white/12 grid grid-cols-2 gap-2 text-center">
                <div className="p-2.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <p className="text-[9px] uppercase font-bold text-[#D2E4F4]">Total Indikator</p>
                  <p className="text-xl font-condensed font-bold text-[#DFC9A8]">{allIndicators.length}</p>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/[0.06] border border-white/10">
                  <p className="text-[9px] uppercase font-bold text-[#D2E4F4]">Cakupan Dimensi</p>
                  <p className="text-xl font-condensed font-bold text-[#DFC9A8]">{dimensions.length} Dimensi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SUB-NAVIGASI VIEW: 3 TAB VIEW */}
      <div className="grid grid-cols-3 gap-1 sm:gap-2 p-1 sm:p-1.5 bg-[#E4EFF8] dark:bg-white/[0.05] rounded-2xl sm:rounded-full border border-[#0F2147]/12 dark:border-white/10 w-full">
        <button
          onClick={() => setActiveSubView('dashboard')}
          data-sliding-pill-active={activeSubView === 'dashboard' ? 'true' : undefined}
          className={cn(
            'w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 sm:gap-2',
            activeSubView === 'dashboard'
              ? 'bg-[#1E40AF] text-[#F5EFE6] shadow-sm'
              : 'text-[#0F2147] dark:text-[#D2E4F4] hover:bg-white/60 dark:hover:bg-white/10'
          )}
        >
          <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">{dimensions.length} Dimensi</span>
            <span className="hidden sm:inline">Dashboard {dimensions.length} Dimensi</span>
          </span>
        </button>

        <button
          onClick={() => setActiveSubView('indikator')}
          data-sliding-pill-active={activeSubView === 'indikator' ? 'true' : undefined}
          className={cn(
            'w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 sm:gap-2',
            activeSubView === 'indikator'
              ? 'bg-[#1E40AF] text-[#F5EFE6] shadow-sm'
              : 'text-[#0F2147] dark:text-[#D2E4F4] hover:bg-white/60 dark:hover:bg-white/10'
          )}
        >
          <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span className="truncate">
            <span className="sm:hidden">{allIndicators.length} Indikator</span>
            <span className="hidden sm:inline">{allIndicators.length} Indikator Lapangan</span>
          </span>
        </button>

        <button
          onClick={() => setActiveSubView('strategis')}
          data-sliding-pill-active={activeSubView === 'strategis' ? 'true' : undefined}
          className={cn(
            'w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 sm:gap-2',
            activeSubView === 'strategis'
              ? 'bg-[#1E40AF] text-[#F5EFE6] shadow-sm'
              : 'text-[#0F2147] dark:text-[#D2E4F4] hover:bg-white/60 dark:hover:bg-white/10'
          )}
        >
          <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span className="truncate">5 Langkah Strategis</span>
        </button>
      </div>

      {/* ========================================= */}
      {/* 1. VIEW: DASHBOARD 6 DIMENSI              */}
      {/* ========================================= */}
      {activeSubView === 'dashboard' && (
        <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
          {/* Ringkasan Skor Indikator Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
            <Card className="rounded-2xl p-3.5 sm:p-4 neu-card-elevated border border-emerald-500/30 space-y-1">
              <p className="text-[9px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">Skor 5 (Sangat Baik)</p>
              <h4 className="text-xl sm:text-2xl font-condensed font-bold text-emerald-800 dark:text-emerald-300">
                {scoreStats.s5} <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Indikator</span>
              </h4>
              <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                {((scoreStats.s5 / scoreStats.total) * 100).toFixed(1)}% Maksimal
              </p>
            </Card>

            <Card className="rounded-2xl p-3.5 sm:p-4 neu-card-elevated border border-teal-500/30 space-y-1">
              <p className="text-[9px] font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider">Skor 4 (Baik)</p>
              <h4 className="text-xl sm:text-2xl font-condensed font-bold text-teal-800 dark:text-teal-300">
                {scoreStats.s4} <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Indikator</span>
              </h4>
              <p className="text-[10px] font-bold text-teal-700 dark:text-teal-300">
                {((scoreStats.s4 / scoreStats.total) * 100).toFixed(1)}% Memadai
              </p>
            </Card>

            <Card className="rounded-2xl p-3.5 sm:p-4 neu-card-elevated border border-amber-500/30 space-y-1">
              <p className="text-[9px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">Skor 3 (Prioritas)</p>
              <h4 className="text-xl sm:text-2xl font-condensed font-bold text-amber-800 dark:text-amber-300">
                {scoreStats.s3} <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Indikator</span>
              </h4>
              <p className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                {((scoreStats.s3 / scoreStats.total) * 100).toFixed(1)}% Perlu Perhatian
              </p>
            </Card>

            <Card className="rounded-2xl p-3.5 sm:p-4 neu-card-elevated border border-orange-500/30 space-y-1">
              <p className="text-[9px] font-bold text-orange-800 dark:text-orange-300 uppercase tracking-wider">Skor 2 (Kritis)</p>
              <h4 className="text-xl sm:text-2xl font-condensed font-bold text-orange-800 dark:text-orange-300">
                {scoreStats.s2} <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Indikator</span>
              </h4>
              <p className="text-[10px] font-bold text-orange-700 dark:text-orange-300">
                {((scoreStats.s2 / scoreStats.total) * 100).toFixed(1)}% Super Prioritas
              </p>
            </Card>

            <Card className="rounded-2xl p-3.5 sm:p-4 neu-card-elevated border border-rose-500/30 space-y-1 col-span-2 sm:col-span-1">
              <p className="text-[9px] font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider">Skor 1 (Kritis)</p>
              <h4 className="text-xl sm:text-2xl font-condensed font-bold text-rose-800 dark:text-rose-300">
                {scoreStats.s1} <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Indikator</span>
              </h4>
              <p className="text-[10px] font-bold text-rose-700 dark:text-rose-300">
                {((scoreStats.s1 / scoreStats.total) * 100).toFixed(1)}% Super Prioritas
              </p>
            </Card>
          </div>

          {/* Tren Singkat 2025 → 2026 */}
          <Card className="rounded-[24px] p-5 neu-card-elevated border border-[#0F2147]/12 dark:border-white/10">
            <div className="grid sm:grid-cols-4 gap-4 items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Skor {tahunSebelumnya} ({statusSebelumnya})
                </p>
                <p className="text-2xl font-mono font-bold text-[#0F2147] dark:text-[#F6EFE4]">
                  {skorSebelumnya.toFixed(2)}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {skorMentahSebelumnya}/{skorMaks} • Kepmen 343/2025
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Skor {tahun} ({statusMandiri})
                </p>
                <p className="text-2xl font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {skorTotal.toFixed(2)}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {skorMentah}/{skorMaks} • Terverifikasi 100%
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#1E40AF] dark:text-[#B4D2EA]">
                  Kenaikan Tahunan
                </p>
                <p className="text-2xl font-mono font-bold text-[#1E40AF] dark:text-[#B4D2EA]">
                  {deltaSkor >= 0 ? '+' : ''}{deltaSkor.toFixed(2)}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {skorMentah - skorMentahSebelumnya >= 0 ? '+' : ''}{skorMentah - skorMentahSebelumnya} skor mentah • {priorityCounts.changed} indikator berubah
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                  Rekomendasi Prioritas
                </p>
                <p className="text-2xl font-mono font-bold text-rose-700 dark:text-rose-300">
                  {priorityCounts.sp} <span className="text-sm font-bold text-amber-700 dark:text-amber-300">/ {priorityCounts.p}</span>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Super Prioritas / Prioritas ({tahun})
                </p>
              </div>
            </div>
          </Card>

          {/* Grafik Bar Perbandingan 6 Dimensi (2025 vs 2026) */}
          <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/60 dark:border-white/10 pb-3">
              <div>
                <h3 className="text-sm sm:text-base font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Grafik Capaian {dimensions.length} Dimensi Indeks Desa ({tahunSebelumnya} vs {tahun})
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-300 font-medium">
                  Persentase capaian aktual per dimensi dibandingkan terhadap target maksimal 100%.
                </p>
              </div>
              <Badge className="bg-[#0F2147] text-[#DFC9A8] text-[10px] font-bold px-3 py-1 rounded-full self-start sm:self-auto border border-white/10">
                Peringkat 8 / 14 Desa Karangpucung
              </Badge>
            </div>

            <div className="h-[290px] sm:h-[330px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartDimensiData} margin={{ top: 10, right: 12, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} stroke="#94a3b8" />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={-10}
                    textAnchor="end"
                    tick={{ fontSize: 10.5, fontWeight: 700, fill: '#3b5075' }}
                  />
                  <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 10, fontWeight: 700, fill: '#3b5075' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-[#0F2147] text-[#F5EFE6] p-3 rounded-xl border border-[#B4D2EA]/30 shadow-xl text-xs space-y-1">
                            <p className="font-bold text-[#DFC9A8]">{d.fullName}</p>
                            {d.skor2025 !== undefined && (
                              <p className="text-[#D2E4F4]">Capaian {tahunSebelumnya}: <strong>{d.skor2025.toFixed(2)}%</strong></p>
                            )}
                            <p className="text-[#F5EFE6]">
                              Capaian {tahun}: <strong>{d.skor2026.toFixed(2)}%</strong> ({d.scoreRaw ?? '-'}/{d.scoreMax ?? '-'})
                            </p>
                            <p className="text-[10px] text-emerald-300 font-semibold">{d.status} • Avg {d.scoreAvg.toFixed(2)}/5</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, fontWeight: 600 }} />
                  <Bar dataKey="skor2025" name={`Capaian ${tahunSebelumnya} (%)`} fill="#94a3b8" radius={[6, 6, 0, 0]} barSize={20} />
                  <Bar dataKey="skor2026" name={`Capaian ${tahun} (%)`} fill="#1e40af" radius={[6, 6, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Kartu Rincian 6 Dimensi */}
          <div className="space-y-3">
            <h3 className="text-sm font-condensed font-bold uppercase tracking-wider text-slate-800 dark:text-white">
              Rincian Capaian Kinerja {dimensions.length} Dimensi Resmi Kemendesa
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {dimensions.map((dim) => {
                const pct = dim.percent ?? Number(((dim.scoreAvg / 5) * 100).toFixed(2));
                const rawDelta =
                  typeof dim.scoreRaw === 'number' && typeof dim.scoreRaw2025 === 'number'
                    ? dim.scoreRaw - dim.scoreRaw2025
                    : null;
                return (
                  <Card
                    key={dim.id}
                    className="rounded-[1.4rem] p-4 sm:p-5 neu-card-elevated border border-white/60 hover:shadow-md transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="h-10 w-10 rounded-xl flex items-center justify-center font-bold text-white shrink-0 shadow-xs"
                          style={{ backgroundColor: dim.color || '#1e40af' }}
                        >
                          <dim.icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            Dimensi {dim.no} • {dim.totalIndicators} Indikator
                          </span>
                          <h4 className="text-sm sm:text-base font-condensed font-bold text-slate-900 dark:text-white leading-tight">
                            {dim.fullName}
                          </h4>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xl sm:text-2xl font-condensed font-bold text-slate-900 dark:text-white">
                          {pct.toFixed(1)}%
                        </div>
                        <div className="text-[10px] font-mono text-slate-600 dark:text-slate-300">
                          {dim.scoreRaw ?? '-'}/{dim.scoreMax ?? dim.totalIndicators * 5}
                          {rawDelta !== null && rawDelta !== 0 && (
                            <span className={cn('ml-1 font-bold', rawDelta > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
                              ({rawDelta > 0 ? '+' : ''}{rawDelta})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-300">
                        <span>Avg {dim.scoreAvg.toFixed(2)} / 5.00 • {dim.status}</span>
                        <span>
                          <span className="text-rose-700 dark:text-rose-300">{dim.superPrioritas ?? 0} SP</span>
                          {' • '}
                          <span className="text-amber-700 dark:text-amber-300">{dim.prioritas ?? 0} P</span>
                        </span>
                      </div>
                      <div className="w-full bg-slate-200/80 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${Math.min(100, Math.max(0, pct))}%`, backgroundColor: dim.color || '#1e40af' }}
                        />
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed pt-1 border-t border-stone-200/60 dark:border-white/10">
                      {dim.desc}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Tabel 13 Sub-Dimensi */}
          <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
            <div className="border-b border-stone-200/60 dark:border-white/10 pb-3">
              <h3 className="text-sm sm:text-base font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Rincian {subDimensions.length} Sub-Dimensi ({tahunSebelumnya} vs {tahun})
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Perbandingan skor mentah dan persentase capaian per sub-dimensi dari portal resmi Kemendesa PDT.
              </p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-stone-200/70 dark:border-white/10">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#EFE7DA] dark:bg-white/[0.06] text-[#0F2147] dark:text-[#F6EFE4] font-bold uppercase tracking-wider text-[10.5px]">
                    <th className="py-2.5 px-3">Dimensi</th>
                    <th className="py-2.5 px-3">Sub-Dimensi</th>
                    <th className="py-2.5 px-3 text-center">Ind.</th>
                    <th className="py-2.5 px-3 text-center">{tahunSebelumnya}</th>
                    <th className="py-2.5 px-3 text-center">{tahun}</th>
                    <th className="py-2.5 px-3 text-center">% {tahun}</th>
                    <th className="py-2.5 px-3 text-center">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/60 dark:divide-white/10">
                  {subDimensions.map((s, idx) => (
                    <tr key={`${s.dimensiId}-${idx}`} className="hover:bg-[#E4EFF8]/40 dark:hover:bg-white/[0.04]">
                      <td className="py-2.5 px-3 font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">{s.dimensiName}</td>
                      <td className="py-2.5 px-3 font-bold text-[#0F2147] dark:text-white">{s.name}</td>
                      <td className="py-2.5 px-3 text-center font-mono">{s.totalIndicators}</td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-600 dark:text-slate-300">{s.score2025}/{s.scoreMax}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-[#0F2147] dark:text-white">{s.score2026}/{s.scoreMax}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold">{s.percent2026.toFixed(2)}%</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold">
                        {s.delta > 0 ? (
                          <span className="text-emerald-700 dark:text-emerald-300">+{s.delta}</span>
                        ) : s.delta < 0 ? (
                          <span className="text-rose-700 dark:text-rose-300">{s.delta}</span>
                        ) : (
                          <span className="text-slate-500">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================= */}
      {/* 2. VIEW: 127 INDIKATOR LAPANGAN LENGKAP   */}
      {/* ========================================= */}
      {activeSubView === 'indikator' && (
        <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-300">
          {/* Filter & Search Bar */}
          <Card className="rounded-[28px] p-5 neu-card-elevated border border-white/80 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Search Bar */}
              <div className="sm:col-span-5 relative">
                <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-600 dark:text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari indikator (Dokter, BUMDes, Sampah, PADes, Jalan)..."
                  className="w-full h-10 pl-10 pr-4 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-hidden"
                />
              </div>

              {/* Filter Dimensi */}
              <div className="sm:col-span-3">
                <Select value={selectedDimensiFilter} onValueChange={setSelectedDimensiFilter}>
                  <SelectTrigger className="w-full h-10 rounded-2xl neu-inset text-xs font-bold">
                    <SelectValue placeholder="Semua Dimensi" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl shadow-xl">
                    <SelectItem value="all">Semua Dimensi ({allIndicators.length})</SelectItem>
                    {dimensions.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.no}. {d.name} ({d.totalIndicators})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Prioritas */}
              <div className="sm:col-span-2">
                <Select value={selectedPriorityFilter} onValueChange={setSelectedPriorityFilter}>
                  <SelectTrigger className="w-full h-10 rounded-2xl neu-inset text-xs font-bold">
                    <SelectValue placeholder="Prioritas" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl shadow-xl">
                    <SelectItem value="all">Semua Prioritas</SelectItem>
                    <SelectItem value="sp">Super Prioritas ({priorityCounts.sp})</SelectItem>
                    <SelectItem value="p">Prioritas ({priorityCounts.p})</SelectItem>
                    <SelectItem value="changed">Berubah {tahunSebelumnya}→{tahun} ({priorityCounts.changed})</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Skor */}
              <div className="sm:col-span-2">
                <Select value={selectedScoreFilter} onValueChange={setSelectedScoreFilter}>
                  <SelectTrigger className="w-full h-10 rounded-2xl neu-inset text-xs font-bold">
                    <SelectValue placeholder="Semua Skor" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl shadow-xl">
                    <SelectItem value="all">Semua Skor</SelectItem>
                    <SelectItem value="5">Skor 5 (Sangat Baik)</SelectItem>
                    <SelectItem value="4">Skor 4 (Baik)</SelectItem>
                    <SelectItem value="3">Skor 3 (Prioritas)</SelectItem>
                    <SelectItem value="2">Skor 2 (Kritis)</SelectItem>
                    <SelectItem value="1">Skor 1 (Kritis)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 font-medium pt-1 border-t border-stone-200/60 dark:border-white/10">
              <p>
                Menampilkan <strong>{filteredIndicators.length}</strong> dari <strong>{allIndicators.length}</strong> Indikator Evaluasi Kemendesa {tahun}
              </p>
              {(selectedDimensiFilter !== 'all' || selectedScoreFilter !== 'all' || selectedPriorityFilter !== 'all' || searchQuery !== '') && (
                <button
                  onClick={() => {
                    setSelectedDimensiFilter('all');
                    setSelectedScoreFilter('all');
                    setSelectedPriorityFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-[#1E40AF] dark:text-[#B4D2EA] hover:underline font-bold text-[11px]"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </Card>

          {/* Table / Card Container */}
          <Card className="rounded-[28px] neu-card-elevated border border-white/80 overflow-hidden p-2 sm:p-3">
            {/* Mobile View */}
            <div className="block sm:hidden divide-y divide-stone-200/50 dark:divide-white/10">
              {filteredIndicators.length === 0 ? (
                <div className="py-8 text-center text-slate-600 font-semibold text-xs px-4">
                  Tidak ada indikator yang sesuai dengan kriteria pencarian atau filter.
                </div>
              ) : (
                filteredIndicators.map((item) => {
                  const changed = typeof item.score2025 === 'number' && item.score2025 !== item.score;
                  return (
                    <div key={`${item.dimensiId}-${item.no}`} className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-bold text-[#1E40AF] dark:text-[#B4D2EA] text-[10px] uppercase tracking-wider bg-[#E4EFF8] dark:bg-white/10 px-2.5 py-0.5 rounded-full truncate">
                          {item.dimensiName}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {getPriorityBadge(item.priority)}
                          {getScoreBadge(item.score)}
                        </div>
                      </div>
                      <p className="font-bold text-slate-900 dark:text-white text-xs leading-snug">
                        <span className="text-slate-500 font-mono mr-1">#{item.no}</span>
                        {item.indicator}
                      </p>
                      {item.subDimensi && (
                        <p className="text-[10.5px] text-slate-600 dark:text-slate-300">
                          Sub-Dimensi: <strong>{item.subDimensi}</strong>
                          {changed && (
                            <span className={cn('ml-2 font-mono font-bold', item.score > (item.score2025 || 0) ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
                              ({item.score2025} → {item.score})
                            </span>
                          )}
                        </p>
                      )}
                      <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium pt-0.5">
                        <span className="inline-block neu-inset border border-stone-300/40 dark:border-white/10 px-2.5 py-0.5 rounded-lg text-[10px] break-words">
                          {item.achievement}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop View */}
            <div className="hidden sm:block overflow-x-auto neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 p-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-300/40 dark:border-white/10 text-slate-800 dark:text-slate-200 font-bold uppercase tracking-wider text-[10.5px]">
                    <th className="py-3 px-3 font-bold w-11 text-center">No</th>
                    <th className="py-3 px-3 font-bold w-40">Dimensi / Sub-Dimensi</th>
                    <th className="py-3 px-3 font-bold">Nama Indikator Evaluasi</th>
                    <th className="py-3 px-3 font-bold">Hasil / Capaian</th>
                    <th className="py-3 px-3 font-bold w-24 text-center">{tahunSebelumnya}→{tahun}</th>
                    <th className="py-3 px-3 font-bold w-36 text-center">Skor &amp; Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/50 dark:divide-white/10">
                  {filteredIndicators.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-600 dark:text-slate-400 font-semibold">
                        Tidak ada indikator yang sesuai dengan kriteria pencarian atau filter.
                      </td>
                    </tr>
                  ) : (
                    filteredIndicators.map((item) => {
                      const changed = typeof item.score2025 === 'number' && item.score2025 !== item.score;
                      return (
                        <tr key={`${item.dimensiId}-${item.no}`} className="hover:bg-white/50 dark:hover:bg-white/5 transition-colors">
                          <td className="py-3 px-3 text-center font-mono font-bold text-slate-500 text-[11px]">
                            {item.no}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-bold text-[#1E40AF] dark:text-[#B4D2EA] text-[11px]">{item.dimensiName}</p>
                            {item.subDimensi && (
                              <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-snug">{item.subDimensi}</p>
                            )}
                          </td>
                          <td className="py-3 px-3 space-y-1">
                            <p className="font-bold text-slate-900 dark:text-white leading-snug">{item.indicator}</p>
                            {item.intervensi && (
                              <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                                Intervensi: {item.intervensi}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-3 text-slate-800 dark:text-slate-300 font-medium">
                            <span className="inline-block neu-inset border border-stone-300/40 dark:border-white/10 px-2 py-0.5 rounded-md text-[11px] leading-snug">
                              {item.achievement}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-[11px]">
                            {typeof item.score2025 === 'number' ? (
                              <span
                                className={cn(
                                  'px-2 py-0.5 rounded-full font-bold',
                                  changed
                                    ? item.score > item.score2025
                                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                      : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                                    : 'text-slate-600 dark:text-slate-400'
                                )}
                              >
                                {item.score2025}→{item.score}
                              </span>
                            ) : (
                              item.score
                            )}
                          </td>
                          <td className="py-3 px-3 text-center space-y-1">
                            <div>{getScoreBadge(item.score)}</div>
                            {getPriorityBadge(item.priority) && <div>{getPriorityBadge(item.priority)}</div>}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================= */}
      {/* 3. VIEW: 5 LANGKAH STRATEGIS              */}
      {/* ========================================= */}
      {activeSubView === 'strategis' && (
        <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-300">
          <div className="p-5 rounded-[28px] neu-inset bg-emerald-500/5 dark:bg-emerald-950/20 border border-emerald-500/20 space-y-1">
            <h3 className="text-sm sm:text-base font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
              5 Langkah Strategis Memperkuat Status &ldquo;{statusMandiri}&rdquo;
            </h3>
            <p className="text-xs text-slate-700 dark:text-emerald-200 leading-relaxed font-medium">
              Fokus intervensi kebijakan Pemerintah Desa Pangawaren untuk menangani {priorityCounts.sp} indikator Super Prioritas dan {priorityCounts.p} indikator Prioritas hasil Indeks Desa {tahun}.
            </p>
          </div>

          <div className="grid gap-4">
            {strategicSteps.map((step) => (
              <Card
                key={step.no}
                className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 hover:shadow-md transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/60 dark:border-white/10 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-[#E4EFF8] dark:bg-white/10 text-[#1E40AF] dark:text-[#DFC9A8] flex items-center justify-center font-bold shrink-0 border border-[#0F2147]/15 dark:border-white/15">
                      <step.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#1E40AF] dark:text-[#B4D2EA]">
                        Langkah {step.no} • Dimensi {step.dimensi}
                      </span>
                      <h4 className="text-sm sm:text-base font-condensed font-bold text-slate-900 dark:text-white uppercase">
                        {step.title}
                      </h4>
                    </div>
                  </div>
                  <Badge className="bg-[#0F2147] text-[#DFC9A8] font-bold text-[10px] px-3 py-1 rounded-full self-start sm:self-auto border border-white/10">
                    {step.urgency}
                  </Badge>
                </div>

                <div className="grid sm:grid-cols-12 gap-3 text-xs">
                  <div className="sm:col-span-8 text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {step.desc}
                  </div>
                  <div className="sm:col-span-4 p-3.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 space-y-0.5">
                    <p className="text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Target Utama</p>
                    <p className="font-bold text-slate-900 dark:text-white text-xs">{step.target}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
