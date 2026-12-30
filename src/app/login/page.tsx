'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Landmark,
  Clock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Logo } from '@/components/logo';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { EyebrowPill, SpotlightCard } from '@/components/landing/MicroMotion';
import {
  MaskRevealText,
  ScrambleDecodeText,
  StrokeFillText,
  TrackingBlurText,
} from '@/components/landing/TypographyEffects';
import { EASE_LUXE } from '@/components/landing/motion-variants';
import { MobileFloatingTabBar } from '@/components/landing/MobileFloatingTabBar';
import { useVillageIdentity } from '@/lib/village-identity';

export default function LoginGatewayPage() {
  const { identity } = useVillageIdentity();

  const portals = [
    {
      title: 'Admin Website',
      subtitle: 'Portal Publik, Berita, Desa Wisata, Layanan Surat & Manajemen Akun',
      href: '/admin/login',
      badge: 'SAPPHIRE • ADMIN WEB',
      shortBadge: 'ADMIN WEB',
      icon: Globe,
      cardClass: 'bg-[#FCF9F4] border-[#0284C7]/25 hover:border-[#0284C7]/70 shadow-sm',
      iconClass: 'bg-[#E0F2FE] border-[#0284C7]/25 text-[#0284C7]',
      badgeClass: 'bg-[#E0F2FE] border-[#0284C7]/25 text-[#0369A1]',
      hoverTitle: 'group-hover:text-[#0284C7]',
      hoverCta: 'group-hover:text-[#0284C7]',
      dotColor: '#0284C7',
    },
    {
      title: 'Manajemen Desa',
      subtitle: 'PBB-P2, SPPD, Arsip Dokumen, Naskah Dinas & Pertanahan',
      href: '/manajemen/login',
      badge: 'EMERALD • MANAJEMEN',
      shortBadge: 'MANAJEMEN',
      icon: Landmark,
      cardClass: 'bg-[#FCF9F4] border-[#059669]/25 hover:border-[#059669]/70 shadow-sm',
      iconClass: 'bg-[#D1FAE5] border-[#059669]/25 text-[#059669]',
      badgeClass: 'bg-[#D1FAE5] border-[#059669]/25 text-[#047857]',
      hoverTitle: 'group-hover:text-[#059669]',
      hoverCta: 'group-hover:text-[#059669]',
      dotColor: '#059669',
    },
    {
      title: 'Absensi Personal',
      subtitle: 'Presensi Harian Mandiri & Rekap Kehadiran Perangkat Desa',
      href: '/absensi/login',
      badge: 'TEAL • PERSONAL',
      shortBadge: 'PERSONAL',
      icon: Clock,
      cardClass: 'bg-[#FCF9F4] border-[#0D9488]/25 hover:border-[#0D9488]/70 shadow-sm',
      iconClass: 'bg-[#CCFBF1] border-[#0D9488]/25 text-[#0D9488]',
      badgeClass: 'bg-[#CCFBF1] border-[#0D9488]/25 text-[#0F766E]',
      hoverTitle: 'group-hover:text-[#0D9488]',
      hoverCta: 'group-hover:text-[#0D9488]',
      dotColor: '#0D9488',
    },
    {
      title: 'Admin Absensi',
      subtitle: 'Monitoring Presensi, Jadwal Kerja & Laporan Perangkat',
      href: '/absensi-admin/login',
      badge: 'VIOLET • ADMIN ABSENSI',
      shortBadge: 'ADMIN ABSENSI',
      icon: ShieldCheck,
      cardClass: 'bg-[#FCF9F4] border-[#7C3AED]/25 hover:border-[#7C3AED]/70 shadow-sm',
      iconClass: 'bg-[#EDE9FE] border-[#7C3AED]/25 text-[#7C3AED]',
      badgeClass: 'bg-[#EDE9FE] border-[#7C3AED]/25 text-[#6D28D9]',
      hoverTitle: 'group-hover:text-[#7C3AED]',
      hoverCta: 'group-hover:text-[#7C3AED]',
      dotColor: '#7C3AED',
    },
  ];

  return (
    <div className="valen-subpage landing-valen relative min-h-screen bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] flex flex-col justify-between px-3.5 py-4 sm:p-10 pb-24 md:pb-10 overflow-x-clip">
      <BackgroundPattern />

      <div className="relative z-10 max-w-4xl w-full mx-auto flex items-center justify-between gap-2">
        <Link
          href="/"
          className="valen-link-draw inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.15em] text-[#3B5075] hover:text-[#1E40AF] transition-colors py-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span><span className="sm:hidden">Beranda</span><span className="hidden sm:inline">Kembali ke Beranda</span></span>
        </Link>
        <Link
          href="/portal"
          className="valen-link-draw inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.15em] text-[#1E40AF] hover:text-[#0F2147] transition-colors py-1"
        >
          <UserCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
          <span>Portal Warga</span>
        </Link>
      </div>

      <section className="relative z-10 max-w-4xl w-full mx-auto my-5 sm:my-10 space-y-5 sm:space-y-8 min-w-0">
        <motion.div
          initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: EASE_LUXE }}
          className="text-center space-y-2 sm:space-y-3"
        >
          <div className="flex justify-center">
            <div className="inline-flex items-center justify-center rounded-2xl bg-[#0F2147] px-4 py-2 shadow-sm">
              <Logo />
            </div>
          </div>
          <div>
            <EyebrowPill>PEMERINTAH DESA {identity.namaDesa?.toUpperCase()}</EyebrowPill>
          </div>
          <h1 className="font-sans font-bold text-2xl sm:text-4xl tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6]">
            <StrokeFillText text="Pilih Portal Masuk Sistem" triggerOnMount strokeColor="rgba(15, 33, 71, 0.35)" fillClassName="text-[#0F2147] dark:text-[#F5EFE6]" />
          </h1>
          <TrackingBlurText
            triggerOnMount
            delay={0.14}
            className="text-[11.5px] sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] max-w-xl mx-auto leading-relaxed"
          >
            Setiap ruang kerja memiliki identitas warna dan hak akses terpisah. Pilih portal sesuai peran akun Anda.
          </TrackingBlurText>
        </motion.div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-5 w-full">
          {portals.map((portal, idx) => {
            const Icon = portal.icon;
            return (
              <motion.div
                key={portal.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 * idx, ease: EASE_LUXE }}
                className="min-w-0"
              >
                <Link href={portal.href} className="group block h-full">
                  <SpotlightCard className={`h-full rounded-[18px] sm:rounded-[22px] p-3.5 sm:p-6 transition-colors ${portal.cardClass}`}>
                    <div className="h-full flex flex-col justify-between gap-3 sm:gap-5">
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4">
                          <span className={`h-9 w-9 sm:h-11 sm:w-11 rounded-xl border flex items-center justify-center shrink-0 ${portal.iconClass}`}>
                            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                          </span>
                          <span className={`inline-flex items-center gap-1 sm:gap-1.5 font-mono text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border w-fit max-w-full ${portal.badgeClass}`}>
                            <span
                              className="h-1.5 w-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: portal.dotColor }}
                            />
                            <span className="sm:hidden truncate">{portal.shortBadge}</span>
                            <span className="hidden sm:inline">
                              <ScrambleDecodeText text={portal.badge} triggerOnMount durationMs={600 + idx * 90} />
                            </span>
                          </span>
                        </div>

                        <div className="mt-2.5 sm:mt-4 space-y-1 sm:space-y-1.5">
                          <h2 className={`font-sans font-semibold text-sm sm:text-lg leading-tight text-[#0F2147] transition-colors ${portal.hoverTitle}`}>
                            <MaskRevealText triggerOnMount delay={0.1 + idx * 0.06}>
                              {portal.title}
                            </MaskRevealText>
                          </h2>
                          <p className="text-[10.5px] sm:text-xs text-[#3B5075] leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                            {portal.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className={`pt-2.5 sm:pt-3.5 border-t border-[#0F2147]/10 inline-flex items-center justify-between font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#0F2147]/80 transition-colors ${portal.hoverCta}`}>
                        <span><span className="sm:hidden">MASUK</span><span className="hidden sm:inline">BUKA HALAMAN LOGIN</span></span>
                        <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform duration-300 group-hover:translate-x-1 shrink-0" />
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      <footer className="relative z-10 max-w-4xl w-full mx-auto text-center font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-[#3B5075]">
        © {new Date().getFullYear()} Pemerintah Desa {identity.namaDesa} • Sistem Autentikasi Terisolasi
      </footer>

      <MobileFloatingTabBar />
    </div>
  );
}
