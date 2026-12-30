'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, HairlineDivider } from './MicroMotion';
import {
  BlurInText,
  HighlighterWipeText,
  LetterWaveText,
  MaskRevealText,
  ScrambleDecodeText,
  SplitTextReveal,
  SpringPopText,
  StrokeFillText,
  TrackingBlurText,
  TypewriterText,
} from './TypographyEffects';

export type SubpageTitleEffect =
  | 'mask'
  | 'split'
  | 'scramble'
  | 'stroke-fill'
  | 'spring-pop'
  | 'wave'
  | 'typewriter'
  | 'highlighter';

function resolveAutoTitleEffect(pathname: string | null): SubpageTitleEffect {
  const p = (pathname || '').toLowerCase();
  if (p.includes('/statistik') || p.includes('/tata-kelola-desa') || p.includes('/pemilu-pilkada')) {
    return 'scramble';
  }
  if (p.includes('/beritadesa') || p.includes('/pengumuman')) {
    return 'stroke-fill';
  }
  if (
    p.includes('/layanan-surat') ||
    p.includes('/pengaduan') ||
    p.includes('/verifikasi-surat') ||
    p.includes('/pelayanan-desa')
  ) {
    return 'typewriter';
  }
  if (p.includes('/profil-desa') || p.includes('/kenali')) {
    return 'split';
  }
  if (p.includes('/potensi-desa') || p.includes('/umkm-dan-industri-kreatif')) {
    return 'spring-pop';
  }
  if (p.includes('/desa-anti-korupsi') || p.includes('/nomor-penting')) {
    return 'highlighter';
  }
  return 'mask';
}

function renderSubpageTitle(title: string, effect: SubpageTitleEffect) {
  switch (effect) {
    case 'scramble':
      return <ScrambleDecodeText text={title} triggerOnMount durationMs={720} />;
    case 'stroke-fill':
      return <StrokeFillText text={title} triggerOnMount />;
    case 'typewriter':
      return <TypewriterText text={title} triggerOnMount />;
    case 'split':
      return <SplitTextReveal text={title} triggerOnMount />;
    case 'spring-pop':
      return <SpringPopText text={title} triggerOnMount />;
    case 'wave':
      return <LetterWaveText text={title} triggerOnMount />;
    case 'highlighter':
      return (
        <MaskRevealText triggerOnMount>
          <HighlighterWipeText triggerOnMount delay={0.3}>
            {title}
          </HighlighterWipeText>
        </MaskRevealText>
      );
    case 'mask':
    default:
      return <MaskRevealText triggerOnMount>{title}</MaskRevealText>;
  }
}

/**
 * Editorial Subpage Hero Header mengikuti bahasa desain WebGintungreja Fix
 * dalam palet Warm Beige + Royal Blue + Powder Blue (Light & Dark Mode).
 */
export function ValenSubpageHero({
  eyebrow,
  title,
  subtitle,
  titleEffect,
  rightSlot,
  className,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  titleEffect?: SubpageTitleEffect;
  rightSlot?: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const resolvedEffect = titleEffect || resolveAutoTitleEffect(pathname);
  const usePlainBlurSub = resolvedEffect === 'highlighter' || resolvedEffect === 'stroke-fill';

  return (
    <div className={cn('space-y-4 sm:space-y-6 pb-5 sm:pb-8', className)}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
        <div className="space-y-2.5 sm:space-y-3 max-w-3xl">
          <EyebrowPill>{eyebrow}</EyebrowPill>
          <h1 className="font-sans font-bold text-2xl sm:text-5xl tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6] leading-[1.12] sm:leading-[1.1]">
            {renderSubpageTitle(title, resolvedEffect)}
          </h1>
          {subtitle &&
            (usePlainBlurSub ? (
              <BlurInText
                triggerOnMount
                delay={0.16}
                className="text-xs sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed max-w-2xl"
              >
                {subtitle}
              </BlurInText>
            ) : (
              <TrackingBlurText
                triggerOnMount
                delay={0.14}
                className="text-xs sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed max-w-2xl"
              >
                {subtitle}
              </TrackingBlurText>
            ))}
        </div>
        {rightSlot && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease: EASE_LUXE }}
            className="shrink-0 w-full md:w-auto"
          >
            {rightSlot}
          </motion.div>
        )}
      </div>
      <HairlineDivider />
    </div>
  );
}

/**
 * Wrapper animasi masuk halaman publik agar perpindahan antar menu terasa mulus.
 */
export function ValenPageMotion({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE_LUXE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Reveal kartu saat masuk viewport dengan kurva EASE_LUXE.
 */
export function ValenReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: 'blur(3px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.55, delay, ease: EASE_LUXE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
