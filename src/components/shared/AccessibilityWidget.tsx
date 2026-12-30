'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Accessibility, Contrast, RotateCcw, X, Type } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  A11Y_CONFIG_DOC_ID,
  A11yWidgetConfig,
  DEFAULT_A11Y_CONFIG,
  PORTAL_SETTINGS_COLLECTION,
} from '@/lib/portal-modules-config';

const LEGACY_STORAGE_KEY = 'pangawaren_a11y_prefs';
const STORAGE_KEY = 'pangawaren_a11y_prefs_v2';

interface A11yPrefs {
  fontScale: number; // 90 | 100 | 112 | 125
  highContrast: boolean;
}

const DEFAULT_PREFS: A11yPrefs = {
  fontScale: 100,
  highContrast: false,
};

const FONT_STEPS = [90, 100, 112, 125];

const EXCLUDED_PREFIXES = ['/admin', '/manajemen', '/absensi', '/print', '/login'];

export function AccessibilityWidget() {
  const pathname = usePathname();
  const firestore = useFirestore();
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULT_PREFS);
  const [mounted, setMounted] = useState(false);

  const isExcluded = EXCLUDED_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  const configRef = useMemoFirebase(() => {
    if (!firestore || isExcluded) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, A11Y_CONFIG_DOC_ID);
  }, [firestore, isExcluded]);

  const { data: remoteConfig } = useDoc<A11yWidgetConfig>(configRef, {
    suppressGlobalError: true,
  });

  const isEnabled = remoteConfig ? remoteConfig.enabled !== false : DEFAULT_A11Y_CONFIG.enabled;

  useEffect(() => {
    setMounted(true);
    try {
      // Bersihkan preferensi versi lama agar browser yang sempat terkena filter kontras langsung kembali ke tema normal
      if (localStorage.getItem(LEGACY_STORAGE_KEY)) {
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<A11yPrefs>;
        setPrefs({
          fontScale:
            typeof parsed.fontScale === 'number' && FONT_STEPS.includes(parsed.fontScale)
              ? parsed.fontScale
              : 100,
          highContrast: Boolean(parsed.highContrast),
        });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    if (isExcluded || !isEnabled) {
      html.style.fontSize = '';
      html.classList.remove('a11y-high-contrast');
      return;
    }

    html.style.fontSize = prefs.fontScale === 100 ? '' : `${prefs.fontScale}%`;
    if (prefs.highContrast) {
      html.classList.add('a11y-high-contrast');
    } else {
      html.classList.remove('a11y-high-contrast');
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs, mounted, isExcluded, isEnabled]);

  if (!mounted || isExcluded || !isEnabled) return null;

  const isModified = prefs.fontScale !== 100 || prefs.highContrast;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-3.5 sm:left-5 z-40 print:hidden">
      {open && (
        <div
          role="dialog"
          aria-label="Pengaturan Aksesibilitas"
          className="mb-2.5 w-64 rounded-2xl bg-[#0E1913]/95 backdrop-blur-xl border border-[#DFC9A8]/40 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] text-[#F6EFE4] space-y-3"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1.5">
              <Accessibility className="h-4 w-4 text-[#DFC9A8]" />
              <span className="text-xs font-bold tracking-wide">Aksesibilitas</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup panel aksesibilitas"
              className="p-1 rounded-lg text-[#B4D2EA] hover:text-white hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Ukuran Teks */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#D2E4F4]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Type className="h-3.5 w-3.5 text-[#DFC9A8]" /> Ukuran Teks
              </span>
              <span className="font-mono text-[10px] text-[#DFC9A8]">{prefs.fontScale}%</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: 'A-', value: 90 },
                { label: 'A', value: 100 },
                { label: 'A+', value: 112 },
                { label: 'A++', value: 125 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, fontScale: opt.value }))}
                  className={`h-8 rounded-lg text-xs font-bold border transition-colors ${
                    prefs.fontScale === opt.value
                      ? 'bg-[#DFC9A8] text-[#0F2147] border-[#DFC9A8]'
                      : 'bg-white/[0.06] text-[#F6EFE4] border-white/15 hover:border-[#DFC9A8]/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Kontras Tinggi */}
          <button
            type="button"
            onClick={() => setPrefs((p) => ({ ...p, highContrast: !p.highContrast }))}
            aria-pressed={prefs.highContrast}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              prefs.highContrast
                ? 'bg-[#DFC9A8] text-[#0F2147] border-[#DFC9A8]'
                : 'bg-white/[0.06] text-[#F6EFE4] border-white/15 hover:border-[#DFC9A8]/50'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Contrast className="h-3.5 w-3.5" />
              Perjelas Teks &amp; Garis
            </span>
            <span className="text-[10px] font-mono uppercase">
              {prefs.highContrast ? 'AKTIF' : 'MATI'}
            </span>
          </button>

          {/* Reset */}
          {isModified && (
            <button
              type="button"
              onClick={() => setPrefs(DEFAULT_PREFS)}
              className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-[#D2E4F4]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset ke Default
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Buka Pengaturan Aksesibilitas"
        aria-expanded={open}
        title="Aksesibilitas (Ukuran Teks & Kontras)"
        className={`h-10 sm:h-11 px-3 rounded-full flex items-center gap-2 border shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all active:scale-95 ${
          open || isModified
            ? 'bg-[#DFC9A8] text-[#0F2147] border-[#DFC9A8]'
            : 'bg-[#101C15]/90 text-[#F6EFE4] border-[#DFC9A8]/40 hover:border-[#DFC9A8]'
        }`}
      >
        <Accessibility className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline text-[11px] font-semibold tracking-wide">
          Aksesibilitas
        </span>
      </button>
    </div>
  );
}
