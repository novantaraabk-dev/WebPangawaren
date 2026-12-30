'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemoFirebase, useCollection, useDoc, useFirestore } from '@/firebase';
import { collection, doc, query, orderBy, limit } from 'firebase/firestore';
import { Plus, ArrowRight, Calendar } from 'lucide-react';
import { Announcement } from '@/lib/types';
import { formatDisplayDate } from './landing-utils';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, HairlineDivider, SpotlightCard } from './MicroMotion';
import { BlurInText, MaskRevealText } from './TypographyEffects';

export type AnnouncementDisplay = {
  id: string;
  title: string;
  content: string;
  authorName: string;
  publishDate: any;
  tag?: string;
};

const DEFAULT_ANNOUNCEMENTS: AnnouncementDisplay[] = [
  {
    id: 'musrenbang',
    title: 'Musyawarah Perencanaan Desa (Musrenbangdes RKPDes)',
    content:
      'Pemerintah Desa Pangawaren mengundang seluruh unsur BPD, RT/RW, dan tokoh masyarakat untuk menetapkan prioritas pembangunan tahun anggaran berjalan bertempat di Pendopo Balai Desa.',
    authorName: 'Sekretariat Desa Pangawaren',
    publishDate: '20 Nov 2026',
    tag: 'MAKLUMAT',
  },
  {
    id: 'blt-dana-desa',
    title: 'Penyaluran Bantuan Langsung Tunai (BLT-DD) Tahap I',
    content:
      'Pemberitahuan kepada keluarga penerima manfaat (KPM) mengenai jadwal pencairan bantuan tunai bertempat di Pendopo Balai Desa Pangawaren dengan membawa KTP & KK asli.',
    authorName: 'Kaur Keuangan Desa',
    publishDate: '18 Nov 2026',
    tag: 'BANSOS',
  },
  {
    id: 'sppt-pbb',
    title: 'Sosialisasi Jatuh Tempo & Pelunasan Pajak PBB-P2',
    content:
      'Pemberitahuan batas akhir pelunasan PBB-P2 desa. Layanan jemput bola pembayaran dibuka setiap akhir pekan melalui kolektor resmi di tiap dusun.',
    authorName: 'Kasi Pemerintahan',
    publishDate: '15 Nov 2026',
    tag: 'PBB-P2',
  },
];

const DEFAULT_ANNOUNCEMENT_BG = '/images/bg-pengumuman-layansari.webp';

export function AnnouncementSection() {
  const firestore = useFirestore();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const bgDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'announcementBg');
  }, [firestore]);
  const { data: bgDoc } = useDoc<{ imageUrl?: string }>(bgDocRef, {
    suppressGlobalError: true,
  });
  const bgImageUrl = bgDoc?.imageUrl?.trim() || DEFAULT_ANNOUNCEMENT_BG;

  const announcementsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'announcements'), orderBy('publishDate', 'desc'), limit(4));
  }, [firestore]);

  const { data: remoteAnnouncements, isLoading: isLoadingAnnouncements } = useCollection<Announcement>(announcementsQuery, {
    suppressGlobalError: true,
  });

  const items: AnnouncementDisplay[] = useMemo(() => {
    const tags = ['MAKLUMAT', 'BANSOS', 'PBB-P2', 'KESEHATAN'];
    if (remoteAnnouncements && remoteAnnouncements.length > 0) {
      return remoteAnnouncements.map((item, idx) => ({
        ...item,
        tag: (item as any).tag || tags[idx % tags.length],
        authorName: item.authorName || 'Pemerintah Desa Pangawaren',
      }));
    }
    return [];
  }, [remoteAnnouncements]);

  if (!isLoadingAnnouncements && items.length === 0) {
    return null;
  }

  return (
    <section
      id="pengumuman-desa"
      data-dark-surface="true"
      aria-label="Pengumuman Resmi Desa Pangawaren"
      className="relative bg-[#0F2147] border-t border-white/[0.08] py-10 sm:py-24 scroll-mt-20 overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <Image
          src={bgImageUrl}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-55 brightness-[0.65] scale-[1.01]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(15, 33, 71, 0.88) 0%, rgba(15, 33, 71, 0.65) 48%, rgba(15, 33, 71, 0.86) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-20"
          style={{ background: 'linear-gradient(180deg, #0F2147 0%, transparent 100%)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-20"
          style={{ background: 'linear-gradient(0deg, #0F2147 0%, transparent 100%)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <HairlineDivider className="mb-12 bg-white/15" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.55, ease: EASE_LUXE }}
            className="lg:col-span-4 space-y-4"
          >
            <EyebrowPill className="bg-[#B4D2EA]/16 border-[#B4D2EA]/40 text-[#DFC9A8]">
              PENGUMUMAN &amp; MAKLUMAT
            </EyebrowPill>
            <h2 className="font-sans font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-[#F5EFE6]">
              <MaskRevealText>Informasi Resmi Desa</MaskRevealText>
            </h2>
            <BlurInText className="text-xs sm:text-sm text-[#D2E4F4] leading-relaxed">
              Edaran resmi, jadwal musyawarah desa, penyaluran bantuan sosial, dan pengumuman penting warga Desa Pangawaren.
            </BlurInText>
            <Link
              href="/pengumuman/"
              className="group valen-link-draw inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#DFC9A8] hover:text-[#F5EFE6] pt-2 transition-colors"
            >
              <span>SEMUA PENGUMUMAN</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <div className="lg:col-span-8 space-y-3">
            {items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_LUXE }}
                >
                  <SpotlightCard
                    className={`rounded-[20px] hover:translate-y-0 overflow-hidden backdrop-blur-md ${
                      isOpen
                        ? 'bg-[#0F2147]/84 border-[#DFC9A8]/55'
                        : 'bg-[#0F2147]/64 border-[#B4D2EA]/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="group w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D2E4F4]">
                          <span data-accent="royal" className="text-[#DFC9A8]">{item.tag || 'MAKLUMAT'}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {typeof item.publishDate === 'string'
                              ? item.publishDate
                              : formatDisplayDate(item.publishDate)}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-semibold text-[#F5EFE6] group-hover:text-[#DFC9A8] transition-colors">
                          {item.title}
                        </h3>
                      </div>

                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                        className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-[#DFC9A8] text-[#0F2147]'
                            : 'bg-white/[0.08] border border-white/15 text-[#F5EFE6] group-hover:border-[#DFC9A8]/50'
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.32, ease: EASE_LUXE }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-7 pb-5 pt-0 border-t border-white/12 space-y-2.5">
                            <p className="pt-4 text-xs sm:text-sm text-[#D2E4F4] leading-relaxed">
                              {item.content}
                            </p>
                            <p data-accent="royal" className="font-mono text-[10px] uppercase tracking-wider text-[#B4D2EA]">
                              Oleh: {item.authorName}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
