'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { User, MessageCircle, Search } from 'lucide-react';
import { NightModeSwitch } from '@/components/ui/NightModeSwitch';
import { cn } from '@/lib/utils';
import { useVillageIdentity } from '@/lib/village-identity';
import { NineDotLauncherButton, QuickGridMenu } from './QuickGridMenu';
import { MobileFloatingTabBar } from './MobileFloatingTabBar';
import { GlobalSearchModal } from './GlobalSearchModal';

const TOP_INLINE_LINKS = [
  { href: '/profil-desa/', match: '/profil-desa', label: 'PROFIL' },
  { href: '/BeritaDesa/', match: '/BeritaDesa', label: 'WARTA' },
  { href: '/pengaduan/', match: '/pengaduan', label: 'PENGADUAN' },
  { href: '/pelayanan-desa/', match: '/pelayanan-desa', label: 'LAYANAN' },
  { href: '/statistik/', match: '/statistik', label: 'STATISTIK' },
];

export function Header() {
  const pathname = usePathname();
  const [isPastHero, setIsPastHero] = useState(false);
  const [quickGridOpen, setQuickGridOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const gridTriggerRef = useRef<HTMLButtonElement | null>(null);
  const { identity } = useVillageIdentity();

  const isLanding = pathname === '/' || pathname === '';

  useEffect(() => {
    setQuickGridOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!isLanding) {
      setIsPastHero(true);
      return;
    }

    const heroEl = document.querySelector<HTMLElement>(
      'section[aria-label="Beranda Utama Desa Pangawaren"]'
    );

    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setIsPastHero(!entry.isIntersecting);
          }
        },
        {
          rootMargin: '-84px 0px 0px 0px',
          threshold: 0,
        }
      );
      observer.observe(heroEl);
      return () => observer.disconnect();
    }

    const onScroll = () => {
      setIsPastHero(window.scrollY > window.innerHeight * 0.9);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLanding]);

  const isTransparentHero = isLanding && !isPastHero;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 lg:px-10 pt-3 sm:pt-4 pointer-events-none">
        <div
          className={cn(
            'mx-auto max-w-[1360px] h-14 sm:h-16 rounded-2xl px-2.5 sm:px-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 transition-all duration-500 pointer-events-auto',
            isTransparentHero
              ? 'bg-transparent border-transparent shadow-none'
              : 'valen-glass-bar-scrolled'
          )}
        >
          {/* Kolom Kiri: Peluncur Titik-9 + 5 Menu Utama */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <NineDotLauncherButton
              open={quickGridOpen}
              onToggle={() => setQuickGridOpen((prev) => !prev)}
              triggerRef={gridTriggerRef}
              variant="dark"
            />

            <nav
              aria-label="Navigasi Utama"
              className="hidden lg:flex items-center gap-3.5 xl:gap-5 ml-1"
            >
              {TOP_INLINE_LINKS.map((item) => {
                const isActive = !isLanding && pathname.startsWith(item.match);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'valen-link-draw text-[11px] font-medium uppercase tracking-[0.14em] transition-colors whitespace-nowrap py-1',
                      isActive
                        ? 'text-[#DFC9A8] font-semibold'
                        : 'text-[#F5EFE6]/90 hover:text-[#B4D2EA]',
                      isTransparentHero && 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Kolom Tengah: Brand Bertumpuk DESA PANGAWAREN */}
          <Link
            href="/"
            className={cn(
              'flex flex-col items-center justify-center text-center leading-none group shrink-0 px-1 sm:px-3',
              isTransparentHero && 'drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]'
            )}
          >
            <span className="font-display text-[9.5px] sm:text-[11px] tracking-[0.26em] sm:tracking-[0.34em] uppercase text-[#DFC9A8] group-hover:text-[#B4D2EA] transition-colors whitespace-nowrap">
              {identity.sebutanDesa || 'DESA'}
            </span>
            <span className="font-display text-[12px] sm:text-[14px] md:text-[15px] font-semibold tracking-[0.12em] sm:tracking-[0.2em] uppercase text-[#F5EFE6] mt-0.5 whitespace-nowrap">
              {identity.namaDesa || 'PANGAWAREN'}
            </span>
          </Link>

          {/* Kolom Kanan: Cari + Layanan Surat + Pengaduan + NightModeSwitch + Login Gateway */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari di Portal Desa (Ctrl+K)"
              title="Cari Cepat (Ctrl+K)"
              className={cn(
                'flex items-center justify-center gap-1.5 transition-all duration-300 shrink-0 cursor-pointer',
                isTransparentHero
                  ? 'h-8 w-8 rounded-full text-[#F5EFE6]/90 hover:text-[#B4D2EA] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                  : 'h-8 w-8 sm:h-9 sm:w-9 xl:w-auto xl:px-3 rounded-full xl:rounded-xl bg-white/[0.09] hover:bg-[#B4D2EA] border border-[#B4D2EA]/25 hover:border-[#B4D2EA] text-[#F5EFE6] hover:text-[#0F2147]'
              )}
            >
              <Search className="h-4 w-4 shrink-0" />
              {!isTransparentHero && (
                <span className="hidden xl:inline text-[11px] font-medium">Cari</span>
              )}
              {!isTransparentHero && (
                <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-black/25 text-[9px] font-mono opacity-85">
                  Ctrl K
                </kbd>
              )}
            </button>

            <Link
              href="/layanan-surat/"
              className={cn(
                'hidden md:inline-flex items-center justify-center transition-all duration-300 whitespace-nowrap',
                isTransparentHero
                  ? 'valen-link-draw py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5EFE6]/90 hover:text-[#B4D2EA] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                  : pathname.startsWith('/layanan-surat')
                    ? 'h-9 sm:h-10 px-4 sm:px-5 rounded-xl bg-[#B4D2EA] border border-[#B4D2EA] text-[#0F2147] text-xs font-semibold tracking-wide'
                    : 'h-9 sm:h-10 px-4 sm:px-5 rounded-xl bg-white/[0.09] hover:bg-[#B4D2EA] border border-[#B4D2EA]/25 hover:border-[#B4D2EA] text-[#F5EFE6] hover:text-[#0F2147] text-xs font-medium tracking-wide'
              )}
            >
              Layanan Surat
            </Link>

            <Link
              href="/pengaduan/"
              aria-label="Pengaduan & Kontak Warga"
              title="Pengaduan & Aspirasi Warga"
              data-light-btn={!isTransparentHero ? 'true' : undefined}
              className={cn(
                'flex items-center justify-center transition-all duration-300 shrink-0',
                isTransparentHero
                  ? 'h-8 w-8 rounded-full text-[#F5EFE6]/90 hover:text-[#B4D2EA] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                  : 'h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[#F5EFE6] text-[#0F2147] hover:bg-[#B4D2EA] shadow-sm'
              )}
            >
              <MessageCircle className="h-4 w-4" />
            </Link>

            <div className="hidden sm:flex items-center">
              <NightModeSwitch size="sm" />
            </div>

            <Link
              href="/login/"
              aria-label="Pilih Portal Masuk Sistem"
              title="Login Portal Sistem"
              data-light-btn={!isTransparentHero ? 'true' : undefined}
              className={cn(
                'flex items-center justify-center transition-all duration-300 shrink-0',
                isTransparentHero
                  ? 'h-8 w-8 rounded-full text-[#F5EFE6]/90 hover:text-[#B4D2EA] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]'
                  : 'h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-[#F5EFE6] text-[#0F2147] hover:bg-[#B4D2EA] shadow-sm'
              )}
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Panel 9-Dot 3D Quick Grid Menu */}
      <QuickGridMenu
        open={quickGridOpen}
        onClose={() => setQuickGridOpen(false)}
        triggerRef={gridTriggerRef}
      />

      {/* Pencarian Global Portal Desa (Ctrl+K) */}
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile Floating Bottom Tab Bar */}
      <MobileFloatingTabBar />
    </>
  );
}
