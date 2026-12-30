'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MonitorPlay,
  UserPlus,
  Printer,
  Settings,
  LayoutGrid,
  X,
  UserCheck,
  Globe,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { EASE_LUXE, SPRING_TACTILE } from '@/components/landing/motion-variants';

const QUICK_MENU_ITEMS = [
  { label: 'Monitoring', href: '/absensi-admin/dashboard', icon: MonitorPlay },
  { label: 'Input Absen', href: '/absensi-admin/input', icon: UserPlus },
  { label: 'Cetak Dok', href: '/absensi-admin/report', icon: Printer },
  { label: 'Pengaturan', href: '/absensi-admin/settings', icon: Settings },
  { label: 'Web Publik', href: '/', icon: Globe },
];

export function AbsensiAdminFloatingTabBar({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  const pathname = usePathname() || '/absensi-admin/dashboard';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const normPath = pathname.replace(/\/+$/, '') || '/absensi-admin/dashboard';
  const isDashboard = normPath === '/absensi-admin' || normPath.startsWith('/absensi-admin/dashboard');
  const isInput = normPath.startsWith('/absensi-admin/input');
  const isReport = normPath.startsWith('/absensi-admin/report');
  const isSettings = normPath.startsWith('/absensi-admin/settings');

  return (
    <>
      {/* Backdrop + Floating Quick Menu Sheet */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-[54] bg-slate-950/45 backdrop-blur-sm md:hidden print:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 32, scale: 0.96 }}
              transition={{ duration: 0.28, ease: EASE_LUXE }}
              className="fixed bottom-24 inset-x-3.5 z-[55] md:hidden print:hidden rounded-[24px] bg-white/96 backdrop-blur-2xl border border-violet-200 shadow-[0_24px_56px_-14px_rgba(15,23,42,0.28)] p-4"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/80">
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-violet-700">
                    ADMIN ABSENSI
                  </p>
                  <p className="font-sans font-bold text-sm text-slate-900">
                    Navigasi Cepat Presensi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {QUICK_MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href !== '/' && normPath.startsWith(item.href.replace(/\/$/, ''));
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        'flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border text-center transition-all active:scale-95',
                        active
                          ? 'bg-violet-50 border-violet-300 text-violet-700'
                          : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:border-violet-300'
                      )}
                    >
                      <span
                        className={cn(
                          'h-8 w-8 rounded-xl flex items-center justify-center border',
                          active
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'bg-white text-violet-700 border-slate-200'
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

              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-sans text-xs font-bold active:scale-[0.98] transition-transform"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar Sesi Admin</span>
                </button>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Bottom Tab Bar dengan Center Floating Action Button (FAB) */}
      <nav
        aria-label="Navigasi Utama Admin Absensi Mobile"
        className="fixed bottom-3.5 inset-x-3.5 z-[56] md:hidden print:hidden pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="pointer-events-auto relative mx-auto max-w-md rounded-[24px] bg-white/95 backdrop-blur-2xl border border-violet-200/90 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.22)] px-2 py-1.5">
          <div className="grid grid-cols-5 items-center">
            {/* 1. Monitoring */}
            <DockLink
              href="/absensi-admin/dashboard"
              label="Monitor"
              icon={MonitorPlay}
              active={isDashboard && !menuOpen}
            />

            {/* 2. Cetak */}
            <DockLink
              href="/absensi-admin/report"
              label="Cetak"
              icon={Printer}
              active={isReport && !menuOpen}
            />

            {/* 3. Center Floating Action Button (FAB — Input Absensi) */}
            <div className="flex flex-col items-center justify-center relative">
              <motion.div whileTap={{ scale: 0.9 }} transition={SPRING_TACTILE}>
                <Link
                  href="/absensi-admin/input"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Input Absensi Manual"
                  className={cn(
                    'relative -mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#6D28D9] text-white ring-4 ring-white shadow-[0_12px_26px_-4px_rgba(124,58,237,0.58)] transition-transform',
                    isInput && 'ring-violet-200'
                  )}
                >
                  <UserPlus className="h-5 w-5 stroke-[2.3]" />
                </Link>
              </motion.div>
              <span
                className={cn(
                  'mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.06em]',
                  isInput ? 'text-violet-700' : 'text-slate-600'
                )}
              >
                Input
              </span>
            </div>

            {/* 4. Pengaturan */}
            <DockLink
              href="/absensi-admin/settings"
              label="Setelan"
              icon={Settings}
              active={isSettings && !menuOpen}
            />

            {/* 5. Menu Quick Sheet */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Buka menu navigasi admin absensi"
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl cursor-pointer"
            >
              {menuOpen && (
                <motion.span
                  layoutId="absensiAdminDockActivePill"
                  transition={SPRING_TACTILE}
                  className="absolute inset-x-1.5 inset-y-0.5 rounded-2xl bg-violet-100 border border-violet-300"
                />
              )}
              <span
                className={cn(
                  'relative z-10 transition-transform duration-300',
                  menuOpen ? 'rotate-45 text-violet-700' : 'text-slate-500'
                )}
              >
                <LayoutGrid className="h-[18px] w-[18px]" />
              </span>
              <span
                className={cn(
                  'relative z-10 mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.06em]',
                  menuOpen ? 'text-violet-700' : 'text-slate-500'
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
            layoutId="absensiAdminDockActivePill"
            transition={SPRING_TACTILE}
            className="absolute inset-x-1.5 inset-y-0.5 rounded-2xl bg-violet-100 border border-violet-300"
          />
        )}
        <Icon
          className={cn(
            'relative z-10 h-[18px] w-[18px] transition-colors',
            active ? 'text-violet-700' : 'text-slate-500'
          )}
        />
        <span
          className={cn(
            'relative z-10 mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.06em] transition-colors',
            active ? 'text-violet-700' : 'text-slate-500'
          )}
        >
          {label}
        </span>
      </Link>
    </motion.div>
  );
}
