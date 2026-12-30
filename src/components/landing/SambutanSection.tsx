'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useMemoFirebase, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useVillageIdentity } from '@/lib/village-identity';
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  FileCheck2,
  MapPin,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill } from './MicroMotion';
import { HighlighterWipeText, TrackingBlurText } from './TypographyEffects';

const COMMITMENT_PILLARS = [
  { icon: ShieldCheck, label: 'Tata Kelola Bersih' },
  { icon: FileCheck2, label: 'Layanan Surat 24 Jam' },
  { icon: Building2, label: 'Keterbukaan Data' },
] as const;

export function SambutanSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const [photoResolved, setPhotoResolved] = useState(false);

  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profileData, isLoading: isProfileLoading } = useDoc<{
    kadesPhotoUrl?: string;
    imageUrl?: string;
    description?: string;
  }>(profileRef, { realtime: true, cacheTtl: 0, suppressGlobalError: true });

  const remotePhotoUrl =
    profileData?.kadesPhotoUrl?.trim() || profileData?.imageUrl?.trim() || '';

  useEffect(() => {
    if (remotePhotoUrl) {
      setPhotoResolved(true);
      return;
    }
    if (!isProfileLoading) {
      const timer = setTimeout(() => setPhotoResolved(true), 800);
      return () => clearTimeout(timer);
    }
  }, [remotePhotoUrl, isProfileLoading]);

  const kadesPhoto =
    remotePhotoUrl &&
      remotePhotoUrl.includes('res.cloudinary.com') &&
      !remotePhotoUrl.includes('/f_auto')
      ? remotePhotoUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_640/')
      : remotePhotoUrl;

  const fullRole = `Kepala ${identity.sebutanDesa} ${identity.namaDesa}`;
  const isGenericName =
    (identity.namaKepalaDesa || '').trim().toLowerCase() === fullRole.trim().toLowerCase();
  const leaderEyebrow = isGenericName
    ? `PEMERINTAH ${identity.sebutanDesa.toUpperCase()} ${identity.namaDesa.toUpperCase()}`
    : `KEPALA ${identity.sebutanDesa.toUpperCase()} ${identity.namaDesa.toUpperCase()}`;

  const welcomeText = profileData?.description
    ? profileData.description.slice(0, 340) + (profileData.description.length > 340 ? '…' : '')
    : `Selamat datang di portal resmi Pemerintah ${identity.sebutanDesa} ${identity.namaDesa}, Kecamatan ${identity.namaKecamatan}, Kabupaten ${identity.namaKabupaten}. Kami berkomitmen menghadirkan tata kelola pemerintahan yang bersih, mudah diakses, dan berpihak pada kemajuan warga.`;

  return (
    <section
      id="sambutan-desa"
      aria-label="Sambutan Kepala Desa Pangawaren"
      className="bg-[#EFE7DA] dark:bg-[#0F2147] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-12 sm:py-20 lg:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.65, ease: EASE_LUXE }}
          className="grid grid-cols-1 lg:grid-cols-12 rounded-[26px] sm:rounded-[30px] overflow-hidden border border-[#0F2147]/12 dark:border-[#B4D2EA]/18 shadow-[0_24px_60px_-28px_rgba(15,33,71,0.24)]"
        >
          {/* ─── LEFT EXECUTIVE PANEL (Deep Royal Navy #0F2147) ─── */}
          <div
            data-dark-surface="true"
            data-sambutan-panel="navy"
            className="lg:col-span-5 relative bg-[#0F2147] text-[#F5EFE6] p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(180, 210, 234, 0.18) 0%, transparent 70%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #F5EFE6 1px, transparent 1px), linear-gradient(to bottom, #F5EFE6 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />

            {/* Mobile Compact Profile Header (< lg) */}
            <div className="relative z-10 lg:hidden flex items-center gap-4">
              <div className="relative h-24 w-20 rounded-2xl overflow-hidden bg-[#162C5B] border border-[#B4D2EA]/25 shrink-0 shadow-md flex items-center justify-center">
                {kadesPhoto ? (
                  <Image
                    src={kadesPhoto}
                    alt={identity.namaKepalaDesa || fullRole}
                    fill
                    sizes="88px"
                    className="object-cover object-top"
                  />
                ) : photoResolved ? (
                  <UserCircle2 className="h-12 w-12 text-[#B4D2EA]/55" />
                ) : (
                  <div className="absolute inset-0 bg-[#162C5B] animate-pulse" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2147]/55 via-transparent to-[#0F2147]/15" />
              </div>
              <div className="min-w-0 space-y-1">
                <p
                  data-accent="royal"
                  className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#DFC9A8]"
                >
                  {leaderEyebrow}
                </p>
                <p className="font-display text-xl font-semibold text-[#F5EFE6] leading-tight">
                  {identity.namaKepalaDesa}
                </p>
                <p className="inline-flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-[0.14em] text-[#D2E4F4]">
                  <Calendar className="h-3 w-3 text-[#DFC9A8] shrink-0" />
                  <span>{identity.periodeKepalaDesa && identity.periodeKepalaDesa !== '-' ? identity.periodeKepalaDesa : 'Periode Berjalan'}</span>
                </p>
              </div>
            </div>

            {/* Desktop Full Portrait Frame + Identity Below Photo (lg+) */}
            <div className="relative z-10 hidden lg:flex flex-col gap-5">
              <div className="group relative aspect-[4/4.4] max-h-[370px] w-full rounded-[20px] overflow-hidden border border-[#B4D2EA]/25 bg-[#162C5B] shadow-lg flex items-center justify-center">
                {kadesPhoto ? (
                  <Image
                    src={kadesPhoto}
                    alt={identity.namaKepalaDesa || fullRole}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : photoResolved ? (
                  <UserCircle2 className="h-24 w-24 text-[#B4D2EA]/40" />
                ) : (
                  <div className="absolute inset-0 bg-[#162C5B] animate-pulse" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2147]/75 via-transparent to-[#0F2147]/15" />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ boxShadow: 'inset 0 0 36px rgba(15, 33, 71, 0.45)' }}
                />
              </div>

              <div className="space-y-1.5 px-1">
                <p
                  data-accent="royal"
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC9A8]"
                >
                  {leaderEyebrow}
                </p>
                <h3 className="font-display text-2xl sm:text-[26px] font-semibold leading-tight text-[#F5EFE6]">
                  {identity.namaKepalaDesa}
                </h3>
                <p className="inline-flex items-center gap-1.5 pt-0.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#D2E4F4]">
                  <Calendar className="h-3.5 w-3.5 text-[#DFC9A8] shrink-0" />
                  <span>{identity.periodeKepalaDesa && identity.periodeKepalaDesa !== '-' ? identity.periodeKepalaDesa : 'Periode Berjalan'}</span>
                </p>
              </div>
            </div>

            {/* Bottom Location & Village Code Hairline Footer */}
            <div className="relative z-10 pt-4 border-t border-white/12 flex items-center justify-between gap-3 text-xs text-[#D2E4F4]">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="h-4 w-4 text-[#DFC9A8] shrink-0" data-accent="royal" />
                <span className="truncate">
                  {identity.alamatSingkatDesa || 'Balai Desa Pangawaren, Karangpucung'}
                </span>
              </div>
              <span
                data-sambutan-badge="code"
                className="font-mono text-[10px] font-medium px-2.5 py-1 rounded-full shrink-0"
              >
                {identity.kodeDesa || '33.01.12.2002'}
              </span>
            </div>
          </div>

          {/* ─── RIGHT EDITORIAL PANEL (Warm Cream #FCF9F4) ─── */}
          <div
            data-sambutan-panel="cream"
            className="lg:col-span-7 bg-[#FCF9F4] dark:bg-[#162C5B] p-6 sm:p-9 lg:p-11 flex flex-col justify-between gap-6"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <EyebrowPill>SAMBUTAN PEMERINTAHAN DESA</EyebrowPill>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4EFF8] dark:bg-white/[0.08] border border-[#1E40AF]/20 dark:border-white/12 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0F2147] dark:text-[#F5EFE6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1E40AF] dark:bg-[#B4D2EA]" />
                  <span>Karangpucung • Cilacap</span>
                </span>
              </div>

              <h2 className="font-sans font-bold text-2xl sm:text-4xl lg:text-[40px] leading-[1.28] tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6]">
                <span>Membangun Desa yang</span>{' '}
                <br className="hidden sm:inline" />
                <HighlighterWipeText
                  delay={0.22}
                  className="pb-[0.18em] px-2 -mx-2"
                  highlightClassName="bg-[#E4EFF8] dark:bg-[#B4D2EA]/18 border-b-[2.5px] border-[#1E40AF] dark:border-[#DFC9A8] -bottom-[2px] top-[0.06em]"
                >
                  Transparan, Modern &amp; Melayani
                </HighlighterWipeText>
              </h2>

              <blockquote className="relative border-l-[3px] border-[#1E40AF] dark:border-[#DFC9A8] pl-4 sm:pl-5 py-0.5">
                <TrackingBlurText className="text-sm sm:text-[15px] text-[#3B5075] dark:text-[#D2E4F4] leading-[1.75] max-w-2xl">
                  {welcomeText}
                </TrackingBlurText>
              </blockquote>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {COMMITMENT_PILLARS.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-[#0F2147]/10 dark:border-white/10 bg-[#F5EFE6]/85 dark:bg-white/[0.04] px-3.5 py-2.5 flex items-center gap-2.5"
                  >
                    <Icon className="h-4 w-4 text-[#1E40AF] dark:text-[#DFC9A8] shrink-0" />
                    <span className="text-xs font-semibold text-[#0F2147] dark:text-[#F5EFE6] leading-snug">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[#0F2147]/10 dark:border-white/10 space-y-4">
              <div className="flex items-center gap-2.5 text-xs sm:text-[13px] text-[#3B5075] dark:text-[#D2E4F4]">
                <span className="h-7 w-7 rounded-lg bg-[#E4EFF8] dark:bg-[#B4D2EA]/16 text-[#1E40AF] dark:text-[#DFC9A8] flex items-center justify-center shrink-0">
                  <Clock className="h-3.5 w-3.5" />
                </span>
                <span>
                  Jam Layanan Balai Desa:{' '}
                  <strong className="text-[#0F2147] dark:text-[#F5EFE6] font-semibold">
                    {identity.jamLayanan}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3">
                <Link
                  href="/profil-desa/"
                  data-sambutan-cta="primary"
                  className="group inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-6 rounded-full bg-[#0F2147] hover:bg-[#1E40AF] text-[#F5EFE6] font-semibold text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] shadow-sm transition-all active:scale-[0.98]"
                >
                  <span>Profil Desa</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/tata-kelola-desa/"
                  data-sambutan-cta="secondary"
                  className="inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-6 rounded-full border border-[#0F2147]/28 dark:border-[#B4D2EA]/35 bg-transparent text-[#0F2147] dark:text-[#F5EFE6] hover:border-[#1E40AF] hover:text-[#1E40AF] hover:bg-[#E4EFF8] dark:hover:bg-white/[0.08] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] transition-all active:scale-[0.98]"
                >
                  <span>Tata Kelola</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
