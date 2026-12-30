'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import { SubpageAtmosphericBackdrop, SUBPAGE_GLASS_CARD_CLASS } from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { HairlineDivider, SpotlightCard } from '@/components/landing/MicroMotion';
import { MaskRevealText } from '@/components/landing/TypographyEffects';
import { EASE_LUXE, VIEWPORT_ONCE } from '@/components/landing/motion-variants';
import {
  Phone,
  Shield,
  Heart,
  Building2,
  Users,
  Siren,
  Landmark,
  Search,
  MessageCircle,
} from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { ImportantNumbersData, ImportantNumberContact } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type ProcessedContactItem = {
  id?: string;
  label: string;
  number: string;
  icon: React.ElementType;
  category: 'pemerintah' | 'keamanan' | 'kesehatan' | 'wilayah';
};

const defaultRawContacts: ImportantNumberContact[] = [
  { id: '1', label: 'Kepala Desa', number: '082324502378', category: 'pemerintah' },
  { id: '2', label: 'Babinsa', number: '081282148178', category: 'keamanan' },
  { id: '3', label: 'Bhabinkamtibmas', number: '085229658988', category: 'keamanan' },
  { id: '4', label: 'Bidan Desa', number: '081226370112', category: 'kesehatan' },
  { id: '5', label: 'Camat Karangpucung', number: '08122727683', category: 'pemerintah' },
  { id: '6', label: 'Koramil Karangpucung', number: '085229658988', category: 'keamanan' },
  { id: '7', label: 'Polsek Karangpucung', number: '083867770110', category: 'keamanan' },
  { id: '8', label: 'Puskesmas Karangpucung I', number: '082234577980', category: 'kesehatan' },
  { id: '9', label: 'Kadus Tambangan', number: '082138337494', category: 'wilayah' },
  { id: '10', label: 'Kadus Tanjungwangi', number: '085282256678', category: 'wilayah' },
  { id: '11', label: 'Kadus Sindeh', number: '083113339132', category: 'wilayah' },
];

const formatPhoneDisplay = (number: string) => {
  const clean = number.replace(/\s+/g, '');
  if (clean.length === 12) return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8)}`;
  if (clean.length === 11) return `${clean.slice(0, 4)} ${clean.slice(4, 7)} ${clean.slice(7)}`;
  if (clean.length === 13) return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8)}`;
  return number;
};

const toWaUrl = (number: string, label: string) => {
  const digits = number.replace(/[^0-9]/g, '');
  const wa = digits.startsWith('0') ? `62${digits.slice(1)}` : digits.startsWith('8') ? `62${digits}` : digits;
  const msg = encodeURIComponent(`Halo ${label} Desa Pangawaren, saya membutuhkan bantuan/informasi.`);
  return `https://wa.me/${wa}?text=${msg}`;
};

const categoryLabels: Record<string, { label: string; shortLabel: string; icon: React.ElementType }> = {
  pemerintah: { label: 'Pemerintahan', shortLabel: 'Pemerintah', icon: Landmark },
  keamanan: { label: 'Keamanan & Ketertiban', shortLabel: 'Keamanan', icon: Shield },
  kesehatan: { label: 'Kesehatan & Medis', shortLabel: 'Kesehatan', icon: Heart },
  wilayah: { label: 'Kepala Dusun (Kadus)', shortLabel: 'Kadus', icon: Users },
};

export default function NomorPentingPage() {
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('semua');

  const numbersRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'importantNumbers');
  }, [firestore]);

  const { data: numbersData, isLoading } = useDoc<ImportantNumbersData>(numbersRef);

  const contactsList: ImportantNumberContact[] = useMemo(() => {
    return Array.isArray(numbersData?.contacts) ? numbersData.contacts : [];
  }, [numbersData]);

  const servicePhoneNumber = numbersData?.servicePhoneNumber || '085111318412';

  const processedContacts: ProcessedContactItem[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contactsList
      .map((item) => {
        const cat = item.category || 'pemerintah';
        let icon = categoryLabels[cat]?.icon || Landmark;
        if (item.label.toLowerCase().includes('polsek')) icon = Siren;
        if (item.label.toLowerCase().includes('camat')) icon = Building2;
        return { id: item.id, label: item.label, number: item.number, icon, category: cat };
      })
      .filter((item) => {
        if (activeCategory !== 'semua' && item.category !== activeCategory) return false;
        if (!q) return true;
        return (
          item.label.toLowerCase().includes(q) ||
          item.number.replace(/\s+/g, '').includes(q)
        );
      });
  }, [contactsList, searchQuery, activeCategory]);

  const groupedContacts = useMemo(() => {
    return processedContacts.reduce(
      (acc, contact) => {
        if (!acc[contact.category]) acc[contact.category] = [];
        acc[contact.category].push(contact);
        return acc;
      },
      {} as Record<string, ProcessedContactItem[]>
    );
  }, [processedContacts]);

  const categoryOrder = ['pemerintah', 'keamanan', 'kesehatan', 'wilayah'];

  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/profil/bg-rawan-bencana.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 space-y-5 sm:space-y-6">
          <ValenSubpageHero
            eyebrow="LAYANAN SIAGA CEPAT • 24 JAM"
            title="Daftar Nomor Penting"
            subtitle="Kontak darurat dan layanan cepat pemerintah desa, keamanan, kepala dusun, serta fasilitas kesehatan di Desa Pangawaren."
          />

          {/* Search & Filter Kategori */}
          <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-white/15 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 md:max-w-md">
                <Search className="h-4 w-4 text-[#B4D2EA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kontak (Bidan, Babinsa, Kadus, Polsek)..."
                  className="h-10 pl-10 pr-8 rounded-xl bg-[#F5EFE6] border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-white/10 text-xs text-white flex items-center justify-center cursor-pointer"
                  >
                    &times;
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveCategory('semua')}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer',
                    activeCategory === 'semua'
                      ? 'bg-[#1E40AF] text-[#F6EFE4]'
                      : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/10 hover:bg-[#B4D2EA]/60'
                  )}
                >
                  Semua
                </button>
                {categoryOrder.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCategory(key)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer truncate',
                      activeCategory === key
                        ? 'bg-[#1E40AF] text-[#F6EFE4]'
                        : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/10 hover:bg-[#B4D2EA]/60'
                    )}
                  >
                    {categoryLabels[key].shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-8 w-48 rounded-full bg-white/10" />
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 rounded-[22px] bg-white/10" />
                ))}
              </div>
            </div>
          ) : processedContacts.length === 0 ? (
            <div className="neu-card-elevated rounded-2xl p-10 text-center border border-white/15 space-y-2">
              <Phone className="h-8 w-8 text-[#DFC9A8] mx-auto" />
              <p className="text-sm font-bold text-[#F6EFE4]">Kontak Tidak Ditemukan</p>
              <p className="text-xs text-[#D2E4F4]">
                Coba gunakan kata kunci lain atau pilih kategori Semua.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {categoryOrder.map((catKey) => {
                const catInfo = categoryLabels[catKey];
                const catContacts = groupedContacts[catKey];
                if (!catContacts || catContacts.length === 0) return null;

                return (
                  <section key={catKey} className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="h-9 w-9 rounded-xl bg-[#DFC9A8]/12 border border-[#DFC9A8]/35 text-[#DFC9A8] flex items-center justify-center shrink-0">
                        <catInfo.icon className="h-4 w-4" />
                      </span>
                      <h2 className="font-sans font-semibold text-lg sm:text-xl text-[#F6EFE4] tracking-tight">
                        <MaskRevealText>{catInfo.label}</MaskRevealText>
                      </h2>
                      <HairlineDivider className="flex-1" />
                    </div>

                    <div className="grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                      {catContacts.map((contact, idx) => (
                        <motion.div
                          key={contact.id || idx}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={VIEWPORT_ONCE}
                          transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.2), ease: EASE_LUXE }}
                        >
                          <SpotlightCard className="rounded-2xl bg-[#162C5B]/80 border-white/12 p-4 sm:p-5">
                            <div className="flex items-start gap-3.5">
                              <span className="h-11 w-11 rounded-xl bg-[#DFC9A8]/12 border border-[#DFC9A8]/30 text-[#DFC9A8] flex items-center justify-center shrink-0">
                                <contact.icon className="h-5 w-5" />
                              </span>
                              <div className="min-w-0 flex-1 space-y-2">
                                <div>
                                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D2E4F4] truncate">
                                    {contact.label}
                                  </p>
                                  <p className="font-mono font-bold text-base sm:text-lg tabular-nums text-[#F6EFE4] truncate">
                                    {formatPhoneDisplay(contact.number)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <a
                                    href={`tel:${contact.number.replace(/\s+/g, '')}`}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-mono text-[10px] font-bold uppercase tracking-wider transition-colors"
                                  >
                                    <Phone className="h-3 w-3" />
                                    <span>Telepon</span>
                                  </a>
                                  <a
                                    href={toWaUrl(contact.number, contact.label)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 border border-[#1E40AF]/25 text-[#1E40AF] font-mono text-[10px] font-bold uppercase tracking-wider transition-colors"
                                  >
                                    <MessageCircle className="h-3 w-3" />
                                    <span>WhatsApp</span>
                                  </a>
                                </div>
                              </div>
                            </div>
                          </SpotlightCard>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* Framed Royal Blue Contrast Emergency CTA Banner */}
          <div className="pt-4">
            <div data-dark-surface="true" data-valen-dark="true" className="rounded-[26px] border border-[#B4D2EA]/30 bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] p-6 sm:p-10 text-center shadow-[0_24px_60px_rgba(15,33,71,0.22)]">
              <div className="space-y-4 max-w-2xl mx-auto">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#DFC9A8]/15 border border-[#DFC9A8]/40 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#DFC9A8]">
                  <Phone className="h-3.5 w-3.5" />
                  <span>PUSAT INFORMASI &amp; PELAYANAN</span>
                </span>
                <h3 className="font-sans font-bold text-xl sm:text-3xl text-[#F6EFE4] tracking-[-0.02em]">
                  Nomor Pelayanan Desa Pangawaren
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={`tel:${servicePhoneNumber.replace(/\s+/g, '')}`}
                    data-light-btn="true"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F5EFE6] hover:bg-[#1E40AF] text-[#0F2147] hover:text-[#F5EFE6] font-mono font-bold text-lg sm:text-2xl tabular-nums transition-all"
                  >
                    <Phone className="h-5 w-5" />
                    <span>{formatPhoneDisplay(servicePhoneNumber)}</span>
                  </a>
                  <a
                    href={toWaUrl(servicePhoneNumber, 'Pelayanan Desa')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#DFC9A8] hover:bg-[#EFE0C8] text-[#0F2147] font-mono font-bold text-xs sm:text-sm uppercase tracking-wider transition-all"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat WhatsApp</span>
                  </a>
                </div>
                <p className="text-xs sm:text-sm text-[#D2E4F4] max-w-md mx-auto leading-relaxed">
                  Hubungi nomor di atas untuk informasi bantuan, darurat lingkungan, dan konsultasi administrasi Desa Pangawaren.
                </p>
              </div>
            </div>
          </div>
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
