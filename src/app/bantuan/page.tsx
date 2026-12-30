'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { doc } from 'firebase/firestore';
import {
  Clock,
  HelpCircle,
  MapPin,
  MessageCircle,
  Search,
  ArrowRight,
} from 'lucide-react';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  DEFAULT_FAQ_BANTUAN_CONFIG,
  FAQ_CONFIG_DOC_ID,
  FaqBantuanConfig,
  FaqCategory,
  PORTAL_SETTINGS_COLLECTION,
} from '@/lib/portal-modules-config';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const FAQ_CAT_LABELS: Record<FaqCategory, string> = {
  surat: 'Layanan Surat',
  kependudukan: 'Kependudukan & Capil',
  pbb: 'PBB-P2',
  umkm: 'UMKM Desa',
  umum: 'Layanan Umum',
};

export default function BantuanPage() {
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'semua' | FaqCategory>('semua');

  const faqRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, FAQ_CONFIG_DOC_ID);
  }, [firestore]);

  const { data: remoteFaq } = useDoc<FaqBantuanConfig>(faqRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const config: FaqBantuanConfig = useMemo(() => {
    if (!remoteFaq) return { ...DEFAULT_FAQ_BANTUAN_CONFIG, items: [] };
    return {
      ...DEFAULT_FAQ_BANTUAN_CONFIG,
      ...remoteFaq,
      items: Array.isArray(remoteFaq.items) ? remoteFaq.items : [],
    };
  }, [remoteFaq]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return config.items.filter((item) => {
      if (activeCategory !== 'semua' && item.kategori !== activeCategory) return false;
      if (!q) return true;
      return (
        item.pertanyaan.toLowerCase().includes(q) ||
        item.jawaban.toLowerCase().includes(q)
      );
    });
  }, [config.items, searchQuery, activeCategory]);

  const waHref = useMemo(() => {
    const digits = (config.kontakWaBantuan || '085111318412').replace(/[^0-9]/g, '');
    const wa = digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('8') ? `62${digits}` : digits;
    return `https://wa.me/${wa}?text=${encodeURIComponent('Halo Pelayanan Desa Pangawaren, saya memerlukan bantuan informasi layanan.')}`;
  }, [config.kontakWaBantuan]);

  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/layanan/card_aduan_aspirasi.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 space-y-6 w-full min-w-0">
          <ValenSubpageHero
            eyebrow="PUSAT BANTUAN & PERTANYAAN UMUM"
            title="FAQ & Bantuan Warga"
            subtitle="Temukan jawaban cepat seputar pengurusan surat online, syarat kependudukan, PBB-P2, UMKM, dan jam layanan Balai Desa Pangawaren."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Kiri: Pencarian + Accordion FAQ */}
            <div className="lg:col-span-8 space-y-4">
              <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-white/15 space-y-3">
                <div className="relative">
                  <Search className="h-4 w-4 text-[#B4D2EA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ketik pertanyaan Anda (misal: biaya surat, syarat pindah, PBB, UMKM)..."
                    className="h-10 pl-10 rounded-xl bg-[#F5EFE6] border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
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
                    Semua ({config.items.length})
                  </button>
                  {(Object.keys(FAQ_CAT_LABELS) as FaqCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer',
                        activeCategory === cat
                          ? 'bg-[#1E40AF] text-[#F6EFE4]'
                          : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                      )}
                    >
                      {FAQ_CAT_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="neu-card-elevated rounded-2xl p-10 text-center border border-[#0F2147]/12 space-y-2">
                  <HelpCircle className="h-8 w-8 text-[#1E40AF] mx-auto" />
                  <p className="text-sm font-bold text-[#0F2147]">Pertanyaan Tidak Ditemukan</p>
                  <p className="text-xs text-[#3B5075]">
                    Silakan hubungi kami langsung melalui WhatsApp Pelayanan atau menu Pengaduan.
                  </p>
                </div>
              ) : (
                <Accordion type="single" collapsible className="space-y-2.5">
                  {filteredItems.map((item) => (
                    <AccordionItem
                      key={item.id}
                      value={item.id}
                      className="neu-card-elevated rounded-2xl px-4 sm:px-5 border border-[#0F2147]/12 overflow-hidden"
                    >
                      <AccordionTrigger className="py-4 hover:no-underline text-left">
                        <div className="space-y-1 pr-3">
                          <Badge
                            variant="outline"
                            className="bg-[#E4EFF8] text-[#1E40AF] border-[#1E40AF]/20 text-[9px] font-mono uppercase"
                          >
                            {FAQ_CAT_LABELS[item.kategori] || item.kategori}
                          </Badge>
                          <p className="text-xs sm:text-sm font-bold text-[#0F2147] leading-snug">
                            {item.pertanyaan}
                          </p>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 pt-1 text-xs sm:text-sm text-[#3B5075] leading-relaxed">
                        {item.jawaban}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>

            {/* Kanan: Kartu Info Layanan & Kontak Cepat */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="neu-card-elevated rounded-2xl p-5 border border-[#1E40AF]/25 space-y-4">
                <h3 className="text-base font-condensed font-black uppercase tracking-wide text-[#0F2147]">
                  Butuh Bantuan Langsung?
                </h3>
                <div className="space-y-2.5 text-xs text-[#3B5075]">
                  <p className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-[#1E40AF] shrink-0 mt-0.5" />
                    <span>{config.jamPelayanan}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#1E40AF] shrink-0 mt-0.5" />
                    <span>{config.alamatKantor}</span>
                  </p>
                </div>
                <div className="space-y-2 pt-1">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat WhatsApp Pelayanan</span>
                  </a>
                  <Link
                    href="/pengaduan"
                    className="w-full h-10 rounded-xl bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 border border-[#0F2147]/15 text-[#0F2147] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Kirim Pengaduan / Aspirasi</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
