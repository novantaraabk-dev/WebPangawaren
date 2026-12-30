'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  Briefcase,
  Map,
  BarChart3,
  Landmark,
  Newspaper,
  Megaphone,
  CalendarDays,
  FileText,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Vote,
  Compass,
  Store,
  FileSearch,
  Receipt,
  Trees,
  FolderDown,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface QuickGridItem {
  title: string;
  href: string;
  icon: LucideIcon;
  accent: string;
}

export const QUICK_GRID_ITEMS: QuickGridItem[] = [
  { title: 'Beranda', href: '/', icon: Home, accent: '#B4D2EA' },
  { title: 'Pelayanan', href: '/pelayanan-desa/', icon: Briefcase, accent: '#DFC9A8' },
  { title: 'Profil Desa', href: '/profil-desa/', icon: Map, accent: '#B4D2EA' },
  { title: 'Statistik', href: '/statistik/', icon: BarChart3, accent: '#DFC9A8' },
  { title: 'Tata Kelola', href: '/tata-kelola-desa/', icon: Landmark, accent: '#B4D2EA' },
  { title: 'Warta Desa', href: '/BeritaDesa/', icon: Newspaper, accent: '#B4D2EA' },
  { title: 'Pengumuman', href: '/pengumuman/', icon: Megaphone, accent: '#DFC9A8' },
  { title: 'Agenda Desa', href: '/pelayanan-desa?tab=agenda-desa', icon: CalendarDays, accent: '#B4D2EA' },
  { title: 'Surat Online', href: '/layanan-surat/', icon: FileText, accent: '#DFC9A8' },
  { title: 'Pengaduan', href: '/pengaduan/', icon: MessageSquare, accent: '#B4D2EA' },
  { title: 'No. Penting', href: '/nomor-penting/', icon: PhoneCall, accent: '#DFC9A8' },
  { title: 'Anti Korupsi', href: '/desa-anti-korupsi/', icon: ShieldCheck, accent: '#B4D2EA' },
  { title: 'Pemilu', href: '/pemilu-pilkada/', icon: Vote, accent: '#DFC9A8' },
  { title: 'Potensi Desa', href: '/potensi-desa/', icon: Compass, accent: '#B4D2EA' },
  { title: 'UMKM Desa', href: '/umkm-dan-industri-kreatif/', icon: Store, accent: '#DFC9A8' },
  { title: 'PPID & KIP', href: '/ppid/', icon: FileSearch, accent: '#B4D2EA' },
  { title: 'Cek PBB-P2', href: '/cek-pbb/', icon: Receipt, accent: '#DFC9A8' },
  { title: 'Unduhan', href: '/unduhan/', icon: FolderDown, accent: '#DFC9A8' },
  { title: 'Bantuan FAQ', href: '/bantuan/', icon: HelpCircle, accent: '#B4D2EA' },
];

function QuickGridTile({
  item,
  isActive,
  onClose,
}: {
  item: QuickGridItem;
  isActive: boolean;
  onClose: () => void;
}) {
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const Icon = item.icon;

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(700px) rotateX(${(-(15 * ny)).toFixed(
      1
    )}deg) rotateY(${(15 * nx).toFixed(1)}deg) translateY(-4px) scale(1.04)`;
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
  };

  return (
    <Link
      ref={cardRef}
      href={item.href}
      onClick={onClose}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group aspect-square rounded-xl sm:rounded-2xl p-1.5 sm:p-2 flex flex-col items-center justify-center gap-1 sm:gap-1.5 text-center border transition-[transform,border-color,box-shadow] duration-200 select-none',
        isActive
          ? 'border-[#DFC9A8]/75 shadow-[0_14px_28px_-12px_rgba(180,210,234,0.35)]'
          : 'border-[#B4D2EA]/20 hover:border-[#DFC9A8]/60'
      )}
      style={{
        background:
          'linear-gradient(155deg, rgba(22, 44, 91, 0.94) 0%, rgba(15, 33, 71, 0.97) 100%)',
        WebkitBackdropFilter: 'blur(16px)',
        backdropFilter: 'blur(16px)',
        boxShadow:
          '0 14px 28px -12px rgba(4, 10, 26, 0.65), inset 0 1px 0 rgba(245, 239, 230, 0.14)',
      }}
    >
      <span
        data-accent="royal"
        className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg sm:rounded-xl flex items-center justify-center border border-[#B4D2EA]/25 transition-transform duration-200 group-hover:scale-110"
        style={{
          background: isActive
            ? 'rgba(223, 201, 168, 0.22)'
            : 'rgba(180, 210, 234, 0.12)',
          color: isActive ? '#DFC9A8' : '#B4D2EA',
        }}
      >
        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.9} />
      </span>
      <span
        style={{ color: isActive ? '#DFC9A8' : '#F5EFE6' }}
        className="text-[10px] sm:text-[10.5px] font-semibold leading-tight line-clamp-1 tracking-tight transition-colors"
      >
        {item.title}
      </span>
    </Link>
  );
}

export function NineDotLauncherButton({
  open,
  onToggle,
  triggerRef,
  variant = 'dark',
}: {
  open: boolean;
  onToggle: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  variant?: 'dark' | 'adaptive';
}) {
  const isAdaptive = variant === 'adaptive';

  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? 'Tutup Menu Cepat' : 'Buka Menu Navigasi Desa Pangawaren'}
      title="Menu Cepat (20 Layanan & Halaman)"
      className={cn(
        'group h-9 sm:h-10 px-2 sm:px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all duration-300 shrink-0 cursor-pointer',
        open
          ? 'bg-[#B4D2EA]/22 border border-[#B4D2EA]/60 text-[#DFC9A8]'
          : isAdaptive
            ? 'text-[#0F2147] dark:text-[#F5EFE6] hover:bg-[#E4EFF8] dark:hover:bg-white/10'
            : 'text-[#F5EFE6]/90 hover:text-white hover:bg-white/10'
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          '[writing-mode:vertical-rl] rotate-180 text-[7px] sm:text-[7.5px] font-mono font-bold uppercase tracking-[0.14em] leading-none select-none transition-colors',
          open
            ? 'text-[#DFC9A8]'
            : isAdaptive
              ? 'text-[#0F2147]/85 dark:text-[#F5EFE6]/90 group-hover:text-[#1E40AF] dark:group-hover:text-[#B4D2EA]'
              : 'text-[#F5EFE6]/90 group-hover:text-[#DFC9A8]'
        )}
      >
        MENU
      </span>
      <span
        className={cn(
          'grid grid-cols-3 gap-[3.5px] transition-transform duration-300',
          open && 'rotate-45 scale-90'
        )}
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'w-[3.5px] h-[3.5px] rounded-full transition-colors',
              open
                ? 'bg-[#DFC9A8]'
                : isAdaptive
                  ? 'bg-[#0F2147]/80 dark:bg-[#F5EFE6]/85 group-hover:bg-[#1E40AF] dark:group-hover:bg-[#B4D2EA]'
                  : 'bg-[#F5EFE6]/85 group-hover:bg-[#DFC9A8]'
            )}
          />
        ))}
      </span>
    </button>
  );
}

export function QuickGridMenu({
  open,
  onClose,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) {
        return;
      }
      onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [open, onClose, triggerRef]);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          data-dark-surface="true"
          aria-label="Menu Cepat Desa Pangawaren"
          className="fixed top-[72px] sm:top-[84px] left-0 right-0 z-50 px-3 sm:px-6 lg:px-10 pointer-events-none"
        >
          <div className="mx-auto max-w-[1360px]">
            <div
              ref={panelRef}
              className="pointer-events-auto w-full max-w-[332px] sm:max-w-[500px] grid grid-cols-4 sm:grid-cols-5 gap-1.5 sm:gap-2"
              style={{ perspective: '1000px' }}
            >
              {QUICK_GRID_ITEMS.map((item, index) => {
                const row = Math.floor(index / 5);
                const col = index % 5;
                const cleanHref = item.href.split('?')[0];
                const isActive =
                  item.href === '/'
                    ? pathname === '/' || pathname === ''
                    : pathname.startsWith(cleanHref.replace(/\/$/, ''));

                return (
                  <motion.div
                    key={item.title}
                    initial={{
                      opacity: 0,
                      x: -24,
                      y: -18,
                      scale: 0.4,
                      rotateX: -32,
                      rotateY: 16,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      y: 0,
                      scale: 1,
                      rotateX: 0,
                      rotateY: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: -18,
                      y: -14,
                      scale: 0.45,
                      rotateX: -24,
                      rotateY: 12,
                      transition: {
                        duration: 0.2,
                        delay: (QUICK_GRID_ITEMS.length - 1 - index) * 0.01,
                        ease: 'easeIn',
                      },
                    }}
                    transition={{
                      duration: 0.44,
                      delay: (row + col) * 0.032,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      transformOrigin: 'top left',
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <QuickGridTile item={item} isActive={isActive} onClose={onClose} />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
