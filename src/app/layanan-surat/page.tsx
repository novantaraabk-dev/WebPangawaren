'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { FileText, Ticket } from 'lucide-react';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import { SubpageAtmosphericBackdrop, SUBPAGE_GLASS_CARD_CLASS } from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { LetterService } from '@/app/(main)/layanan-surat/_components/letter-service';
import { TrackTicket } from '@/app/(main)/layanan-surat/_components/track-ticket';
import { cn } from '@/lib/utils';

type LayananTab = 'layanan' | 'cek-tiket';

function LayananSuratContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<LayananTab>(() =>
    tabParam === 'cek-tiket' || tabParam === 'tiket' ? 'cek-tiket' : 'layanan'
  );

  useEffect(() => {
    if (tabParam === 'cek-tiket' || tabParam === 'tiket') {
      setActiveTab('cek-tiket');
    } else if (tabParam === 'layanan') {
      setActiveTab('layanan');
    }
  }, [tabParam]);

  const handleTabChange = (nextTab: LayananTab) => {
    setActiveTab(nextTab);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', nextTab);
      router.replace(url.pathname + url.search, { scroll: false });
    }
  };

  return (
    <div className="valen-subpage relative flex flex-col min-h-screen bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/layanan/card_surat_mandiri.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3 sm:px-8 lg:px-12 w-full min-w-0">
          <ValenSubpageHero
            eyebrow="ADMINISTRASI DIGITAL DESA • GRATIS RP 0"
            title="Layanan Surat Mandiri"
            subtitle="Ajukan berbagai jenis surat keterangan resmi Desa Pangawaren secara daring 24 jam dan lacak progres penerbitannya secara transparan."
          />

          <div className="space-y-4 sm:space-y-6 w-full min-w-0">
            {/* ── 2-Tab Sub-Menu Switcher (Sejajar Tepi Kiri Hero & Toolbar • Anti-Slop Equal Edges) ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Sub Menu Layanan Surat"
                className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#FCF9F4] border border-[#0F2147]/12 shadow-sm w-full sm:w-auto sm:min-w-[400px]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'layanan'}
                  data-state={activeTab === 'layanan' ? 'active' : 'inactive'}
                  onClick={() => handleTabChange('layanan')}
                  className={cn(
                    'flex items-center justify-center gap-2 h-10 sm:h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-condensed font-black uppercase tracking-wider transition-all cursor-pointer select-none active:scale-[0.98]',
                    activeTab === 'layanan'
                      ? 'bg-[#1E40AF] text-[#F6EFE4] shadow-md'
                      : 'text-[#3B5075] hover:text-[#0F2147] hover:bg-[#E4EFF8]'
                  )}
                >
                  <FileText
                    className={cn(
                      'h-4 w-4 shrink-0',
                      activeTab === 'layanan' ? 'text-[#F6EFE4]' : 'text-[#1E40AF]'
                    )}
                  />
                  <span className="truncate">Pilih Layanan Surat</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'cek-tiket'}
                  data-state={activeTab === 'cek-tiket' ? 'active' : 'inactive'}
                  onClick={() => handleTabChange('cek-tiket')}
                  className={cn(
                    'flex items-center justify-center gap-2 h-10 sm:h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-condensed font-black uppercase tracking-wider transition-all cursor-pointer select-none active:scale-[0.98]',
                    activeTab === 'cek-tiket'
                      ? 'bg-[#1E40AF] text-[#F6EFE4] shadow-md'
                      : 'text-[#3B5075] hover:text-[#0F2147] hover:bg-[#E4EFF8]'
                  )}
                >
                  <Ticket
                    className={cn(
                      'h-4 w-4 shrink-0',
                      activeTab === 'cek-tiket' ? 'text-[#F6EFE4]' : 'text-[#1E40AF]'
                    )}
                  />
                  <span className="truncate">Cek Tiket</span>
                </button>
              </div>
            </div>

            {/* ── Konten Tab Aktif ── */}
            {activeTab === 'layanan' ? (
              <div className="animate-in fade-in duration-300">
                <LetterService />
              </div>
            ) : (
              <div className="animate-in fade-in duration-300">
                <TrackTicket />
              </div>
            )}
          </div>
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}

export default function LayananSuratPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5EFE6] flex items-center justify-center">
          <div className="h-9 w-9 rounded-full border-2 border-[#DFC9A8] border-t-transparent animate-spin" />
        </div>
      }
    >
      <LayananSuratContent />
    </Suspense>
  );
}
