'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Globe, Landmark, ShieldCheck, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme/ThemeProvider';
import { NightModeSwitch } from '@/components/ui/NightModeSwitch';
import {
  MaskRevealText,
  ScrambleDecodeText,
  SplitTextReveal,
  TypewriterText,
} from '@/components/landing/TypographyEffects';

export type WorkspaceKind = 'manajemen' | 'admin-web' | 'absensi-admin' | 'absensi-personal';

const WORKSPACE_META: Record<
  WorkspaceKind,
  {
    label: string;
    subtitle: string;
    accentHex: string;
    accentSoft: string;
    borderColor: string;
    barBg: string;
    icon: React.ComponentType<{ className?: string }>;
    effect: 'scramble' | 'typewriter' | 'mask' | 'split';
    isLight?: boolean;
  }
> = {
  manajemen: {
    label: 'MANAJEMEN PEMERINTAHAN',
    subtitle: 'Putih Cerah & Emerald • Operasional Internal Desa',
    accentHex: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.10)',
    borderColor: 'rgba(15, 23, 42, 0.10)',
    barBg: 'rgba(255, 255, 255, 0.92)',
    icon: Landmark,
    effect: 'scramble',
    isLight: true,
  },
  'admin-web': {
    label: 'ADMIN WEBSITE',
    subtitle: 'Putih Cerah & Royal Sapphire • Publikasi & CMS Portal',
    accentHex: '#0284C7',
    accentSoft: 'rgba(2, 132, 199, 0.10)',
    borderColor: 'rgba(15, 23, 42, 0.10)',
    barBg: 'rgba(255, 255, 255, 0.92)',
    icon: Globe,
    effect: 'typewriter',
    isLight: true,
  },
  'absensi-admin': {
    label: 'ADMIN ABSENSI',
    subtitle: 'Putih Bersih & Royal Violet • Monitoring Presensi',
    accentHex: '#7C3AED',
    accentSoft: 'rgba(124, 58, 237, 0.10)',
    borderColor: 'rgba(15, 23, 42, 0.10)',
    barBg: 'rgba(255, 255, 255, 0.92)',
    icon: ShieldCheck,
    effect: 'mask',
    isLight: true,
  },
  'absensi-personal': {
    label: 'ABSENSI PERSONAL',
    subtitle: 'Deep Teal & Mint Aqua • Presensi Mandiri Aparatur',
    accentHex: '#2DD4BF',
    accentSoft: 'rgba(45, 212, 191, 0.14)',
    borderColor: 'rgba(45, 212, 191, 0.28)',
    barBg: 'rgba(13, 28, 31, 0.88)',
    icon: UserCheck,
    effect: 'split',
  },
};

function formatRouteTitle(pathname: string | null, fallback: string): string {
  if (!pathname) return fallback;
  const segments = pathname
    .replace(/\/+$/, '')
    .split('/')
    .filter(Boolean);
  if (segments.length <= 1) return fallback;
  const last = segments[segments.length - 1];
  const map: Record<string, string> = {
    dashboard: 'Ringkasan Dashboard',
    surat: 'Manajemen Surat',
    input: 'Input & Pengajuan Baru',
    master: 'Master Pengaturan Surat',
    lampiran: 'Lampiran Dokumen Surat',
    capil: 'Formulir Kependudukan & Capil',
    berita: 'Redaksi Berita Desa',
    buat: 'Buat Berita Baru',
    edit: 'Sunting Konten Berita',
    pelayanan: 'Data & Antrean Pelayanan',
    'profil-desa': 'Pengaturan Profil Desa',
    pemerintahan: 'Struktur & Pemerintahan Desa',
    'tata-kelola-desa': 'Tata Kelola & APBDes',
    'desa-anti-korupsi': 'Desa Anti Korupsi',
    'potensi-desa': 'Potensi Wilayah Desa',
    'desa-wisata': 'Pengaturan Desa Wisata',
    'umkm-industri': 'UMKM & Industri Kreatif',
    'pemilu-pilkada': 'Data Pemilu & Pilkada',
    statistik: 'Statistik & Demografi',
    ppid: 'PPID & Keterbukaan Informasi',
    unduhan: 'Pusat Unduhan Dokumen',
    bantuan: 'Pusat Bantuan & FAQ',
    pengaduan: 'Aspirasi & Pengaduan Warga',
    pengumuman: 'Maklumat & Pengumuman',
    penduduk: 'Database Penduduk',
    settings: 'Pengaturan Sistem',
    agenda: 'Agenda & Jadwal Desa',
    apbdes: 'Pengelolaan APBDes',
    'arsip-dokumen': 'Arsip Dokumen Desa',
    'arsip-nomor-surat': 'Arsip & Register Nomor Surat',
    'data-kesehatan': 'Data Kesehatan & Posyandu',
    'dokumen-fisik': 'Generator Dokumen Fisik',
    'dokumen-penunjang': 'Dokumen Penunjang',
    dtsen: 'Data Sosial & DTSEN',
    'kartu-keluarga': 'Database Kartu Keluarga',
    kegiatan: 'Dokumentasi Kegiatan Desa',
    'naskah-dinas': 'Tata Naskah Dinas',
    'master-data': 'Master Data DHKP PBB-P2',
    monitoring: 'Monitoring Pelunasan PBB-P2',
    pembayaran: 'Pencatatan Pembayaran PBB-P2',
    penarik: 'Koordinator Penarik PBB-P2',
    pertanahan: 'Administrasi Pertanahan',
    cdesa: 'Buku Letter C Desa',
    persil: 'Daftar Persil Tanah',
    peta: 'Peta Bidang Pertanahan',
    sppd: 'Surat Perintah Perjalanan Dinas',
    tools: 'Perangkat Bantu Digital',
    'upload-dokumen-penting': 'Unggah Dokumen Penting',
    report: 'Cetak & Rekap Laporan Presensi',
    profile: 'Profil Perangkat',
  };
  if (map[last]) return map[last];
  return last
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function WorkspaceIdentityBar({ workspace }: { workspace: WorkspaceKind }) {
  const pathname = usePathname();
  const { isDark } = useTheme();
  const meta = WORKSPACE_META[workspace];
  const Icon = meta.icon;
  const pageTitle = formatRouteTitle(pathname, meta.label);
  const useDarkStyle = !meta.isLight || (workspace === 'admin-web' && isDark);
  const effectiveAccent = workspace === 'admin-web' && isDark ? '#38BDF8' : meta.accentHex;
  const effectiveAccentSoft = workspace === 'admin-web' && isDark ? 'rgba(56, 189, 248, 0.14)' : meta.accentSoft;
  const effectiveBorder = workspace === 'admin-web' && isDark ? 'rgba(56, 189, 248, 0.18)' : meta.borderColor;
  const effectiveBarBg = workspace === 'admin-web' && isDark ? 'rgba(11, 17, 32, 0.90)' : meta.barBg;
  const effectiveSubtitle =
    workspace === 'admin-web' && isDark
      ? 'Midnight Sapphire Dark • Publikasi & CMS Portal'
      : meta.subtitle;

  const renderAnimatedTitle = () => {
    switch (meta.effect) {
      case 'scramble':
        return <ScrambleDecodeText key={pathname} text={pageTitle} triggerOnMount durationMs={560} />;
      case 'typewriter':
        return <TypewriterText key={pathname} text={pageTitle} triggerOnMount showCursor={false} />;
      case 'split':
        return <SplitTextReveal key={pathname} text={pageTitle} triggerOnMount />;
      case 'mask':
      default:
        return (
          <MaskRevealText key={pathname} triggerOnMount>
            {pageTitle}
          </MaskRevealText>
        );
    }
  };

  return (
    <div
      className="sticky top-0 z-20 hidden md:flex items-center justify-between gap-4 px-6 py-3 border-b backdrop-blur-xl print:hidden transition-colors duration-300"
      style={{
        backgroundColor: effectiveBarBg,
        borderColor: effectiveBorder,
      }}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <span
          className="h-9 w-9 rounded-xl border flex items-center justify-center shrink-0"
          style={{
            backgroundColor: effectiveAccentSoft,
            borderColor: effectiveBorder,
            color: effectiveAccent,
          }}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] border"
              style={{
                backgroundColor: effectiveAccentSoft,
                borderColor: effectiveBorder,
                color: effectiveAccent,
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: effectiveAccent }}
              />
              {meta.label}
            </span>
            <span
              className={cn(
                'hidden xl:inline font-mono text-[10px] truncate',
                useDarkStyle ? 'text-slate-400' : 'text-slate-500'
              )}
            >
              {effectiveSubtitle}
            </span>
          </div>
          <h1
            className={cn(
              'font-sans font-bold text-base lg:text-lg tracking-[-0.015em] truncate mt-0.5',
              useDarkStyle ? 'text-white' : 'text-slate-900'
            )}
          >
            {renderAnimatedTitle()}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {workspace === 'admin-web' && <NightModeSwitch size="sm" />}
        <Link
          href="/"
          className={cn(
            'px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors',
            useDarkStyle
              ? 'border-sky-400/25 bg-white/[0.05] text-slate-200 hover:text-sky-300 hover:border-sky-400/50'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:text-[#0284C7] hover:border-[#0284C7]/40'
          )}
        >
          Web Publik
        </Link>
      </div>
    </div>
  );
}
