'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { doc } from 'firebase/firestore';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageCircle,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { PbbSearchSection } from '@/components/landing/PbbSearchSection';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { PbbSettings } from '@/lib/types';
import { Button } from '@/components/ui/button';

export default function CekPbbPage() {
  const firestore = useFirestore();

  const pbbRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'pbbSettings');
  }, [firestore]);

  const { data: pbbSettings } = useDoc<PbbSettings>(pbbRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const waContact = pbbSettings?.contactWhatsApp || '0851-1131-8412';
  const waHref = useMemo(() => {
    const clean = waContact.replace(/[^0-9]/g, '');
    const waNum = clean.startsWith('0') ? `62${clean.slice(1)}` : clean.startsWith('8') ? `62${clean}` : clean;
    const msg = encodeURIComponent(
      'Halo Petugas PBB-P2 Desa Pangawaren, saya ingin menanyakan informasi pembayaran atau SPPT PBB-P2.'
    );
    return `https://wa.me/${waNum}?text=${msg}`;
  }, [waContact]);

  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/layanan/card_pajak_pbb.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 space-y-6 sm:space-y-8 w-full min-w-0">
          <ValenSubpageHero
            eyebrow="TRANSPARANSI PAJAK BUMI & BANGUNAN"
            title="Cek Tagihan PBB-P2 Desa"
            subtitle="Periksa status pembayaran dan nominal SPPT PBB-P2 Desa Pangawaren secara mandiri menggunakan Nomor Objek Pajak (NOP) atau Nama Wajib Pajak."
          />

          {/* Mesin Pencarian PBB-P2 Utama */}
          <PbbSearchSection />

          {/* Panduan Pembayaran & Kontak Petugas PBB */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
            <div className="neu-card-elevated rounded-2xl p-5 border border-[#0F2147]/12 space-y-2.5">
              <span className="h-10 w-10 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center">
                <Receipt className="h-5 w-5" />
              </span>
              <h3 className="text-sm sm:text-base font-condensed font-black uppercase tracking-wide text-[#0F2147]">
                1. Cek NOP / Nama Wajib Pajak
              </h3>
              <p className="text-xs text-[#3B5075] leading-relaxed">
                Masukkan 18 digit NOP sesuai lembar SPPT atau ketik nama wajib pajak untuk melihat status lunas dan besaran pajak tahun berjalan.
              </p>
            </div>

            <div className="neu-card-elevated rounded-2xl p-5 border border-[#0F2147]/12 space-y-2.5">
              <span className="h-10 w-10 rounded-xl bg-[#EFE7DA] border border-[#DFC9A8] text-[#0F2147] flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <h3 className="text-sm sm:text-base font-condensed font-black uppercase tracking-wide text-[#0F2147]">
                2. Cara Pembayaran Resmi
              </h3>
              <p className="text-xs text-[#3B5075] leading-relaxed">
                Pembayaran dapat dilakukan melalui Petugas Penarik PBB Dusun (Kadus/RT), loket Balai Desa Pangawaren, Bank Jateng, atau kanal QRIS/Minimarket resmi.
              </p>
            </div>

            <div className="neu-card-elevated rounded-2xl p-5 border border-[#1E40AF]/25 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="h-10 w-10 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center">
                  <Calendar className="h-5 w-5" />
                </span>
                <h3 className="text-sm sm:text-base font-condensed font-black uppercase tracking-wide text-[#0F2147]">
                  3. Bantuan &amp; Konfirmasi SPPT
                </h3>
                <p className="text-xs text-[#3B5075] leading-relaxed">
                  Terdapat perbedaan luas tanah, mutasi nama, atau SPPT belum diterima? Hubungi Koordinator PBB Desa Pangawaren.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button size="sm" className="w-full h-9 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-bold text-xs gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WA Petugas PBB</span>
                  </Button>
                </a>
                <Link href="/bantuan">
                  <Button size="sm" variant="outline" className="h-9 rounded-xl border-[#0F2147]/20 bg-[#F5EFE6] hover:bg-[#E4EFF8] text-[#0F2147] font-bold text-xs gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>FAQ</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <div className="neu-card-elevated rounded-2xl p-4 sm:p-5 border border-[#0F2147]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-[#1E40AF] shrink-0" />
              <p className="text-xs text-[#3B5075]">
                Data PBB-P2 disinkronkan langsung dari register resmi Pemerintah Desa Pangawaren &amp; BPPKAD Kabupaten Cilacap.
              </p>
            </div>
            <Link href="/nomor-penting" className="shrink-0">
              <Button size="sm" variant="outline" className="h-9 rounded-xl border-[#0F2147]/20 bg-[#F5EFE6] hover:bg-[#E4EFF8] text-[#0F2147] text-xs font-bold gap-1.5">
                <span>Kontak Kadus / Penarik</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
