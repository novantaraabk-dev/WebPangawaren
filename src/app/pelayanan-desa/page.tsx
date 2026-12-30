'use client';

import React, { useEffect, useMemo, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import {
  HighlighterWipeText,
  MaskRevealText,
  TrackingBlurText,
} from '@/components/landing/TypographyEffects';
import { Button } from '@/components/ui/button';
import { AgendaDesaPublicView } from '@/components/agenda/AgendaDesaPublicView';
import {
  FileText,
  Download,
  Eye,
  Star,
  ShieldCheck,
  CheckCircle2,
  BarChart,
  LibraryBig,
  Info,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  Sparkles,
  ArrowRight,
  Calendar
} from 'lucide-react';
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where, orderBy } from 'firebase/firestore';
import { PelayananDoc } from '@/lib/types';
import {
  PELAYANAN_CONTENT_DOC,
  PELAYANAN_TAB_META,
  PelayananContent,
  getPelayananColor,
  getPelayananIcon,
  isExternalLink,
  mergePelayananContent,
  renderRichText,
} from '@/lib/pelayanan-content';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/** Link yang otomatis membuka tab baru untuk alamat eksternal. */
function SmartLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  if (isExternalLink(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href || '#'} className={className}>
      {children}
    </Link>
  );
}

const PELAYANAN_TAB_BACKDROPS: Record<
  string,
  { image: string; scrim: string; glow: string }
> = {
  'visi-misi': {
    image: '/images/profil/bg-kenali-balai.webp',
    scrim: 'linear-gradient(to bottom, rgba(8,20,16,0.74), rgba(10,24,18,0.69), rgba(6,14,11,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(223, 201, 168,0.15), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(32,128,96,0.12), transparent 72%)',
  },
  maklumat: {
    image: '/images/layanan/card_pengumuman_resmi.webp',
    scrim: 'linear-gradient(to bottom, rgba(10,18,16,0.75), rgba(11,22,19,0.70), rgba(6,13,11,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(224,184,110,0.16), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 84%, rgba(36,120,96,0.12), transparent 72%)',
  },
  standar: {
    image: '/images/layanan/card_standar_pelayanan.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,20,18,0.74), rgba(8,24,21,0.69), rgba(5,14,12,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(56,189,180,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(223, 201, 168,0.12), transparent 72%)',
  },
  jenis: {
    image: '/images/layanan/card_surat_mandiri.webp',
    scrim: 'linear-gradient(to bottom, rgba(7,19,15,0.74), rgba(9,23,18,0.69), rgba(5,13,10,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(218,182,116,0.15), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(38,142,102,0.12), transparent 72%)',
  },
  sop: {
    image: '/images/statistik/bg-stat-pembangunan.webp',
    scrim: 'linear-gradient(to bottom, rgba(8,18,16,0.75), rgba(10,22,19,0.70), rgba(6,13,11,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(214,176,112,0.14), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 85%, rgba(45,112,96,0.12), transparent 72%)',
  },
  ikm: {
    image: '/images/layanan/card_statistik_data.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,19,20,0.74), rgba(8,23,22,0.69), rgba(5,14,13,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(56,189,198,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(223, 201, 168,0.12), transparent 72%)',
  },
  survey: {
    image: '/images/layanan/card_aduan_aspirasi.webp',
    scrim: 'linear-gradient(to bottom, rgba(12,17,14,0.75), rgba(12,21,17,0.70), rgba(6,13,10,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(224,174,100,0.15), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 84%, rgba(42,126,90,0.12), transparent 72%)',
  },
  'pojok-baca': {
    image: '/images/statistik/bg-stat-pendidikan.webp',
    scrim: 'linear-gradient(to bottom, rgba(6,19,18,0.74), rgba(8,23,20,0.69), rgba(5,14,12,0.86))',
    glow: 'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(218,184,118,0.14), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(38,142,138,0.13), transparent 72%)',
  },
  'agenda-desa': {
    image: '/images/profil/bg-galeri-media.webp',
    scrim: 'linear-gradient(to bottom, rgba(12,18,14,0.74), rgba(12,21,16,0.69), rgba(6,12,9,0.87))',
    glow: 'radial-gradient(ellipse 60% 45% at 82% 8%, rgba(226,184,108,0.17), transparent 72%), radial-gradient(ellipse 50% 45% at 14% 85%, rgba(42,126,90,0.12), transparent 72%)',
  },
};

export default function PelayananDesaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#ECE8E1] dark:bg-[#070b10]" />}>
      <PelayananDesaContent />
    </Suspense>
  );
}

function PelayananDesaContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || 'visi-misi');
  const [prevBgImage, setPrevBgImage] = useState<string | null>(null);
  const [activeBgImage, setActiveBgImage] = useState<string>(
    () => (PELAYANAN_TAB_BACKDROPS[tabParam || 'visi-misi'] || PELAYANAN_TAB_BACKDROPS['visi-misi']).image
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const firestore = useFirestore();

  // Konten halaman yang dapat diatur dari /admin/pelayanan
  const contentRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PELAYANAN_CONTENT_DOC.collection, PELAYANAN_CONTENT_DOC.id);
  }, [firestore]);
  const { data: storedContent } = useDoc<Partial<PelayananContent>>(contentRef, {
    realtime: true,
    suppressGlobalError: true,
  });
  const content = useMemo(() => mergePelayananContent(storedContent), [storedContent]);

  const tabs = useMemo(
    () =>
      PELAYANAN_TAB_META.filter((meta) => content.tabs[meta.id]?.visible !== false).map((meta) => ({
        ...meta,
        label: content.tabs[meta.id].label,
        description: content.tabs[meta.id].description,
      })),
    [content]
  );

  // Pastikan tab aktif selalu salah satu tab yang ditampilkan, atau dari tabParam URL
  useEffect(() => {
    if (tabParam && tabs.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
      return;
    }
    if (tabs.length && !tabs.some((t) => t.id === activeTab)) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab, tabParam]);

  // Lazy crossfade ringan: hanya simpan gambar lama selama 550ms lalu unmount dari DOM
  useEffect(() => {
    const nextImg = (PELAYANAN_TAB_BACKDROPS[activeTab] || PELAYANAN_TAB_BACKDROPS['visi-misi']).image;
    if (nextImg === activeBgImage) return;
    setPrevBgImage(activeBgImage);
    setActiveBgImage(nextImg);
    const timer = window.setTimeout(() => {
      setPrevBgImage(null);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [activeTab, activeBgImage]);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setIsMenuOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tabId);
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const docsQuery = useMemoFirebase(() => {
    if (!firestore || !activeTab) return null;
    return query(
      collection(firestore, 'pelayananDocs'),
      where('category', '==', activeTab),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, activeTab]);

  const { data: docs, isLoading } = useCollection<PelayananDoc>(docsQuery, { realtime: true });

  const handlePreview = (fileId: string) => {
    window.open(`https://drive.google.com/file/d/${fileId}/view`, '_blank');
  };

  const handleDownload = (fileId: string) => {
    window.open(`https://drive.google.com/uc?export=download&id=${fileId}`, '_blank');
  };

  const activeTabObj = tabs.find(t => t.id === activeTab) || tabs[0];
  const currentBackdrop = PELAYANAN_TAB_BACKDROPS[activeTab] || PELAYANAN_TAB_BACKDROPS['visi-misi'];
  const g = content.general;

  if (!activeTabObj) {
    return (
      <div className="valen-subpage landing-valen relative flex min-h-screen flex-col bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] overflow-x-clip font-sans">
        <SubpageAtmosphericBackdrop image={activeBgImage} />
        <Header />
        <main className="relative z-10 flex-1 pt-28 pb-20 text-center text-[#3B5075] dark:text-[#D2E4F4] text-sm">
          Informasi pelayanan belum tersedia.
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="valen-subpage landing-valen relative flex min-h-screen flex-col bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image={activeBgImage} />

      <Header />

      <main className="relative z-10 flex-1 pt-28 sm:pt-32 pb-20">
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 w-full min-w-0">
          <ValenSubpageHero
            eyebrow={g.heroEyebrow}
            title={g.heroTitle}
            subtitle={g.heroSubtitle}
          />
        </ValenPageMotion>
        {/* MAIN INTERACTIVE SECTION */}
        <section className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 pt-1 sm:pt-2 w-full min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-8 items-start w-full min-w-0">

            {/* SIDEBAR NAVIGATION */}
            <aside className="lg:col-span-3 lg:sticky lg:top-28 z-30 space-y-4 w-full min-w-0">
              {/* Mobile Quick Navigation — Compact One-Screen Grid (Tanpa Geser Kanan) */}
              <div className="block lg:hidden w-full min-w-0 rounded-2xl bg-[#FCF9F4] border border-[#0F2147]/12 p-2.5 space-y-2 shadow-sm">
                <div className="flex items-center justify-between px-1.5 pt-0.5 pb-1.5 border-b border-[#0F2147]/10">
                  <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#1E40AF]">
                    {g.sidebarTitle}
                  </span>
                  <span className="font-mono text-[9.5px] text-[#3B5075] truncate max-w-[55%]">
                    {activeTabObj.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 w-full">
                  {tabs.map((tab) => {
                    const isCurrent = activeTab === tab.id;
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
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop Navigation List */}
              <div className="hidden lg:flex bg-[#FCF9F4] rounded-[24px] p-3 border border-[#0F2147]/12 shadow-sm flex-col gap-1.5">
                <div className="px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#1E40AF] border-b border-[#0F2147]/10 mb-1">
                  {g.sidebarTitle}
                </div>
                {tabs.map((tab) => {
                  const isCurrent = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleSelectTab(tab.id)}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 whitespace-nowrap w-full group text-left cursor-pointer",
                        isCurrent
                          ? "bg-[#1E40AF] text-[#F6EFE4] shadow-md font-bold"
                          : "bg-transparent text-[#3B5075] hover:bg-[#E4EFF8] hover:text-[#0F2147] font-medium"
                      )}
                    >
                      <tab.icon className={cn("h-4 w-4 transition-transform group-hover:scale-110 shrink-0", isCurrent ? "text-[#F6EFE4]" : "text-[#1E40AF]")} />
                      <div className="flex-1 min-w-0">
                        <div className="font-condensed font-bold uppercase text-xs tracking-wider truncate">{tab.label}</div>
                        <div className={cn("text-[10px] truncate leading-tight", isCurrent ? "text-[#E4EFF8]" : "text-[#3B5075]")}>
                          {tab.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick Complaint Banner */}
              <div className="hidden lg:block p-5 neu-card-elevated rounded-[28px] relative overflow-hidden border border-white/60 dark:border-white/10">
                <div className="relative z-10 space-y-2.5">
                  <div className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-[#d4e157]" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 dark:text-[#d4e157]">{g.helpEyebrow}</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white">
                    {g.helpTitle}
                  </h4>
                  <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed font-normal">
                    {g.helpDescription}
                  </p>
                  <Button
                    size="sm"
                    className="neu-btn-dark font-bold uppercase tracking-wider text-[10px] w-full h-9 rounded-full mt-2"
                    asChild
                  >
                    <SmartLink href={g.helpButtonLink}>{g.helpButtonText}</SmartLink>
                  </Button>
                </div>
              </div>
            </aside>

            {/* CONTENT AREA */}
            <section className="lg:col-span-9 space-y-5 sm:space-y-8 animate-in fade-in slide-in-from-bottom-3 duration-500 w-full min-w-0">
              {/* Category Title Header on Content */}
              <div className="neu-card-elevated rounded-[22px] sm:rounded-[28px] p-4 sm:p-7 border border-white/60 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl neu-inset text-emerald-800 dark:text-[#d4e157] flex items-center justify-center shrink-0">
                    <activeTabObj.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg sm:text-2xl font-condensed font-black uppercase tracking-tight text-slate-900 dark:text-white break-words">
                      <MaskRevealText key={activeTabObj.id} triggerOnMount>
                        {activeTabObj.label}
                      </MaskRevealText>
                    </h2>
                    <TrackingBlurText
                      key={`desc-${activeTabObj.id}`}
                      triggerOnMount
                      className="text-xs sm:text-sm text-stone-600 dark:text-stone-300"
                    >
                      {activeTabObj.description}
                    </TrackingBlurText>
                  </div>
                </div>
                {g.badgeText && (
                  <span className="neu-pill text-[10px] uppercase font-extrabold tracking-wider px-3.5 py-1 text-emerald-800 dark:text-[#d4e157]">
                    {g.badgeText}
                  </span>
                )}
              </div>

              {/* TAB SPECIFIC CONTENT */}
              <CategoryContent categoryId={activeTab} docs={docs} isLoading={isLoading} content={content} />

              {/* DOCUMENT TABLE SECTION (ATTACHMENTS) */}
              {!(activeTab === 'visi-misi' || activeTab === 'maklumat' || activeTab === 'pojok-baca' || activeTab === 'agenda-desa') && (
                <div className="neu-card-elevated rounded-[28px] border border-white/60 dark:border-white/10 overflow-hidden">
                  <div className="p-4 sm:p-6 border-b border-stone-300/80 dark:border-white/10 bg-stone-100/40 dark:bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-condensed font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                        <FileText className="h-4 w-4 text-emerald-800 dark:text-[#d4e157]" />
                        {g.attachmentTitlePrefix} {activeTabObj.label}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 font-medium">
                        {g.attachmentDescription}
                      </p>
                    </div>
                  </div>
                  <div>
                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-stone-200/50 dark:bg-white/5">
                          <TableRow className="border-b border-stone-200/50 dark:border-white/10">
                            <TableHead className="pl-6 h-11 font-bold uppercase text-[10px] tracking-wider text-stone-600 dark:text-stone-300">Nama Dokumen</TableHead>
                            <TableHead className="h-11 font-bold uppercase text-[10px] tracking-wider text-stone-600 dark:text-stone-300">Format</TableHead>
                            <TableHead className="text-right pr-6 h-11 font-bold uppercase text-[10px] tracking-wider text-stone-600 dark:text-stone-300">Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {isLoading ? (
                            Array.from({ length: 3 }).map((_, i) => (
                              <TableRow key={i}>
                                <TableCell colSpan={3} className="px-6 py-4">
                                  <Skeleton className="h-9 w-full rounded-xl bg-stone-300/60 dark:bg-slate-800/60" />
                                </TableCell>
                              </TableRow>
                            ))
                          ) : docs?.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} className="h-28 text-center text-stone-500 dark:text-stone-400 italic text-xs">
                                {g.attachmentEmptyText}
                              </TableCell>
                            </TableRow>
                          ) : (
                            docs?.map((doc) => (
                              <TableRow key={doc.id} className="hover:bg-stone-100/60 dark:hover:bg-white/5 border-b border-stone-200/50 dark:border-white/5 transition-colors group">
                                <TableCell className="pl-6 py-3.5">
                                  <div className="flex items-center gap-3">
                                    <div className="p-2 neu-inset text-red-600 rounded-xl group-hover:scale-105 transition-all">
                                      <FileText className="h-4 w-4" />
                                    </div>
                                    <span className="font-bold text-slate-800 dark:text-slate-100 uppercase text-xs sm:text-sm">{doc.title}</span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <span className="neu-pill text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5">PDF</span>
                                </TableCell>
                                <TableCell className="text-right pr-6">
                                  <div className="flex justify-end gap-2">
                                    <button
                                      className="neu-btn h-8 px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 text-stone-700 dark:text-stone-200 hover:text-emerald-800 dark:hover:text-[#d4e157]"
                                      onClick={() => handlePreview(doc.fileId)}
                                    >
                                      <Eye className="h-3.5 w-3.5 text-emerald-700 dark:text-[#d4e157]" />
                                      Pratinjau
                                    </button>
                                    <button
                                      className="neu-btn-dark h-8 px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                                      onClick={() => handleDownload(doc.fileId)}
                                    >
                                      <Download className="h-3.5 w-3.5 text-emerald-400" />
                                      Unduh
                                    </button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Mobile Card List View */}
                    <div className="block md:hidden p-3 space-y-3">
                      {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                          <div key={i} className="p-4">
                            <Skeleton className="h-14 w-full rounded-2xl bg-stone-300/60 dark:bg-slate-800/60" />
                          </div>
                        ))
                      ) : docs?.length === 0 ? (
                        <div className="p-6 text-center text-stone-500 dark:text-stone-400 italic text-xs">
                          {g.attachmentEmptyText}
                        </div>
                      ) : (
                        docs?.map((doc) => (
                          <div key={doc.id} className="neu-card-elevated rounded-2xl p-4 space-y-3 border border-white/60 dark:border-white/10">
                            <div className="flex items-start gap-3">
                              <div className="p-2 neu-inset text-red-600 rounded-xl shrink-0 mt-0.5">
                                <FileText className="h-4 w-4" />
                              </div>
                              <div className="space-y-1 min-w-0 flex-1">
                                <span className="font-bold text-slate-900 dark:text-white uppercase text-xs block leading-snug">
                                  {doc.title}
                                </span>
                                <span className="neu-pill text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 inline-block">
                                  PDF Dokumen
                                </span>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <button
                                className="neu-btn h-8 rounded-full font-bold text-xs inline-flex items-center justify-center gap-1.5 text-stone-700 dark:text-stone-200"
                                onClick={() => handlePreview(doc.fileId)}
                              >
                                <Eye className="h-3.5 w-3.5 text-emerald-700 dark:text-[#d4e157]" />
                                Pratinjau
                              </button>
                              <button
                                className="neu-btn-dark h-8 rounded-full font-bold text-xs inline-flex items-center justify-center gap-1.5 text-white"
                                onClick={() => handleDownload(doc.fileId)}
                              >
                                <Download className="h-3.5 w-3.5 text-emerald-400" />
                                Unduh
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

// ---------------------------------------------------------------------------
// SUB-COMPONENT: CATEGORY CONTENT
// ---------------------------------------------------------------------------

function CategoryContent({
  categoryId,
  docs,
  isLoading,
  content,
}: {
  categoryId: string;
  docs: PelayananDoc[] | null | undefined;
  isLoading: boolean;
  content: PelayananContent;
}) {
  const hasDocs = docs && docs.length > 0;

  switch (categoryId) {
    case 'visi-misi': {
      const c = content.visiMisi;
      if (hasDocs) {
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-6">
            {docs.map((docItem) => (
              <Card key={docItem.id} className="neu-card-elevated rounded-[28px] overflow-hidden border border-white/80 dark:border-white/10 p-3.5 sm:p-5 flex flex-col justify-between">
                <div className="relative aspect-video w-full neu-inset rounded-2xl overflow-hidden mb-2.5 sm:mb-3 border border-stone-300/40 dark:border-white/10 p-2 flex items-center justify-center">
                  <img src={docItem.fileId} alt={docItem.title} className="w-full h-full object-contain" />
                </div>
                <div className="text-center pt-1">
                  <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase text-slate-900 dark:text-white tracking-tight leading-tight">{docItem.title}</h3>
                </div>
              </Card>
            ))}
          </div>
        );
      }
      const misiItems = c.misiItems.filter((m) => m.trim());
      return (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <Card data-valen-dark="true" className="neu-card-elevated-dark rounded-[28px] border border-white/10 overflow-hidden text-white">
              <CardHeader className="p-4 sm:p-7 pb-2 sm:pb-3">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white/10 text-[#d4e157] flex items-center justify-center mb-2 sm:mb-3">
                  <Star className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <CardTitle className="text-base sm:text-xl font-condensed font-bold uppercase tracking-tight text-white">
                  {c.visiTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-7 pt-0">
                <p className="text-xs sm:text-base font-medium leading-relaxed text-slate-200">
                  &ldquo;{renderRichText(c.visiText)}&rdquo;
                </p>
              </CardContent>
            </Card>

            <Card className="neu-card-elevated rounded-[28px] border border-white/80 dark:border-white/10 overflow-hidden">
              <CardHeader className="p-4 sm:p-7 pb-2 sm:pb-3">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl neu-inset text-emerald-800 dark:text-[#d4e157] flex items-center justify-center mb-2 sm:mb-3">
                  <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <CardTitle className="text-base sm:text-xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white">
                  {c.motoTitle}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-7 pt-0">
                <p className="text-sm sm:text-lg font-condensed font-bold text-emerald-800 dark:text-[#d4e157] uppercase tracking-tight">
                  &ldquo;{c.motoText}&rdquo;
                </p>
                {c.motoSubtext && (
                  <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-normal">
                    {c.motoSubtext}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {misiItems.length > 0 && (
            <Card className="neu-card-elevated rounded-[28px] border border-white/80 dark:border-white/10 p-4 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 border-l-4 border-emerald-700 dark:border-[#d4e157] pl-3">
                <h3 className="text-sm sm:text-lg font-condensed font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  {misiItems.length} {c.misiTitle}
                </h3>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
                {misiItems.map((misi, i) => (
                  <li key={i} className="flex items-start gap-2.5 p-3 sm:p-3.5 neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                    <div className="h-5 w-5 rounded-full neu-btn-dark text-[#d4e157] flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <span className="leading-snug pt-0.5">{renderRichText(misi)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      );
    }

    case 'maklumat': {
      const c = content.maklumat;
      if (hasDocs) {
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-6 justify-center">
            {docs.map((docItem) => (
              <Card key={docItem.id} className="neu-card-elevated rounded-[28px] overflow-hidden border border-white/80 dark:border-white/10 p-3.5 sm:p-5 max-w-xl mx-auto flex flex-col justify-between">
                <div className="relative aspect-video w-full neu-inset rounded-2xl overflow-hidden mb-2.5 sm:mb-3 border border-stone-300/40 dark:border-white/10 p-2 flex items-center justify-center">
                  <img src={docItem.fileId} alt={docItem.title} className="w-full h-full object-contain" />
                </div>
                <div className="text-center pt-1">
                  <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase text-slate-900 dark:text-white tracking-tight leading-tight">{docItem.title}</h3>
                </div>
              </Card>
            ))}
          </div>
        );
      }
      return (
        <Card className="neu-card-elevated rounded-[28px] border border-white/80 dark:border-white/10 overflow-hidden">
          <CardContent className="p-5 sm:p-10 space-y-4 sm:space-y-6 text-center max-w-2xl mx-auto">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl neu-inset text-emerald-800 dark:text-[#d4e157] flex items-center justify-center mx-auto">
              <ShieldCheck className="h-6 w-6 sm:h-8 sm:w-8" />
            </div>
            <h2 className="text-lg sm:text-3xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white">
              <HighlighterWipeText triggerOnMount>{c.title}</HighlighterWipeText>
            </h2>
            <div className="space-y-3 text-xs sm:text-base neu-inset p-4 sm:p-7 rounded-2xl border border-stone-300/40 dark:border-white/10 text-slate-700 dark:text-slate-200 leading-relaxed">
              {c.paragraph1 && (
                <p className="font-serif italic text-slate-900 dark:text-slate-100 text-xs sm:text-base">
                  &ldquo;{renderRichText(c.paragraph1)}&rdquo;
                </p>
              )}
              {c.paragraph2 && (
                <p className="text-[11px] sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                  &ldquo;{renderRichText(c.paragraph2)}&rdquo;
                </p>
              )}
            </div>
            <div className="pt-2">
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">
                {c.signatory}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{c.location}</p>
            </div>
          </CardContent>
        </Card>
      );
    }

    case 'standar': {
      const c = content.standar;
      return (
        <div className="space-y-4 sm:space-y-6">
          {(c.noticeTitle || c.noticeText) && (
            <div className="neu-card-elevated rounded-[28px] border border-amber-500/30 p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3 sm:gap-5">
              <div className="p-2.5 sm:p-3 neu-inset rounded-xl text-amber-700 dark:text-amber-400 shrink-0">
                <Info className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs sm:text-base font-condensed font-bold uppercase text-slate-950 dark:text-white">
                  {c.noticeTitle}
                </h3>
                <p className="text-[11px] sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {renderRichText(c.noticeText)}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {c.items.map((item, i) => (
              <Card key={i} className="neu-card-elevated rounded-2xl border border-white/80 dark:border-white/10 p-4 sm:p-5 space-y-2.5 hover:border-emerald-500/50 dark:hover:border-emerald-500/40 transition-all">
                <div className="flex items-start justify-between gap-2 border-b border-stone-200/60 dark:border-white/10 pb-2">
                  <h4 className="text-xs sm:text-sm font-condensed font-bold uppercase text-slate-900 dark:text-white leading-tight">
                    {item.title}
                  </h4>
                  {item.badge && (
                    <span className="neu-pill text-[8px] font-bold uppercase tracking-wider shrink-0 px-2.5 py-0.5">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-stone-500 dark:text-stone-400 font-bold uppercase text-[9px]">{c.durationLabel}:</span>
                  <span className="neu-inset text-emerald-800 dark:text-[#d4e157] px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold">{item.time}</span>
                </div>
                <div className="space-y-1 text-xs">
                  <span className="text-stone-500 dark:text-stone-400 font-bold uppercase text-[9px]">{c.requirementLabel}:</span>
                  <p className="text-[10px] sm:text-[11px] text-slate-700 dark:text-slate-300 leading-snug">{renderRichText(item.req)}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    case 'jenis': {
      const c = content.jenis;
      return (
        <div className="space-y-4 sm:space-y-6">
          <div className="neu-card-elevated rounded-[28px] p-4 sm:p-6 border border-white/80 dark:border-white/10 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left justify-between gap-3 sm:gap-4">
            <div className="space-y-1">
              <h3 className="text-xs sm:text-base font-condensed font-bold uppercase text-slate-900 dark:text-white">
                {c.headerTitle}
              </h3>
              <p className="text-[11px] sm:text-xs text-stone-600 dark:text-stone-300">
                {c.headerDescription}
              </p>
            </div>
            {c.buttonText && (
              <Button asChild size="sm" className="neu-btn-dark font-bold text-xs uppercase tracking-wider rounded-full px-5 h-9 shrink-0 text-[#d4e157]">
                <SmartLink href={c.buttonLink}>
                  {c.buttonText} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </SmartLink>
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4">
            {c.items.map((srv, idx) => {
              const Icon = getPelayananIcon(srv.icon);
              return (
                <Card key={idx} className="neu-card-elevated rounded-2xl border border-white/80 dark:border-white/10 p-3.5 sm:p-4 space-y-2 hover:border-emerald-500/50 dark:hover:border-emerald-500/40 transition-all flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl neu-inset text-emerald-800 dark:text-[#d4e157] flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h4 className="text-xs sm:text-sm font-condensed font-bold uppercase text-slate-900 dark:text-white leading-tight">
                        {srv.type}
                      </h4>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-stone-600 dark:text-stone-300 leading-snug">
                      {srv.desc}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-stone-200/60 dark:border-white/10 flex items-center justify-between">
                    <span className="neu-inset text-[9px] sm:text-[10px] font-bold text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-full">{c.feeLabel}</span>
                    <SmartLink href={c.buttonLink} className="text-[10px] sm:text-[11px] font-bold text-emerald-800 dark:text-[#d4e157] hover:underline inline-flex items-center gap-1">
                      {c.applyLabel} <ChevronRight className="h-3 w-3" />
                    </SmartLink>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      );
    }

    case 'sop': {
      const c = content.sop;
      const cols = Math.min(Math.max(c.steps.length, 1), 4);
      return (
        <div className="space-y-4 sm:space-y-6">
          <Card className="neu-card-elevated rounded-[28px] border border-white/80 dark:border-white/10 p-4 sm:p-7 space-y-4 sm:space-y-6">
            <div className="text-center space-y-1">
              <h3 className="text-sm sm:text-xl font-condensed font-bold uppercase text-slate-900 dark:text-white">
                {c.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-stone-500 dark:text-stone-400">
                {c.description}
              </p>
            </div>

            <div
              className={cn(
                "grid grid-cols-2 gap-2.5 sm:gap-4 relative",
                cols === 3 && "md:grid-cols-3",
                cols === 4 && "md:grid-cols-4"
              )}
            >
              {c.steps.map((step, i) => {
                const Icon = getPelayananIcon(step.icon);
                return (
                  <div key={i} className="flex flex-col items-center text-center p-3.5 sm:p-4.5 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 space-y-2 relative z-10">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl neu-btn-dark text-[#d4e157] flex items-center justify-center shadow-xs">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <h4 className="font-condensed font-bold text-xs sm:text-sm uppercase text-slate-900 dark:text-white">{i + 1}. {step.label}</h4>
                    <p className="text-[10px] sm:text-[11px] text-stone-600 dark:text-stone-300 leading-snug">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      );
    }

    case 'ikm': {
      const c = content.ikm;
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <Card data-valen-dark="true" className="neu-card-elevated-dark md:col-span-1 rounded-[28px] text-white p-5 sm:p-8 flex flex-col items-center justify-center text-center space-y-3 sm:space-y-4 border border-white/10">
            <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-white/10 text-[#d4e157] flex items-center justify-center">
              <BarChart className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-stone-300">{c.scoreLabel}</p>
              <h3 className="text-3xl sm:text-5xl font-condensed font-bold text-[#d4e157] tracking-tight mt-1">{c.score}</h3>
            </div>
            {c.gradeBadge && (
              <span className="neu-pill bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-bold px-3 py-1 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider">
                {c.gradeBadge}
              </span>
            )}
          </Card>

          <Card className="neu-card-elevated md:col-span-2 rounded-[28px] border border-white/80 dark:border-white/10 p-5 sm:p-7 flex flex-col justify-center space-y-3">
            <h4 className="font-condensed font-bold uppercase text-xs sm:text-sm flex items-center gap-2 text-slate-900 dark:text-white">
              <Info className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              {c.reportTitle}
            </h4>
            <p className="text-[11px] sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {renderRichText(c.reportText)}
            </p>
            {c.stats.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-stone-200/60 dark:border-white/10">
                {c.stats.map((stat, i) => (
                  <div
                    key={i}
                    className={cn(
                      "p-2.5 sm:p-3 rounded-2xl neu-inset border border-stone-300/40 dark:border-white/10 text-center",
                      c.stats.length % 2 === 1 && i === c.stats.length - 1 && "col-span-2 sm:col-span-1"
                    )}
                  >
                    <div className={cn("text-sm sm:text-base font-condensed font-bold", i === c.stats.length - 1 ? "text-emerald-700 dark:text-emerald-400" : "text-slate-900 dark:text-white")}>
                      {stat.value}
                    </div>
                    <div className="text-[8px] sm:text-[9px] text-stone-500 dark:text-stone-400 uppercase font-semibold">{stat.label}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      );
    }

    case 'survey': {
      const c = content.survey;
      return (
        <Card className="neu-card-elevated rounded-[28px] border border-emerald-500/40 p-5 sm:p-8 flex flex-col md:flex-row items-center gap-4 sm:gap-6">
          <div className="flex-1 space-y-2 text-center md:text-left">
            <span className="neu-pill inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" /> {c.eyebrow}
            </span>
            <h3 className="text-base sm:text-2xl font-condensed font-bold uppercase text-slate-900 dark:text-white">
              {c.title}
            </h3>
            <p className="text-[11px] sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {renderRichText(c.description)}
            </p>
          </div>
          {c.buttonText && c.buttonLink && (
            <Button
              size="lg"
              className="neu-btn-dark w-full md:w-auto rounded-full font-bold uppercase tracking-wider px-6 h-10 shadow-xs justify-center shrink-0 text-xs text-[#d4e157]"
              asChild
            >
              <SmartLink href={c.buttonLink}>
                {c.buttonText} <ExternalLink className="ml-2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#d4e157]" />
              </SmartLink>
            </Button>
          )}
        </Card>
      );
    }

    case 'pojok-baca': {
      const c = content.pojokBaca;
      return (
        <div className="space-y-4 sm:space-y-6">
          {(c.bannerTitle || c.bannerButtonLink) && (
            <div data-valen-dark="true" className="neu-card-elevated-dark p-5 sm:p-7 text-white rounded-[28px] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#d4e157]">
                  <LibraryBig className="h-3.5 w-3.5" /> Koleksi &amp; Regulasi
                </div>
                <h3 className="text-base sm:text-xl font-condensed font-bold uppercase tracking-tight text-white">
                  {c.bannerTitle}
                </h3>
                {c.bannerDescription && (
                  <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                    {c.bannerDescription}
                  </p>
                )}
              </div>
              {c.bannerButtonText && c.bannerButtonLink && (
                <Button asChild size="sm" data-light-btn="true" className="bg-[#F6EFE4] hover:bg-[#DFC9A8] text-[#0F2147] font-bold uppercase tracking-wider text-xs rounded-full px-5 h-9 shrink-0">
                  <SmartLink href={c.bannerButtonLink}>
                    {c.bannerButtonText} <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                  </SmartLink>
                </Button>
              )}
            </div>
          )}

          {hasDocs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {docs.map((docItem) => {
                const targetUrl = docItem.link || (docItem.fileId.startsWith('http') ? docItem.fileId : `https://drive.google.com/file/d/${docItem.fileId}/view`);
                const cardContent = (
                  <Card className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-[#d4e157]/50 transition-all p-3.5 cursor-pointer group h-full flex flex-col justify-between">
                    <div className="relative aspect-[3/4] w-full neu-inset rounded-xl overflow-hidden mb-3 border border-stone-300/40 dark:border-white/10 p-1.5">
                      <img src={docItem.fileId} alt={docItem.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <div className="p-1 text-center">
                      <h3 className="text-xs sm:text-sm font-condensed font-bold uppercase text-slate-900 dark:text-white tracking-tight leading-tight line-clamp-2">{docItem.title}</h3>
                      <p className="text-xs text-emerald-800 dark:text-[#d4e157] font-bold mt-2 flex items-center justify-center gap-1">
                        Buka Dokumen <ChevronRight className="h-3 w-3" />
                      </p>
                    </div>
                  </Card>
                );

                return (
                  <a key={docItem.id} href={targetUrl} target="_blank" rel="noopener noreferrer" className="block h-full">
                    {cardContent}
                  </a>
                );
              })}
            </div>
          ) : (
            <div className="neu-inset p-6 sm:p-8 rounded-[28px] border border-stone-300/40 dark:border-white/15 text-center space-y-2">
              <LibraryBig className="h-8 w-8 text-stone-400 dark:text-stone-500 mx-auto" />
              <p className="text-stone-600 dark:text-stone-400 font-bold uppercase text-xs tracking-wider">{c.emptyText}</p>
            </div>
          )}
        </div>
      );
    }

    case 'agenda-desa': {
      return (
        <div className="space-y-6">
          <AgendaDesaPublicView />
        </div>
      );
    }

    default:
      return (
        <div className="neu-inset p-6 sm:p-8 rounded-[28px] border border-stone-300/40 dark:border-white/15 text-center space-y-2">
          <Info className="h-8 w-8 text-stone-400 dark:text-stone-500 mx-auto" />
          <p className="text-stone-600 dark:text-stone-400 font-bold uppercase text-xs tracking-wider">Pilih kategori di atas untuk melihat detail informasi.</p>
        </div>
      );
  }
}