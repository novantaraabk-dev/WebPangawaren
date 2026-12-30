'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import { SubpageAtmosphericBackdrop, SUBPAGE_GLASS_CARD_CLASS } from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { SpotlightCard } from '@/components/landing/MicroMotion';
import { EASE_LUXE, VIEWPORT_ONCE } from '@/components/landing/motion-variants';
import { ArrowRight, Calendar, Megaphone, AlertCircle, Search, Share2 } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Announcement } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function PengumumanPage() {
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'semua' | 'poster'>('semua');

  const announcementsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'announcements'), orderBy('publishDate', 'desc'), limit(50));
  }, [firestore]);

  const { data: announcements, isLoading, error } = useCollection<Announcement>(announcementsQuery, {
    realtime: true,
    suppressGlobalError: true,
  });

  const filteredAnnouncements = useMemo(() => {
    if (!announcements) return [];
    const q = searchQuery.trim().toLowerCase();
    return announcements.filter((item) => {
      if (filterMode === 'poster' && !item.imageUrl) return false;
      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.content || '').toLowerCase().includes(q)
      );
    });
  }, [announcements, searchQuery, filterMode]);

  const formatDate = (date: any) => {
    if (!date) return '-';
    const dateObj = typeof date?.toDate === 'function' ? date.toDate() : new Date(date);
    if (Number.isNaN(dateObj.getTime())) return '-';
    return dateObj.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/bg-pengumuman-layansari.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 space-y-5 sm:space-y-6">
          <ValenSubpageHero
            eyebrow="PAPAN INFORMASI & MAKLUMAT RESMI"
            title="Pengumuman Desa"
            subtitle="Informasi resmi, agenda musyawarah, surat edaran, dan maklumat penting dari Pemerintah Desa Pangawaren."
          />

          {/* Toolbar Pencarian & Filter */}
          <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-white/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="h-4 w-4 text-[#B4D2EA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pengumuman, surat edaran, atau agenda..."
                className="h-10 pl-10 pr-8 rounded-xl bg-[#F5EFE6] border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#0F2147]/10 hover:bg-[#0F2147]/20 text-xs text-[#0F2147] flex items-center justify-center cursor-pointer"
                >
                  &times;
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { id: 'semua' as const, label: `Semua (${announcements?.length || 0})` },
                { id: 'poster' as const, label: 'Berposter' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                    filterMode === tab.id
                      ? 'bg-[#1E40AF] text-[#F6EFE4]'
                      : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/10 hover:bg-[#B4D2EA]/60'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-[22px] bg-rose-50 border border-rose-200 p-5 sm:p-6 flex items-center gap-3 text-rose-800 max-w-xl mx-auto">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <p className="text-xs sm:text-sm font-medium">
                Gagal memuat pengumuman. Silakan coba beberapa saat lagi.
              </p>
            </div>
          )}

          {isLoading && (
            <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-[22px] bg-white/[0.03] border border-white/12 p-4 h-[340px] space-y-4"
                >
                  <Skeleton className="h-44 w-full rounded-2xl bg-white/10" />
                  <Skeleton className="h-6 w-3/4 rounded-full bg-white/10" />
                  <Skeleton className="h-10 w-full rounded-xl bg-white/10" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && filteredAnnouncements.length === 0 && (
            <SpotlightCard className="py-14 text-center rounded-[24px] p-8 max-w-xl mx-auto">
              <div className="space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#DFC9A8]/12 border border-[#DFC9A8]/35 text-[#DFC9A8] flex items-center justify-center mx-auto">
                  <Megaphone className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-[#F6EFE4]">
                  {searchQuery ? 'Pengumuman Tidak Ditemukan' : 'Belum Ada Pengumuman'}
                </h3>
                <p className="text-xs text-[#B4D2EA]">
                  {searchQuery
                    ? `Tidak ada hasil yang cocok dengan "${searchQuery}".`
                    : 'Saat ini belum ada pengumuman baru yang diterbitkan.'}
                </p>
              </div>
            </SpotlightCard>
          )}

          {!isLoading && filteredAnnouncements.length > 0 && (
            <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAnnouncements.map((announcement, idx) => (
                <motion.div
                  key={announcement.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.25), ease: EASE_LUXE }}
                  className="flex"
                >
                  <SpotlightCard className="rounded-[22px] bg-[#162C5B]/80 border-white/12 overflow-hidden w-full">
                    <div className="h-full flex flex-col justify-between">
                      <Link href={`/pengumuman/detail?id=${announcement.id}`} className="group block">
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F2147]">
                          {announcement.imageUrl ? (
                            <img
                              src={announcement.imageUrl}
                              alt={announcement.title}
                              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#0F2147]">
                              <Megaphone className="h-10 w-10 text-[#DFC9A8]/70" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147]/80 via-transparent to-transparent" />
                          <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#DFC9A8]">
                            INFO RESMI
                          </span>
                        </div>

                        <div className="p-5 sm:p-6 space-y-2.5">
                          <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#B4D2EA] uppercase tracking-[0.14em]">
                            <Calendar className="h-3 w-3 text-[#DFC9A8] shrink-0" />
                            <span>{formatDate(announcement.publishDate)}</span>
                          </div>
                          <h3 className="text-base sm:text-lg font-sans font-semibold text-[#F6EFE4] group-hover:text-[#DFC9A8] transition-colors leading-snug line-clamp-2">
                            {announcement.title}
                          </h3>
                          <p className="text-xs text-[#D2E4F4] leading-relaxed line-clamp-2">
                            {announcement.content}
                          </p>
                        </div>
                      </Link>

                      <div className="px-5 sm:px-6 pb-5">
                        <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                          <Link
                            href={`/pengumuman/detail?id=${announcement.id}`}
                            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F6EFE4]/85 hover:text-[#DFC9A8] transition-colors"
                          >
                            <span>BACA SELENGKAPNYA</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `Pengumuman Desa Pangawaren: ${announcement.title}\n${typeof window !== 'undefined' ? `${window.location.origin}/pengumuman/detail?id=${announcement.id}` : ''}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Bagikan ke WhatsApp"
                            className="h-7 w-7 rounded-lg bg-white/[0.06] hover:bg-emerald-500/25 border border-white/10 text-[#D2E4F4] hover:text-emerald-300 flex items-center justify-center transition-colors"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          )}
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
