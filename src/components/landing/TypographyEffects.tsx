'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '@/lib/utils';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';

export { AnimatedCounter, ScrollSplitText, MountSplitText } from './MicroMotion';

/**
 * 1. SPLIT TEXT REVEAL (Per-kata naik bergantian dari balik mask)
 */
export function SplitTextReveal({
  text,
  triggerOnMount = false,
  delay = 0.04,
  className,
}: {
  text: string;
  triggerOnMount?: boolean;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const isActive = triggerOnMount || inView;

  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const words = useMemo(() => safeText.trim().split(/\s+/).filter(Boolean), [safeText]);

  if (prefersReduced) {
    return (
      <span ref={ref} className={className}>
        {safeText}
      </span>
    );
  }

  return (
    <span ref={ref} suppressHydrationWarning className={cn('inline-block', className)}>
      <span suppressHydrationWarning className="sr-only">{safeText}</span>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom py-[0.09em] -my-[0.09em]"
          >
            <motion.span
              initial={{ y: '115%', opacity: 0, rotateX: -28 }}
              animate={isActive ? { y: '0%', opacity: 1, rotateX: 0 } : { y: '115%', opacity: 0, rotateX: -28 }}
              transition={{
                duration: 0.72,
                delay: delay + idx * 0.065,
                ease: EASE_LUXE,
              }}
              className="inline-block will-change-transform origin-bottom"
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
}

/**
 * 2. EDITORIAL MARQUEE (Running text mewah kanan ke kiri, jeda saat hover)
 */
export function EditorialMarquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-label="Sorotan Portal Desa Pangawaren"
      className={cn(
        'relative w-full overflow-hidden border-y border-[#B4D2EA]/20 bg-[#0F2147] py-3.5 select-none',
        className
      )}
    >
      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-[#0F2147] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-[#0F2147] to-transparent"
      />

      <div
        className={cn(
          'flex w-max items-center gap-8',
          !prefersReduced && 'valen-marquee-track hover:[animation-play-state:paused]'
        )}
      >
        {[0, 1].map((dup) => (
          <div key={dup} aria-hidden={dup === 1} className="flex items-center gap-8 shrink-0">
            {items.map((item, idx) => (
              <div key={`${dup}-${idx}`} className="flex items-center gap-8 shrink-0">
                <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F6EFE4]/75 hover:text-[#DFC9A8] transition-colors">
                  {item}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#DFC9A8]/70 shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 3. TEXT SCRAMBLE / GLITCH DECODE (Mengacak kode lalu terkunci ke teks asli)
 */
const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/•—';

export function ScrambleDecodeText({
  text,
  triggerOnMount = false,
  durationMs = 680,
  className,
}: {
  text: string;
  triggerOnMount?: boolean;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const isActive = triggerOnMount || inView;
  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const [rendered, setRendered] = useState(safeText);

  useEffect(() => {
    if (prefersReduced || !isActive) {
      setRendered(safeText);
      return;
    }

    let frame = 0;
    const totalFrames = Math.max(12, Math.round(durationMs / 32));
    const chars = Array.from(safeText);

    const interval = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const lockedCount = Math.floor(progress * chars.length);

      const next = chars
        .map((ch, idx) => {
          if (ch === ' ' || ch === '\n' || ch === '•' || ch === '—') return ch;
          if (idx < lockedCount) return ch;
          return SCRAMBLE_GLYPHS[(idx + frame * 7) % SCRAMBLE_GLYPHS.length];
        })
        .join('');

      setRendered(next);

      if (frame >= totalFrames) {
        window.clearInterval(interval);
        setRendered(safeText);
      }
    }, 32);

    return () => window.clearInterval(interval);
  }, [safeText, isActive, durationMs, prefersReduced]);

  return (
    <span ref={ref} suppressHydrationWarning className={cn('inline-block', className)}>
      <span suppressHydrationWarning className="sr-only">{safeText}</span>
      <span aria-hidden="true">{rendered}</span>
    </span>
  );
}

/**
 * 4. TYPEWRITER TEXT (Huruf muncul satu per satu dengan kursor brass berkedip halus)
 */
export function TypewriterText({
  text,
  triggerOnMount = false,
  delay = 0.05,
  showCursor = true,
  className,
}: {
  text: string;
  triggerOnMount?: boolean;
  delay?: number;
  showCursor?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const isActive = triggerOnMount || inView;
  const [visibleCount, setVisibleCount] = useState(0);
  const [done, setDone] = useState(false);

  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const chars = useMemo(() => Array.from(safeText), [safeText]);

  useEffect(() => {
    if (prefersReduced) {
      setVisibleCount(chars.length);
      setDone(true);
      return;
    }
    if (!isActive) return;

    setVisibleCount(0);
    setDone(false);

    const stepMs = Math.min(34, Math.max(16, Math.round(920 / Math.max(chars.length, 1))));
    let idx = 0;
    let intervalId: number | undefined;

    const startTimeout = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        idx += 1;
        setVisibleCount(idx);
        if (idx >= chars.length) {
          if (intervalId) window.clearInterval(intervalId);
          setDone(true);
        }
      }, stepMs);
    }, delay * 1000);

    return () => {
      window.clearTimeout(startTimeout);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [chars, isActive, delay, prefersReduced]);

  return (
    <span ref={ref} className={cn('inline-block', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.slice(0, visibleCount).join('')}
        {showCursor && (
          <motion.span
            aria-hidden="true"
            animate={done ? { opacity: [1, 0, 1, 0] } : { opacity: [1, 0.2, 1] }}
            transition={
              done
                ? { duration: 1.1, times: [0, 0.35, 0.7, 1], ease: 'easeOut' }
                : { duration: 0.65, repeat: Infinity }
            }
            className="inline-block w-[0.07em] h-[0.86em] bg-[#DFC9A8] ml-[0.08em] align-[-0.08em] rounded-full"
          />
        )}
      </span>
    </span>
  );
}

/**
 * 5. TRACKING + BLUR-IN TEXT (Subjudul melebar/mengunci halus dari buram ke tajam)
 */
export function TrackingBlurText({
  children,
  triggerOnMount = false,
  delay = 0.12,
  fromTracking = '0.07em',
  toTracking = '0em',
  className,
}: {
  children: React.ReactNode;
  triggerOnMount?: boolean;
  delay?: number;
  fromTracking?: string;
  toTracking?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <p className={className}>{children}</p>;
  }

  const initialProps = {
    opacity: 0,
    y: 8,
  };
  const targetProps = {
    opacity: 1,
    y: 0,
  };

  if (triggerOnMount) {
    return (
      <motion.p
        initial={initialProps}
        animate={targetProps}
        transition={{ duration: 0.95, delay, ease: EASE_LUXE }}
        className={cn('will-change-transform', className)}
      >
        {children}
      </motion.p>
    );
  }

  return (
    <motion.p
      initial={initialProps}
      whileInView={targetProps}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.95, delay, ease: EASE_LUXE }}
      className={cn('will-change-transform', className)}
    >
      {children}
    </motion.p>
  );
}

/**
 * 6. LETTER WAVE TEXT (Huruf bergelombang lembut seperti riak air — cocok untuk Desa Wisata)
 */
export function LetterWaveText({
  text,
  triggerOnMount = false,
  delay = 0.04,
  className,
}: {
  text: string;
  triggerOnMount?: boolean;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const isActive = triggerOnMount || inView;

  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const words = useMemo(() => {
    let cursor = 0;
    return safeText
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => {
        const chars = Array.from(word).map((char) => {
          const idx = cursor;
          cursor += 1;
          return { char, idx };
        });
        return { word, chars };
      });
  }, [safeText]);

  if (prefersReduced) {
    return (
      <span ref={ref} className={className}>
        {safeText}
      </span>
    );
  }

  return (
    <span ref={ref} suppressHydrationWarning className={cn('inline-block', className)}>
      <span suppressHydrationWarning className="sr-only">{safeText}</span>
      {words.map((wordObj, wIdx) => (
        <React.Fragment key={`${wordObj.word}-${wIdx}`}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {wordObj.chars.map(({ char, idx }) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                animate={
                  isActive
                    ? {
                        opacity: 1,
                        y: [18, -8, 3, 0],
                      }
                    : { opacity: 0, y: 18 }
                }
                transition={{
                  duration: 0.9,
                  delay: delay + idx * 0.032,
                  times: [0, 0.45, 0.78, 1],
                  ease: EASE_LUXE,
                }}
                whileHover={{ y: -5, color: '#DFC9A8', transition: { duration: 0.2 } }}
                className="inline-block will-change-transform"
              >
                {char}
              </motion.span>
            ))}
          </span>
          {wIdx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
}

/**
 * 7. MASK REVEAL TEXT (Muncul naik tegas dari balik garis batas tak terlihat)
 */
export function MaskRevealText({
  children,
  triggerOnMount = false,
  delay = 0.04,
  className,
}: {
  children: React.ReactNode;
  triggerOnMount?: boolean;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={cn('inline-block', className)}>{children}</span>;
  }

  return (
    <span
      className={cn(
        'inline-block overflow-hidden align-bottom py-[0.08em] -my-[0.08em]',
        className
      )}
    >
      <motion.span
        initial={{ y: '108%', opacity: 0.15 }}
        {...(triggerOnMount
          ? { animate: { y: '0%', opacity: 1 } }
          : { whileInView: { y: '0%', opacity: 1 }, viewport: VIEWPORT_ONCE })}
        transition={{ duration: 0.78, delay, ease: EASE_LUXE }}
        className="inline-block will-change-transform"
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * 8. HIGHLIGHTER WIPE TEXT (Sapuan lembut Champagne Brass / Emerald di belakang teks)
 */
export function HighlighterWipeText({
  children,
  triggerOnMount = false,
  delay = 0.28,
  highlightClassName = 'bg-[#DFC9A8]/22 border-b-2 border-[#DFC9A8]/70',
  className,
}: {
  children: React.ReactNode;
  triggerOnMount?: boolean;
  delay?: number;
  highlightClassName?: string;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <span className={cn('relative inline-block px-1.5 -mx-1.5 rounded-md', className)}>
      <motion.span
        aria-hidden="true"
        initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
        {...(triggerOnMount
          ? { animate: { scaleX: 1 } }
          : { whileInView: { scaleX: 1 }, viewport: VIEWPORT_ONCE })}
        transition={{ duration: 0.85, delay, ease: EASE_LUXE }}
        className={cn(
          'absolute inset-x-0 bottom-[0.04em] top-[0.12em] origin-left rounded-md pointer-events-none',
          highlightClassName
        )}
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
}

/**
 * 9. BLUR-IN TEXT (Teks muncul lembut dari kondisi blur lalu tajam)
 */
export function BlurInText({
  children,
  triggerOnMount = false,
  delay = 0.1,
  className,
}: {
  children: React.ReactNode;
  triggerOnMount?: boolean;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <p className={className}>{children}</p>;
  }

  return (
    <motion.p
      initial={{ opacity: 0, y: 8 }}
      {...(triggerOnMount
        ? { animate: { opacity: 1, y: 0 } }
        : { whileInView: { opacity: 1, y: 0 }, viewport: VIEWPORT_ONCE })}
      transition={{ duration: 0.65, delay, ease: EASE_LUXE }}
      className={cn('will-change-transform', className)}
    >
      {children}
    </motion.p>
  );
}

/**
 * 11. SPRING POP TEXT (Kata muncul membesar lalu memantul elastis lembut)
 */
export function SpringPopText({
  text,
  triggerOnMount = false,
  delay = 0.04,
  className,
}: {
  text: string;
  triggerOnMount?: boolean;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReduced = useReducedMotion();
  const isActive = triggerOnMount || inView;

  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const words = useMemo(() => safeText.trim().split(/\s+/).filter(Boolean), [safeText]);

  if (prefersReduced) {
    return (
      <span ref={ref} className={className}>
        {safeText}
      </span>
    );
  }

  return (
    <span ref={ref} suppressHydrationWarning className={cn('inline-block', className)}>
      <span suppressHydrationWarning className="sr-only">{safeText}</span>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.65, y: 14 }}
            animate={isActive ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.65, y: 14 }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 17,
              mass: 0.7,
              delay: delay + idx * 0.085,
            }}
            className="inline-block will-change-transform origin-bottom"
          >
            {word}
          </motion.span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
}

/**
 * 12. TEXT MORPH (Satu kata berubah bentuk halus menjadi kata lain di tempat yang sama)
 */
export function MorphingWord({
  words,
  intervalMs = 2800,
  className,
}: {
  words: string[];
  intervalMs?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || words.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [words.length, intervalMs, prefersReduced]);

  const current = words[index] || words[0] || '';

  if (prefersReduced) {
    return <span className={cn('inline-block text-[#DFC9A8]', className)}>{current}</span>;
  }

  return (
    <span className={cn('relative inline-grid align-bottom', className)}>
      <AnimatePresence mode="wait">
        <motion.span
          key={current}
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 1.02 }}
          transition={{ duration: 0.55, ease: EASE_LUXE }}
          className="col-start-1 row-start-1 inline-block text-[#DFC9A8] will-change-transform"
        >
          {current}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * 13. KINETIC TYPOGRAPHY (Dua bagian judul bergerak dinamis berlawanan arah mengikuti scroll)
 */
export function KineticScrollTitle({
  leftText,
  rightText,
  className,
}: {
  leftText: string;
  rightText: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.45 });
  const leftX = useTransform(smooth, [0, 1], [-28, 0]);
  const rightX = useTransform(smooth, [0, 1], [28, 0]);
  const opacity = useTransform(smooth, [0, 0.55, 1], [0.25, 0.9, 1]);

  if (prefersReduced) {
    return (
      <span ref={ref} className={cn('inline-block', className)}>
        {leftText} {rightText}
      </span>
    );
  }

  return (
    <span ref={ref} className={cn('inline-flex flex-wrap items-baseline gap-x-[0.26em]', className)}>
      <motion.span style={{ x: leftX, opacity }} className="inline-block will-change-transform">
        {leftText}
      </motion.span>
      <motion.span
        style={{ x: rightX, opacity }}
        className="inline-block text-[#DFC9A8] will-change-transform"
      >
        {rightText}
      </motion.span>
    </span>
  );
}

/**
 * 14. STROKE / OUTLINE FILL (Awalnya garis tepi elegan, lalu perlahan terisi warna penuh)
 */
export function StrokeFillText({
  text,
  triggerOnMount = false,
  delay = 0.08,
  strokeColor = 'rgba(223, 201, 168, 0.72)',
  fillClassName = 'text-[#F6EFE4]',
  className,
}: {
  text: string;
  triggerOnMount?: boolean;
  delay?: number;
  strokeColor?: string;
  fillClassName?: string;
  className?: string;
}) {
  const safeText = typeof text === 'string' ? text : String(text ?? '');
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={cn(fillClassName, className)}>{safeText}</span>;
  }

  return (
    <span className={cn('relative inline-block', className)}>
      {/* Layer 1: Outline / Stroke */}
      <span
        aria-hidden="true"
        style={{
          color: 'transparent',
          WebkitTextStroke: `1.25px ${strokeColor}`,
        }}
        className="inline-block select-none"
      >
        {safeText}
      </span>

      {/* Layer 2: Solid Fill Sweep (kiri -> kanan) */}
      <motion.span
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        {...(triggerOnMount
          ? { animate: { clipPath: 'inset(0 0% 0 0)' } }
          : { whileInView: { clipPath: 'inset(0 0% 0 0)' }, viewport: VIEWPORT_ONCE })}
        transition={{ duration: 1.15, delay, ease: EASE_LUXE }}
        className={cn('absolute inset-0 inline-block will-change-transform', fillClassName)}
      >
        {safeText}
      </motion.span>
    </span>
  );
}

export type TypographyEffectVariant =
  | 'mask'
  | 'split'
  | 'scramble'
  | 'stroke-fill'
  | 'spring-pop'
  | 'wave'
  | 'typewriter'
  | 'highlighter';

/**
 * Helper terpadu untuk Judul & Subjudul di setiap tab, sub-menu, dan halaman workspace.
 * Secara otomatis merender efek judul yang dipilih + subjudul Blur-in/Tracking.
 */
export function ValenSectionHeader({
  eyebrow,
  title,
  subtitle,
  effect = 'mask',
  triggerOnMount = false,
  align = 'left',
  accentColor,
  className,
  titleClassName,
  subtitleClassName,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  effect?: TypographyEffectVariant;
  triggerOnMount?: boolean;
  align?: 'left' | 'center';
  accentColor?: string;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}) {
  const renderTitle = () => {
    switch (effect) {
      case 'scramble':
        return <ScrambleDecodeText text={title} triggerOnMount={triggerOnMount} durationMs={660} />;
      case 'stroke-fill':
        return (
          <StrokeFillText
            text={title}
            triggerOnMount={triggerOnMount}
            strokeColor={accentColor || 'rgba(223, 201, 168, 0.72)'}
          />
        );
      case 'typewriter':
        return <TypewriterText text={title} triggerOnMount={triggerOnMount} />;
      case 'split':
        return <SplitTextReveal text={title} triggerOnMount={triggerOnMount} />;
      case 'spring-pop':
        return <SpringPopText text={title} triggerOnMount={triggerOnMount} />;
      case 'wave':
        return <LetterWaveText text={title} triggerOnMount={triggerOnMount} />;
      case 'highlighter':
        return (
          <MaskRevealText triggerOnMount={triggerOnMount}>
            <HighlighterWipeText triggerOnMount={triggerOnMount} delay={0.28}>
              {title}
            </HighlighterWipeText>
          </MaskRevealText>
        );
      case 'mask':
      default:
        return <MaskRevealText triggerOnMount={triggerOnMount}>{title}</MaskRevealText>;
    }
  };

  return (
    <div className={cn('space-y-1.5', align === 'center' && 'text-center', className)}>
      {eyebrow && (
        <p
          className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ color: accentColor || 'var(--ws-accent, #DFC9A8)' }}
        >
          <ScrambleDecodeText text={eyebrow} triggerOnMount={triggerOnMount} durationMs={520} />
        </p>
      )}
      <h2
        className={cn(
          'font-sans font-bold text-xl sm:text-2xl tracking-[-0.02em] text-[#F6EFE4] leading-snug',
          titleClassName
        )}
      >
        {renderTitle()}
      </h2>
      {subtitle && (
        <TrackingBlurText
          triggerOnMount={triggerOnMount}
          delay={0.12}
          className={cn(
            'text-xs sm:text-sm text-[#B4D2EA] leading-relaxed',
            align === 'center' && 'mx-auto max-w-2xl',
            subtitleClassName
          )}
        >
          {subtitle}
        </TrackingBlurText>
      )}
    </div>
  );
}
