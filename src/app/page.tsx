'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Header } from '@/components/landing/Header';
import { HeroSection } from '@/components/landing/HeroSection';
import { FloatingBackToHero } from '@/components/landing/FloatingBackToHero';
import {
  ServicesPhilosophySection,
  ServicesShowcaseSection,
} from '@/components/landing/ServicesSection';
import { EditorialMarquee } from '@/components/landing/TypographyEffects';
import {
  AgendaSkeleton,
  AnnouncementSkeleton,
  CitizenHubSkeleton,
  DesaWisataSkeleton,
  FooterSkeleton,
  KenaliKamiSkeleton,
  NewsBentoSkeleton,
  PbbSearchSkeleton,
  SambutanSkeleton,
  StatisticsSkeleton,
  UmkmGridSkeleton,
} from '@/components/landing/LandingSkeletons';
import { UmkmSection } from '@/components/landing/UmkmSection';
import { KenaliKamiSection } from '@/components/landing/KenaliKamiSection';
import { VideoProfilSection } from '@/components/landing/VideoProfilSection';
import { PotensiDesaSection } from '@/components/landing/PotensiDesaSection';
import { PbbSearchSection } from '@/components/landing/PbbSearchSection';
import { NewsSection } from '@/components/landing/NewsSection';
import { SambutanSection } from '@/components/landing/SambutanSection';
import { StatisticsSection } from '@/components/landing/StatisticsSection';
import { AgendaSection } from '@/components/landing/AgendaSection';
import { AnnouncementSection } from '@/components/landing/AnnouncementSection';
import { CitizenHubSection } from '@/components/landing/CitizenHubSection';
import { Footer } from '@/components/landing/Footer';

function DeferredSection({
  id,
  fallback,
  children,
}: {
  id: string;
  fallback: React.ReactNode;
  children: React.ReactNode;
}) {
  const [shouldRender, setShouldRender] = useState(false);
  const holderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (shouldRender) return;

    if (typeof window !== 'undefined' && window.location.hash === `#${id}`) {
      setShouldRender(true);
      return;
    }

    const el = holderRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: '640px 0px' }
    );

    observer.observe(el);

    const onHashChange = () => {
      if (window.location.hash === `#${id}`) {
        setShouldRender(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [id, shouldRender]);

  if (shouldRender) {
    return <>{children}</>;
  }

  return (
    <div id={id} ref={holderRef} className="w-full scroll-mt-24">
      {fallback}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="landing-valen relative flex min-h-screen w-full min-w-full max-w-full flex-col bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] overflow-x-clip">
      <Header />

      <main className="relative w-full">
        {/* 1. Hero Section — Dipertahankan tanpa perubahan */}
        <HeroSection />

        {/* 1.5. Ambient Editorial Marquee Strip */}
        <EditorialMarquee
          items={[
            'LAYANAN SURAT DIGITAL 24 JAM',
            'PROFIL DESA PANGAWAREN',
            'POTENSI DESA PANGAWAREN',
            'DATA DESA TERPADU',
            'TRANSPARANSI APBDES',
            'KECAMATAN KARANGPUCUNG • CILACAP',
          ]}
        />

        {/* 2. Filosofi Pelayanan Desa (3-Column Spotlight Philosophy Cards) */}
        <ServicesPhilosophySection />

        {/* 3. Sambutan Pemerintahan Desa (Bento Executive Split Card) */}
        <DeferredSection id="sambutan-desa" fallback={<SambutanSkeleton />}>
          <SambutanSection />
        </DeferredSection>

        {/* 4. Interactive 5-Plate Full-Bleed Stage Switcher */}
        <ServicesShowcaseSection />

        {/* 4.5. Kenali Kami — Perangkat Desa */}
        <DeferredSection id="kenali-kami" fallback={<KenaliKamiSkeleton />}>
          <KenaliKamiSection />
        </DeferredSection>

        {/* 5. Kabar Desa — Asymmetric Editorial Bento Grid */}
        <DeferredSection id="berita-desa" fallback={<NewsBentoSkeleton />}>
          <NewsSection />
        </DeferredSection>

        {/* 5.5. Video Profil Resmi Desa Pangawaren */}
        <DeferredSection id="video-profil-desa" fallback={<DesaWisataSkeleton />}>
          <VideoProfilSection />
        </DeferredSection>

        {/* 6. Potensi Desa Pangawaren */}
        <DeferredSection id="potensi-desa" fallback={<DesaWisataSkeleton />}>
          <PotensiDesaSection />
        </DeferredSection>

        {/* 6.5. Cek Pajak PBB-P2 Online */}
        <DeferredSection id="pbb-section" fallback={<PbbSearchSkeleton />}>
          <PbbSearchSection />
        </DeferredSection>

        {/* 7. Alur Pelayanan Terpadu (Empat Tahap) + Agenda Kegiatan */}
        <DeferredSection id="agenda-desa-section" fallback={<AgendaSkeleton />}>
          <AgendaSection />
        </DeferredSection>

        {/* 8. Statistik Demografi & Wilayah */}
        <DeferredSection id="statistik-desa" fallback={<StatisticsSkeleton />}>
          <StatisticsSection />
        </DeferredSection>

        {/* 8.5. Pengumuman & Maklumat Resmi Desa */}
        <DeferredSection id="pengumuman-desa" fallback={<AnnouncementSkeleton />}>
          <AnnouncementSection />
        </DeferredSection>

        {/* 9. Etalase UMKM & Produk Unggulan Warga */}
        <DeferredSection id="umkm-desa" fallback={<UmkmGridSkeleton />}>
          <UmkmSection />
        </DeferredSection>

        {/* 10. Pusat Aspirasi & Kontak Siaga Warga */}
        <DeferredSection id="hub-warga" fallback={<CitizenHubSkeleton />}>
          <CitizenHubSection />
        </DeferredSection>
      </main>

      {/* Framed Deep Royal Navy Footer with Rising Wordmark */}
      <DeferredSection id="footer-desa" fallback={<FooterSkeleton />}>
        <Footer />
      </DeferredSection>

      {/* Tombol Melayang Logo Kembali ke Hero */}
      <FloatingBackToHero />
    </div>
  );
}
