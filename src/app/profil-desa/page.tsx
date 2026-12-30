'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Logo } from '@/components/logo';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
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
import { useVillageIdentity } from '@/lib/village-identity';
import { OFFICIAL_DUSUN_LIST, OFFICIAL_WILAYAH_SUMMARY } from '@/lib/layansari-wilayah-data';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  ArrowLeft,
  User,
  Users,
  History,
  Map as MapIcon,
  Milestone,
  Zap,
  Image as ImageIcon,
  PlayCircle,
  MapPin,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Landmark,
  UserCircle2,
  Calendar,
  Compass,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Activity,
  Heart,
  GraduationCap,
  Stethoscope,
  Sprout,
  Store,
  Target,
  ShieldAlert,
  HeartHandshake,
  Sparkles,
  Trees,
  Laptop,
  Check,
  Building2,
  Scale,
  BookOpen,
  FileText,
  AlertCircle,
  Info,
  School,
  Play,
  Table as TableIcon,
  LayoutGrid,
  Maximize2,
  X,
  Search,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { VillageMap } from '@/components/village-map';
import { JalanKabupatenItem, JalanDesaItem, ProfilDesaContent as VillageProfileData } from '@/lib/types';
import { RawanBencanaPublicTab } from './_components/rawan-bencana-public-tab';

type Official = {
  id: string;
  name: string;
  position: string;
  imageUrl?: string;
  category: 'perangkat' | 'bpd' | 'rtrw' | 'linmas' | 'posyandu';
};

const VALID_PROFIL_TABS = [
  'sambutan',
  'kenali',
  'sejarah',
  'peta',
  'wilayah',
  'potensi',
  'jalan-kabupaten',
  'jalan-desa',
  'rawan-bencana',
  'galeri',
] as const;

function formatKepadatan(raw: any): string {
  if (raw === undefined || raw === null || raw === '') return '663 jiwa/km²';
  if (typeof raw === 'number' && !isNaN(raw)) {
    return `${raw.toLocaleString('id-ID')} jiwa/km²`;
  }
  const str = String(raw).trim();
  if (/^\d+([.,]\d+)?$/.test(str)) {
    const num = Number(str.replace(',', '.'));
    if (!isNaN(num)) return `${num.toLocaleString('id-ID')} jiwa/km²`;
  }
  return str.toLowerCase().includes('km') ? str : `${str} jiwa/km²`;
}

// Konfigurasi 10 background tematik per sub-menu (hanya 1 WebP dimuat saat awal buka — ultra-ringan)
const PROFIL_TAB_BACKDROPS: Record<
  string,
  { image: string; scrim: string; glow: string }
> = {
  sambutan: {
    image: '/images/hero-profil-layansari.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,18,14,0.74), rgba(9,22,17,0.69), rgba(5,13,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 85% 5%, rgba(223, 201, 168,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 10% 85%, rgba(32,128,96,0.12), transparent 72%)',
  },
  kenali: {
    image: '/images/profil/bg-kenali-balai.webp',
    scrim: 'linear-gradient(to bottom, rgba(8,20,16,0.74), rgba(10,24,18,0.69), rgba(6,14,11,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(223, 201, 168,0.16), transparent 72%), radial-gradient(ellipse 50% 45% at 12% 82%, rgba(28,120,90,0.12), transparent 72%)',
  },
  sejarah: {
    image: '/images/profil/bg-sejarah-desa.webp',
    scrim: 'linear-gradient(to bottom, rgba(16,15,11,0.75), rgba(14,19,15,0.71), rgba(7,12,9,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 80% 10%, rgba(217,164,90,0.17), transparent 72%), radial-gradient(ellipse 50% 45% at 15% 85%, rgba(120,88,48,0.12), transparent 72%)',
  },
  peta: {
    image: '/images/profil/bg-peta-udara.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,20,20,0.74), rgba(8,24,22,0.69), rgba(5,14,12,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 85% 8%, rgba(56,189,198,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(32,128,96,0.13), transparent 72%)',
  },
  wilayah: {
    image: '/images/hero-sawah-layansari.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,19,14,0.73), rgba(9,23,17,0.68), rgba(5,13,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 85% 6%, rgba(223, 201, 168,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 10% 85%, rgba(42,142,96,0.13), transparent 72%)',
  },
  potensi: {
    image: '/images/profil/bg-potensi-desa.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,20,14,0.72), rgba(9,24,17,0.67), rgba(5,14,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(224,188,112,0.16), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(34,148,96,0.14), transparent 72%)',
  },
  'jalan-kabupaten': {
    image: '/images/profil/bg-jalan-kabupaten.webp',
    scrim: 'linear-gradient(to bottom, rgba(9,17,16,0.75), rgba(11,21,19,0.70), rgba(6,12,11,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(214,176,112,0.14), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 85%, rgba(45,108,96,0.12), transparent 72%)',
  },
  'jalan-desa': {
    image: '/images/profil/bg-jalan-desa.webp',
    scrim: 'linear-gradient(to bottom, rgba(8,19,14,0.73), rgba(10,23,17,0.68), rgba(6,13,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(218,182,116,0.15), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(38,132,92,0.12), transparent 72%)',
  },
  'rawan-bencana': {
    image: '/images/profil/bg-rawan-bencana.webp',
    scrim: 'linear-gradient(to bottom, rgba(11,15,17,0.77), rgba(12,18,19,0.73), rgba(7,11,12,0.88))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(217,155,78,0.15), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 85%, rgba(56,96,104,0.12), transparent 72%)',
  },
  galeri: {
    image: '/images/profil/bg-galeri-media.webp',
    scrim: 'linear-gradient(to bottom, rgba(12,18,14,0.74), rgba(12,21,16,0.69), rgba(6,12,9,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(226,184,108,0.17), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 85%, rgba(42,126,90,0.12), transparent 72%)',
  },
};

function ProfilDesaContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get('tab');
  const resolveValidTab = (t?: string | null) =>
    t && (VALID_PROFIL_TABS as readonly string[]).includes(t) ? t : 'sambutan';
  const [activeTab, setActiveTab] = useState(() => resolveValidTab(tabParam));
  const [prevBgImage, setPrevBgImage] = useState<string | null>(null);
  const [activeBgImage, setActiveBgImage] = useState<string>(
    () => (PROFIL_TAB_BACKDROPS[resolveValidTab(tabParam)] || PROFIL_TAB_BACKDROPS.sambutan).image
  );
  const firestore = useFirestore();

  useEffect(() => {
    setActiveTab(resolveValidTab(tabParam));
  }, [tabParam]);

  // Lazy crossfade ringan: hanya simpan gambar lama selama 550ms transisi lalu unmount dari DOM
  useEffect(() => {
    const nextImg = (PROFIL_TAB_BACKDROPS[activeTab] || PROFIL_TAB_BACKDROPS.sambutan).image;
    if (nextImg === activeBgImage) return;
    setPrevBgImage(activeBgImage);
    setActiveBgImage(nextImg);
    const timer = window.setTimeout(() => {
      setPrevBgImage(null);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [activeTab, activeBgImage]);

  const handleSelectTab = (nextTab: string) => {
    const valid = resolveValidTab(nextTab);
    setActiveTab(valid);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', valid);
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Data for Kenali Kami (Tab 2)
  const officialsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'officials'), orderBy('name', 'asc'));
  }, [firestore]);

  const { data: officials, isLoading: isLoadingOfficials } = useCollection<Official>(officialsQuery, { realtime: true });

  // Get news data for Dokumentasi Kegiatan (Tab 7 - Galeri)
  const newsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'news'), orderBy('updatedAt', 'desc'));
  }, [firestore]);

  const { data: newsData, isLoading: isLoadingNews } = useCollection<any>(newsQuery);

  // Get village profile data for video URL and editorial content
  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profileData } = useDoc<any>(profileRef, { realtime: true, cacheTtl: 0 });

  // Data for Jalan Kabupaten (Tab 7)
  const jalanKabQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'jalanKabupaten'), orderBy('noRuas', 'asc'));
  }, [firestore]);
  const { data: jalanKabList, isLoading: isLoadingJalanKab } = useCollection<JalanKabupatenItem>(jalanKabQuery, { realtime: true });

  // Data for Jalan Desa (Tab 8)
  const jalanDesaQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'jalanDesa'), orderBy('no', 'asc'));
  }, [firestore]);
  const { data: jalanDesaList, isLoading: isLoadingJalanDesa } = useCollection<JalanDesaItem>(jalanDesaQuery, { realtime: true });

  const getYoutubeEmbedUrl = (url: string | undefined) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/))([\w-]{11})/);
    const videoId = match ? match[1] : url;
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const youtubeEmbedUrl = getYoutubeEmbedUrl(profileData?.youtubeVideoUrl);

  const processedOfficials = useMemo(() => {
    if (!officials) return { perangkat: [], bpd: [], rtrwGroups: [], linmas: [], posyandu: [], posyanduGroups: [] };

    const getPerangkatRank = (pos: string) => {
      const p = pos.toLowerCase();
      if (p.includes('staf') || p.includes('staff')) return 5;
      if (p.includes('kepala desa') || p.includes('kades')) return 1;
      if (p.includes('sekretaris') || p.includes('sekdes')) return 2;
      if (p.includes('kasi') || p.includes('kaur')) return 3;
      if (p.includes('kadus') || p.includes('kepala dusun')) return 4;
      return 6;
    };

    const perangkat = officials
      .filter(o => o.category === 'perangkat')
      .sort((a, b) => getPerangkatRank(a.position) - getPerangkatRank(b.position));

    const bpd = officials
      .filter(o => o.category === 'bpd')
      .sort((a, b) => {
        if (a.position.toLowerCase().includes('ketua') && !b.position.toLowerCase().includes('ketua')) return -1;
        if (!a.position.toLowerCase().includes('ketua') && b.position.toLowerCase().includes('ketua')) return 1;
        return a.name.localeCompare(b.name);
      });

    const rtrwRaw = officials.filter(o => o.category === 'rtrw');
    const rwGroups: Record<string, Official[]> = {};

    rtrwRaw.forEach(item => {
      const rwMatch = item.position.match(/RW\s?(\d+)/i);
      const rwNum = rwMatch ? rwMatch[1].padStart(2, '0') : '99';
      if (!rwGroups[rwNum]) rwGroups[rwNum] = [];
      rwGroups[rwNum].push(item);
    });

    const sortedRwKeys = Object.keys(rwGroups).sort();
    const rtrwGroups = sortedRwKeys.map(key => {
      return {
        rwLabel: `Wilayah RW ${key}`,
        members: rwGroups[key].sort((a, b) => {
          if (a.position.toLowerCase().includes('ketua rw') && !b.position.toLowerCase().includes('ketua rw')) return -1;
          if (!a.position.toLowerCase().includes('ketua rw') && b.position.toLowerCase().includes('ketua rw')) return 1;
          const rtA = a.position.match(/RT\s?(\d+)/i)?.[1] || '0';
          const rtB = b.position.match(/RT\s?(\d+)/i)?.[1] || '0';
          return parseInt(rtA) - parseInt(rtB);
        })
      };
    });

    const linmas = officials
      .filter(o => o.category === 'linmas')
      .sort((a, b) => {
        const getLinmasRank = (pos: string) => {
          const p = pos.toLowerCase();
          if (p.includes('danton') || p.includes('komandan pleton') || p.includes('kepala')) return 1;
          if (p.includes('danru') || p.includes('komandan regu') || p.includes('wakil')) return 2;
          return 3;
        };
        const rankDiff = getLinmasRank(a.position) - getLinmasRank(b.position);
        if (rankDiff !== 0) return rankDiff;
        return a.name.localeCompare(b.name);
      });

    const getPosyanduRank = (pos: string) => {
      const p = (pos || '').toLowerCase();
      if (p.includes('ketua') || p.includes('koordinator')) return 1;
      if (p.includes('sekretaris')) return 2;
      if (p.includes('bendahara')) return 3;
      return 4;
    };

    const extractPosyanduGroup = (pos?: string): string => {
      const raw = (pos || '').trim();
      if (!raw) return 'LAINNYA';
      const cleaned = raw
        .replace(/\b(ketua|wakil|sekretaris|bendahara|koordinator|kader|anggota|pengurus|posyandu|posy\.?|desa|pangawaren|balita|lansia|ibu\s+hamil)\b/gi, ' ')
        .replace(/[-–—:,()\/|]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned.length > 0) return cleaned.toUpperCase();
      const rwMatch = raw.match(/RW\s*0?(\d+)/i);
      if (rwMatch) return `RW ${rwMatch[1].padStart(2, '0')}`;
      return 'LAINNYA';
    };

    const romanToInt = (roman: string): number => {
      const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
      let total = 0;
      const upper = roman.toUpperCase();
      for (let i = 0; i < upper.length; i++) {
        const curr = map[upper[i]] || 0;
        const next = map[upper[i + 1]] || 0;
        total += curr < next ? -curr : curr;
      }
      return total;
    };

    const getPosyanduSortKey = (groupName: string) => {
      if (groupName === 'LAINNYA') return { isOther: 1, prefix: 'zzz', num: 9999 };
      const arabic = groupName.match(/(\d+)/);
      if (arabic) {
        const prefix = groupName.replace(/\d+/g, '').trim().toLowerCase();
        return { isOther: 0, prefix, num: parseInt(arabic[1], 10) };
      }
      const roman = groupName.match(/\b(X|IX|VIII|VII|VI|V|IV|III|II|I)\b$/i);
      if (roman) {
        const prefix = groupName.replace(/\b(X|IX|VIII|VII|VI|V|IV|III|II|I)\b$/i, '').trim().toLowerCase();
        return { isOther: 0, prefix, num: romanToInt(roman[1]) };
      }
      return { isOther: 0, prefix: groupName.toLowerCase(), num: 0 };
    };

    const posyanduMap = new Map<string, Official[]>();
    officials
      .filter(o => o.category === 'posyandu')
      .forEach((item) => {
        const g = extractPosyanduGroup(item.position);
        if (!posyanduMap.has(g)) posyanduMap.set(g, []);
        posyanduMap.get(g)!.push(item);
      });

    const posyanduGroups = Array.from(posyanduMap.entries())
      .map(([groupName, members]) => ({
        groupName,
        label: groupName === 'LAINNYA' ? 'Posyandu Lainnya' : `Posyandu ${groupName}`,
        members: members.sort((a, b) => {
          const rankDiff = getPosyanduRank(a.position) - getPosyanduRank(b.position);
          if (rankDiff !== 0) return rankDiff;
          return a.name.localeCompare(b.name);
        }),
      }))
      .sort((a, b) => {
        const kA = getPosyanduSortKey(a.groupName);
        const kB = getPosyanduSortKey(b.groupName);
        if (kA.isOther !== kB.isOther) return kA.isOther - kB.isOther;
        if (kA.prefix !== kB.prefix) return kA.prefix.localeCompare(kB.prefix);
        if (kA.num !== kB.num) return kA.num - kB.num;
        return a.groupName.localeCompare(b.groupName);
      });

    const posyandu = posyanduGroups.flatMap((g) => g.members);

    return { perangkat, bpd, rtrwGroups, linmas, posyandu, posyanduGroups };
  }, [officials]);

  const tabs = [
    { id: 'sambutan', label: 'Profil & Sambutan', icon: User },
    { id: 'kenali', label: 'Kenali Kami', icon: Users },
    { id: 'sejarah', label: 'Sejarah Desa', icon: History },
    { id: 'peta', label: 'Peta & Batas', icon: MapIcon },
    { id: 'wilayah', label: 'Data Wilayah', icon: Milestone },
    { id: 'potensi', label: 'Potensi Unggulan', icon: Zap },
    { id: 'jalan-kabupaten', label: 'Jalan Kabupaten', icon: Milestone },
    { id: 'jalan-desa', label: 'Jalan Desa', icon: MapPin },
    { id: 'rawan-bencana', label: 'Rawan Bencana & Evakuasi', icon: AlertTriangle },
    { id: 'galeri', label: 'Galeri Media', icon: ImageIcon },
  ];

  const activeTabObj = tabs.find(t => t.id === activeTab) || tabs[0];
  const currentBackdrop = PROFIL_TAB_BACKDROPS[activeTab] || PROFIL_TAB_BACKDROPS.sambutan;

  return (
    <div className="valen-subpage landing-valen relative flex flex-col min-h-screen bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] font-sans overflow-x-clip w-full">
      <SubpageAtmosphericBackdrop image={activeBgImage} />

      <Header />

      <main className="relative z-10 flex-1 pt-28 sm:pt-32 pb-20">
        <ValenPageMotion className="mx-auto px-3.5 sm:px-8 lg:px-12 py-1 sm:py-4 max-w-[1360px] w-full min-w-0">
          <ValenSubpageHero
            eyebrow="PROFIL & IDENTITAS RESMI DESA"
            title="Profil Desa Pangawaren"
            subtitle="Mengenal sambutan Kepala Desa, struktur pemerintahan, sejarah, peta wilayah, potensi, jaringan jalan, serta galeri resmi Desa Pangawaren."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start w-full min-w-0">

            {/* SIDEBAR NAVIGATION (Desktop) / TOP CONTROLS (Mobile) */}
            <aside className="lg:col-span-3 lg:sticky lg:top-24 z-30 space-y-4 sm:space-y-5 w-full min-w-0">
              {/* Desktop Navigation List */}
              <div className="hidden lg:flex bg-white dark:bg-[#0D1722] backdrop-blur-sm rounded-[22px] p-2.5 border border-slate-200/80 dark:border-white/10 shadow-[0_12px_32px_-12px_rgba(4,14,10,0.48)] flex-col gap-1">
                <div className="px-3.5 py-2 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-white/10 mb-1">
                  Navigasi Profil Desa
                </div>
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleSelectTab(tab.id)}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 w-full group text-left cursor-pointer",
                        isActive
                          ? "bg-[#1E40AF] text-[#F6EFE4] font-semibold shadow-sm"
                          : "text-[#3B5075] hover:bg-[#E4EFF8] hover:text-[#1E40AF] font-medium"
                      )}
                    >
                      <tab.icon className={cn("h-4 w-4 transition-transform group-hover:scale-105 shrink-0", isActive ? "text-[#F6EFE4]" : "text-[#1E40AF]/70 group-hover:text-[#1E40AF]")} />
                      <span className="text-[13px] tracking-tight truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Navigation — Compact One-Screen Grid (Tanpa Geser Kanan) */}
              <div className="block lg:hidden w-full min-w-0 rounded-2xl bg-[#FCF9F4] border border-[#0F2147]/12 p-2.5 space-y-2 shadow-sm">
                <div className="flex items-center justify-between px-1.5 pt-0.5 pb-1.5 border-b border-[#0F2147]/10">
                  <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#1E40AF]">
                    Menu Profil Desa
                  </span>
                  <span className="font-mono text-[9.5px] text-[#3B5075] truncate max-w-[55%]">
                    {activeTabObj.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 w-full">
                  {tabs.map((tab) => {
                    const isCurrent = activeTab === tab.id;
                    const shortLabel = tab.id === 'rawan-bencana' ? 'Rawan Bencana' : tab.label;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleSelectTab(tab.id)}
                        className={cn(
                          'flex items-center gap-1.5 px-2.5 py-2 rounded-xl font-sans text-[11px] leading-tight transition-all min-w-0 w-full text-left cursor-pointer active:scale-[0.98]',
                          isCurrent
                            ? 'bg-[#1E40AF] text-[#F6EFE4] font-bold shadow-sm'
                            : 'bg-[#E4EFF8] border border-[#0F2147]/12 text-[#0F2147] hover:bg-[#B4D2EA]/60 font-medium'
                        )}
                      >
                        <tab.icon className={cn('h-3.5 w-3.5 shrink-0', isCurrent ? 'text-[#F6EFE4]' : 'text-[#1E40AF]')} />
                        <span className="truncate">{shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Summary Card (Desktop Only) */}
              <div className="hidden lg:block bg-white dark:bg-[#0D1722] backdrop-blur-md p-5 rounded-[22px] border border-slate-200/80 dark:border-white/10 shadow-[0_14px_36px_-12px_rgba(4,14,10,0.5)] space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0E7490] dark:text-cyan-300">
                  <MapPin className="h-4 w-4" />
                  <span>Ringkasan Wilayah (BPS 2025)</span>
                </div>
                <div className="space-y-1 text-xs divide-y divide-slate-100 dark:divide-white/10">
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Luas Wilayah</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">
                      {profileData?.luasWilayah ? `${profileData.luasWilayah} km²` : profileData?.luasWilayahKm2 ? `${profileData.luasWilayahKm2} km²` : '8,85 km²'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Penduduk</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">
                      {profileData?.totalPenduduk ? `${Number(profileData.totalPenduduk).toLocaleString('id-ID')} jiwa` : profileData?.jumlahPenduduk ? `${Number(profileData.jumlahPenduduk).toLocaleString('id-ID')} jiwa` : '5.867 jiwa'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Kepadatan</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">{formatKepadatan(profileData?.kepadatanPenduduk)}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Rasio Gender</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">{profileData?.rasioJenisKelamin || '101,55'}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">RW / RT</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">
                      {profileData?.jumlahRw || profileData?.jumlahRW || '10'} RW / {profileData?.jumlahRt || profileData?.jumlahRT || '30'} RT
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Ke Ibu Kota Kec.</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">
                      {profileData?.jarakKecamatan ? `${profileData.jarakKecamatan} km` : profileData?.jarakKecamatanKm ? `${profileData.jarakKecamatanKm} km` : '5 km'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-slate-400">Ke Ibu Kota Kab.</span>
                    <span className="font-mono font-bold tabular-nums text-[#061E2B] dark:text-white">
                      {profileData?.jarakKabupaten ? `${profileData.jarakKabupaten} km` : profileData?.jarakKabupatenKm ? `${profileData.jarakKabupatenKm} km` : '69 km'}
                    </span>
                  </div>
                </div>
              </div>

              <div data-valen-dark="true" className="hidden lg:block p-5 rounded-[22px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] border border-[#B4D2EA]/25 relative overflow-hidden">
                <div className="relative z-10 space-y-2.5">
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#B4D2EA]">
                    <span className="w-2 h-2 rounded-full bg-[#DFC9A8] shrink-0" />
                    <span>Layanan Mandiri 24 Jam</span>
                  </div>
                  <h4 className="text-base font-display font-semibold tracking-tight leading-snug text-[#F6EFE4]">
                    Butuh bantuan administrasi?
                  </h4>
                  <p className="text-xs text-[#D2E4F4] leading-relaxed">
                    Pengajuan surat dan dokumen kependudukan Desa Pangawaren kini dapat diakses daring secara gratis.
                  </p>
                  <Link href="/layanan-surat/" className="block pt-1">
                    <Button className="bg-[#DFC9A8] hover:bg-[#F6EFE4] text-[#0F2147] font-semibold text-xs w-full h-10 rounded-full transition-colors">
                      Buka Layanan Surat
                    </Button>
                  </Link>
                </div>
              </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <section className="lg:col-span-9 space-y-5 sm:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 w-full min-w-0">
              {activeTab === 'sambutan' && <SambutanTab profileData={profileData} />}
              {activeTab === 'kenali' && <KenaliTab data={processedOfficials} isLoading={isLoadingOfficials} profileData={profileData} />}
              {activeTab === 'sejarah' && <SejarahTab profileData={profileData} />}
              {activeTab === 'peta' && <PetaTab profileData={profileData} />}
              {activeTab === 'wilayah' && <WilayahTab profileData={profileData} />}
              {activeTab === 'potensi' && <PotensiTab profileData={profileData} />}
              {activeTab === 'jalan-kabupaten' && <JalanKabupatenTab data={jalanKabList || []} isLoading={isLoadingJalanKab} />}
              {activeTab === 'jalan-desa' && <JalanDesaTab data={jalanDesaList || []} isLoading={isLoadingJalanDesa} />}
              {activeTab === 'rawan-bencana' && <RawanBencanaPublicTab />}
              {activeTab === 'galeri' && <GaleriTab youtubeEmbedUrl={youtubeEmbedUrl} newsData={newsData} isLoadingNews={isLoadingNews} profileData={profileData} />}
            </section>
          </div>
        </ValenPageMotion>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}

// --- TAB COMPONENTS ---

const DEFAULT_KARAKTERISTIK_PUBLIC = [
  {
    title: 'Wilayah Administratif Karangpucung',
    desc: 'Salah satu dari 14 desa di Kecamatan Karangpucung (kode wilayah 33.01.12.2002, kode pos 53255) dengan luas 8,85 km² (7,09%), 10 RW dan 30 RT (BPS MFD 2024), serta penduduk 5.867 jiwa.',
    icon: History,
    color: 'text-[#0E7490] dark:text-cyan-300'
  },
  {
    title: 'Harmoni & Gotong Royong',
    desc: 'Masyarakat Desa Pangawaren memelihara semangat kebersamaan, musyawarah mufakat, kekeluargaan, serta gotong royong dalam setiap denyut pembangunan desa.',
    icon: HeartHandshake,
    color: 'text-emerald-600 dark:text-emerald-400'
  },
  {
    title: 'Pertanian & Ketahanan Pangan',
    desc: 'Ketersediaan lahan sawah produktif dan kekayaan agraris menjadi penopang utama ketahanan pangan serta kemandirian keluarga warga desa.',
    icon: Sprout,
    color: 'text-green-600 dark:text-green-400'
  },
  {
    title: 'Perekonomian & UMKM',
    desc: 'Aktivitas perdagangan, usaha mikro dan kecil, pengolahan produk lokal, serta peningkatan kapasitas dan perluasan jaringan pemasaran digital.',
    icon: Store,
    color: 'text-orange-600 dark:text-orange-400'
  },
  {
    title: 'Seni, Budaya & Kearifan Lokal',
    desc: 'Tradisi gotong royong, musyawarah, kesenian lokal, dan keteladanan leluhur yang menjunjung tinggi kebaikan dan kejujuran hidup.',
    icon: Sparkles,
    color: 'text-purple-600 dark:text-purple-400'
  },
  {
    title: 'Transformasi Digital Desa',
    desc: 'Penyelenggaraan tata kelola desa berbasis teknologi informasi untuk meningkatkan kualitas pelayanan publik yang transparan, mudah, dan cepat.',
    icon: Laptop,
    color: 'text-blue-600 dark:text-blue-400'
  },
];

const DEFAULT_ARAH_PEMBANGUNAN_PUBLIC = [
  {
    title: 'Peningkatan Kualitas Pelayanan Publik',
    desc: 'Mewujudkan pelayanan pemerintahan yang cepat, mudah, transparan, dan responsif bagi seluruh lapisan masyarakat.',
    icon: ShieldCheck
  },
  {
    title: 'Penguatan Ekonomi Masyarakat',
    desc: 'Mengembangkan pertanian, UMKM, perdagangan, jasa, dan kegiatan ekonomi berbasis potensi lokal desa.',
    icon: TrendingUp
  },
  {
    title: 'Peningkatan Kualitas Sumber Daya Manusia',
    desc: 'Mendorong pendidikan, keterampilan, kesehatan, kepemudaan, dan pemberdayaan masyarakat secara terpadu.',
    icon: GraduationCap
  },
  {
    title: 'Penguatan Ketahanan Pangan',
    desc: 'Mengembangkan potensi pertanian tanaman pangan dan usaha masyarakat untuk mendukung ketahanan pangan mandiri.',
    icon: Sprout
  },
  {
    title: 'Pengembangan Infrastruktur',
    desc: 'Meningkatkan kualitas jalan desa, jalan lingkungan, saluran irigasi, dan sarana umum penunjang aktivitas warga.',
    icon: Milestone
  },
  {
    title: 'Pelestarian Budaya Lokal',
    desc: 'Menjaga sejarah, tradisi, kesenian, gotong royong, dan kearifan lokal sebagai identitas luhur desa.',
    icon: Landmark
  },
  {
    title: 'Transformasi Digital Desa',
    desc: 'Memanfaatkan teknologi informasi untuk pelayanan, transparansi anggaran, administrasi surat, dan publikasi desa.',
    icon: Laptop
  },
];

const DEFAULT_PRINSIP_TATA_KELOLA_PUBLIC = [
  { label: 'Pelayanan Masyarakat', desc: 'Pelayanan yang cepat, ramah, adil, dan mengutamakan kepentingan warga.' },
  { label: 'Transparansi', desc: 'Keterbukaan informasi publik dan akuntabilitas pengelolaan keuangan desa.' },
  { label: 'Akuntabilitas', desc: 'Setiap kebijakan dan program pembangunan dapat dipertanggungjawabkan secara terbuka.' },
  { label: 'Partisipasi Masyarakat', desc: 'Perencanaan pembangunan yang partisipatif melibatkan seluruh elemen masyarakat.' },
  { label: 'Keterbukaan Informasi', desc: 'Akses informasi pembangunan yang terbuka dan mudah dijangkau seluruh warga.' },
  { label: 'Efektivitas & Efisiensi', desc: 'Pemanfaatan sumber daya desa secara tepat sasaran, berdaya guna, dan berkelanjutan.' },
  { label: 'Pemanfaatan Teknologi', desc: 'Pengembangan pelayanan publik berbasis digital untuk efisiensi birokrasi desa.' },
];

function SambutanTab({ profileData }: { profileData?: any }) {
  const { identity } = useVillageIdentity();
  const imageUrl =
    profileData?.kadesPhotoUrl ||
    "https://res.cloudinary.com/bloitwcz/image/upload/v1793929224/pemerintahan-desa/inrjz83hif3krkcrbelj.jpg";
  const kadesName =
    profileData?.kadesName?.trim() ||
    identity.namaKepalaDesa ||
    "SUHUD";
  const kadesTitle = profileData?.kadesTitle || `Kepala ${identity.sebutanDesa} ${identity.namaDesa}`;
  const kadesSlogan = profileData?.kadesSlogan || "Tumbuh dalam Kebersamaan, Berkarya untuk Kemajuan Desa.";
  const description = profileData?.description;

  const tags = (profileData?.tagsSambutan && profileData.tagsSambutan.length > 0)
    ? profileData.tagsSambutan
    : [
      `Luas ${profileData?.luasWilayah || profileData?.luasWilayahKm2 || '8,85'} km² (${profileData?.persentaseLuasKecamatan || '7,09%'})`,
      `Penduduk ${profileData?.totalPenduduk ? Number(profileData.totalPenduduk).toLocaleString('id-ID') : profileData?.jumlahPenduduk ? Number(profileData.jumlahPenduduk).toLocaleString('id-ID') : '5.867'} Jiwa`,
      `${profileData?.jumlahRw || profileData?.jumlahRW || '10'} RW & ${profileData?.jumlahRt || profileData?.jumlahRT || '30'} RT`,
      `${profileData?.jarakKecamatan || profileData?.jarakKecamatanKm || '5'} km ke Pusat Kecamatan`,
      `${profileData?.jarakKabupaten || profileData?.jarakKabupatenKm || '69'} km ke Ibu Kota Kabupaten`,
      `Kepadatan ${formatKepadatan(profileData?.kepadatanPenduduk)}`,
      "Pertanian & Ketahanan Pangan",
      "Pemberdayaan UMKM",
      "Transformasi Digital Desa"
    ];

  const karakteristik = (profileData?.karakteristikList && profileData.karakteristikList.length > 0)
    ? profileData.karakteristikList
    : DEFAULT_KARAKTERISTIK_PUBLIC;

  const arahPembangunan = (profileData?.arahPembangunanList && profileData.arahPembangunanList.length > 0)
    ? profileData.arahPembangunanList
    : DEFAULT_ARAH_PEMBANGUNAN_PUBLIC;

  const prinsipTataKelola = (profileData?.prinsipTataKelolaList && profileData.prinsipTataKelolaList.length > 0)
    ? profileData.prinsipTataKelolaList
    : DEFAULT_PRINSIP_TATA_KELOLA_PUBLIC;

  const visiMisiBawah = profileData?.visiMisiTextBawah || "Desa Pangawaren memiliki modal yang kuat untuk terus berkembang. Letak wilayah, potensi pertanian, sumber daya manusia, aktivitas ekonomi masyarakat, serta kehidupan sosial yang tumbuh dari semangat kebersamaan menjadi bagian penting dalam perjalanan pembangunan desa. Ke depan, pembangunan Pangawaren tidak hanya berorientasi pada pembangunan fisik, tetapi juga peningkatan kualitas manusia, penguatan ekonomi masyarakat, pelestarian budaya, perlindungan lingkungan, serta peningkatan kualitas tata kelola pemerintahan berbasis digital.";

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* SAMBUTAN & PROFIL UTAMA */}
      <div className="grid md:grid-cols-12 gap-5 sm:gap-8 items-stretch">
        <div className="md:col-span-4 lg:col-span-4">
          <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] overflow-hidden border border-slate-200/80 dark:border-white/10 md:sticky md:top-28">
            <div className="aspect-[4/3] sm:aspect-[3/4] relative bg-slate-200">
              <img
                src={imageUrl}
                alt={kadesTitle}
                className="w-full h-full object-cover object-top sm:object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-transparent to-transparent" />
            </div>
            <div className="p-4 sm:p-6 text-center bg-[#0f172a] text-white border-t border-white/10">
              <h3 className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-white">{kadesName}</h3>
              <p className="text-[10px] sm:text-xs font-bold text-emerald-400 uppercase tracking-widest mt-1">{kadesTitle}</p>
            </div>
          </div>
        </div>
        <div className="md:col-span-8 lg:col-span-8 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5 sm:space-y-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-2 bg-[#EEF5F8] dark:bg-cyan-500/15 border border-[#0E7490]/15 dark:border-cyan-400/25 rounded-full text-[#0E7490] text-xs font-bold uppercase tracking-wider px-3.5 py-1">
              <span className="w-2 h-2 rounded-full bg-[#0E7490] shrink-0" />
              <span>Profil Resmi Desa Pangawaren</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-semibold tracking-tight text-slate-900 leading-tight">
              <MaskRevealText triggerOnMount>Gambaran Umum</MaskRevealText>{' '}
              <HighlighterWipeText triggerOnMount delay={0.28} className="text-[#DFC9A8]">
                Desa Pangawaren
              </HighlighterWipeText>
            </h2>
            <TrackingBlurText triggerOnMount className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider">
              Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah
            </TrackingBlurText>
          </div>

          <div className="prose prose-slate max-w-none space-y-4 text-slate-700 text-xs sm:text-base leading-relaxed">
            <div className="bg-[#F4F8FA] dark:bg-white/[0.04] p-4 sm:p-5 rounded-2xl">
              <p className="text-xs sm:text-base leading-relaxed text-emerald-950 font-bold italic">
                &ldquo;{kadesSlogan}&rdquo;
              </p>
            </div>
            {description ? (
              <div className="whitespace-pre-line leading-relaxed space-y-3">
                {description}
              </div>
            ) : (
              <>
                <p>
                  Desa Pangawaren merupakan salah satu desa yang berada di wilayah Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah. Sebagai bagian dari wilayah Kecamatan Karangpucung, Desa Pangawaren memiliki karakter wilayah pedesaan dengan kehidupan masyarakat yang erat dengan sektor pertanian, aktivitas perdagangan, kegiatan sosial kemasyarakatan, serta berbagai potensi usaha masyarakat.
                </p>
                <p>
                  Desa Pangawaren merupakan desa yang terus berkembang seiring dengan pertumbuhan penduduk, peningkatan kebutuhan pelayanan masyarakat, pembangunan infrastruktur, serta perkembangan aktivitas ekonomi warga. Pemerintah Desa bersama masyarakat secara berkelanjutan berupaya membangun desa melalui perencanaan yang partisipatif, pemanfaatan potensi lokal, penguatan sumber daya manusia, dan peningkatan kualitas pelayanan publik.
                </p>
                <p>
                  Secara administratif, Desa Pangawaren merupakan salah satu dari 14 desa yang berada di Kecamatan Karangpucung. Berdasarkan data BPS Kabupaten Cilacap dalam <em>Kecamatan Karangpucung Dalam Angka 2025</em>, Desa Pangawaren memiliki luas wilayah sebesar <strong>8,85 km²</strong> atau sekitar <strong>7,09 persen dari luas Kecamatan Karangpucung</strong>. Jarak Desa Pangawaren ke ibu kota Kecamatan Karangpucung sekitar <strong>5 km</strong>, sedangkan jarak ke ibu kota Kabupaten Cilacap sekitar <strong>69 km</strong>.
                </p>
              </>
            )}
          </div>

          <div className="pt-2 sm:pt-4 flex flex-wrap gap-2">
            {tags.map((tag: string, tIdx: number) => (
              <span key={tIdx} className="bg-[#EEF5F8] dark:bg-cyan-500/15 border border-[#0E7490]/15 dark:border-cyan-400/25 rounded-full flex items-center gap-1.5 px-3 py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-700">
                <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#0E7490] shrink-0" /> {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 6 PILAR KARAKTERISTIK & JATI DIRI DESA */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5 sm:space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Karakteristik & Nilai Luhur</span>
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
          </div>
          <h3 className="text-xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Karakteristik & Identitas <span className="text-[#0E7490] dark:text-cyan-300">Desa Pangawaren</span>
          </h3>
          <p className="text-slate-600 dark:text-slate-300 font-medium text-xs sm:text-sm">Nilai fundamental yang membentuk jati diri, modal sosial, dan arah pembangunan desa</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
          {karakteristik.map((item: any, i: number) => {
            const IconComp = item.icon || Sparkles;
            return (
              <Card key={i} className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-2xl sm:rounded-[20px] border border-slate-200/80 dark:border-white/10 hover:border-[#0E7490]/50 dark:hover:border-cyan-400/50 transition-all duration-300 p-4 sm:p-6 space-y-3 group">
                <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04] flex items-center justify-center transition-transform group-hover:scale-110 shrink-0 border border-slate-200/80 dark:border-white/10", item.color || 'text-[#0E7490] dark:text-cyan-300')}>
                  <IconComp className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-base font-sans font-bold tracking-tight text-slate-900 dark:text-white">{item.title}</h4>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{item.desc}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ARAH PEMBANGUNAN DESA */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5 sm:space-y-6">
        <div className="space-y-1.5 sm:space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Fokus Pembangunan Masa Depan</span>
          </div>
          <h3 className="text-xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Arah Pembangunan <span className="text-[#0E7490] dark:text-cyan-300">Desa Pangawaren</span>
          </h3>
          <p className="text-slate-600 dark:text-slate-300 font-medium text-xs sm:text-sm">
            Pembangunan Desa Pangawaren diarahkan untuk mewujudkan desa yang berkembang secara berkelanjutan dengan tetap mempertahankan karakter dan nilai-nilai masyarakat melalui fokus utama:
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {arahPembangunan.map((item: any, idx: number) => (
            <div key={idx} className="p-3.5 sm:p-4.5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-2 hover:border-emerald-500/40 transition-all">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span className="flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-lg bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors text-cyan-300 text-[10px] sm:text-xs font-bold">
                  {idx + 1}
                </span>
                <h4 className="font-sans font-bold text-slate-900 dark:text-white text-xs sm:text-sm tracking-tight leading-tight">
                  {item.title}
                </h4>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium pl-7 sm:pl-8">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* PRINSIP TATA KELOLA PEMERINTAHAN DESA */}
      <div data-valen-dark="true" className="bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] shadow-md p-5 sm:p-8 md:p-10 rounded-[22px] text-white border border-white/10 space-y-5 sm:space-y-8">
        <div className="max-w-3xl space-y-1.5 sm:space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Penyelenggaraan Pemerintahan</span>
          </div>
          <h3 className="text-xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-white">
            Prinsip Tata Kelola <span className="text-cyan-300">Pemerintah Desa</span>
          </h3>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
            Pemerintah Desa Pangawaren merupakan unsur penyelenggara pemerintahan desa yang memiliki tugas memberikan pelayanan kepada masyarakat, melaksanakan pembangunan, melakukan pembinaan kemasyarakatan, serta memberdayakan masyarakat dengan mengedepankan prinsip:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {prinsipTataKelola.map((principle: any, i: number) => (
            <div key={i} className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 hover:border-[#0E7490]/50 hover:bg-white/10 transition-all">
              <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>{principle.label || principle.title}</span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 font-medium pl-6 leading-relaxed">{principle.desc}</p>
            </div>
          ))}
        </div>

        {/* PANGAWAREN MENUJU DESA MANDIRI DAN BERKELANJUTAN */}
        <div className="pt-6 border-t border-white/10 space-y-3">
          <h4 className="text-lg sm:text-xl font-sans font-bold text-cyan-300 tracking-tight">
            Pangawaren Menuju Desa Mandiri dan Berkelanjutan
          </h4>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {visiMisiBawah}
          </p>
        </div>
      </div>
    </div>
  );
}

function KenaliTab({ data, isLoading, profileData }: { data: any, isLoading: boolean, profileData?: any }) {
  const [subTab, setSubTab] = useState('perangkat');
  const rwCount = profileData?.jumlahRW || profileData?.jumlahRw || 8;
  const rtCount = profileData?.jumlahRT || profileData?.jumlahRt || 56;
  const visiText =
    profileData?.visiText?.trim() ||
    'Terwujudnya Desa Pangawaren yang Mandiri, Sejahtera, Berdaya Saing, Berakhlak Mulia, dan Berbudaya Gotong Royong melalui Tata Kelola Pemerintahan yang Transparan dan Melayani.';
  const misiList: string[] =
    Array.isArray(profileData?.misiList) && profileData.misiList.length > 0
      ? profileData.misiList
      : [
        'Meningkatkan kualitas tata kelola pemerintahan desa yang transparan, akuntabel, dan berbasis teknologi informasi.',
        'Mengembangkan perekonomian desa berbasis potensi lokal pertanian, UMKM, dan penguatan kelembagaan BUMDes.',
        'Meningkatkan ketersediaan dan kualitas infrastruktur pedesaan yang merata dan berwawasan lingkungan.',
        'Meningkatkan kualitas sumber daya manusia melalui pelayanan pendidikan, kesehatan, dan pembinaan generasi muda.',
        'Memperkokoh kerukunan masyarakat berlandaskan nilai-nilai keagamaan, kearifan lokal, dan semangat gotong royong.',
      ];
  const budayaKerja = profileData?.budayaKerja?.trim() || 'BERAKHLAK • TRANSPARAN • GOTONG ROYONG';

  // Parser & pembersih hierarki Misi Pembangunan Desa (Misi Utama -> Sub-Poin a/b/c -> Indikator i/ii/iii)
  const parsedMisiGroups = useMemo(() => {
    const cleanText = (raw: string) =>
      raw
        .replace(/\s+/g, ' ')
        .replace(/\bYANG([A-Z]{4,})\b/g, 'YANG $1')
        .replace(/\byang([a-z]{4,})\b/gi, (m, p1) => {
          // Hindari memecah kata utuh, perbaiki kasus umum seperti YANGTRANSPARAN
          if (/^transparan$/i.test(p1)) return `${m.slice(0, 4)} ${p1}`;
          return m;
        })
        .replace(/([a-z])\.([A-Z])/g, '$1. $2')
        .trim();

    type MisiSubItem = {
      letter: string;
      text: string;
      indicators: string[];
    };
    type MisiGroup = {
      title: string;
      subItems: MisiSubItem[];
      directIndicators: string[];
    };

    const groups: MisiGroup[] = [];
    const romanRegex = /^(i{1,3}|iv|v|vi{0,3}|ix|x)\s*[.)]\s*(.+)$/i;
    const bulletRegex = /^[-•*–—]\s*(.+)$/;
    const letterRegex = /^([a-z])\s*[.)]\s*(.+)$/i;
    const numberRegex = /^\d+\s*[.)]\s*(.+)$/;

    for (const rawLine of misiList) {
      const trimmed = (rawLine || '').trim();
      if (!trimmed) continue;

      // 1. Cek Indikator / Sasaran (i., ii., iii., iv., atau bullet -)
      const romanMatch = trimmed.match(romanRegex);
      if (romanMatch) {
        const text = cleanText(romanMatch[2]);
        if (groups.length === 0) {
          groups.push({ title: 'Misi Pembangunan Desa', subItems: [], directIndicators: [text] });
        } else {
          const currentGroup = groups[groups.length - 1];
          if (currentGroup.subItems.length > 0) {
            currentGroup.subItems[currentGroup.subItems.length - 1].indicators.push(text);
          } else {
            currentGroup.directIndicators.push(text);
          }
        }
        continue;
      }

      const bulletMatch = trimmed.match(bulletRegex);
      if (bulletMatch) {
        const text = cleanText(bulletMatch[1]);
        if (groups.length === 0) {
          groups.push({ title: 'Misi Pembangunan Desa', subItems: [], directIndicators: [text] });
        } else {
          const currentGroup = groups[groups.length - 1];
          if (currentGroup.subItems.length > 0) {
            currentGroup.subItems[currentGroup.subItems.length - 1].indicators.push(text);
          } else {
            currentGroup.directIndicators.push(text);
          }
        }
        continue;
      }

      // 2. Cek Sub-Poin / Program (a., b., c., ... selain i. yang sudah tertangkap di atas)
      const letterMatch = trimmed.match(letterRegex);
      if (letterMatch) {
        const letter = letterMatch[1].toLowerCase();
        const text = cleanText(letterMatch[2]);
        if (groups.length === 0) {
          groups.push({
            title: 'Misi Pembangunan Desa',
            subItems: [{ letter, text, indicators: [] }],
            directIndicators: [],
          });
        } else {
          groups[groups.length - 1].subItems.push({ letter, text, indicators: [] });
        }
        continue;
      }

      // 3. Misi Utama (bernomor 1., 2., atau judul utama)
      const numMatch = trimmed.match(numberRegex);
      const titleText = cleanText(numMatch ? numMatch[1] : trimmed);
      groups.push({
        title: titleText,
        subItems: [],
        directIndicators: [],
      });
    }

    const hasHierarchy = groups.some((g) => g.subItems.length > 0 || g.directIndicators.length > 0);
    return { groups, hasHierarchy };
  }, [misiList]);

  const subCategories = [
    { id: 'perangkat', label: 'Perangkat Desa', icon: UserCircle2, count: data.perangkat?.length || 0 },
    { id: 'bpd', label: 'BPD Desa', icon: ShieldCheck, count: data.bpd?.length || 0 },
    { id: 'rtrw', label: 'RT / RW', icon: Landmark, count: data.rtrwGroups?.reduce((acc: number, g: any) => acc + (g.members?.length || 0), 0) || 0 },
    { id: 'posyandu', label: 'Kader Posyandu', icon: HeartHandshake, count: data.posyandu?.length || 0 },
    { id: 'linmas', label: 'Linmas Desa', icon: ShieldAlert, count: data.linmas?.length || 0 },
  ];

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* VISI, MISI & BUDAYA PELAYANAN DESA (EDITABLE DARI /admin/profil-desa TAB 2) */}
      <div data-valen-dark="true" className="bg-[#0F2147] shadow-[0_18px_46px_-12px_rgba(15,33,71,0.35)] p-5 sm:p-8 rounded-[24px] text-[#F6EFE4] border border-[#1E40AF]/35 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#DFC9A8] uppercase">
            <span className="w-5 h-[2px] bg-[#DFC9A8] shrink-0" />
            <span>Visi, Misi &amp; Budaya Pelayanan</span>
          </div>
          {budayaKerja && (
            <span className="px-3 py-1 rounded-full bg-[#DFC9A8]/15 border border-[#DFC9A8]/35 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#F4D89C]">
              {budayaKerja}
            </span>
          )}
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/12 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#DFC9A8]">Visi Desa</p>
          <p className="text-sm sm:text-lg font-display font-semibold text-[#F6EFE4] leading-relaxed italic">
            &ldquo;{visiText}&rdquo;
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#DFC9A8]">
              Misi Pembangunan Desa
            </p>
            <span className="text-[10px] font-mono text-[#B4D2EA]">
              {parsedMisiGroups.groups.length} Misi Utama
            </span>
          </div>

          {parsedMisiGroups.hasHierarchy ? (
            <div className="space-y-3">
              {parsedMisiGroups.groups.map((group, gIdx) => (
                <div
                  key={gIdx}
                  className="rounded-2xl bg-white/[0.04] border border-white/12 overflow-hidden"
                >
                  {/* Header Misi Utama */}
                  <div className="flex items-start gap-3 px-4 py-3 sm:px-5 sm:py-3.5 bg-white/[0.04] border-b border-white/10">
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-lg bg-[#DFC9A8] text-[#0F2147] font-mono font-black text-[11px] shrink-0 mt-0.5">
                      {String(gIdx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-[#F6EFE4] leading-snug tracking-wide">
                      {group.title}
                    </h3>
                  </div>

                  {/* Daftar Sub-Poin (a, b, c) & Sasaran / Indikator (i, ii) */}
                  {(group.subItems.length > 0 || group.directIndicators.length > 0) && (
                    <div className="p-3.5 sm:p-5 space-y-3">
                      {group.subItems.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {group.subItems.map((sub, sIdx) => (
                            <div
                              key={sIdx}
                              className="p-3 sm:p-3.5 rounded-xl bg-[#162C5B]/80 border border-white/10 space-y-2"
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-mono text-[10px] font-bold uppercase mt-0.5">
                                  {sub.letter}
                                </span>
                                <p className="text-xs font-semibold text-[#F6EFE4] leading-relaxed">
                                  {sub.text}
                                </p>
                              </div>

                              {sub.indicators.length > 0 && (
                                <ul className="pl-7 space-y-1.5 border-l border-[#DFC9A8]/25 ml-2.5">
                                  {sub.indicators.map((ind, iIdx) => (
                                    <li
                                      key={iIdx}
                                      className="flex items-start gap-2 text-[11.5px] text-[#D2E4F4] leading-relaxed"
                                    >
                                      <CheckCircle2 className="h-3.5 w-3.5 text-[#DFC9A8] shrink-0 mt-0.5" />
                                      <span>{ind}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {group.directIndicators.length > 0 && (
                        <ul className="space-y-1.5 pl-1">
                          {group.directIndicators.map((ind, iIdx) => (
                            <li
                              key={iIdx}
                              className="flex items-start gap-2 text-xs text-[#D2E4F4] leading-relaxed"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#DFC9A8] shrink-0 mt-0.5" />
                              <span>{ind}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {parsedMisiGroups.groups.map((group, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#DFC9A8]/20 text-[#F4D89C] text-[10px] font-mono font-bold mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-xs text-[#E5EAE6] leading-relaxed font-medium">
                    {group.title}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
          <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-300 shrink-0" />
          <span>Aparatur & Kelembagaan</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
          <SplitTextReveal text="Struktur Pemerintahan" triggerOnMount />
        </h2>
        <BlurInText triggerOnMount className="text-slate-600 dark:text-slate-300 font-medium text-xs sm:text-sm md:text-base border-l-4 border-[#DFC9A8] pl-3 sm:pl-4 uppercase tracking-tight">
          {`Mengenal Pelayan Masyarakat & Lembaga Desa Pangawaren (${rwCount} RW & ${rtCount} RT)`}
        </BlurInText>
      </div>

      <Tabs value={subTab} onValueChange={setSubTab} className="w-full space-y-4 sm:space-y-8">
        {/* SUB-TABS NAVIGATION — 3+2 Balanced Grid di Mobile (Tanpa Geser Kanan) */}
        <div className="w-full min-w-0">
          <TabsList className="bg-[#E4EFF8] p-1.5 rounded-2xl sm:rounded-full h-auto grid grid-cols-6 sm:flex sm:flex-wrap items-center sm:justify-center border border-[#0F2147]/12 gap-1.5 w-full">
            {subCategories.map((cat, idx) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className={cn(
                  'rounded-xl sm:rounded-full px-2 sm:px-4 md:px-5 py-2 font-mono font-bold uppercase text-[9.5px] sm:text-xs tracking-wide transition-all gap-1 sm:gap-1.5 flex items-center justify-center min-w-0 text-[#3B5075] hover:text-[#0F2147] data-[state=active]:bg-[#1E40AF] data-[state=active]:text-[#F6EFE4] data-[state=active]:shadow-sm',
                  idx < 3 ? 'col-span-2 sm:col-auto' : 'col-span-3 sm:col-auto'
                )}
              >
                <cat.icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{cat.label}</span>
                {!isLoading && cat.count > 0 && (
                  <span className={cn(
                    'px-1.5 py-0.2 rounded-full text-[8.5px] sm:text-[9px] font-bold shrink-0',
                    subTab === cat.id ? 'bg-white/20 text-[#F6EFE4]' : 'bg-[#0F2147]/10 text-[#0F2147]'
                  )}>
                    {cat.count}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* TAB 1: PERANGKAT DESA */}
        <TabsContent value="perangkat" className="space-y-4 sm:space-y-8 focus-visible:outline-none animate-in fade-in-50 duration-300">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#F4F8FA] dark:bg-white/[0.04] text-[#0E7490] dark:text-cyan-300 rounded-2xl flex items-center justify-center">
              <UserCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Perangkat Desa</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-500 font-medium">Pemerintah Desa Pangawaren</p>
            </div>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
            </div>
          ) : data.perangkat?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
              {data.perangkat.map((o: Official) => <OfficialCard key={o.id} official={o} />)}
            </div>
          ) : (
            <div className="p-6 sm:p-12 text-center bg-[#F4F8FA] dark:bg-white/[0.04] rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-2">
              <UserCircle2 className="h-8 w-8 sm:h-12 sm:w-12 text-slate-500 dark:text-slate-500 mx-auto mb-2 sm:mb-3" />
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-500 font-medium">Data Perangkat Desa dapat dikelola melalui Admin Panel.</p>
            </div>
          )}
        </TabsContent>

        {/* TAB 2: BPD DESA */}
        <TabsContent value="bpd" className="space-y-4 sm:space-y-8 focus-visible:outline-none animate-in fade-in-50 duration-300">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#F4F8FA] dark:bg-white/[0.04] text-[#0E7490] dark:text-cyan-300 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Badan Permusyawaratan Desa (BPD)</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-500 font-medium">Lembaga Permusyawaratan & Pengawasan Desa</p>
            </div>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
            </div>
          ) : data.bpd?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
              {data.bpd.map((o: Official) => <OfficialCard key={o.id} official={o} />)}
            </div>
          ) : (
            <div className="p-6 sm:p-12 text-center bg-[#F4F8FA] dark:bg-white/[0.04] rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-2">
              <ShieldCheck className="h-8 w-8 sm:h-12 sm:w-12 text-slate-500 dark:text-slate-500 mx-auto mb-2 sm:mb-3" />
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-500 font-medium">Data BPD Desa dapat dikelola melalui Admin Panel.</p>
            </div>
          )}
        </TabsContent>

        {/* TAB 3: RT / RW */}
        <TabsContent value="rtrw" className="space-y-4 sm:space-y-8 focus-visible:outline-none animate-in fade-in-50 duration-300">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#F4F8FA] dark:bg-white/[0.04] text-[#0E7490] dark:text-cyan-300 rounded-2xl flex items-center justify-center">
              <Landmark className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Lembaga Kemasyarakatan (RT / RW)</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-500 font-medium">Terbagi dalam {rwCount} Rukun Warga (RW) dan {rtCount} Rukun Tetangga (RT)</p>
            </div>
          </div>
          {isLoading ? (
            <div className="space-y-4 sm:space-y-6">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 sm:h-48 w-full rounded-[22px]" />)}
            </div>
          ) : data.rtrwGroups?.length > 0 ? (
            <div className="space-y-4 sm:space-y-8">
              {data.rtrwGroups.map((group: any, i: number) => (
                <div key={i} className="space-y-4 sm:space-y-5 p-4 sm:p-6 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="h-px flex-1 bg-stone-300/60 dark:bg-white/10" />
                    <span className="bg-[#EEF5F8] dark:bg-cyan-500/15 border border-[#0E7490]/15 dark:border-cyan-400/25 rounded-full text-[#0E7490] dark:text-cyan-300 font-sans font-bold uppercase text-[10px] sm:text-xs tracking-wider px-4 py-1.5">
                      {group.rwLabel}
                    </span>
                    <div className="h-px flex-1 bg-stone-300/60 dark:bg-white/10" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 md:gap-5">
                    {group.members.map((o: Official) => <OfficialCard key={o.id} official={o} isSmall />)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 sm:p-12 text-center bg-[#F4F8FA] dark:bg-white/[0.04] rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-2">
              <Landmark className="h-8 w-8 sm:h-12 sm:w-12 text-slate-500 dark:text-slate-500 mx-auto" />
              <p className="text-xs sm:text-sm text-slate-800 dark:text-white font-bold uppercase tracking-wider">Wilayah Terdiri atas 10 RW dan 30 RT (BPS MFD 2024)</p>
              <p className="text-xs text-slate-500 dark:text-slate-500 font-medium">Data pengurus RT & RW dapat dikelola melalui Admin Panel.</p>
            </div>
          )}
        </TabsContent>

        {/* TAB 4: KADER POSYANDU */}
        <TabsContent value="posyandu" className="space-y-4 sm:space-y-8 focus-visible:outline-none animate-in fade-in-50 duration-300">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#F4F8FA] dark:bg-white/[0.04] text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center">
              <HeartHandshake className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Kader Posyandu Desa</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-500 font-medium">Kader Pelayanan Kesehatan & Posyandu Desa Pangawaren</p>
            </div>
          </div>
          {isLoading ? (
            <div className="space-y-4 sm:space-y-6">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 sm:h-48 w-full rounded-[22px]" />)}
            </div>
          ) : data.posyanduGroups?.length > 0 ? (
            <div className="space-y-4 sm:space-y-8">
              {data.posyanduGroups.map((group: any, i: number) => (
                <div key={group.groupName || i} className="space-y-4 sm:space-y-5 p-4 sm:p-6 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="h-px flex-1 bg-stone-300/60 dark:bg-white/10" />
                    <span className="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/25 rounded-full text-rose-700 dark:text-rose-300 font-sans font-bold uppercase text-[10px] sm:text-xs tracking-wider px-4 py-1.5">
                      {group.label} ({group.members.length})
                    </span>
                    <div className="h-px flex-1 bg-stone-300/60 dark:bg-white/10" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 md:gap-5">
                    {group.members.map((o: Official) => <OfficialCard key={o.id} official={o} isSmall />)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 sm:p-12 text-center bg-[#F4F8FA] dark:bg-white/[0.04] rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-2">
              <HeartHandshake className="h-8 w-8 sm:h-12 sm:w-12 text-slate-500 dark:text-slate-500 mx-auto mb-2 sm:mb-3" />
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-500 font-medium">Data Kader Posyandu dapat dikelola melalui Admin Panel.</p>
            </div>
          )}
        </TabsContent>

        {/* TAB 5: LINMAS DESA */}
        <TabsContent value="linmas" className="space-y-4 sm:space-y-8 focus-visible:outline-none animate-in fade-in-50 duration-300">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#F4F8FA] dark:bg-white/[0.04] text-[#0E7490] dark:text-cyan-300 rounded-2xl flex items-center justify-center">
              <ShieldAlert className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Satuan Linmas (Satlinmas)</h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-500 font-medium">Satuan Perlindungan Masyarakat Desa Pangawaren</p>
            </div>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />)}
            </div>
          ) : data.linmas?.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
              {data.linmas.map((o: Official) => <OfficialCard key={o.id} official={o} />)}
            </div>
          ) : (
            <div className="p-6 sm:p-12 text-center bg-[#F4F8FA] dark:bg-white/[0.04] rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-2">
              <ShieldAlert className="h-8 w-8 sm:h-12 sm:w-12 text-slate-500 dark:text-slate-500 mx-auto mb-2 sm:mb-3" />
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-500 font-medium">Data Satuan Linmas dapat dikelola melalui Admin Panel.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

const DEFAULT_HISTORY_TIMELINE = [
  {
    period: 'Toponimi & Babad Alas',
    title: 'Asal-Usul Nama "Pangawaren" & Pembukaan Lahan',
    desc: 'Berada di wilayah Kecamatan Karangpucung dengan kekayaan budaya Jawa Banyumasan, nama "Pangawaren" mencerminkan semangat pelayanan yang tulus dan kesuburan lahan agraris yang dibuka para sesepuh perintis menjadi permukiman produktif.',
    icon: History
  },
  {
    period: 'Penataan Wilayah Administratif',
    title: 'Penataan Wilayah 10 RW & 30 RT',
    desc: 'Desa Pangawaren (Kode Wilayah Kemendagri 33.01.12.2002, Kode Pos 53255) menata wilayah seluas 8,85 km² (7,09% luas kecamatan) ke dalam 10 RW dan 30 RT (BPS MFD 2024).',
    icon: Landmark
  },
  {
    period: 'Penguatan Ekonomi & Infrastruktur',
    title: 'Pertanian Produktif, UMKM & Jalan Aspal/Beton',
    desc: 'Didukung konektivitas jalan darat aspal/beton layak kendaraan roda 4+ (14/14 desa di Kec. Karangpucung), jarak 5 km ke pusat kecamatan dan 69 km ke Cilacap menopang aktivitas pertanian, hortikultura, biofarmaka, dan UMKM warga.',
    icon: Sparkles
  },
  {
    period: 'Era Transformasi Digital (2024–2025)',
    title: 'Pelayanan Publik Digital & Keterbukaan Data',
    desc: 'Dengan penduduk 5.867 jiwa (BPS 2025, 67,94% usia produktif), Pemerintah Desa Pangawaren menghadirkan layanan surat online, transparansi APBDes, dan keterbukaan statistik desa berbasis digital.',
    icon: TrendingUp
  },
];

function SejarahTab({ profileData }: { profileData?: any }) {
  const historyTimeline = (profileData?.sejarahTimeline && profileData.sejarahTimeline.length > 0)
    ? profileData.sejarahTimeline
    : DEFAULT_HISTORY_TIMELINE;

  return (
    <div className="space-y-6 sm:space-y-12 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
          <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
          <span>Sejarah & Penelusuran Desa</span>
          <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
        </div>
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-none">
          <StrokeFillText
            text={profileData?.sejarahTitle || 'Sejarah Desa Pangawaren'}
            triggerOnMount
          />
        </h2>
        <TrackingBlurText triggerOnMount className="text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px] sm:text-xs tracking-wider">
          Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah
        </TrackingBlurText>
      </div>

      {/* Rincian Sejarah Narrative Card */}
      <Card className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10 p-5 sm:p-8 md:p-10 space-y-5 sm:space-y-6">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#EEF5F8] dark:bg-cyan-500/15 border border-[#0E7490]/15 dark:border-cyan-400/25 rounded-full px-3.5 py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#0E7490] dark:text-cyan-300">
          <History className="h-3.5 w-3.5 text-[#0E7490] dark:text-cyan-300" /> Narasi Sejarah Desa Pangawaren
        </div>
        <div className="prose prose-slate max-w-none text-slate-800 dark:text-slate-200 space-y-6 text-xs sm:text-base leading-relaxed">
          {profileData?.sejarahContent || profileData?.sejarahAsalUsul ? (
            <div className="whitespace-pre-line space-y-4">
              {profileData.sejarahContent || profileData.sejarahAsalUsul}
            </div>
          ) : (
            <>
              {/* Bagian 1: Toponimi & Asal-Usul Nama Pangawaren */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
                  <h3 className="text-base sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white m-0">
                    Toponimi &amp; Asal-Usul Nama Pangawaren
                  </h3>
                </div>
                <p>
                  Secara geografis dan kultural, <strong>Desa Pangawaren</strong> berada di wilayah Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah yang kental dengan tradisi gotong royong dan budaya Jawa Banyumasan. Nama <em>&ldquo;Pangawaren&rdquo;</em> merepresentasikan cita-cita luhur masyarakat sejak masa pembukaan lahan (<em>babad alas</em>) oleh para sesepuh perintis sebagai desa yang subur, rukun, dan mengutamakan pelayanan bagi sesama.
                </p>
              </div>

              {/* Bagian 2: Kedudukan & Perkembangan Wilayah Administratif */}
              <div className="space-y-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
                  <h3 className="text-base sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white m-0">
                    Kedudukan &amp; Perkembangan Wilayah Desa
                  </h3>
                </div>
                <p>
                  Desa Pangawaren merupakan salah satu dari 14 desa administratif di wilayah Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah (Kode Wilayah Kemendagri <strong>33.01.12.2002</strong>, Kode Pos <strong>53255</strong>). Wilayah Desa Pangawaren memiliki luas <strong>8,85 km²</strong> (7,09% luas kecamatan 124,74 km²), berjarak <strong>5 km</strong> dari ibu kota Kecamatan Karangpucung dan <strong>69 km</strong> dari ibu kota Kabupaten Cilacap.
                </p>
                <p>
                  Dalam tata kelola pemerintahan dan kemasyarakatan, wilayah Desa Pangawaren mencakup <strong>10 Rukun Warga (RW) dan 30 Rukun Tetangga (RT)</strong> berdasarkan Pemutakhiran Master File Desa (MFD) BPS 2024.
                </p>
              </div>

              {/* Bagian 3: Pusat Aktivitas Ekonomi & Infrastruktur */}
              <div className="space-y-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
                  <h3 className="text-base sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white m-0">
                    Dinamika Sosial, Ekonomi &amp; Infrastruktur Desa
                  </h3>
                </div>
                <p>
                  Kehidupan ekonomi masyarakat Desa Pangawaren bertumpu pada sektor pertanian pangan, hortikultura, biofarmaka, peternakan, serta perdagangan rakyat dan UMKM. Berdasarkan publikasi resmi <em>BPS Kabupaten Cilacap (Kecamatan Karangpucung Dalam Angka 2025, Katalog 1102001.3301050)</em>, penduduk Desa Pangawaren (tercatat sebagai &ldquo;Pengawaren&rdquo;) berjumlah <strong>5.867 jiwa</strong> (2.956 laki-laki dan 2.911 perempuan — 6,95% penduduk kecamatan), dengan <strong>3.986 jiwa (67,94%)</strong> berada pada kelompok usia produktif 15–64 tahun.
                </p>
                <p>
                  Di bidang konektivitas dan layanan dasar, seluruh 14 desa di Kecamatan Karangpucung telah memiliki akses transportasi darat aspal/beton layak kendaraan roda 4+, penerangan jalan utama PLN, serta bahan bakar memasak Elpiji 3 kg, didukung satuan pendidikan formal dan keagamaan (PAUD/TK/RA, SD/MI, dan TPQ) serta layanan kesehatan Posyandu di setiap wilayah RW.
                </p>
              </div>

              {/* Bagian 4: Pelestarian Arsip & Silsilah Kepemimpinan */}
              <div className="space-y-3 pt-4 border-t border-slate-200/70 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
                  <h3 className="text-base sm:text-xl font-display font-semibold tracking-tight text-slate-900 dark:text-white m-0">
                    Dokumentasi Arsip &amp; Ingatan Kolektif
                  </h3>
                </div>
                <p>
                  Pemerintah Desa Pangawaren terus mendokumentasikan arsip resmi desa, silsilah kepemimpinan Kepala Desa dari masa ke masa, serta cerita tutur (<em>folklore</em>) para sesepuh secara proporsional sebagai warisan pengetahuan bagi generasi penerus.
                </p>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 font-medium text-slate-900 dark:text-slate-100 text-xs sm:text-sm italic">
                  Redaksi sejarah rinci (tokoh perintis/ki buyut, tahun berdiri definitif, serta daftar Kepala Desa dari periode awal hingga kini) dapat dilengkapi dan diperbarui kapan saja oleh Admin melalui menu <strong>/admin/profil-desa → Tab Sejarah</strong>.
                </div>
              </div>
            </>
          )}
        </div>

        {/* CATATAN RESMI VERIFIKASI SEJARAH */}
        <div className="pt-4 sm:pt-6 border-t border-slate-200/70 dark:border-white/10 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-amber-400/40 dark:border-amber-500/20 space-y-2 text-slate-800 dark:text-slate-200">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-sans font-bold uppercase text-xs sm:text-sm tracking-wide">
              <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Catatan Verifikasi Sumber Sejarah Resmi</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {profileData?.catatanVerifikasiSejarah || 'Narasi sejarah Desa Pangawaren bersumber dari dokumen sejarah desa, arsip pemerintahan, keterangan tokoh masyarakat, atau hasil penelusuran yang telah dikonfirmasi oleh pemerintah desa. Publikasi resmi BPS Kecamatan Karangpucung Dalam Angka 2025 tidak menyediakan uraian khusus mengenai asal-usul nama Pangawaren, tahun berdiri desa, tokoh pendiri, maupun filosofi nama desa. Oleh sebab itu, rincian naratif sejarah terus diverifikasi dan disempurnakan bersama Pemerintah Desa Pangawaren.'}
            </p>
          </div>

          <div data-valen-dark="true" className="p-5 sm:p-7 rounded-[22px] bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] shadow-md text-white space-y-2.5 border border-white/10">
            <p className="text-[10px] sm:text-xs font-bold text-cyan-300 uppercase tracking-wider">Amanat Nilai Luhur Desa</p>
            <p className="text-xs sm:text-base text-slate-200 leading-relaxed font-medium italic">
              &ldquo;{profileData?.amanatNilaiLuhur || 'Membangun desa berpijak pada sejarah kebersamaan, menghargai jasa para perintis dan tokoh desa, serta melangkah maju dengan semangat gotong royong untuk kemakmuran seluruh warga Pangawaren.'}&rdquo;
            </p>
            <p className="text-[11px] sm:text-sm font-bold text-cyan-300 pt-2 border-t border-white/10 uppercase tracking-wider">
              Pangawaren — Tumbuh dalam Kebersamaan, Berkarya untuk Kemajuan Desa.
            </p>
          </div>
        </div>
      </Card>

      {/* TIMELINE JEJAK HISTORIS */}
      <div className="space-y-6">
        <h3 className="text-xl sm:text-3xl font-display font-semibold text-slate-900 dark:text-white uppercase tracking-tight text-center">
          Tahapan <span className="text-[#0E7490] dark:text-cyan-300">Perjalanan Desa</span>
        </h3>

        <div className="relative space-y-4 sm:space-y-6">
          {/* Vertical Line */}
          <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-1 bg-slate-200/90 dark:bg-white/10 -translate-x-1/2" />

          {historyTimeline.map((event: any, i: number) => {
            const IconComp = (typeof event.icon === 'function') ? event.icon : History;
            return (
              <div key={i} className={cn(
                "relative flex items-center gap-4 sm:gap-10",
                i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              )}>
                {/* Timeline Dot */}
                <div className="absolute left-5 md:left-1/2 -translate-x-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors border-2 border-white/80 dark:border-white/20 shadow-md flex items-center justify-center z-10 text-cyan-300">
                  <IconComp className="h-4 w-4" />
                </div>

                {/* Content Side */}
                <div className="flex-1 pl-12 sm:pl-14 md:pl-0 min-w-0">
                  <Card className={cn(
                    "bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-2xl sm:rounded-[20px] border border-slate-200/80 dark:border-white/10 hover:border-[#0E7490]/50 dark:hover:border-cyan-400/50 transition-all duration-300 group overflow-hidden",
                    i % 2 === 0 ? "md:mr-8" : "md:ml-8"
                  )}>
                    <div className={cn("h-1.5 w-full", i % 2 === 0 ? "bg-[#061E2B] dark:bg-emerald-500" : "bg-[#0E7490] dark:bg-cyan-400")} />
                    <CardContent className="p-4 sm:p-6 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-sans font-bold text-[#0E7490] dark:text-cyan-300 uppercase tracking-wider">{event.period}</span>
                        <Calendar className="h-4 w-4 text-slate-500" />
                      </div>
                      <h4 className="text-sm sm:text-lg font-sans font-bold text-slate-900 dark:text-white tracking-tight">{event.title}</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                        {event.desc}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Empty Side */}
                <div className="hidden md:flex flex-1" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PetaTab({ profileData }: { profileData?: any }) {
  const batasUtara = profileData?.batasUtara || 'Desa Karangpucung / Desa Gunungtelu';
  const batasTimur = profileData?.batasTimur || 'Desa Sindangbarang / Desa Gunungtelu';
  const batasSelatan = profileData?.batasSelatan || 'Kecamatan Gandrungmangu';
  const batasBarat = profileData?.batasBarat || 'Desa Cidadap';
  const jarakKec = profileData?.jarakKecamatan || profileData?.jarakKecamatanKm || '5';
  const jarakKab = profileData?.jarakKabupaten || profileData?.jarakKabupatenKm || '69';
  const luasWilayah = profileData?.luasWilayah || profileData?.luasWilayahKm2 || '8,85';
  const latNum = profileData?.koordinatLat ? parseFloat(profileData.koordinatLat) : -7.4285;
  const lngNum = profileData?.koordinatLng ? parseFloat(profileData.koordinatLng) : 108.8850;
  const coordDisplay = `${latNum}°, ${lngNum}°`;

  return (
    <div className="grid lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10">
      <div className="lg:col-span-8 space-y-4 sm:space-y-6">
        <Card className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] overflow-hidden border border-slate-200/80 dark:border-white/10 h-[280px] sm:h-[450px] md:h-[550px] relative group">
          <VillageMap lat={latNum} lng={lngNum} />
          <div className="absolute top-4 left-4 pointer-events-none z-10">
            <div className="bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors text-cyan-300 font-sans font-bold uppercase text-xs tracking-wider px-4 py-2 rounded-full border border-white/10 shadow-xs">
              Peta Geografis Desa Pangawaren
            </div>
          </div>
        </Card>

        {/* Titik Koordinat & Ringkasan Jarak */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] border border-slate-200/80 dark:border-white/10 space-y-2 flex flex-col justify-between">
            <div className="space-y-0.5">
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">Titik Koordinat</p>
              <p className="text-xs sm:text-sm font-mono font-bold text-slate-800 dark:text-white break-all select-all">{coordDisplay}</p>
            </div>
            <a
              href={`https://www.google.com/maps?q=${latNum},${lngNum}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#0E7490] dark:text-cyan-300 hover:underline transition-colors pt-2 border-t border-slate-200/70 dark:border-white/10 uppercase tracking-wider"
            >
              <span>Buka di Google Maps</span> <ArrowRight className="h-3 w-3 shrink-0" />
            </a>
          </div>
          <div className="grid grid-cols-2 sm:contents gap-2.5">
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] border border-slate-200/80 dark:border-white/10 space-y-1">
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">Ke Kecamatan</p>
              <p className="text-xl sm:text-3xl font-sans font-bold text-slate-900 dark:text-white">{jarakKec} KM</p>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-500 font-medium break-words">Karangpucung</p>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] border border-slate-200/80 dark:border-white/10 space-y-1">
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">Ke Kabupaten</p>
              <p className="text-xl sm:text-3xl font-sans font-bold text-slate-900 dark:text-white">{jarakKab} KM</p>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-500 font-medium break-words">Cilacap</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-4 sm:space-y-6">
        {/* 5. BATAS WILAYAH DESA */}
        <Card data-valen-dark="true" className="bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] shadow-md rounded-[22px] border border-white/10 text-white overflow-hidden">
          <CardContent className="p-5 sm:p-7 space-y-4 sm:space-y-6">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
                <span>Geografis & Batas</span>
              </div>
              <h3 className="text-xl sm:text-3xl font-display font-semibold tracking-tight text-white">Batas Wilayah</h3>
              <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed font-medium">
                Berdasarkan data monografi dan batas wilayah administrasi desa Pangawaren di Kecamatan Karangpucung:
              </p>
            </div>

            {/* Batas Wilayah Card */}
            <div className="space-y-2">
              {[
                { dir: 'SEBELAH UTARA', label: batasUtara, icon: 'U' },
                { dir: 'SEBELAH TIMUR', label: batasTimur, icon: 'T' },
                { dir: 'SEBELAH SELATAN', label: batasSelatan, icon: 'S' },
                { dir: 'SEBELAH BARAT', label: batasBarat, icon: 'B' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5 sm:gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0E7490]/15 dark:bg-cyan-400/15 text-cyan-300 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 border border-[#0E7490]/30 dark:border-cyan-400/30">
                    {item.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[8px] sm:text-[9px] font-bold text-cyan-300/80 uppercase tracking-wider">{item.dir}</p>
                    <p className="font-bold text-xs sm:text-sm text-white break-words leading-tight">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 sm:pt-4 border-t border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                <Compass className="h-4 w-4 shrink-0" />
                <span>Luas Wilayah Total</span>
              </div>
              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/10 border border-white/15 font-mono text-[11px] sm:text-xs text-white flex justify-between items-center">
                <span>Luas: {luasWilayah} km²</span>
                <span className="text-cyan-300 font-bold">{profileData?.persentaseLuasKecamatan || '7,09%'} Luas Kec.</span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 italic">
                *{profileData?.catatanSumberBps || 'Data bersumber dari BPS Kabupaten Cilacap (Kecamatan Karangpucung Dalam Angka 2025, Tabel 1.1 & 1.2).'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 4. KONDISI GEOGRAFIS DESA */}
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-6 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-2 sm:space-y-3">
          <h4 className="text-xs font-bold text-[#0E7490] dark:text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            <span>Karakter Geografis Wilayah</span>
          </h4>
          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {profileData?.deskripsiPeta || 'Secara umum, wilayah Desa Pangawaren memiliki karakter pedesaan dengan kawasan permukiman warga yang asri, bentangan persawahan subur, lahan pertanian tanaman pangan, perkebunan, serta berbagai denyut aktivitas ekonomi masyarakat.'}
          </p>
        </div>
      </div>
    </div>
  );
}

function WilayahTab({ profileData }: { profileData?: any }) {
  const luasWilayahStr = profileData?.luasWilayah || profileData?.luasWilayahKm2 || '8,85';
  const persenLuasKec = profileData?.persentaseLuasKecamatan || '7,09%';
  const totalPendudukNum = profileData?.totalPenduduk ? Number(profileData.totalPenduduk) : (profileData?.jumlahPenduduk ? Number(profileData.jumlahPenduduk) : 5867);
  const totalPendudukStr = totalPendudukNum.toLocaleString('id-ID');
  const persenPendudukKec = profileData?.persentasePendudukKecamatan || '6,95%';
  const kepadatanStr = formatKepadatan(profileData?.kepadatanPenduduk);
  const rasioGenderStr = profileData?.rasioJenisKelamin ? String(profileData.rasioJenisKelamin) : '101,55';
  const rwStr = profileData?.jumlahRw || profileData?.jumlahRW || '10';
  const rtStr = profileData?.jumlahRt || profileData?.jumlahRT || '30';
  const jarakKecStr = profileData?.jarakKecamatan || profileData?.jarakKecamatanKm || '5';
  const jarakKabStr = profileData?.jarakKabupaten || profileData?.jarakKabupatenKm || '69';
  const lakiRaw = profileData?.jumlahLakiLaki ?? profileData?.pendudukLakiLaki;
  const peremRaw = profileData?.jumlahPerempuan ?? profileData?.pendudukPerempuan;
  const lakiNum = lakiRaw !== undefined && lakiRaw !== '' ? Number(String(lakiRaw).replace(/\./g, '')) : 2956;
  const peremNum = peremRaw !== undefined && peremRaw !== '' ? Number(String(peremRaw).replace(/\./g, '')) : 2911;
  const lakiStr = !isNaN(lakiNum) ? lakiNum.toLocaleString('id-ID') : '2.956';
  const peremStr = !isNaN(peremNum) ? peremNum.toLocaleString('id-ID') : '2.911';
  const lakiPct = totalPendudukNum > 0 ? ((lakiNum / totalPendudukNum) * 100).toFixed(2).replace('.', ',') : '50,38';
  const peremPct = totalPendudukNum > 0 ? ((peremNum / totalPendudukNum) * 100).toFixed(2).replace('.', ',') : '49,62';

  const anakNum = Number(profileData?.pendudukAnak0_14 ?? 1157) || 1157;
  const produktifNum = Number(profileData?.pendudukProduktif15_64 ?? 3986) || 3986;
  const lansiaNum = Number(profileData?.pendudukLansia65Plus ?? 724) || 724;
  const totalUmur = anakNum + produktifNum + lansiaNum;
  const anakPct = totalUmur > 0 ? ((anakNum / totalUmur) * 100).toFixed(2).replace('.', ',') : '19,72';
  const produktifPct = totalUmur > 0 ? ((produktifNum / totalUmur) * 100).toFixed(2).replace('.', ',') : '67,94';
  const lansiaPct = totalUmur > 0 ? ((lansiaNum / totalUmur) * 100).toFixed(2).replace('.', ',') : '12,34';
  const rasioKetergantunganStr =
    profileData?.rasioKetergantungan ||
    (produktifNum > 0 ? `${(((anakNum + lansiaNum) / produktifNum) * 100).toFixed(2).replace('.', ',')}%` : '47,19%');
  const sumberBpsText =
    profileData?.catatanSumberBps ||
    'Badan Pusat Statistik Kabupaten Cilacap. Kecamatan Karangpucung Dalam Angka 2025, Volume 36, 2025 (Katalog 1102001.3301050, No. Publikasi 33010.25013).';

  // 1. Data Singkat & Indikator Resmi BPS 2025 (Kondisi 2024 / Pembaruan Profil)
  const dataSingkat = [
    { label: 'Nama Desa', val: 'Pangawaren' },
    { label: 'Kecamatan', val: 'Karangpucung' },
    { label: 'Kabupaten', val: 'Cilacap' },
    { label: 'Provinsi', val: 'Jawa Tengah' },
    { label: 'Luas Wilayah', val: `${luasWilayahStr} km²` },
    { label: 'Persentase Luas Kecamatan', val: persenLuasKec },
    { label: 'Jarak ke Ibu Kota Kecamatan', val: `${jarakKecStr} km` },
    { label: 'Jarak ke Ibu Kota Kabupaten', val: `${jarakKabStr} km` },
    { label: 'Jumlah RW', val: `${rwStr} RW` },
    { label: 'Jumlah RT', val: `${rtStr} RT` },
    { label: 'Jumlah Penduduk', val: `${totalPendudukStr} jiwa` },
    { label: 'Penduduk Laki-laki', val: `${lakiStr} jiwa` },
    { label: 'Penduduk Perempuan', val: `${peremStr} jiwa` },
    { label: 'Persentase Penduduk Kecamatan', val: persenPendudukKec },
    { label: 'Kepadatan Penduduk', val: kepadatanStr },
    { label: 'Rasio Jenis Kelamin', val: rasioGenderStr },
  ];

  // 5. Pendidikan Kecamatan Karangpucung (Editable dari Admin Website; Default BPS Tabel 4.1.1–4.1.4)
  const pendidikanKecamatan: { jenjang: string; jumlah: number; keterangan?: string }[] =
    Array.isArray(profileData?.pendidikanKecamatanList) && profileData.pendidikanKecamatanList.length > 0
      ? profileData.pendidikanKecamatanList
      : [
        { jenjang: 'Taman Kanak-Kanak (TK)', jumlah: 13, keterangan: 'Swasta di 9 desa • 33 guru, 460 murid' },
        { jenjang: 'Raudatul Athfal (RA)', jumlah: 19, keterangan: 'Swasta di 12 desa • 67 guru, 510 murid' },
        { jenjang: 'Sekolah Dasar (SD)', jumlah: 49, keterangan: '47 Negeri, 2 Swasta di 14 desa • 392 guru, 5.974 murid' },
        { jenjang: 'Madrasah Ibtidaiyah (MI)', jumlah: 5, keterangan: 'Swasta di 4 desa • 55 guru, 617 murid' },
        { jenjang: 'Sekolah Menengah Pertama (SMP)', jumlah: 10, keterangan: '4 Negeri, 6 Swasta di 8 desa • 151 guru, 2.417 murid' },
        { jenjang: 'Madrasah Tsanawiyah (MTs)', jumlah: 4, keterangan: '1 Negeri, 3 Swasta di 4 desa • 102 guru, 1.149 murid' },
        { jenjang: 'Sekolah Menengah Atas (SMA)', jumlah: 1, keterangan: 'Swasta di 1 desa • 17 guru, 431 murid' },
        { jenjang: 'Sekolah Menengah Kejuruan (SMK)', jumlah: 5, keterangan: '1 Negeri, 4 Swasta di 2 desa • 195 guru, 3.819 murid' },
        { jenjang: 'Madrasah Aliyah (MA)', jumlah: 2, keterangan: 'Swasta di 1 desa • 31 guru, 183 murid' },
      ];

  // Satuan Pendidikan Teridentifikasi di Desa Pangawaren (Editable dari /admin/profil-desa Tab 5)
  const sekolahPangawaren: {
    paudTk: { nama: string; status: string }[];
    dasar: { nama: string; tipe: string }[];
  } = {
    paudTk:
      Array.isArray(profileData?.sekolahPaudTkList) && profileData.sekolahPaudTkList.length > 0
        ? profileData.sekolahPaudTkList
        : [
          { nama: 'TK / RA Desa Pangawaren', status: 'Layanan Pendidikan Anak Usia Dini di Wilayah RW Desa Pangawaren' },
          { nama: 'PAUD / KB & TPQ Desa Pangawaren', status: `Tersebar di Lingkungan ${rwStr} RW Desa Pangawaren` },
        ],
    dasar:
      Array.isArray(profileData?.sekolahDasarList) && profileData.sekolahDasarList.length > 0
        ? profileData.sekolahDasarList
        : [
          { nama: 'SD Negeri di Desa Pangawaren', tipe: 'Satuan Pendidikan Dasar Negeri Desa Pangawaren' },
          { nama: 'Madrasah Ibtidaiyah (MI) Desa Pangawaren', tipe: 'Pendidikan Dasar Keagamaan di Desa Pangawaren' },
          { nama: 'Pendidikan Menengah & Keagamaan', tipe: `Akses SMP/MTs/SMA/SMK/MA di Kecamatan Karangpucung (${jarakKecStr} km)` },
        ],
  };

  // Layanan Kesehatan Desa (Editable dari /admin/profil-desa Tab 5)
  const layananKesehatanDesa: { title: string; desc: string }[] =
    Array.isArray(profileData?.layananKesehatanList) && profileData.layananKesehatanList.length > 0
      ? profileData.layananKesehatanList
      : [
        { title: 'Jaringan Posyandu Warga', desc: 'Pelayanan rutin per wilayah RW di Desa Pangawaren' },
        { title: 'Kesehatan Ibu & Anak (KIA)', desc: 'Pemeriksaan kehamilan & pasca persalinan' },
        { title: 'Tumbuh Kembang & Imunisasi', desc: 'Penimbangan balita, vitamin A, & imunisasi lengkap' },
        { title: 'Pencegahan Stunting', desc: 'Pemberian makanan tambahan (PMT) & edukasi gizi' },
        { title: 'Keluarga Berencana (KB)', desc: 'Konseling dan pelayanan kontrasepsi masyarakat' },
        { title: 'Rujukan Puskesmas', desc: `Akses mudah sekitar ${jarakKecStr} km menuju pusat kecamatan` },
      ];

  const narasiPertanian =
    profileData?.narasiPertanianEkonomi ||
    'Sektor pertanian merupakan salah satu aspek yang relevan dalam menggambarkan kehidupan dan potensi ekonomi masyarakat Desa Pangawaren. Ketersediaan lahan sawah produktif, perkebunan rakyat, kelompok tani, peternakan, serta usaha mikro dan perdagangan menjadi penggerak perekonomian desa.';

  const narasiInfrastruktur =
    profileData?.narasiInfrastrukturAkses ||
    `Desa Pangawaren berjarak ${jarakKecStr} km dari ibu kota Kecamatan Karangpucung dan ${jarakKabStr} km dari ibu kota Kabupaten Cilacap. Data BPS Podes 2024 mencatat bahwa seluruh 14 desa di Kecamatan Karangpucung memiliki akses transportasi darat aktif sepanjang tahun, penerangan jalan utama listrik pemerintah (PLN), serta bahan bakar memasak mayoritas Elpiji 3 kg.`;

  const prioritasIcons = [ShieldCheck, Users, Store, Milestone, GraduationCap];
  const prioritasPembangunan =
    Array.isArray(profileData?.prioritasPembangunanList) && profileData.prioritasPembangunanList.length > 0
      ? profileData.prioritasPembangunanList.map((item: any, idx: number) => ({
        title: item.title,
        desc: item.desc,
        icon: prioritasIcons[idx % prioritasIcons.length],
      }))
      : [
        { title: 'Pelayanan Publik', desc: 'Peningkatan kualitas layanan administrasi yang cepat, ramah, dan berbasis digital.', icon: ShieldCheck },
        { title: 'Kelembagaan Warga', desc: 'Penguatan kapasitas RT, RW, BPD, PKK, Posyandu, dan Karang Taruna desa.', icon: Users },
        { title: 'Ekonomi Lokal', desc: 'Pengembangan pertanian pangan, usaha mikro (UMKM), dan perdagangan warga.', icon: Store },
        { title: 'Infrastruktur Desa', desc: 'Peningkatan jalan desa, saluran irigasi sawah, dan fasilitas publik.', icon: Milestone },
        { title: 'Pendidikan & Kesehatan', desc: 'Perlindungan kesehatan keluarga, pencegahan stunting, dan akses sekolah.', icon: GraduationCap },
      ];

  // 6. Fasilitas Kesehatan Kecamatan Karangpucung (Editable dari Admin Website; Default BPS Tabel 4.2.1 Podes 2024)
  const faskesKecamatan: { jenis: string; jumlah: number; keterangan?: string }[] =
    Array.isArray(profileData?.faskesKecamatanList) && profileData.faskesKecamatanList.length > 0
      ? profileData.faskesKecamatanList.map((f: any) => ({
        jenis: f.jenis,
        jumlah: Number(f.desaMemiliki ?? f.jumlah ?? 0),
        keterangan: f.keterangan,
      }))
      : [
        { jenis: 'Rumah Sakit', jumlah: 0 },
        { jenis: 'Puskesmas Rawat Inap', jumlah: 1 },
        { jenis: 'Puskesmas Tanpa Rawat Inap', jumlah: 4 },
        { jenis: 'Apotek', jumlah: 2 },
      ];

  // Rincian RW / RT Dinamis (Editable dari Admin Website; Default BPS MFD 2024: 10 RW / 30 RT)
  const rwBreakdownDisplay: { rw: string; rt: number; label: string }[] =
    Array.isArray(profileData?.rwBreakdown) && profileData.rwBreakdown.length > 0
      ? profileData.rwBreakdown
      : OFFICIAL_DUSUN_LIST.flatMap((d) =>
        d.rwList.map((r) => ({ rw: r.rw, rt: r.rtCount, label: d.name }))
      );

  return (
    <div className="space-y-6 sm:space-y-10">
      {/* 1. GAMBARAN UMUM DESA */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 1 • Gambaran Umum Desa</span>
          </div>
          <h2 className="text-xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
            <MaskRevealText triggerOnMount>
              Profil &amp; Gambaran Umum <span className="text-[#DFC9A8]">Desa Pangawaren</span>
            </MaskRevealText>
          </h2>
          <TrackingBlurText triggerOnMount className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider">
            Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah
          </TrackingBlurText>
        </div>

        <div className="prose prose-slate max-w-none text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed space-y-2.5">
          <p>
            Desa Pangawaren merupakan salah satu desa di Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah. Desa ini memiliki luas wilayah <strong>{luasWilayahStr} km²</strong> dan berjarak sekitar <strong>{jarakKecStr} km dari ibu kota Kecamatan Karangpucung</strong> serta sekitar <strong>{jarakKabStr} km dari ibu kota Kabupaten Cilacap</strong>.
          </p>
          <p>
            Data kewilayahan dan kependudukan dalam profil ini mengacu pada publikasi resmi <em>Kecamatan Karangpucung Dalam Angka 2025</em> yang diterbitkan oleh Badan Pusat Statistik (BPS) Kabupaten Cilacap. Data yang disajikan terutama menggambarkan kondisi tahun 2024.
          </p>
        </div>

        {/* 2. DATA SINGKAT DESA GRID STATS */}
        <div className="pt-2">
          <div className="flex items-center gap-2 pb-3 text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            <CheckCircle2 className="h-4 w-4 text-[#0E7490] dark:text-cyan-300" />
            <span>Bagian 2 • Data Singkat Desa</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3.5">
            <div className="p-3 sm:p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center sm:text-left">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">Luas Wilayah</p>
              <p className="text-sm sm:text-xl font-sans font-black text-slate-900 dark:text-white">{luasWilayahStr} <span className="text-[10px] font-normal text-slate-500">km²</span></p>
              <p className="text-[9px] text-[#0E7490] dark:text-cyan-300 font-bold">{persenLuasKec} luas kec.</p>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center sm:text-left">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">Penduduk</p>
              <p className="text-sm sm:text-xl font-sans font-black text-slate-900 dark:text-white">{totalPendudukStr} <span className="text-[10px] font-normal text-slate-500">jiwa</span></p>
              <p className="text-[9px] text-[#0E7490] dark:text-cyan-300 font-bold">{persenPendudukKec} penduduk kec.</p>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center sm:text-left">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">Kepadatan</p>
              <p className="text-sm sm:text-xl font-sans font-black text-slate-900 dark:text-white">{kepadatanStr.split(' ')[0]} <span className="text-[10px] font-normal text-slate-500">/km²</span></p>
              <p className="text-[9px] text-slate-500 font-medium">jiwa per km²</p>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center sm:text-left">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">Rasio Gender</p>
              <p className="text-sm sm:text-xl font-sans font-black text-slate-900 dark:text-white">{rasioGenderStr}</p>
              <p className="text-[9px] text-slate-500 font-medium">L: {lakiStr} / P: {peremStr}</p>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center sm:text-left">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">Wilayah RT / RW</p>
              <p className="text-sm sm:text-xl font-sans font-black text-slate-900 dark:text-white">{rwStr} RW / {rtStr} RT</p>
              <p className="text-[9px] text-slate-500 font-medium">Unit Administrasi</p>
            </div>
            <div className="p-3 sm:p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-center sm:text-left">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">Jarak Akses</p>
              <p className="text-sm sm:text-xl font-sans font-black text-slate-900 dark:text-white">{jarakKecStr} km / {jarakKabStr} km</p>
              <p className="text-[9px] text-slate-500 font-medium">Kecamatan / Kab.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. DATA KEWILAYAHAN DAN ADMINISTRASI */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 3 • Data Kewilayahan dan Administrasi</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Kewilayahan dan Struktur Administrasi
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Berdasarkan publikasi BPS Kabupaten Cilacap, luas wilayah Desa Pangawaren tercatat sebesar <strong>{luasWilayahStr} km²</strong>, atau sekitar <strong>{persenLuasKec} dari luas Kecamatan Karangpucung</strong>. Dalam data wilayah administrasi tahun 2024, Desa Pangawaren terdiri atas <strong>{rwStr} Rukun Warga (RW) dan {rtStr} Rukun Tetangga (RT)</strong>. RT dan RW menjadi bagian penting dalam penyelenggaraan pemerintahan desa, pelayanan masyarakat, pendataan penduduk, serta koordinasi kegiatan kemasyarakatan.
          </p>
        </div>

        {/* Tabel Kewilayahan */}
        <div className="grid md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-7 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#061E2B] text-white uppercase text-[10px] sm:text-xs font-sans tracking-wider">
                <tr>
                  <th className="px-3 sm:px-4 py-2.5 font-bold">Indikator Kewilayahan</th>
                  <th className="px-3 sm:px-4 py-2.5 font-bold text-right">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Luas wilayah</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{luasWilayahStr} km²</td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Persentase terhadap luas kecamatan</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-[#0E7490] dark:text-cyan-300 text-right">{persenLuasKec}</td>
                </tr>
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Jumlah RW / RT (Kec. Karangpucung)</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">
                    107 RW / 418 RT (14 Desa)
                  </td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Jumlah Rukun Warga (RW)</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{rwStr} RW</td>
                </tr>
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Jumlah Rukun Tetangga (RT)</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{rtStr} RT</td>
                </tr>
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Jarak ke ibu kota kecamatan</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{jarakKecStr} km</td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Jarak ke ibu kota kabupaten</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{jarakKabStr} km</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="md:col-span-5 p-4 sm:p-5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-amber-500/30 bg-amber-500/5 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-sans font-bold uppercase text-xs">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Catatan Kewilayahan Dusun</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {profileData?.catatanWilayahDusun || 'Berdasarkan Pemutakhiran MFD BPS 2024 (Tabel 2.1.1 Kecamatan Karangpucung Dalam Angka 2025), Desa Pangawaren (Kode Pos 53255, tercatat sebagai "Pengawaren" pada publikasi BPS) terbagi ke dalam 10 Rukun Warga (RW) dan 30 Rukun Tetangga (RT) dari total 107 RW dan 418 RT se-Kecamatan Karangpucung.'}
            </p>
          </div>
        </div>

        {/* Direktori Resmi Wilayah RW & RT (Editable dari Admin Website) */}
        <div className="pt-2 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white">
                Pembagian {rwBreakdownDisplay.length} RW &amp; {rwBreakdownDisplay.reduce((s, r) => s + (Number(r.rt) || 0), 0)} RT Desa Pangawaren
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                Rincian wilayah RW dan RT sesuai BPS MFD 2024 — dapat disesuaikan melalui Admin Website (/admin/profil-desa → Tab Data Wilayah).
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-600/30 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 w-fit">
              {rwBreakdownDisplay.length} RW • {rwBreakdownDisplay.reduce((s, r) => s + (Number(r.rt) || 0), 0)} RT
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {rwBreakdownDisplay.map((rwItem, idx) => (
              <div
                key={`${rwItem.rw}-${idx}`}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-[#F4F8FA] dark:bg-white/[0.03] p-3.5 text-center space-y-1"
              >
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0F2147] text-[#F5EFE6] text-[10px] font-mono font-bold">
                  {rwItem.rw}
                </span>
                <p className="text-lg font-display font-bold text-[#0F2147] dark:text-white">
                  {rwItem.rt} RT
                </p>
                <p className="text-[10.5px] font-medium text-slate-600 dark:text-slate-300 line-clamp-1">
                  {rwItem.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. DATA KEPENDUDUKAN */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 4 • Data Kependudukan</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Dinamika & Komposisi Kependudukan
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Berdasarkan data kependudukan resmi yang dimuat dalam <em>Kecamatan Karangpucung Dalam Angka 2025</em>, jumlah penduduk Desa Pangawaren mencapai <strong>{totalPendudukStr} jiwa</strong>. Komposisi penduduk terdiri atas {lakiStr} jiwa laki-laki ({lakiPct}%) dan {peremStr} jiwa perempuan ({peremPct}%). Jumlah tersebut setara dengan <strong>{persenPendudukKec}</strong> dari total 84.357 jiwa penduduk Kecamatan Karangpucung.
          </p>
        </div>

        {/* Tabel Kependudukan */}
        <div className="grid md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#061E2B] text-white uppercase text-[10px] sm:text-xs font-sans tracking-wider">
                <tr>
                  <th className="px-3 sm:px-4 py-2.5 font-bold">Indikator Kependudukan</th>
                  <th className="px-3 sm:px-4 py-2.5 font-bold text-right">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Penduduk laki-laki</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-[#0E7490] dark:text-cyan-300 text-right">{lakiStr} jiwa</td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Penduduk perempuan</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-orange-600 dark:text-orange-400 text-right">{peremStr} jiwa</td>
                </tr>
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors font-bold">
                  <td className="px-3 sm:px-4 py-2.5 text-slate-900 dark:text-white">Jumlah penduduk total</td>
                  <td className="px-3 sm:px-4 py-2.5 text-slate-900 dark:text-white text-right text-sm">{totalPendudukStr} jiwa</td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Persentase penduduk kecamatan</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{persenPendudukKec}</td>
                </tr>
                <tr className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Kepadatan penduduk</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{kepadatanStr}</td>
                </tr>
                <tr className="bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">Rasio jenis kelamin</td>
                  <td className="px-3 sm:px-4 py-2.5 font-black text-slate-900 dark:text-white text-right">{rasioGenderStr}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="md:col-span-5 p-5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-3 flex flex-col justify-center">
            <h4 className="text-xs font-bold uppercase text-slate-900 dark:text-white tracking-wider flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#0E7490] dark:text-cyan-300" />
              <span>Komposisi Kelompok Umur (BPS Tabel 3.6–3.8)</span>
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200/70 dark:border-white/10">
                <p className="text-[9px] font-bold uppercase text-slate-500">Anak (0–14)</p>
                <p className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">{anakNum.toLocaleString('id-ID')}</p>
                <p className="text-[10px] font-semibold text-[#0E7490] dark:text-cyan-300">{anakPct}%</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200/70 dark:border-white/10">
                <p className="text-[9px] font-bold uppercase text-slate-500">Produktif (15–64)</p>
                <p className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">{produktifNum.toLocaleString('id-ID')}</p>
                <p className="text-[10px] font-semibold text-[#0E7490] dark:text-cyan-300">{produktifPct}%</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-white/5 border border-slate-200/70 dark:border-white/10">
                <p className="text-[9px] font-bold uppercase text-slate-500">Lansia (65+)</p>
                <p className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">{lansiaNum.toLocaleString('id-ID')}</p>
                <p className="text-[10px] font-semibold text-[#0E7490] dark:text-cyan-300">{lansiaPct}%</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              Dengan rasio jenis kelamin <strong>{rasioGenderStr}</strong>, kepadatan <strong>{kepadatanStr}</strong>, dan rasio ketergantungan <strong>{rasioKetergantunganStr}</strong>, mayoritas warga Desa Pangawaren berada pada usia produktif — modal demografi kuat bagi pembangunan desa.
            </p>
          </div>
        </div>
      </div>

      {/* 5. PENDIDIKAN */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 5 • Pendidikan</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Kondisi Pendidikan & Fasilitas Pembelajaran
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Pendidikan merupakan salah satu unsur penting dalam pembangunan sumber daya manusia Desa Pangawaren. Keberadaan lembaga pendidikan mendukung peningkatan pengetahuan, keterampilan, dan kesempatan belajar bagi masyarakat.
          </p>
        </div>

        {/* SATUAN PENDIDIKAN DI DESA PANGAWAREN */}
        <div className="p-4 sm:p-6 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-sans font-bold uppercase text-xs sm:text-base">
            <School className="h-4 w-4 sm:h-5 sm:w-5 text-[#0E7490] dark:text-cyan-300" />
            <span>Satuan Pendidikan di Desa Pangawaren (Teridentifikasi)</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            Berdasarkan data satuan pendidikan yang telah teridentifikasi, lembaga pendidikan di wilayah Desa Pangawaren meliputi:
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* PAUD & TK */}
            <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-2.5">
              <h5 className="font-sans font-bold uppercase text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0E7490] dark:bg-cyan-400" />
                <span>1. PAUD dan Taman Kanak-Kanak</span>
              </h5>
              <div className="space-y-1.5 pt-1">
                {sekolahPangawaren.paudTk.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/5 flex items-start gap-2 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-100">{item.nama}</p>
                      <p className="text-[10px] text-slate-500">{item.status}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 italic pt-1">
                *Lembaga anak usia dini lainnya perlu dikonfirmasi kembali melalui data resmi Korwilbidik Kecamatan Karangpucung.
              </p>
            </div>

            {/* PENDIDIKAN DASAR */}
            <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-2.5">
              <h5 className="font-sans font-bold uppercase text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0E7490] dark:bg-cyan-400" />
                <span>2. Pendidikan Dasar (SD / MI)</span>
              </h5>
              <div className="space-y-1.5 pt-1">
                {sekolahPangawaren.dasar.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/5 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-100">{item.nama}</span>
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#0E7490]/15 dark:bg-cyan-400/15 text-[#0E7490] dark:text-cyan-300 font-semibold">{item.tipe}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 italic pt-1">
                *Keberadaan lembaga pendidikan tersebut menjadi bagian penting dalam mendukung pemenuhan hak pendidikan warga Desa Pangawaren.
              </p>
            </div>
          </div>
        </div>

        {/* KONTEKS AGREGAT BPS KECAMATAN VS DESA */}
        <div className="grid md:grid-cols-12 gap-5 items-start pt-2">
          <div className="md:col-span-6 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
            <div className="p-3.5 bg-[#061E2B] text-white">
              <p className="font-sans font-bold uppercase text-xs tracking-wider">Gambaran Pendidikan Kecamatan Karangpucung</p>
              <p className="text-[10px] text-cyan-300">Data Agregat BPS TA 2024/2025 (Tingkat Kecamatan)</p>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 uppercase text-[10px] font-sans">
                <tr>
                  <th className="px-3 sm:px-4 py-2 font-bold">Jenjang Pendidikan</th>
                  <th className="px-3 sm:px-4 py-2 font-bold text-right">Jumlah Sekolah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
                {pendidikanKecamatan.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? "hover:bg-black/5 dark:hover:bg-white/5 transition-colors" : "bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"}>
                    <td className="px-3 sm:px-4 py-2 font-medium text-slate-800 dark:text-slate-200">{row.jenjang}</td>
                    <td className="px-3 sm:px-4 py-2 font-black text-slate-900 dark:text-white text-right">{row.jumlah}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-3 bg-slate-50/70 dark:bg-white/[0.02] border-t border-slate-200/70 dark:border-white/5 text-[10px] text-slate-500 leading-relaxed">
              Publikasi BPS juga mencatat RA, MI, MTs, dan MA (beberapa jenjang madrasah ditandai belum tersedia dalam publikasi BPS).
            </div>
          </div>

          <div className="md:col-span-6 space-y-3">
            <div className="p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-amber-500/30 bg-amber-500/5 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-300 font-bold uppercase text-[11px]">
                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Peringatan Perbedaan Data Agregat</span>
              </div>
              <p className="leading-relaxed">
                Angka sekolah pada tabel di atas merupakan data agregat tingkat Kecamatan Karangpucung dan <strong>tidak boleh dianggap sebagai jumlah sekolah yang berada di Desa Pangawaren</strong>. Daftar sekolah yang berada langsung di Desa Pangawaren disusun berdasarkan data resmi Korwilbidik dan konfirmasi Pemdes Pangawaren.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
              <h5 className="font-bold text-slate-900 dark:text-white uppercase text-[11px] flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#0E7490] dark:text-cyan-300" />
                <span>Data Pendidikan yang Terus Dihimpun</span>
              </h5>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Data yang terus dihimpun meliputi: jumlah peserta didik L/P, penerima Program Indonesia Pintar (PIP), kelulusan, kualifikasi pendidik, kondisi ruang kelas (baik/rusak), perpustakaan, UKS, sanitasi, akses internet, akreditasi, serta program pendidikan nonformal (PKBM / Paket A, B, C).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6. KESEHATAN */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 6 • Kesehatan</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Pelayanan Kesehatan & Sarana Masyarakat
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Pelayanan kesehatan berperan penting dalam menjaga kualitas hidup masyarakat, meningkatkan derajat kesehatan, serta mendukung pencegahan dan penanganan penyakit. Pelayanan mencakup kesehatan dasar, kesehatan ibu dan anak (KIA), imunisasi, pemantauan tumbuh kembang balita, keluarga berencana, serta pencegahan stunting.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-5 items-start">
          {/* Faskes Kecamatan BPS */}
          <div className="md:col-span-5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden">
            <div className="p-3.5 bg-[#061E2B] text-white">
              <p className="font-sans font-bold uppercase text-xs tracking-wider">Fasilitas Kesehatan Kecamatan</p>
              <p className="text-[10px] text-cyan-300">BPS Karangpucung Dalam Angka 2025 (Tahun 2024)</p>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 uppercase text-[10px] font-sans">
                <tr>
                  <th className="px-3 sm:px-4 py-2 font-bold">Jenis Fasilitas</th>
                  <th className="px-3 sm:px-4 py-2 font-bold text-right">Desa yang Memiliki</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
                {faskesKecamatan.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? "hover:bg-black/5 dark:hover:bg-white/5 transition-colors" : "bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"}>
                    <td className="px-3 sm:px-4 py-2 font-medium text-slate-800 dark:text-slate-200">{row.jenis}</td>
                    <td className="px-3 sm:px-4 py-2 font-black text-slate-900 dark:text-white text-right">{row.jumlah} desa</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-2.5 bg-slate-50/70 dark:bg-white/[0.02] border-t border-slate-200/70 dark:border-white/5 text-[10px] text-slate-500 italic">
              *Angka di atas merupakan jumlah desa di tingkat kecamatan yang memiliki fasilitas, bukan jumlah fasilitas di Desa Pangawaren.
            </div>
          </div>

          {/* Layanan Kesehatan Desa Pangawaren */}
          <div className="md:col-span-7 p-5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-sans font-bold uppercase text-xs sm:text-sm">
              <Stethoscope className="h-4 w-4 text-[#0E7490] dark:text-cyan-300" />
              <span>Sarana dan Layanan Kesehatan Desa Pangawaren</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              Informasi mengenai nama dan lokasi Posyandu, praktik bidan desa, dokter, apotek, dan puskesmas pembantu diverifikasi bersama Pemerintah Desa Pangawaren dan instansi kesehatan terkait. Fokus pelayanan di desa mencakup:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {layananKesehatanDesa.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] border border-slate-200/80 dark:border-white/10 space-y-0.5">
                  <p className="font-bold text-slate-900 dark:text-white">{item.title}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-500 leading-tight">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7 & 8. PERTANIAN, PEREKONOMIAN, DAN INFRASTRUKTUR */}
      <div className="grid md:grid-cols-12 gap-5 items-stretch">
        {/* 7. PERTANIAN & PEREKONOMIAN */}
        <div className="md:col-span-6 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-7 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
              <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
              <span>Bagian 7 • Pertanian & Perekonomian</span>
            </div>
            <h4 className="text-base sm:text-xl font-sans font-bold tracking-tight text-slate-900 dark:text-white">
              Sektor Pertanian & Ekonomi Kerakyatan
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium whitespace-pre-line">
              {narasiPertanian}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white uppercase text-[10px]">Catatan Metodologi BPS:</p>
            <p className="leading-relaxed">
              Publikasi <em>Kecamatan Karangpucung Dalam Angka 2025</em> memuat data pertanian dan perekonomian tingkat kecamatan. Angka agregat kecamatan tidak langsung digunakan sebagai angka produksi Desa Pangawaren tanpa data inventarisasi lokal desa.
            </p>
          </div>
        </div>

        {/* 8. INFRASTRUKTUR, TRANSPORTASI & KOMUNIKASI */}
        <div className="md:col-span-6 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-7 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
              <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
              <span>Bagian 8 • Infrastruktur & Transportasi</span>
            </div>
            <h4 className="text-base sm:text-xl font-sans font-bold tracking-tight text-slate-900 dark:text-white">
              Aksesibilitas & Sarana Penghubung
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium whitespace-pre-line">
              {narasiInfrastruktur}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-bold text-slate-900 dark:text-white uppercase text-[10px]">Inventarisasi Sarana Fisik:</p>
            <p className="leading-relaxed">
              Informasi rinci tentang kondisi jalan desa, jembatan, saluran irigasi teknis, penerangan lingkungan, jaringan internet desa, sarana air bersih, dan fasilitas umum terus dimutakhirkan melalui dokumen inventarisasi Pemerintah Desa Pangawaren.
            </p>
          </div>
        </div>
        {/* 9. MITIGASI BENCANA, HORTIKULTURA & PERDAGANGAN (BPS BAB 4.4, 5, 6 & 7) */}
        <div className="md:col-span-12 grid md:grid-cols-3 gap-4">
          <div className="bg-[#FCF9F4] p-5 rounded-[22px] border border-[#0F2147]/15 space-y-2.5">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#1E40AF]">
              Bab 4.4 • Mitigasi Bencana (Podes 2024)
            </p>
            <h4 className="text-sm font-display font-bold text-[#0F2147]">Kesiapsiagaan Kec. Karangpucung</h4>
            <div className="space-y-1.5 text-xs text-[#2B3F61]">
              <div className="flex justify-between"><span>Sistem Peringatan Dini (EWS)</span><strong className="font-mono text-[#0F2147]">6 desa</strong></div>
              <div className="flex justify-between"><span>Rambu &amp; Jalur Evakuasi</span><strong className="font-mono text-[#0F2147]">8 desa</strong></div>
              <div className="flex justify-between"><span>Perlengkapan Keselamatan</span><strong className="font-mono text-[#0F2147]">4 desa</strong></div>
              <div className="flex justify-between"><span>Normalisasi Sungai/Drainase</span><strong className="font-mono text-[#0F2147]">3 desa</strong></div>
              <p className="text-[10.5px] text-[#3B5075] pt-1 border-t border-[#0F2147]/10">
                Jan–Apr 2024: 1 desa longsor, 13 desa aman, 0 korban jiwa.
              </p>
            </div>
          </div>

          <div className="bg-[#FCF9F4] p-5 rounded-[22px] border border-[#0F2147]/15 space-y-2.5">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#1E40AF]">
              Bab 5 • Hortikultura &amp; Biofarmaka (2024)
            </p>
            <h4 className="text-sm font-display font-bold text-[#0F2147]">Komoditas Utama Kecamatan</h4>
            <div className="space-y-1.5 text-xs text-[#2B3F61]">
              <div className="flex justify-between"><span>Kapulaga / Kunyit</span><strong className="font-mono text-[#0F2147]">141,8 / 103,2 ton</strong></div>
              <div className="flex justify-between"><span>Laos / Jahe / Kencur</span><strong className="font-mono text-[#0F2147]">20 / 19,3 / 13,5 ton</strong></div>
              <div className="flex justify-between"><span>Terung / Kcg. Panjang</span><strong className="font-mono text-[#0F2147]">2.562 / 2.301 kw</strong></div>
              <div className="flex justify-between"><span>Cabai Rawit / Pisang</span><strong className="font-mono text-[#0F2147]">1.856 / 9.588 kw</strong></div>
              <p className="text-[10.5px] text-[#3B5075] pt-1 border-t border-[#0F2147]/10">
                Data agregat 14 desa Kec. Karangpucung (BPS 2025).
              </p>
            </div>
          </div>

          <div className="bg-[#FCF9F4] p-5 rounded-[22px] border border-[#0F2147]/15 space-y-2.5">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#1E40AF]">
              Bab 6 &amp; 7 • Akses &amp; Perdagangan (2024)
            </p>
            <h4 className="text-sm font-display font-bold text-[#0F2147]">Keuangan, Pos &amp; Pasar</h4>
            <div className="space-y-1.5 text-xs text-[#2B3F61]">
              <div className="flex justify-between"><span>Jalan Darat Roda 4+</span><strong className="font-mono text-[#0F2147]">14/14 desa</strong></div>
              <div className="flex justify-between"><span>Minimarket / Pasar Perm.</span><strong className="font-mono text-[#0F2147]">7 / 2 desa</strong></div>
              <div className="flex justify-between"><span>Bank Gov / Swasta / BPR</span><strong className="font-mono text-[#0F2147]">2 / 1 / 1 desa</strong></div>
              <div className="flex justify-between"><span>KUD / Kospin / Pos</span><strong className="font-mono text-[#0F2147]">1 / 1 / 2 desa</strong></div>
              <p className="text-[10.5px] text-[#3B5075] pt-1 border-t border-[#0F2147]/10">
                Akses perbankan &amp; pasar pusat Kec. berjarak ±5 km.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 10. POTENSI DAN ARAH PEMBANGUNAN DESA */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 10 • Potensi dan Arah Pembangunan</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Arah Prioritas Pembangunan Desa Pangawaren
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Pengembangan Desa Pangawaren diarahkan secara terpadu berdasarkan data desa mutakhir, kebutuhan masyarakat, dokumen perencanaan (RPJMDes & RKPDes), serta hasil musyawarah desa melalui fokus prioritas:
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 sm:gap-3 pt-1">
          {prioritasPembangunan.map((item: any, idx: number) => (
            <div key={idx} className={cn("p-3 sm:p-3.5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-1.5 sm:space-y-2", idx === prioritasPembangunan.length - 1 && prioritasPembangunan.length % 2 === 1 && "col-span-2 md:col-span-1")}>
              <div className="p-1.5 sm:p-2 rounded-xl bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] text-[#0E7490] dark:text-cyan-300 w-fit">
                <item.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <p className="font-sans font-bold uppercase text-[11px] sm:text-xs text-slate-900 dark:text-white leading-tight">{item.title}</p>
              <p className="text-[10.5px] sm:text-[11px] text-slate-600 dark:text-slate-300 leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 11. SUMBER DATA DAN KETERANGAN */}
      <div data-valen-dark="true" className="bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] shadow-md p-5 sm:p-8 md:p-10 rounded-[22px] border border-white/10 text-white space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Bagian 11 • Sumber Data dan Keterangan Resmi</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-white">
            Rujukan Statistik Resmi Profil Desa Pangawaren
          </h3>
          <p className="text-xs text-slate-300">
            Sumber utama data statistik dalam profil ini bersumber dari publikasi resmi:
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 text-xs">
          <p className="font-bold text-cyan-300 text-sm">
            {sumberBpsText}
          </p>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-2 text-slate-300">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-[10px] text-cyan-300">Tabel 1.1</p>
              <p className="text-[11px]">Luas daerah menurut desa/kelurahan ({luasWilayahStr} km²).</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-[10px] text-cyan-300">Tabel 1.2</p>
              <p className="text-[11px]">Jarak ke ibu kota kecamatan ({jarakKecStr} km) dan kabupaten ({jarakKabStr} km).</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-[10px] text-cyan-300">Tabel 2.1.1</p>
              <p className="text-[11px]">Jumlah wilayah administrasi: {rwStr} RW dan {rtStr} RT.</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-[10px] text-cyan-300">Tabel 3.1</p>
              <p className="text-[11px]">Penduduk ({totalPendudukStr} jiwa), kepadatan ({kepadatanStr}), sex ratio ({rasioGenderStr}).</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-[10px] text-cyan-300">Tabel 4.1.1–4.1.4</p>
              <p className="text-[11px]">Fasilitas, sekolah, guru, dan murid di tingkat kecamatan.</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="font-mono text-[10px] text-cyan-300">Tabel 4.2.1</p>
              <p className="text-[11px]">Keberadaan sarana kesehatan menurut jenis fasilitas di kecamatan.</p>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-600 dark:text-slate-300 italic leading-relaxed">
          <strong>Keterangan:</strong> Data statistik dalam profil ini merujuk pada tahun sebagaimana tercantum dalam publikasi BPS, terutama tahun 2024. Data tersebut tidak otomatis menggambarkan kondisi terkini secara harian. Rincian yang tidak tersedia dalam publikasi BPS dilengkapi melalui sumber resmi Pemerintah Desa Pangawaren atau instansi terkait.
        </p>
      </div>

      {/* TABEL LENGKAP REKAPITULASI DATA */}
      <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 md:p-10 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
            <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
            <span>Rekapitulasi Indikator Utama</span>
          </div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
            Tabel Lengkap Ringkasan <span className="text-[#0E7490] dark:text-cyan-300">Desa Pangawaren</span>
          </h3>
          <p className="text-slate-500 text-[11px] sm:text-xs font-medium">
            Rangkuman lengkap indikator geografis, kependudukan, dan administratif berdasarkan data resmi.
          </p>
        </div>

        <div className="bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl border border-slate-200/80 dark:border-white/10 overflow-hidden w-full">
          <table className="w-full text-left text-[11px] sm:text-xs">
            <thead className="bg-[#061E2B] text-white uppercase text-[9px] sm:text-xs font-sans tracking-wider">
              <tr>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3.5 font-bold w-1/2">Data Indikator</th>
                <th className="px-3 sm:px-4 py-2.5 sm:py-3.5 font-bold w-1/2">Keterangan / Nilai Resmi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
              {dataSingkat.map((row, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "hover:bg-black/5 dark:hover:bg-white/5 transition-colors" : "bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"}>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 font-bold text-slate-900 dark:text-white break-words leading-tight">{row.label}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-slate-600 dark:text-slate-300 font-medium break-words leading-tight">{row.val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PotensiTab({ profileData }: { profileData?: any }) {
  const sevenPotentials = (profileData?.potensiList && profileData.potensiList.length > 0)
    ? profileData.potensiList.map((p: any, idx: number) => ({
      title: p.title || `Potensi ${idx + 1}`,
      desc: p.desc || '',
      icon: Sprout,
      color: p.color || 'text-[#0E7490] dark:text-emerald-400',
    }))
    : [
      {
        title: '1. Potensi Pertanian & Hortikultura',
        desc: profileData?.potensiPertanian || profileData?.sektorPertanian || 'Dengan luas wilayah 8,85 km² (885 Ha), sektor pertanian pangan serta hortikultura dan biofarmaka Kecamatan Karangpucung menjadi penopang utama ekonomi warga Desa Pangawaren.',
        icon: Sprout,
        color: 'text-[#0E7490] dark:text-emerald-400',
      },
      {
        title: '2. Potensi Perdagangan & UMKM',
        desc: profileData?.potensiUmkm || profileData?.sektorUMKM || 'Usaha mikro, perdagangan rakyat, dan jasa rumah tangga di 10 RW / 30 RT menjadi penggerak perputaran ekonomi lokal, didukung akses 5 km ke pusat Kecamatan Karangpucung.',
        icon: Store,
        color: 'text-orange-600 dark:text-orange-400',
      },
      {
        title: '3. Potensi Peternakan & Perikanan',
        desc: profileData?.sektorPeternakan || 'Pengembangan peternakan rakyat (unggas, kambing, sapi) dan budidaya perikanan air tawar untuk diversifikasi pendapatan dan pemenuhan protein warga desa.',
        icon: Users,
        color: 'text-[#0E7490] dark:text-cyan-300',
      },
      {
        title: '4. Bonus Demografi & Pemuda Produktif',
        desc: 'Sebanyak 3.986 jiwa (67,94% penduduk Desa Pangawaren berdasarkan BPS 2025) berada pada usia produktif 15–64 tahun — modal SDM unggul bagi kewirausahaan muda, Karang Taruna, dan inovasi desa.',
        icon: Target,
        color: 'text-blue-600 dark:text-blue-400',
      },
      {
        title: '5. Potensi Sosial Budaya & Kearifan Lokal',
        desc: 'Pelestarian tradisi leluhur, kesenian lokal, semangat gotong royong warga, musyawarah desa, dan nilai keteladanan yang diwariskan turun-temurun.',
        icon: Sparkles,
        color: 'text-purple-600 dark:text-purple-400',
      },
      {
        title: '6. Potensi Ekonomi Digital',
        desc: 'Pemanfaatan teknologi informasi untuk pelayanan publik online, transparansi informasi, promosi produk UMKM desa, dan publikasi potensi desa ke pasar luas.',
        icon: Laptop,
        color: 'text-cyan-600 dark:text-cyan-400',
      },
      {
        title: '7. Potensi Ketahanan Pangan',
        desc: 'Pengembangan sektor pertanian dan aktivitas ekonomi masyarakat desa untuk memperkuat ketersediaan, keterjangkauan, dan ketahanan pangan desa secara mandiri.',
        icon: Sprout,
        color: 'text-green-700 dark:text-green-400',
      },
    ];

  const strategiList = (profileData?.strategiUmkm && profileData.strategiUmkm.length > 0)
    ? profileData.strategiUmkm
    : [
      "Peningkatan kualitas produk lokal",
      "Pengemasan & standardisasi produk",
      "Pemasaran digital berbasis media sosial & web",
      "Perluasan jaringan pemasaran antarwilayah",
      "Peningkatan kapasitas & pelatihan pelaku usaha",
      "Penguatan kelembagaan ekonomi masyarakat",
      "Pengembangan produk unggulan khas desa",
      "Pemanfaatan teknologi informasi pemasaran",
    ];

  const infraList = (profileData?.infrastrukturPembangunan && profileData.infrastrukturPembangunan.length > 0)
    ? profileData.infrastrukturPembangunan
    : [
      "Pembangunan dan pemeliharaan jalan desa serta jalan lingkungan",
      "Normalisasi dan perbaikan saluran irigasi pertanian",
      "Penyediaan dan peningkatan sarana air bersih warga",
      "Fasilitas umum, fasilitas sosial, dan sarana ekonomi",
    ];

  return (
    <div className="space-y-6 sm:space-y-12">
      <div className="text-center space-y-2 max-w-3xl mx-auto">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wider text-[#0E7490] dark:text-cyan-300 uppercase">
          <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
          <span>Potensi Unggulan & Pilar Ekonomi</span>
          <span className="w-5 h-[2px] bg-[#0E7490] dark:bg-cyan-400 shrink-0" />
        </div>
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-none">
          <SpringPopText text="Potensi Unggulan Desa" triggerOnMount />
        </h2>
        <BlurInText triggerOnMount className="text-slate-500 font-bold uppercase text-[10px] sm:text-xs tracking-wider">
          Pertanian • UMKM • Sumber Daya Manusia • Kepemudaan • Budaya • Ekonomi Digital • Ketahanan Pangan
        </BlurInText>
        {profileData?.ringkasanPotensi && (
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-2 max-w-2xl mx-auto whitespace-pre-line">
            {profileData.ringkasanPotensi}
          </p>
        )}
      </div>

      {/* 7 POTENSI UNGGULAN GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {sevenPotentials.map((item: any, i: number) => {
          const IconComp = item.icon || Sprout;
          return (
            <div
              key={i}
              className={cn(
                "bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-2xl sm:rounded-[22px] border border-slate-200/80 dark:border-white/10 hover:border-[#0E7490]/60 transition-all duration-300 group flex flex-col justify-between p-5 sm:p-7",
                i === 6 ? "sm:col-span-2 lg:col-span-1" : ""
              )}
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/5 flex items-center justify-center transition-transform group-hover:scale-110 shrink-0">
                  <IconComp className={cn("h-6 w-6", item.color)} />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-sm sm:text-base font-sans font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    {item.desc}
                  </p>
                </div>
              </div>
              <div className="w-8 h-1 bg-[#0E7490] dark:bg-cyan-400 rounded-full group-hover:w-full transition-all duration-300 mt-4" />
            </div>
          );
        })}
      </div>

      {/* STRATEGI PENGEMBANGAN UMKM & INFRASTRUKTUR */}
      <div className="grid md:grid-cols-12 gap-5 sm:gap-8">
        {/* 10. PEREKONOMIAN & UMKM */}
        <div className="md:col-span-7 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl text-[#0E7490] dark:text-cyan-300">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-base sm:text-xl font-sans font-bold text-slate-900 dark:text-white">Arah Pengembangan UMKM Desa</h4>
              <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-wider">Pemberdayaan Usaha Mikro & Rumah Tangga</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Selain sektor pertanian, usaha mikro, kecil, perdagangan, jasa, serta berbagai usaha rumah tangga memiliki potensi besar untuk dikembangkan sebagai sumber pendapatan masyarakat melalui strategi:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] sm:text-xs">
            {strategiList.map((pt: string, idx: number) => (
              <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/5 text-slate-800 dark:text-slate-200">
                <Check className="h-3.5 w-3.5 text-[#0E7490] dark:text-cyan-300 shrink-0" />
                <span className="font-semibold leading-tight">{pt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 17. INFRASTRUKTUR & PEMBANGUNAN DESA */}
        <div className="md:col-span-5 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-5 sm:p-8 rounded-[22px] border border-slate-200/80 dark:border-white/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-2xl text-[#0E7490] dark:text-cyan-300">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base sm:text-xl font-sans font-bold text-slate-900 dark:text-white">Infrastruktur & Pembangunan</h4>
                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-wider">Pondasi Mobilitas & Perekonomian</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              Pembangunan infrastruktur merupakan salah satu bagian penting dalam mendukung aktivitas masyarakat Desa Pangawaren secara berkelanjutan:
            </p>
            <div className="space-y-2 text-[11px] sm:text-xs">
              {infraList.map((infra: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/5 text-slate-800 dark:text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-[#0E7490] dark:text-cyan-300 shrink-0 mt-0.5" />
                  <span className="font-medium leading-tight">{infra}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-500 italic pt-3 border-t border-slate-200/70 dark:border-white/10">
            Dilaksanakan dengan mengedepankan prinsip perencanaan partisipatif, pemerataan, keberlanjutan, dan pemanfaatan potensi lokal.
          </p>
        </div>
      </div>

      {/* 12. KEHIDUPAN SOSIAL, 13. KEAGAMAAN, 15. KESEHATAN */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {(Array.isArray(profileData?.pilarSosialList) && profileData.pilarSosialList.length > 0
          ? profileData.pilarSosialList
          : [
            {
              title: 'Sosial & Gotong Royong',
              desc: 'Kehidupan sosial tumbuh dari semangat kebersamaan, musyawarah desa, partisipasi aktif warga, dan gotong royong yang menjadi modal sosial utama pembangunan desa.',
            },
            {
              title: 'Kehidupan Keagamaan',
              desc: 'Majelis taklim, kegiatan peribadatan, peringatan hari besar keagamaan, serta solidaritas sosial memperkuat nilai kebersamaan, toleransi, dan keharmonisan antarwarga.',
            },
            {
              title: 'Kesehatan Masyarakat',
              desc: 'Didukung kader kesehatan, Posyandu, program pencegahan stunting, kesehatan ibu & anak (KIA), lansia, serta sosialisasi pola hidup bersih dan sehat (PHBS).',
            },
          ]
        ).map((item: { title: string; desc: string }, idx: number) => {
          const icons = [
            { Icon: Users, color: 'text-[#0E7490] dark:text-cyan-300' },
            { Icon: Heart, color: 'text-orange-600 dark:text-orange-400' },
            { Icon: Stethoscope, color: 'text-[#0E7490] dark:text-emerald-400' },
          ];
          const { Icon, color } = icons[idx % icons.length];
          return (
            <div key={idx} className="p-5 sm:p-6 rounded-2xl sm:rounded-[20px] bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] border border-slate-200/80 dark:border-white/10 space-y-2.5">
              <div className={cn('p-2 bg-[#F4F8FA] dark:bg-white/[0.04] w-fit rounded-xl shrink-0', color)}>
                <Icon className="h-5 w-5" />
              </div>
              <h4 className="text-xs sm:text-base font-sans font-black text-slate-900 dark:text-white uppercase tracking-tight">{item.title}</h4>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Data Jalan Kabupaten & Jalan Desa hanya bersumber dari Firestore (input Admin Website)

function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const cleanUrl = url.trim();
  if (!cleanUrl) return null;

  // 1. Direct 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(cleanUrl)) {
    return cleanUrl;
  }

  // 2. Standard watch URL with v parameter anywhere: ?v=ID or &v=ID
  const vParamMatch = cleanUrl.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (vParamMatch && vParamMatch[1]) {
    return vParamMatch[1];
  }

  // 3. youtu.be/ID, youtube.com/shorts/ID, youtube.com/embed/ID, youtube.com/live/ID, youtube.com/v/ID
  const pathMatch = cleanUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/);
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1];
  }

  // 4. Fallback broad regex for any 11-char ID preceded by slash or equal sign
  const broadMatch = cleanUrl.match(/(?:[=\/])([a-zA-Z0-9_-]{11})(?:[?&#\s]|$)/);
  if (broadMatch && broadMatch[1]) {
    return broadMatch[1];
  }

  return null;
}

function getYouTubeThumbnail(url?: string): string | null {
  const id = extractYouTubeId(url);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

// --- KOMPONEN TAB: JALAN KABUPATEN ---
function JalanKabupatenTab({ data, isLoading }: { data: JalanKabupatenItem[]; isLoading: boolean }) {
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [search, setSearch] = useState('');
  const [activeMedia, setActiveMedia] = useState<{ type: 'photo' | 'video'; url: string; title: string } | null>(null);

  const displayData = useMemo(() => {
    const source = Array.isArray(data) ? data : [];
    if (!search.trim()) return source;
    const q = search.toLowerCase();
    return source.filter(item =>
      item.namaRuas.toLowerCase().includes(q) ||
      item.noRuas.toLowerCase().includes(q) ||
      (item.pangkalRuas && item.pangkalRuas.toLowerCase().includes(q)) ||
      (item.ujungRuas && item.ujungRuas.toLowerCase().includes(q))
    );
  }, [data, search]);

  const stats = useMemo(() => {
    const source = Array.isArray(data) ? data : [];
    const totalPanjang = source.reduce((acc, curr) => acc + (Number(curr.panjangRuas) || 0), 0);
    const totalBaik = source.reduce((acc, curr) => acc + (Number(curr.kondisiBaik) || 0), 0);
    const totalSedang = source.reduce((acc, curr) => acc + (Number(curr.kondisiSedang) || 0), 0);
    const totalRusak = source.reduce((acc, curr) => acc + (Number(curr.kondisiRusakRingan) || 0) + (Number(curr.kondisiRusakBerat) || 0), 0);
    const mantapPercent = totalPanjang > 0 ? Math.round(((totalBaik + totalSedang) / totalPanjang) * 100) : 0;
    return {
      count: source.length,
      totalPanjangKm: (totalPanjang / 1000).toFixed(2),
      mantapPercent,
      totalRusakM: totalRusak
    };
  }, [data]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-white/10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-[#EEF5F8] dark:bg-cyan-500/15 border border-[#0E7490]/15 dark:border-cyan-400/25 rounded-full text-[#0E7490] dark:text-cyan-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1">
            <span className="w-2 h-2 rounded-full bg-[#0E7490] shrink-0" />
            <span>Infrastruktur Wilayah</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
            <ScrambleDecodeText text="Data Ruas Jalan Kabupaten" triggerOnMount durationMs={720} />
          </h2>
          <BlurInText triggerOnMount className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
            Inventarisasi teknis ruas jalan kabupaten yang melintasi dan menghubungkan Desa Pangawaren dengan pusat kecamatan dan daerah sekitar.
          </BlurInText>
        </div>

        {/* VIEW TOGGLE */}
        <div className="flex items-center gap-1.5 p-1.5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-full border border-slate-200/80 dark:border-white/10 self-start md:self-auto">
          <Button
            type="button"
            size="sm"
            onClick={() => setViewMode('card')}
            className={cn(
              "rounded-full text-xs font-bold uppercase tracking-wider gap-1.5 h-8 px-3.5 transition-all",
              viewMode === 'card' ? "bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors text-white" : "bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Kartu Visual</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setViewMode('table')}
            className={cn(
              "rounded-full text-xs font-bold uppercase tracking-wider gap-1.5 h-8 px-3.5 transition-all",
              viewMode === 'table' ? "bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors text-white" : "bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Tabel Lengkap</span>
          </Button>
        </div>
      </div>

      {/* STATISTIK RINGKAS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Total Ruas Terdaftar</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-slate-900 dark:text-white">{stats.count} <span className="text-xs font-sans font-bold text-slate-500">Ruas</span></p>
        </div>
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Total Panjang</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-[#0E7490] dark:text-cyan-300">{stats.totalPanjangKm} <span className="text-xs font-sans font-bold text-slate-500">KM</span></p>
        </div>
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Tingkat Kemantapan</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-emerald-600 dark:text-emerald-400">{stats.mantapPercent}% <span className="text-xs font-sans font-bold text-slate-500">Mantap</span></p>
        </div>
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Perlu Penanganan</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-amber-600 dark:text-amber-400">{stats.totalRusakM} <span className="text-xs font-sans font-bold text-slate-500">Meter</span></p>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor ruas, nama jalan, pangkal, atau ujung ruas..."
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-cyan-400 text-slate-900 dark:text-white placeholder:text-slate-500"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-600 text-xs"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* CONTENT: CARD VIEW ATAU TABLE VIEW */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      ) : displayData.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-dashed border-slate-200/80 dark:border-white/20 space-y-2">
          <Milestone className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {(!data || data.length === 0)
              ? 'Belum ada data ruas Jalan Kabupaten.'
              : 'Tidak ada ruas jalan yang sesuai pencarian.'}
          </p>
          <p className="text-xs text-slate-500">
            {(!data || data.length === 0)
              ? 'Data akan ditampilkan setelah diisi melalui Admin Website.'
              : 'Silakan ubah kata kunci atau hapus pencarian.'}
          </p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid sm:grid-cols-2 gap-5">
          {displayData.map((item) => {
            const panjang = Number(item.panjangRuas) || 0;
            const baik = Number(item.kondisiBaik) || 0;
            const sedang = Number(item.kondisiSedang) || 0;
            const rRingan = Number(item.kondisiRusakRingan) || 0;
            const rBerat = Number(item.kondisiRusakBerat) || 0;
            const baikPct = panjang > 0 ? (baik / panjang) * 100 : 0;
            const sedangPct = panjang > 0 ? (sedang / panjang) * 100 : 0;
            const rRinganPct = panjang > 0 ? (rRingan / panjang) * 100 : 0;
            const rBeratPct = panjang > 0 ? (rBerat / panjang) * 100 : 0;
            const cleanFotoUrl = item.fotoUrl?.trim() || null;
            const videoLink = (item.youtubeUrl || item.videoUrl)?.trim() || null;
            const ytThumbnail = getYouTubeThumbnail(videoLink || undefined);
            const displayImage = cleanFotoUrl || ytThumbnail;
            const isVideoThumb = !cleanFotoUrl && !!ytThumbnail;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10 overflow-hidden flex flex-col justify-between group hover:border-emerald-700/40 dark:hover:border-cyan-400/40 transition-all duration-300"
              >
                {/* MEDIA PREVIEW JIKA ADA FOTO ATAU VIDEO */}
                <div className="relative aspect-[16/9] w-full bg-slate-200 overflow-hidden">
                  {displayImage ? (
                    <div className="relative w-full h-full group/media">
                      <img
                        src={displayImage}
                        alt={item.namaRuas}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 cursor-pointer"
                        onClick={() => {
                          if (isVideoThumb && videoLink) {
                            setActiveMedia({ type: 'video', url: videoLink, title: item.namaRuas });
                          } else if (cleanFotoUrl) {
                            setActiveMedia({ type: 'photo', url: cleanFotoUrl, title: item.namaRuas });
                          }
                        }}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src.includes('hqdefault.jpg')) {
                            target.src = target.src.replace('hqdefault.jpg', 'mqdefault.jpg');
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                      {/* TOMBOL PLAY BESAR DI TENGAH BILA CUPLIKAN VIDEO YOUTUBE */}
                      {isVideoThumb && videoLink && (
                        <button
                          type="button"
                          onClick={() => setActiveMedia({ type: 'video', url: videoLink, title: item.namaRuas })}
                          className="absolute inset-0 flex items-center justify-center cursor-pointer group-hover/media:scale-110 transition-transform"
                          title="Putar Video YouTube"
                        >
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-rose-600/95 text-white flex items-center justify-center shadow-xl backdrop-blur-xs hover:bg-rose-600 transition-colors">
                            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white ml-0.5" />
                          </div>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 text-slate-500 gap-1.5">
                      <Milestone className="w-10 h-10 text-stone-300" />
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Dokumentasi Ruas Belum Diunggah</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md text-white font-mono text-[10px] font-bold px-3 py-1 rounded-full border border-white/20 shadow-xs">
                    RUAS NO. {item.noRuas}
                  </div>

                  {/* BADGE CUPLIKAN VIDEO YOUTUBE */}
                  {isVideoThumb && (
                    <div className="absolute top-3 right-3 bg-rose-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs border border-white/20">
                      <Play className="w-2.5 h-2.5 fill-white" />
                      <span>Cuplikan Video</span>
                    </div>
                  )}

                  {/* TOMBOL AKSI MEDIA (FOTO / VIDEO) */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    {cleanFotoUrl && (
                      <button
                        onClick={() => setActiveMedia({ type: 'photo', url: cleanFotoUrl, title: item.namaRuas })}
                        className="bg-white/90 hover:bg-white text-slate-900 p-2 rounded-full shadow-md backdrop-blur-md transition-transform hover:scale-110"
                        title="Perbesar Foto Ruas"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {videoLink && (
                      <button
                        onClick={() => setActiveMedia({ type: 'video', url: videoLink, title: item.namaRuas })}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-3 py-1.5 rounded-full shadow-md backdrop-blur-md transition-transform hover:scale-105 flex items-center gap-1.5"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Video</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* DETAIL RUAS KARTU */}
                <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-display font-semibold text-slate-900 dark:text-white leading-snug">
                      {item.namaRuas}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#0E7490] dark:text-cyan-300 shrink-0" />
                      <span className="truncate">{item.pangkalRuas || '-'}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="truncate">{item.ujungRuas || '-'}</span>
                    </div>
                  </div>

                  {/* METRIK PANJANG & LEBAR */}
                  <div className="grid grid-cols-2 gap-2 p-3.5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500">Panjang Ruas</p>
                      <p className="font-sans font-black text-slate-900 dark:text-white text-base">{item.panjangRuas.toLocaleString('id-ID')} <span className="text-xs font-normal text-slate-500">Meter</span></p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500">Lebar Ruas</p>
                      <p className="font-sans font-black text-slate-900 dark:text-white text-base">{item.lebarRuas} <span className="text-xs font-normal text-slate-500">Meter</span></p>
                    </div>
                  </div>

                  {/* KONDISI PERKERASAN PROGRESS BAR */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <span>Kondisi Ruas Jalan</span>
                      <span className="text-[#0E7490] dark:text-cyan-300">Baik: {item.kondisiBaik}m</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-[#F4F8FA] dark:bg-white/[0.04] overflow-hidden flex bg-slate-200/50 dark:bg-black/30 border border-slate-200/80 dark:border-white/5">
                      {baikPct > 0 && <div style={{ width: `${baikPct}%` }} className="bg-emerald-500 h-full" title={`Baik: ${baik}m`} />}
                      {sedangPct > 0 && <div style={{ width: `${sedangPct}%` }} className="bg-amber-400 h-full" title={`Sedang: ${sedang}m`} />}
                      {rRinganPct > 0 && <div style={{ width: `${rRinganPct}%` }} className="bg-orange-500 h-full" title={`Rusak Ringan: ${rRingan}m`} />}
                      {rBeratPct > 0 && <div style={{ width: `${rBeratPct}%` }} className="bg-rose-600 h-full" title={`Rusak Berat: ${rBerat}m`} />}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1 text-[9px] font-bold text-slate-600 dark:text-slate-500">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Baik ({item.kondisiBaik}m)</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Sedang ({item.kondisiSedang}m)</span>
                      {rRingan > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> Rusak Rng ({rRingan}m)</span>}
                      {rBerat > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-600" /> Rusak Brt ({rBerat}m)</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW (10 KOLOM TEKNIS RESMI — Mobile Ringkas Tanpa Geser Kanan + Desktop Tabel) */
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10 overflow-hidden">
          <div className="md:hidden divide-y divide-white/10">
            {displayData.map((row) => (
              <div key={row.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold text-[#DFC9A8]">Ruas #{row.noRuas}</span>
                    <p className="font-bold text-xs text-[#F6EFE4] leading-snug break-words">{row.namaRuas}</p>
                    <p className="text-[10.5px] text-[#B4D2EA] truncate">{row.pangkalRuas || '-'} → {row.ujungRuas || '-'}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-[#F6EFE4] bg-white/[0.06] px-2 py-0.5 rounded-lg">
                    {Number(row.panjangRuas).toLocaleString('id-ID')} m
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[10px]">
                  <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">Baik</span><span className="font-bold text-emerald-400">{row.kondisiBaik}m</span></div>
                  <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">Sedang</span><span className="font-bold text-amber-300">{row.kondisiSedang}m</span></div>
                  <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">R.Ringan</span><span className="font-bold text-orange-400">{row.kondisiRusakRingan}m</span></div>
                  <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">R.Berat</span><span className="font-bold text-rose-400">{row.kondisiRusakBerat}m</span></div>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-[#061E2B] text-white uppercase text-[10px] font-sans tracking-wider">
                <tr>
                  <th className="px-3 py-3.5 font-bold text-center">1. NO RUAS</th>
                  <th className="px-4 py-3.5 font-bold">2. NAMA RUAS JALAN</th>
                  <th className="px-3 py-3.5 font-bold">3. PANGKAL RUAS</th>
                  <th className="px-3 py-3.5 font-bold">4. UJUNG RUAS</th>
                  <th className="px-3 py-3.5 font-bold text-right">5. PANJANG (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right">6. LEBAR (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-emerald-400">7. BAIK (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-amber-300">8. SEDANG (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-orange-400">9. RUSAK RG (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-rose-400">10. RUSAK BR (M)</th>
                  <th className="px-3 py-3.5 font-bold text-center">MEDIA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
                {displayData.map((row, idx) => (
                  <tr key={row.id} className={idx % 2 === 0 ? "hover:bg-black/5 dark:hover:bg-white/5 transition-colors" : "bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"}>
                    <td className="px-3 py-3 font-mono font-bold text-center text-slate-800 dark:text-slate-200">{row.noRuas}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{row.namaRuas}</td>
                    <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{row.pangkalRuas || '-'}</td>
                    <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{row.ujungRuas || '-'}</td>
                    <td className="px-3 py-3 font-mono font-bold text-right text-slate-900 dark:text-white">{Number(row.panjangRuas).toLocaleString('id-ID')}</td>
                    <td className="px-3 py-3 font-mono text-right text-slate-700 dark:text-slate-300">{row.lebarRuas}</td>
                    <td className="px-3 py-3 font-mono text-right text-[#0E7490] dark:text-emerald-400 font-bold">{row.kondisiBaik}</td>
                    <td className="px-3 py-3 font-mono text-right text-amber-700 dark:text-amber-400">{row.kondisiSedang}</td>
                    <td className="px-3 py-3 font-mono text-right text-orange-700 dark:text-orange-400">{row.kondisiRusakRingan}</td>
                    <td className="px-3 py-3 font-mono text-right text-rose-700 dark:text-rose-400">{row.kondisiRusakBerat}</td>
                    <td className="px-3 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {row.fotoUrl && (
                          <button
                            onClick={() => setActiveMedia({ type: 'photo', url: row.fotoUrl!, title: row.namaRuas })}
                            className="p-1.5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                            title="Lihat Foto"
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {(row.videoUrl || row.youtubeUrl) && (
                          <button
                            onClick={() => setActiveMedia({ type: 'video', url: (row.videoUrl || row.youtubeUrl)!, title: row.namaRuas })}
                            className="p-1.5 bg-rose-600 hover:bg-rose-700 rounded-lg text-white transition-colors shadow-xs"
                            title="Tonton Video"
                          >
                            <Play className="w-3.5 h-3.5 fill-white" />
                          </button>
                        )}
                        {!row.fotoUrl && !row.videoUrl && !row.youtubeUrl && (
                          <span className="text-[10px] text-slate-500 italic">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL DIALOG LIGHTBOX FOTO / VIDEO PLAYER */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setActiveMedia(null)}
        >
          <div
            className="relative bg-[#0f172a] rounded-[22px] overflow-hidden max-w-3xl w-full border border-white/20 shadow-2xl space-y-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 px-6 border-b border-white/10 text-white">
              <h4 className="text-sm font-sans font-bold tracking-wider truncate pr-4">
                {activeMedia.title}
              </h4>
              <button
                onClick={() => setActiveMedia(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-black flex items-center justify-center">
              {activeMedia.type === 'photo' ? (
                <img
                  src={activeMedia.url}
                  alt={activeMedia.title}
                  className="max-h-[75vh] w-auto object-contain rounded-xl"
                />
              ) : (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                  {extractYouTubeId(activeMedia.url) ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(activeMedia.url)}?autoplay=1`}
                      title={activeMedia.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                      Tautan video YouTube tidak valid.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- KOMPONEN TAB: JALAN DESA ---
function JalanDesaTab({ data, isLoading }: { data: JalanDesaItem[]; isLoading: boolean }) {
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [search, setSearch] = useState('');
  const [activeMedia, setActiveMedia] = useState<{ type: 'photo' | 'video'; url: string; title: string } | null>(null);

  const displayData = useMemo(() => {
    const source = Array.isArray(data) ? data : [];
    if (!search.trim()) return source;
    const q = search.toLowerCase();
    return source.filter(item =>
      item.namaJalan.toLowerCase().includes(q) ||
      item.noUrut.toLowerCase().includes(q) ||
      (item.pangkal && item.pangkal.toLowerCase().includes(q)) ||
      (item.ujung && item.ujung.toLowerCase().includes(q)) ||
      (item.jenisPerkerasan && item.jenisPerkerasan.toLowerCase().includes(q))
    );
  }, [data, search]);

  const stats = useMemo(() => {
    const source = Array.isArray(data) ? data : [];
    const totalPanjang = source.reduce((acc, curr) => acc + (Number(curr.panjang ?? curr.panjangMeter) || 0), 0);
    const totalBaik = source.reduce((acc, curr) => acc + (Number(curr.kondisiBaik) || 0), 0);
    const totalSedang = source.reduce((acc, curr) => acc + (Number(curr.kondisiSedang) || 0), 0);
    const totalRusak = source.reduce((acc, curr) => acc + (Number(curr.kondisiRusakRingan) || 0) + (Number(curr.kondisiRusakBerat) || 0), 0);
    const mantapPercent = totalPanjang > 0 ? Math.round(((totalBaik + totalSedang) / totalPanjang) * 100) : 0;
    return {
      count: source.length,
      totalPanjangM: totalPanjang,
      mantapPercent,
      totalRusakM: totalRusak
    };
  }, [data]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-white/10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-[#EEF5F8] dark:bg-cyan-500/15 border border-[#0E7490]/15 dark:border-cyan-400/25 rounded-full text-[#0E7490] dark:text-cyan-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1">
            <span className="w-2 h-2 rounded-full bg-[#0E7490] shrink-0" />
            <span>Konektivitas Lingkungan</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
            <LetterWaveText text="Data Ruas Jalan Desa" triggerOnMount />
          </h2>
          <TrackingBlurText triggerOnMount className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
            Daftar inventarisasi jalan lingkungan, jalan poros desa, serta akses usaha tani di wilayah Pemerintah Desa Pangawaren.
          </TrackingBlurText>
        </div>

        {/* VIEW TOGGLE */}
        <div className="flex items-center gap-1.5 p-1.5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-full border border-slate-200/80 dark:border-white/10 self-start md:self-auto">
          <Button
            type="button"
            size="sm"
            onClick={() => setViewMode('card')}
            className={cn(
              "rounded-full text-xs font-bold uppercase tracking-wider gap-1.5 h-8 px-3.5 transition-all",
              viewMode === 'card' ? "bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors text-white" : "bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Kartu Visual</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => setViewMode('table')}
            className={cn(
              "rounded-full text-xs font-bold uppercase tracking-wider gap-1.5 h-8 px-3.5 transition-all",
              viewMode === 'table' ? "bg-[#061E2B] hover:bg-[#0E7490] text-white transition-colors text-white" : "bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Tabel Lengkap</span>
          </Button>
        </div>
      </div>

      {/* STATISTIK RINGKAS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Total Jalan Desa</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-slate-900 dark:text-white">{stats.count} <span className="text-xs font-sans font-bold text-slate-500">Ruas</span></p>
        </div>
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Total Panjang</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-[#0E7490] dark:text-cyan-300">{stats.totalPanjangM.toLocaleString('id-ID')} <span className="text-xs font-sans font-bold text-slate-500">Meter</span></p>
        </div>
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Kondisi Mantap</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-emerald-600 dark:text-emerald-400">{stats.mantapPercent}% <span className="text-xs font-sans font-bold text-slate-500">Mantap</span></p>
        </div>
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Perlu Peningkatan</p>
          <p className="text-2xl sm:text-3xl font-sans font-black text-amber-600 dark:text-amber-400">{stats.totalRusakM} <span className="text-xs font-sans font-bold text-slate-500">Meter</span></p>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari no urut, nama jalan desa, pangkal, ujung, atau jenis perkerasan..."
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-cyan-400 text-slate-900 dark:text-white placeholder:text-slate-500"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-600 text-xs"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* CONTENT: CARD VIEW ATAU TABLE VIEW */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      ) : displayData.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-dashed border-slate-200/80 dark:border-white/20 space-y-2">
          <Milestone className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {(!data || data.length === 0)
              ? 'Belum ada data ruas Jalan Desa.'
              : 'Tidak ada jalan desa yang sesuai pencarian.'}
          </p>
          <p className="text-xs text-slate-500">
            {(!data || data.length === 0)
              ? 'Data akan ditampilkan setelah diisi melalui Admin Website.'
              : 'Silakan ubah kata kunci atau hapus pencarian.'}
          </p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayData.map((item) => {
            const pjg = Number(item.panjang ?? item.panjangMeter) || 0;
            const lbr = Number(item.lebar ?? item.lebarMeter) || 0;
            const baik = Number(item.kondisiBaik) || 0;
            const sedang = Number(item.kondisiSedang) || 0;
            const rRingan = Number(item.kondisiRusakRingan) || 0;
            const rBerat = Number(item.kondisiRusakBerat) || 0;
            const baikPct = pjg > 0 ? (baik / pjg) * 100 : 0;
            const sedangPct = pjg > 0 ? (sedang / pjg) * 100 : 0;
            const rRinganPct = pjg > 0 ? (rRingan / pjg) * 100 : 0;
            const rBeratPct = pjg > 0 ? (rBerat / pjg) * 100 : 0;
            const cleanFotoUrl = item.fotoUrl?.trim() || null;
            const videoLink = (item.youtubeUrl || item.videoUrl)?.trim() || null;
            const ytThumbnail = getYouTubeThumbnail(videoLink || undefined);
            const displayImage = cleanFotoUrl || ytThumbnail;
            const isVideoThumb = !cleanFotoUrl && !!ytThumbnail;

            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10 overflow-hidden flex flex-col justify-between group hover:border-emerald-700/40 transition-all duration-300"
              >
                {/* MEDIA PREVIEW JIKA ADA FOTO ATAU VIDEO */}
                <div className="relative aspect-[16/9] w-full bg-slate-200 overflow-hidden">
                  {displayImage ? (
                    <div className="relative w-full h-full group/media">
                      <img
                        src={displayImage}
                        alt={item.namaJalan}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 cursor-pointer"
                        onClick={() => {
                          if (isVideoThumb && videoLink) {
                            setActiveMedia({ type: 'video', url: videoLink, title: item.namaJalan });
                          } else if (cleanFotoUrl) {
                            setActiveMedia({ type: 'photo', url: cleanFotoUrl, title: item.namaJalan });
                          }
                        }}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src.includes('hqdefault.jpg')) {
                            target.src = target.src.replace('hqdefault.jpg', 'mqdefault.jpg');
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                      {/* TOMBOL PLAY BESAR DI TENGAH BILA CUPLIKAN VIDEO YOUTUBE */}
                      {isVideoThumb && videoLink && (
                        <button
                          type="button"
                          onClick={() => setActiveMedia({ type: 'video', url: videoLink, title: item.namaJalan })}
                          className="absolute inset-0 flex items-center justify-center cursor-pointer group-hover/media:scale-110 transition-transform"
                          title="Putar Video YouTube"
                        >
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-rose-600/95 text-white flex items-center justify-center shadow-xl backdrop-blur-xs hover:bg-rose-600 transition-colors">
                            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white ml-0.5" />
                          </div>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 text-slate-500 gap-1.5">
                      <Milestone className="w-10 h-10 text-stone-300" />
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Belum Ada Foto Ruas</span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md text-white font-mono text-[10px] font-bold px-3 py-1 rounded-full border border-white/20 shadow-xs">
                    NO. {item.noUrut || item.no}
                  </div>

                  {item.jenisPerkerasan && (
                    <div className="absolute top-3 right-3 bg-[#061E2B]/90 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                      {item.jenisPerkerasan}
                    </div>
                  )}

                  {/* BADGE CUPLIKAN VIDEO YOUTUBE */}
                  {isVideoThumb && (
                    <div className="absolute bottom-3 left-3 bg-rose-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs border border-white/20">
                      <Play className="w-2.5 h-2.5 fill-white" />
                      <span>Cuplikan Video</span>
                    </div>
                  )}

                  {/* TOMBOL AKSI MEDIA (FOTO / VIDEO) */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    {cleanFotoUrl && (
                      <button
                        onClick={() => setActiveMedia({ type: 'photo', url: cleanFotoUrl, title: item.namaJalan })}
                        className="bg-white/90 hover:bg-white text-slate-900 p-2 rounded-full shadow-md backdrop-blur-md transition-transform hover:scale-110"
                        title="Perbesar Foto"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {videoLink && (
                      <button
                        onClick={() => setActiveMedia({ type: 'video', url: videoLink, title: item.namaJalan })}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-3 py-1.5 rounded-full shadow-md backdrop-blur-md transition-transform hover:scale-105 flex items-center gap-1.5"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>Video</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* DETAIL RUAS KARTU */}
                <div className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-display font-semibold text-slate-900 dark:text-white leading-snug">
                      {item.namaJalan}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#0E7490] dark:text-cyan-300 shrink-0" />
                      <span className="truncate">{item.pangkal || '-'}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="truncate">{item.ujung || '-'}</span>
                    </div>
                  </div>

                  {/* METRIK PANJANG & LEBAR */}
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 text-xs">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500">Panjang</p>
                      <p className="font-sans font-black text-slate-900 dark:text-white text-base">{pjg} <span className="text-xs font-normal text-slate-500">M</span></p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-500">Lebar</p>
                      <p className="font-sans font-black text-slate-900 dark:text-white text-base">{lbr} <span className="text-xs font-normal text-slate-500">M</span></p>
                    </div>
                  </div>

                  {/* KONDISI PERKERASAN PROGRESS BAR */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      <span>Kondisi Fisik</span>
                      <span className="text-[#0E7490] dark:text-cyan-300">Baik: {item.kondisiBaik}m</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#F4F8FA] dark:bg-white/[0.04] overflow-hidden flex bg-slate-200/50 dark:bg-black/30 border border-slate-200/80 dark:border-white/5">
                      {baikPct > 0 && <div style={{ width: `${baikPct}%` }} className="bg-emerald-500 h-full" title={`Baik: ${baik}m`} />}
                      {sedangPct > 0 && <div style={{ width: `${sedangPct}%` }} className="bg-amber-400 h-full" title={`Sedang: ${sedang}m`} />}
                      {rRinganPct > 0 && <div style={{ width: `${rRinganPct}%` }} className="bg-orange-500 h-full" title={`Rusak Ringan: ${rRingan}m`} />}
                      {rBeratPct > 0 && <div style={{ width: `${rBeratPct}%` }} className="bg-rose-600 h-full" title={`Rusak Berat: ${rBerat}m`} />}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5 text-[9px] font-bold text-slate-600 dark:text-slate-500">
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Baik ({item.kondisiBaik}m)</span>
                      <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Sedang ({item.kondisiSedang}m)</span>
                      {rRingan > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> R.Ringan ({rRingan}m)</span>}
                      {rBerat > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-600" /> R.Berat ({rBerat}m)</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW (13 KOLOM TEKNIS RESMI — Mobile Ringkas Tanpa Geser Kanan + Desktop Tabel) */
        <div className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10 overflow-hidden">
          <div className="md:hidden divide-y divide-white/10">
            {displayData.map((row, idx) => {
              const pjg = Number(row.panjang ?? row.panjangMeter) || 0;
              const lbr = Number(row.lebar ?? row.lebarMeter) || 0;
              return (
                <div key={row.id} className="p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] font-bold text-[#DFC9A8]">#{row.no || idx + 1} • {row.jenisPerkerasan || 'Jalan Desa'}</span>
                      <p className="font-bold text-xs text-[#F6EFE4] leading-snug break-words">{row.namaJalan}</p>
                      <p className="text-[10.5px] text-[#B4D2EA] truncate">{row.pangkal || '-'} → {row.ujung || '-'}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[10.5px] font-bold text-[#F6EFE4] bg-white/[0.06] px-2 py-0.5 rounded-lg">
                      {pjg.toLocaleString('id-ID')}m × {lbr}m
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[10px]">
                    <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">Baik</span><span className="font-bold text-emerald-400">{row.kondisiBaik}m</span></div>
                    <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">Sedang</span><span className="font-bold text-amber-300">{row.kondisiSedang}m</span></div>
                    <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">R.Ringan</span><span className="font-bold text-orange-400">{row.kondisiRusakRingan}m</span></div>
                    <div className="rounded-lg bg-white/[0.04] py-1 px-1"><span className="block text-[8.5px] text-[#B4D2EA]">R.Berat</span><span className="font-bold text-rose-400">{row.kondisiRusakBerat}m</span></div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-[#061E2B] text-white uppercase text-[10px] font-sans tracking-wider">
                <tr>
                  <th className="px-3 py-3.5 font-bold text-center">1. NO</th>
                  <th className="px-3 py-3.5 font-bold">2. DESA</th>
                  <th className="px-3 py-3.5 font-bold text-center">3. NO URUT</th>
                  <th className="px-4 py-3.5 font-bold">4. NAMA JALAN</th>
                  <th className="px-3 py-3.5 font-bold text-right">5. PANJANG (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right">6. LEBAR (M)</th>
                  <th className="px-3 py-3.5 font-bold">7. PANGKAL</th>
                  <th className="px-3 py-3.5 font-bold">8. UJUNG</th>
                  <th className="px-3 py-3.5 font-bold text-cyan-300">9. JENIS PERKERASAN</th>
                  <th className="px-3 py-3.5 font-bold text-right text-emerald-400">10. BAIK (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-amber-300">11. SEDANG (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-orange-400">12. RUSAK RG (M)</th>
                  <th className="px-3 py-3.5 font-bold text-right text-rose-400">13. RUSAK BR (M)</th>
                  <th className="px-3 py-3.5 font-bold text-center">MEDIA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5 bg-transparent">
                {displayData.map((row, idx) => {
                  const pjg = Number(row.panjang ?? row.panjangMeter) || 0;
                  const lbr = Number(row.lebar ?? row.lebarMeter) || 0;
                  const videoLink = row.youtubeUrl || row.videoUrl;

                  return (
                    <tr key={row.id} className={idx % 2 === 0 ? "hover:bg-black/5 dark:hover:bg-white/5 transition-colors" : "bg-slate-50/70 dark:bg-white/[0.02] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"}>
                      <td className="px-3 py-3 font-mono font-bold text-center text-slate-800 dark:text-slate-200">{row.no || idx + 1}</td>
                      <td className="px-3 py-3 font-bold text-slate-800 dark:text-slate-200">{row.desa || 'Pangawaren'}</td>
                      <td className="px-3 py-3 font-mono text-center text-slate-700 dark:text-slate-300">{row.noUrut}</td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{row.namaJalan}</td>
                      <td className="px-3 py-3 font-mono font-bold text-right text-slate-900 dark:text-white">{pjg.toLocaleString('id-ID')}</td>
                      <td className="px-3 py-3 font-mono text-right text-slate-700 dark:text-slate-300">{lbr}</td>
                      <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{row.pangkal || '-'}</td>
                      <td className="px-3 py-3 text-slate-600 dark:text-slate-300">{row.ujung || '-'}</td>
                      <td className="px-3 py-3 font-bold text-[#0E7490] dark:text-cyan-300">{row.jenisPerkerasan || '-'}</td>
                      <td className="px-3 py-3 font-mono text-right text-[#0E7490] dark:text-emerald-400 font-bold">{row.kondisiBaik}</td>
                      <td className="px-3 py-3 font-mono text-right text-amber-700 dark:text-amber-400">{row.kondisiSedang}</td>
                      <td className="px-3 py-3 font-mono text-right text-orange-700 dark:text-orange-400">{row.kondisiRusakRingan}</td>
                      <td className="px-3 py-3 font-mono text-right text-rose-700 dark:text-rose-400">{row.kondisiRusakBerat}</td>
                      <td className="px-3 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {row.fotoUrl && (
                            <button
                              onClick={() => setActiveMedia({ type: 'photo', url: row.fotoUrl!, title: row.namaJalan })}
                              className="p-1.5 bg-[#F4F8FA] dark:bg-white/[0.04] rounded-lg text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                              title="Lihat Foto"
                            >
                              <ImageIcon className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {videoLink && (
                            <button
                              onClick={() => setActiveMedia({ type: 'video', url: videoLink, title: row.namaJalan })}
                              className="p-1.5 bg-rose-600 hover:bg-rose-700 rounded-lg text-white transition-colors shadow-xs"
                              title="Tonton Video"
                            >
                              <Play className="w-3.5 h-3.5 fill-white" />
                            </button>
                          )}
                          {!row.fotoUrl && !videoLink && (
                            <span className="text-[10px] text-slate-500 italic">-</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL DIALOG LIGHTBOX FOTO / VIDEO PLAYER */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setActiveMedia(null)}
        >
          <div
            className="relative bg-[#0f172a] rounded-[22px] overflow-hidden max-w-3xl w-full border border-white/20 shadow-2xl space-y-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 px-6 border-b border-white/10 text-white">
              <h4 className="text-sm font-sans font-bold tracking-wider truncate pr-4">
                {activeMedia.title}
              </h4>
              <button
                onClick={() => setActiveMedia(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-black flex items-center justify-center">
              {activeMedia.type === 'photo' ? (
                <img
                  src={activeMedia.url}
                  alt={activeMedia.title}
                  className="max-h-[75vh] w-auto object-contain rounded-xl"
                />
              ) : (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                  {extractYouTubeId(activeMedia.url) ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(activeMedia.url)}?autoplay=1`}
                      title={activeMedia.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-500 text-xs">
                      Tautan video YouTube tidak valid.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GaleriTab({ youtubeEmbedUrl, newsData, isLoadingNews, profileData }: { youtubeEmbedUrl: string | null, newsData?: any[] | null, isLoadingNews?: boolean, profileData?: VillageProfileData | null }) {
  const documentationPhotos = useMemo(() => {
    if (!newsData) return [];
    return newsData
      .filter(news => news.imageUrl && news.mediaType !== 'video')
      .map(news => ({
        url: news.imageUrl,
        title: news.title,
        date: news.date,
      }));
  }, [newsData]);

  const videoHeading = profileData?.videoTitle || "Video Profil Resmi Desa";

  return (
    <div className="space-y-6 sm:space-y-12">
      {/* Video Profile Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded-xl bg-[#F4F8FA] dark:bg-white/[0.04]"><PlayCircle className="h-5 w-5" /></div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">{videoHeading}</h3>
        </div>
        <div className="bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] shadow-md rounded-[22px] overflow-hidden border border-white/10 aspect-video bg-[#061E2B] group relative">
          {youtubeEmbedUrl ? (
            <iframe
              src={youtubeEmbedUrl}
              title={videoHeading}
              className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full min-h-[180px] sm:min-h-[240px] md:min-h-[320px] items-center justify-center bg-[#061E2B] text-center text-slate-200">
              <div className="space-y-2 sm:space-y-3 px-4 sm:px-6">
                <div className="mx-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-rose-600 text-white">
                  <PlayCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <p className="text-sm sm:text-base font-semibold">Video profil desa belum dikonfigurasi.</p>
                <p className="text-xs text-slate-400">Silakan atur tautan YouTube di Pengaturan Admin.</p>
              </div>
            </div>
          )}
        </div>
        {profileData?.videoDescription && (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F4F8FA] dark:bg-white/[0.04] bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-white/10 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <p className="leading-relaxed whitespace-pre-line">{profileData.videoDescription}</p>
          </div>
        )}
      </section>

      {/* Photo Gallery Grid */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#061E2B] text-cyan-300 rounded-xl"><ImageIcon className="h-5 w-5" /></div>
          <h3 className="text-lg sm:text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">Dokumentasi Kegiatan</h3>
        </div>

        {isLoadingNews ? (
          <div className="columns-2 sm:columns-2 lg:columns-3 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-36 sm:h-64 rounded-2xl sm:rounded-[20px] bg-[#F4F8FA] dark:bg-white/[0.04]" />
            ))}
          </div>
        ) : documentationPhotos.length === 0 ? (
          <div className="text-center py-10 sm:py-16 px-4 sm:px-6 bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-[22px] border border-slate-200/80 dark:border-white/10">
            <div className="inline-flex p-3 sm:p-4 bg-slate-100 dark:bg-stone-800 rounded-full mb-3 sm:mb-4 bg-[#F4F8FA] dark:bg-white/[0.04]">
              <ImageIcon className="h-6 w-6 sm:h-8 sm:w-8 text-slate-400" />
            </div>
            <p className="text-xs sm:text-base text-slate-700 dark:text-slate-300 font-semibold">Belum ada dokumentasi kegiatan.</p>
            <p className="text-[10px] sm:text-sm text-slate-500 dark:text-slate-500">Foto dokumentasi akan muncul otomatis dari berita terkini.</p>
          </div>
        ) : (
          <div className="columns-2 sm:columns-2 lg:columns-3 gap-3 sm:gap-4 space-y-3 sm:space-y-4">
            {documentationPhotos.map((photo, i) => (
              <div key={i} className="bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-2xl sm:rounded-[20px] overflow-hidden border border-slate-200/80 dark:border-white/10 hover:border-[#0E7490]/60 transition-all duration-300 cursor-pointer group relative bg-white dark:bg-[#121820]">
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070b10]/90 via-transparent to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5 sm:p-4">
                  <p className="text-white text-[11px] sm:text-sm font-semibold line-clamp-2 leading-tight">{photo.title}</p>
                  {photo.date && (
                    <p className="text-cyan-300 text-[9px] sm:text-xs mt-0.5 sm:mt-1">{photo.date}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center py-4 sm:py-8">
          <Link href="/BeritaDesa/">
            <Button variant="outline" className="bg-white dark:bg-[#0D1722] border border-slate-200 dark:border-white/15 hover:border-[#0E7490] transition-colors rounded-full font-sans font-bold uppercase tracking-wider text-xs gap-2 border-slate-200 dark:border-white/10 text-slate-800 dark:text-white hover:bg-[#0E7490]/15 dark:hover:bg-cyan-400/15 hover:border-[#0E7490]/60 h-11 px-8 transition-colors">
              Lihat Seluruh Berita
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

function OfficialCard({ official, isSmall = false }: { official: Official, isSmall?: boolean }) {
  const photoUrl = typeof official.imageUrl === 'string' ? official.imageUrl.trim() : '';
  return (
    <div className="group bg-white dark:bg-[#0D1722] shadow-[0_2px_12px_rgba(6,30,43,0.04)] rounded-2xl sm:rounded-[20px] border border-slate-200/80 dark:border-white/10 hover:border-[#0E7490]/60 transition-all duration-300 overflow-hidden flex flex-col justify-between w-full">
      <div className="relative aspect-[3/4] w-full bg-[#F4F8FA] dark:bg-white/[0.04] overflow-hidden">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={official.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-50 dark:bg-stone-900/50">
            <UserCircle2 className="h-8 w-8 sm:h-12 sm:w-12 text-slate-300 dark:text-slate-600" />
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4 space-y-1 sm:space-y-1.5">
        <div className="w-6 h-1 bg-[#0E7490] dark:bg-cyan-400 rounded-full group-hover:w-full transition-all duration-300" />
        <h3 className="text-xs sm:text-sm font-display font-semibold tracking-tight text-slate-900 dark:text-white leading-tight line-clamp-2 break-words">
          {official.name}
        </h3>
        <p className="text-[10px] sm:text-xs font-bold text-[#0E7490] dark:text-cyan-300 uppercase tracking-wider line-clamp-2 break-words">
          {official.position}
        </p>
      </div>
    </div>
  );
}

export default function ProfilDesaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-full items-center justify-center bg-[#0F2147]">
          <div className="flex flex-col items-center">
            <Loader2 className="h-10 w-10 animate-spin text-[#DFC9A8] mb-4" />
            <p className="text-[10px] font-mono font-bold tracking-[0.35em] text-[#B4D2EA] uppercase">
              Memuat Profil Desa...
            </p>
          </div>
        </div>
      }
    >
      <ProfilDesaContent />
    </Suspense>
  );
}
