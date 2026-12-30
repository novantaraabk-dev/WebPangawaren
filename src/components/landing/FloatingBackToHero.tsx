'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ArrowUp, Mountain } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { VillageLogoInfo } from '@/lib/types';
import { useVillageIdentity } from '@/lib/village-identity';
import { EASE_LUXE } from './motion-variants';

const SHOW_AFTER_PX = 420;

export function FloatingBackToHero() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);

  const logoRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageLogo', 'default');
  }, [firestore]);

  const { data: logoData } = useDoc<VillageLogoInfo>(logoRef, {
    suppressGlobalError: true,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextVisible = latest > SHOW_AFTER_PX;
    if (nextVisible !== visible) {
      setVisible(nextVisible);
    }
  });

  const handleBackToHero = () => {
    if (typeof window === 'undefined') return;
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.85 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.85 }}
          transition={{ duration: 0.28, ease: EASE_LUXE }}
          className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-[45] print:hidden flex items-center gap-2.5 group"
        >
          <span
            aria-hidden="true"
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F2147]/94 backdrop-blur-xl border border-[#B4D2EA]/40 text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-[#F5EFE6] shadow-[0_12px_28px_-8px_rgba(4,10,26,0.65)] opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200"
          >
            <ArrowUp className="h-3 w-3 text-[#DFC9A8]" />
            <span>Kembali ke Hero</span>
          </span>

          <button
            type="button"
            onClick={handleBackToHero}
            aria-label="Kembali ke atas halaman Hero"
            title="Kembali ke atas (Hero)"
            className="relative h-14 w-14 md:h-[60px] md:w-[60px] rounded-full bg-[#0F2147]/94 hover:bg-[#162C5B] backdrop-blur-xl border border-[#B4D2EA]/40 hover:border-[#DFC9A8]/75 shadow-[0_16px_36px_-10px_rgba(4,10,26,0.75)] flex items-center justify-center cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4D2EA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F2147]"
          >
            <svg
              className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none"
              viewBox="0 0 60 60"
              aria-hidden="true"
            >
              <circle
                cx="30"
                cy="30"
                r="27.5"
                fill="none"
                stroke="rgba(180, 210, 234, 0.22)"
                strokeWidth="2"
              />
              <motion.circle
                cx="30"
                cy="30"
                r="27.5"
                fill="none"
                stroke="#DFC9A8"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ pathLength: scrollYProgress }}
              />
            </svg>

            <span className="relative z-10 h-9 w-9 md:h-10 md:w-10 rounded-full bg-white/[0.08] flex items-center justify-center overflow-hidden p-1">
              {logoData?.logoImageUrl ? (
                <Image
                  src={logoData.logoImageUrl}
                  alt={`Logo ${identity.sebutanDesa} ${identity.namaDesa}`}
                  width={34}
                  height={34}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <Mountain className="h-5 w-5 text-[#DFC9A8]" />
              )}
            </span>

            <span
              aria-hidden="true"
              className="absolute -top-1 -right-0.5 z-20 h-5 w-5 rounded-full bg-[#DFC9A8] text-[#0F2147] border-2 border-[#0F2147] shadow-md flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              <ArrowUp className="h-3 w-3 stroke-[2.75]" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
