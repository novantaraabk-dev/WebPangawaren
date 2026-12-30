'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, doc, orderBy, query } from 'firebase/firestore';
import { Download, ExternalLink, FileText, FolderDown, Search } from 'lucide-react';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  DEFAULT_UNDUHAN_CONFIG,
  PORTAL_SETTINGS_COLLECTION,
  UNDUHAN_CONFIG_DOC_ID,
  UnduhanCategory,
  UnduhanConfig,
  UnduhanItem,
} from '@/lib/portal-modules-config';
import { PelayananDoc } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const CAT_LABELS: Record<UnduhanCategory, string> = {
  regulasi: 'Perdes & Regulasi',
  formulir: 'Formulir & Blanko',
  keuangan: 'APBDes & Laporan',
  brosur: 'Panduan & Brosur',
};

export default function UnduhanPage() {
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'semua' | UnduhanCategory>('semua');

  const unduhanRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, UNDUHAN_CONFIG_DOC_ID);
  }, [firestore]);
  const { data: remoteUnduhan } = useDoc<UnduhanConfig>(unduhanRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const pelayananDocsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'pelayananDocs'), orderBy('createdAt', 'desc'));
  }, [firestore]);
  const { data: pelayananDocs } = useCollection<PelayananDoc>(pelayananDocsQuery, {
    suppressGlobalError: true,
  });

  const allItems: UnduhanItem[] = useMemo(() => {
    const manualItems = Array.isArray(remoteUnduhan?.items) ? remoteUnduhan.items : [];

    const syncedPelayanan: UnduhanItem[] = (pelayananDocs || []).map((d) => ({
      id: `pel-${d.id}`,
      judul: d.title,
      kategori: 'brosur',
      format: 'Google Drive',
      tahun: d.createdAt?.toDate ? String(d.createdAt.toDate().getFullYear()) : '2026',
      deskripsi: `Dokumen resmi layanan desa (${d.category}).`,
      fileUrl: d.fileId ? `https://drive.google.com/file/d/${d.fileId}/view` : '/pelayanan-desa',
    }));

    return [...manualItems, ...syncedPelayanan];
  }, [remoteUnduhan, pelayananDocs]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeCategory !== 'semua' && item.kategori !== activeCategory) return false;
      if (!q) return true;
      return (
        item.judul.toLowerCase().includes(q) ||
        item.deskripsi.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q)
      );
    });
  }, [allItems, searchQuery, activeCategory]);

  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/layanan/card_standar_pelayanan.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 space-y-5 sm:space-y-6 w-full min-w-0">
          <ValenSubpageHero
            eyebrow="ARSIP & DOKUMEN PUBLIK RESMI"
            title="Pusat Unduhan Desa"
            subtitle="Unduh peraturan desa, formulir blanko kependudukan, ringkasan APBDes, dan panduan pelayanan resmi Desa Pangawaren."
          />

          {/* Toolbar Pencarian & Filter */}
          <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="h-4 w-4 text-[#B4D2EA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari dokumen, formulir F-1.01, Perdes..."
                className="h-10 pl-10 rounded-xl bg-[#F5EFE6] border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveCategory('semua')}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer',
                  activeCategory === 'semua'
                    ? 'bg-[#1E40AF] text-[#F6EFE4]'
                    : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                )}
              >
                Semua ({allItems.length})
              </button>
              {(Object.keys(CAT_LABELS) as UnduhanCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer truncate',
                    activeCategory === cat
                      ? 'bg-[#1E40AF] text-[#F6EFE4]'
                      : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                  )}
                >
                  {CAT_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="neu-card-elevated rounded-2xl p-10 text-center border border-[#0F2147]/12 space-y-2">
              <FolderDown className="h-8 w-8 text-[#1E40AF] mx-auto" />
              <p className="text-sm font-bold text-[#0F2147]">Dokumen Tidak Ditemukan</p>
              <p className="text-xs text-[#3B5075]">Coba kata kunci lain atau pilih kategori Semua.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {filteredItems.map((item) => {
                const isExternal = /^https?:\/\//i.test(item.fileUrl);
                return (
                  <div
                    key={item.id}
                    className="neu-card-elevated rounded-2xl p-4 sm:p-5 border border-[#0F2147]/12 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className="bg-[#E4EFF8] text-[#1E40AF] border-[#1E40AF]/20 text-[9.5px] font-mono uppercase"
                        >
                          {CAT_LABELS[item.kategori] || item.kategori}
                        </Badge>
                        <span className="text-[10px] font-mono text-[#3B5075]">
                          {item.format} • {item.tahun}
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="h-9 w-9 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center shrink-0 mt-0.5">
                          <FileText className="h-4 w-4" />
                        </span>
                        <h3 className="text-sm font-bold text-[#0F2147] leading-snug">{item.judul}</h3>
                      </div>
                      <p className="text-xs text-[#3B5075] leading-relaxed">{item.deskripsi}</p>
                    </div>

                    <div className="pt-3 border-t border-[#0F2147]/10 flex justify-end">
                      {isExternal ? (
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-bold text-xs uppercase tracking-wider transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Unduh / Buka</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <Link
                          href={item.fileUrl}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-bold text-xs uppercase tracking-wider transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Buka Layanan</span>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
