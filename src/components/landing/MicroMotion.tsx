'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  animate,
  useInView,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { cn } from '@/lib/utils';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';

export function SpotlightCard({
  children,
  className,
  onMouseMove,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={cardRef}
      {...props}
      onMouseMove={handleMouseMove}
      className={cn(
        'valen-spotlight-card rounded-[20px] bg-[#FCF9F4] dark:bg-white/[0.04] border border-[#0F2147]/12 dark:border-white/12 hover:border-[#1E40AF]/45 dark:hover:border-[#B4D2EA]/45 transition-all duration-300 hover:-translate-y-1',
        className
      )}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export function HairlineDivider({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.85, ease: EASE_LUXE }}
      className={cn('h-px w-full bg-[#0F2147]/12 dark:bg-white/12 origin-left', className)}
    />
  );
}

export function EyebrowPill({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.55, ease: EASE_LUXE }}
      className={cn(
        'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#1E40AF]/30 dark:border-[#B4D2EA]/45 bg-[#E4EFF8] dark:bg-[#B4D2EA]/12 font-mono text-[10px] uppercase tracking-[0.2em] text-[#1E40AF] dark:text-[#DFC9A8]',
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#1E40AF] dark:bg-[#B4D2EA] animate-pulse" />
      <span>{children}</span>
    </motion.span>
  );
}

export function AnimatedCounter({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1.35,
  formatValue,
  className,
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  formatValue?: (val: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();
  const prevTargetRef = useRef<number>(0);

  const formatNum = (val: number) =>
    formatValue ? formatValue(val) : formatIdNumber(val, decimals);

  const [display, setDisplay] = useState(() =>
    prefersReducedMotion ? formatNum(target) : formatNum(0)
  );

  useEffect(() => {
    const safeTarget = Number.isFinite(target) ? target : 0;
    if (prefersReducedMotion) {
      setDisplay(formatNum(safeTarget));
      prevTargetRef.current = safeTarget;
      return;
    }
    if (!isInView) return;

    const fromVal = prevTargetRef.current;
    const controls = animate(fromVal, safeTarget, {
      duration,
      ease: EASE_LUXE,
      onUpdate: (latest) => {
        setDisplay(formatNum(latest));
      },
      onComplete: () => {
        setDisplay(formatNum(safeTarget));
        prevTargetRef.current = safeTarget;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, target, decimals, duration, prefersReducedMotion]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function SpringTypewriterTitle({
  text,
  lines,
  triggerOnMount = false,
  delay = 0.04,
  showCursor = true,
  className,
}: {
  text?: string;
  lines?: Array<{ text: string; className?: string }>;
  triggerOnMount?: boolean;
  delay?: number;
  showCursor?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const prefersReducedMotion = useReducedMotion();
  const isActive = triggerOnMount || inView;

  const normalizedLines = useMemo(() => {
    if (lines && lines.length > 0) return lines;
    return [{ text: text || '', className: undefined }];
  }, [lines, text]);

  const parsed = useMemo(() => {
    let cursor = 0;
    const structured = normalizedLines.map((line) => {
      const words = line.text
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
      return { words, className: line.className };
    });
    return { structured, totalChars: cursor };
  }, [normalizedLines]);

  const fullText = normalizedLines.map((l) => l.text).join(' ');
  const charStep = Math.min(0.03, Math.max(0.014, 0.85 / Math.max(parsed.totalChars, 1)));
  const totalTypingTime = delay + parsed.totalChars * charStep;

  if (prefersReducedMotion) {
    return (
      <span ref={ref} className={className}>
        {normalizedLines.map((line, i) => (
          <span key={i} className={cn(i > 0 && 'block', line.className)}>
            {line.text}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span ref={ref} className={cn('inline-block', className)}>
      <span className="sr-only">{fullText}</span>
      {parsed.structured.map((lineObj, lineIdx) => {
        const isLastLine = lineIdx === parsed.structured.length - 1;
        return (
          <span
            key={lineIdx}
            aria-hidden="true"
            className={cn(lineIdx > 0 && 'block', lineObj.className)}
          >
            {lineObj.words.map((wordObj, wordIdx) => (
              <React.Fragment key={`${lineIdx}-${wordIdx}`}>
                <span className="inline-block whitespace-nowrap">
                  {wordObj.chars.map(({ char, idx }) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, scale: 0.45, y: 12 }}
                      animate={
                        isActive
                          ? { opacity: 1, scale: 1, y: 0 }
                          : { opacity: 0, scale: 0.45, y: 12 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 18,
                        mass: 0.55,
                        delay: delay + idx * charStep,
                      }}
                      className="inline-block will-change-transform origin-bottom"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
                {wordIdx < lineObj.words.length - 1 ? ' ' : null}
              </React.Fragment>
            ))}
            {showCursor && isLastLine && (
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={isActive ? { opacity: [0, 1, 1, 0] } : { opacity: 0 }}
                transition={{
                  duration: Math.max(0.55, totalTypingTime + 0.35),
                  times: [0, 0.08, 0.85, 1],
                  ease: 'easeOut',
                }}
                className="inline-block w-[0.07em] h-[0.82em] bg-[#1E40AF] dark:bg-[#B4D2EA] ml-[0.1em] align-[-0.06em] rounded-full"
              />
            )}
          </span>
        );
      })}
    </span>
  );
}

export function BlurTrackingSubtitle({
  children,
  triggerOnMount = false,
  delay = 0.14,
  className,
}: {
  children: React.ReactNode;
  triggerOnMount?: boolean;
  delay?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <p className={className}>{children}</p>;
  }

  const initialProps = { opacity: 0, y: 8 };
  const targetProps = { opacity: 1, y: 0 };

  if (triggerOnMount) {
    return (
      <motion.p
        initial={initialProps}
        animate={targetProps}
        transition={{ duration: 0.9, delay, ease: EASE_LUXE }}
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
      transition={{ duration: 0.9, delay, ease: EASE_LUXE }}
      className={cn('will-change-transform', className)}
    >
      {children}
    </motion.p>
  );
}

function formatIdNumber(value: number, decimals: number): string {
  return value.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

interface SplitCharScrollProps {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  enterRange?: [number, number];
  exitRange?: [number, number];
  mountAnimate?: boolean;
  mountDelayBase?: number;
}

function SplitCharScroll({
  char,
  index,
  total,
  progress,
  enterRange,
  exitRange,
  mountAnimate = false,
  mountDelayBase = 0.06,
}: SplitCharScrollProps) {
  const ratio = total > 1 ? index / (total - 1) : 0;

  const { inputRange, yOutput, opacityOutput, rotateXOutput } = useMemo(() => {
    if (enterRange && exitRange) {
      const enterSpan = enterRange[1] - enterRange[0];
      const enterDur = enterSpan * 0.48;
      const eStart = enterRange[0] + ratio * (enterSpan - enterDur);
      const eEnd = eStart + enterDur;

      const exitSpan = exitRange[1] - exitRange[0];
      const exitDur = exitSpan * 0.48;
      const xStart = exitRange[0] + ratio * (exitSpan - exitDur);
      const xEnd = xStart + exitDur;

      return {
        inputRange: [eStart, eEnd, xStart, xEnd],
        yOutput: ['118%', '0%', '0%', '-118%'],
        opacityOutput: [0, 1, 1, 0],
        rotateXOutput: [-36, 0, 0, 36],
      };
    }

    if (enterRange) {
      const enterSpan = enterRange[1] - enterRange[0];
      const enterDur = enterSpan * 0.48;
      const eStart = enterRange[0] + ratio * (enterSpan - enterDur);
      const eEnd = eStart + enterDur;

      return {
        inputRange: [eStart, eEnd],
        yOutput: ['118%', '0%'],
        opacityOutput: [0, 1],
        rotateXOutput: [-36, 0],
      };
    }

    if (exitRange) {
      const exitSpan = exitRange[1] - exitRange[0];
      const exitDur = exitSpan * 0.48;
      const xStart = exitRange[0] + ratio * (exitSpan - exitDur);
      const xEnd = xStart + exitDur;

      return {
        inputRange: [xStart, xEnd],
        yOutput: ['0%', '-118%'],
        opacityOutput: [1, 0],
        rotateXOutput: [0, 36],
      };
    }

    return {
      inputRange: [0, 1],
      yOutput: ['0%', '0%'],
      opacityOutput: [1, 1],
      rotateXOutput: [0, 0],
    };
  }, [enterRange, exitRange, ratio]);

  const y = useTransform(progress, inputRange, yOutput);
  const opacity = useTransform(progress, inputRange, opacityOutput);
  const rotateX = useTransform(progress, inputRange, rotateXOutput);

  return (
    <span
      aria-hidden="true"
      className="inline-block overflow-hidden align-bottom py-[0.09em] -my-[0.09em]"
      style={{ perspective: '600px' }}
    >
      <motion.span
        style={{ y, opacity, rotateX }}
        className="inline-block will-change-transform origin-bottom"
      >
        {mountAnimate ? (
          <motion.span
            initial={{ y: '118%', opacity: 0, rotateX: -32 }}
            animate={{ y: '0%', opacity: 1, rotateX: 0 }}
            transition={{
              duration: 0.68,
              delay: mountDelayBase + index * 0.016,
              ease: EASE_LUXE,
            }}
            className="inline-block will-change-transform origin-bottom"
          >
            {char}
          </motion.span>
        ) : (
          char
        )}
      </motion.span>
    </span>
  );
}

export function ScrollSplitText({
  lines,
  progress,
  enterRange,
  exitRange,
  mountAnimate = false,
  className,
}: {
  lines: string[];
  progress: MotionValue<number>;
  enterRange?: [number, number];
  exitRange?: [number, number];
  mountAnimate?: boolean;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  const parsedLines = useMemo(() => {
    let cursor = 0;
    const structured = lines.map((line) => {
      const words = line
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
      return words;
    });
    return { structured, totalChars: cursor };
  }, [lines]);

  const fullText = lines.join(' ');

  if (prefersReducedMotion) {
    return (
      <span className={className}>
        {lines.map((line, i) => (
          <span key={i} className={i > 0 ? 'block' : undefined}>
            {line}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={cn('inline-block', className)}>
      <span className="sr-only">{fullText}</span>
      {parsedLines.structured.map((words, lineIdx) => (
        <span key={lineIdx} aria-hidden="true" className="block">
          {words.map((wordObj, wordIdx) => (
            <React.Fragment key={`${lineIdx}-${wordIdx}`}>
              <span className="inline-block whitespace-nowrap">
                {wordObj.chars.map(({ char, idx }) => (
                  <SplitCharScroll
                    key={idx}
                    char={char}
                    index={idx}
                    total={parsedLines.totalChars}
                    progress={progress}
                    enterRange={enterRange}
                    exitRange={exitRange}
                    mountAnimate={mountAnimate}
                  />
                ))}
              </span>
              {wordIdx < words.length - 1 ? ' ' : null}
            </React.Fragment>
          ))}
        </span>
      ))}
    </span>
  );
}

export function MountSplitText({
  text,
  delayBase = 0.08,
  className,
}: {
  text: string;
  delayBase?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  const parsedWords = useMemo(() => {
    let cursor = 0;
    return text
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
  }, [text]);

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={cn('inline-block', className)}>
      <span className="sr-only">{text}</span>
      {parsedWords.map((wordObj, wordIdx) => (
        <React.Fragment key={wordIdx}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {wordObj.chars.map(({ char, idx }) => (
              <span
                key={idx}
                className="inline-block overflow-hidden align-bottom py-[0.09em] -my-[0.09em]"
                style={{ perspective: '600px' }}
              >
                <motion.span
                  initial={{ y: '118%', opacity: 0, rotateX: -32 }}
                  animate={{ y: '0%', opacity: 1, rotateX: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: delayBase + idx * 0.018,
                    ease: EASE_LUXE,
                  }}
                  className="inline-block will-change-transform origin-bottom"
                >
                  {char}
                </motion.span>
              </span>
            ))}
          </span>
          {wordIdx < parsedWords.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </span>
  );
}
