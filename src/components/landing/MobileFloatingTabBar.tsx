'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  Landmark,
  FileText,
  Newspaper,
  LayoutGrid,
  X,
  BarChart3,
  Briefcase,
  Compass,
  Receipt,
  MessageSquareWarning,
  Megaphone,
  Calendar,
  Store,
  ShieldCheck,
  Vote,
  PhoneCall,
  Sparkles,
  LogIn,
  BadgeCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { EASE_LUXE, SPRING_TACTILE } from './motion-variants';

const QUICK_MENU_ITEMS = [
  { label: 'Beranda', href: '/', icon: Home },
  { label: 'Profil Desa', href: '/profil-desa/', icon: Landmark },
  { label: 'Pelayanan', href: '/pelayanan-desa/', icon: Briefcase },
  { label: 'Surat Online', href: '/layanan-surat/', icon: FileText },
  { label: 'Statistik', href: '/statistik/', icon: BarChart3 },
  { label: 'Tata Kelola', href: '/tata-kelola-desa/', icon: ShieldCheck },
  { label: 'Kabar Desa', href: '/BeritaDesa/', icon: Newspaper },
  { label: 'Pengumuman', href: '/pengumuman/', icon: Megaphone },
  { label: 'Agenda', href: '/pelayanan-desa/?tab=agenda-desa', icon: Calendar },
  { label: 'Cek PBB-P2', href: '/#pbb-section', icon: Receipt },
  { label: 'UMKM Desa', href: '/umkm-dan-industri-kreatif/', icon: Store },
  { label: 'Potensi', href: '/potensi-desa/', icon: Sparkles },
  { label: 'Pengaduan', href: '/pengaduan/', icon: MessageSquareWarning },
  { label: 'No. Penting', href: '/nomor-penting/', icon: PhoneCall },
  { label: 'Anti Korupsi', href: '/desa-anti-korupsi/', icon: BadgeCheck },
  { label: 'Pemilu', href: '/pemilu-pilkada/', icon: Vote },
  { label: 'Masuk Akun', href: '/login/', icon: LogIn },
];

export function MobileFloatingTabBar() {
  const pathname = usePathname() || '/';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const normPath = pathname.replace(/\/+$/, '') || '/';
  const lowerPath = normPath.toLowerCase();
  const isHome = normPath === '/';
  const isProfil = lowerPath.startsWith('/profil-desa') || lowerPath.startsWith('/kenali');
  const isLayanan =
    lowerPath.startsWith('/layanan-surat') ||
    lowerPath.startsWith('/pelayanan-desa') ||
    lowerPath.startsWith('/verifikasi-surat');
  const isKabar = lowerPath.startsWith('/beritadesa') || lowerPath.startsWith('/pengumuman');
  const isSecondaryMenu = !isHome && !isProfil && !isLayanan && !isKabar;

  return (
    <>
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-[54] bg-black/65 backdrop-blur-sm md:hidden"
            />
            <motion.div
              data-dark-surface="true"
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 36, scale: 0.96 }}
              transition={{ duration: 0.32, ease: EASE_LUXE }}
              className="fixed bottom-24 inset-x-3.5 z-[55] md:hidden rounded-[26px] bg-[#0F2147]/96 backdrop-blur-2xl border border-[#B4D2EA]/30 shadow-[0_24px_60px_-14px_rgba(4,10,26,0.85)] p-4 max-h-[68svh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#DFC9A8]">
                    NAVIGASI CEPAT
                  </p>
                  <p className="font-sans font-bold text-sm text-[#F5EFE6]">
                    Menu Portal Desa Pangawaren
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="h-8 w-8 rounded-full bg-white/[0.08] border border-[#B4D2EA]/25 text-[#F5EFE6] flex items-center justify-center active:scale-90 transition-transform"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {QUICK_MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/'
                      ? normPath === '/'
                      : !item.href.includes('#') && normPath.startsWith(item.href.replace(/\/$/, ''));
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        'flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border text-center transition-all active:scale-95',
                        active
                          ? 'bg-[#B4D2EA]/18 border-[#DFC9A8]/60 text-[#DFC9A8]'
                          : 'bg-white/[0.04] border-white/[0.08] text-[#F5EFE6]/85 hover:border-[#B4D2EA]/40'
                      )}
                    >
                      <span
                        className={cn(
                          'h-8 w-8 rounded-xl flex items-center justify-center border',
                          active
                            ? 'bg-[#B4D2EA] text-[#0F2147] border-[#B4D2EA]'
                            : 'bg-[#162C5B] text-[#DFC9A8] border-white/10'
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-sans text-[10.5px] font-semibold leading-tight truncate w-full">
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Bottom Tab Bar dengan Center FAB */}
      <nav
        aria-label="Navigasi Utama Mobile"
        className="fixed bottom-3.5 inset-x-3.5 z-[56] md:hidden pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div
          data-dark-surface="true"
          className="pointer-events-auto relative mx-auto max-w-md rounded-[24px] bg-[#0F2147]/94 backdrop-blur-2xl border border-[#B4D2EA]/30 shadow-[0_20px_48px_-12px_rgba(4,10,26,0.85)] px-2 py-1.5"
        >
          <div className="grid grid-cols-5 items-center">
            <DockLink href="/" label="Beranda" icon={Home} active={isHome && !menuOpen} />
            <DockLink href="/profil-desa/" label="Profil" icon={Landmark} active={isProfil && !menuOpen} />

            {/* Center FAB — Layanan Surat */}
            <div className="flex flex-col items-center justify-center relative">
              <motion.div whileTap={{ scale: 0.9 }} transition={SPRING_TACTILE}>
                <Link
                  href="/layanan-surat/"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Ajukan Layanan Surat"
                  className={cn(
                    'relative -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#F5EFE6] via-[#DFC9A8] to-[#B4D2EA] text-[#0F2147] ring-4 ring-[#0F2147] shadow-[0_12px_28px_-4px_rgba(180,210,234,0.52)] transition-transform',
                    isLayanan && 'ring-[#B4D2EA]/55'
                  )}
                >
                  <FileText className="h-5 w-5 stroke-[2.3] text-[#0F2147]" />
                </Link>
              </motion.div>
              <span
                className={cn(
                  'mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em]',
                  isLayanan ? 'text-[#DFC9A8]' : 'text-[#F5EFE6]/85'
                )}
              >
                Layanan
              </span>
            </div>

            <DockLink href="/BeritaDesa/" label="Kabar" icon={Newspaper} active={isKabar && !menuOpen} />

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Buka semua menu desa"
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl cursor-pointer"
            >
              {(menuOpen || isSecondaryMenu) && (
                <motion.span
                  layoutId="mobileDockActivePill"
                  transition={SPRING_TACTILE}
                  className="absolute inset-x-1.5 inset-y-0.5 rounded-2xl bg-[#B4D2EA]/18 border border-[#B4D2EA]/40"
                />
              )}
              <span
                className={cn(
                  'relative z-10 transition-transform duration-300',
                  menuOpen
                    ? 'rotate-45 text-[#DFC9A8]'
                    : isSecondaryMenu
                      ? 'text-[#DFC9A8]'
                      : 'text-[#D2E4F4]'
                )}
              >
                <LayoutGrid className="h-[18px] w-[18px]" />
              </span>
              <span
                className={cn(
                  'relative z-10 mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em]',
                  menuOpen || isSecondaryMenu ? 'text-[#DFC9A8]' : 'text-[#D2E4F4]'
                )}
              >
                Menu
              </span>
            </motion.button>
          </div>
        </div>
      </nav>
    </>
  );
}

function DockLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
}) {
  return (
    <motion.div whileTap={{ scale: 0.92 }}>
      <Link
        href={href}
        className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl"
      >
        {active && (
          <motion.span
            layoutId="mobileDockActivePill"
            transition={SPRING_TACTILE}
            className="absolute inset-x-1.5 inset-y-0.5 rounded-2xl bg-[#B4D2EA]/18 border border-[#B4D2EA]/40"
          />
        )}
        <Icon
          className={cn(
            'relative z-10 h-[18px] w-[18px] transition-colors',
            active ? 'text-[#DFC9A8]' : 'text-[#D2E4F4]'
          )}
        />
        <span
          className={cn(
            'relative z-10 mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] transition-colors',
            active ? 'text-[#DFC9A8]' : 'text-[#D2E4F4]'
          )}
        >
          {label}
        </span>
      </Link>
    </motion.div>
  );
}
