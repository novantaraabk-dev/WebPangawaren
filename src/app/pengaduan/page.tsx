'use client';

import React from 'react';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import { SubpageAtmosphericBackdrop, SUBPAGE_GLASS_CARD_CLASS } from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { ComplaintSystem } from '@/app/(main)/pengaduan/_components/complaint-system';

export default function PengaduanPage() {
  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/layanan/card_aduan_aspirasi.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-28 sm:pt-32 pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
          <ValenSubpageHero
            eyebrow="KANAL ASPIRASI & PENGADUAN WARGA"
            title="Pengaduan Warga"
            subtitle="Sampaikan aspirasi, keluhan layanan, dan masukan pembangunan Anda secara langsung untuk transparansi dan kemajuan Desa Pangawaren."
          />

          <ComplaintSystem />
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
