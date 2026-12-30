'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/components/theme/ThemeProvider';
import { cn } from '@/lib/utils';
import { Moon, Sun } from 'lucide-react';

interface NightModeSwitchProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function NightModeSwitch({ className, size = 'md' }: NightModeSwitchProps) {
  const { isDark, toggleTheme } = useTheme();
  const isSmall = size === 'sm';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Mode Malam Aktif — Klik untuk Mode Siang' : 'Mode Siang Aktif — Klik untuk Mode Malam'}
      onClick={toggleTheme}
      title={isDark ? 'Mode Malam Aktif — Klik untuk Mode Siang' : 'Mode Siang Aktif — Klik untuk Mode Malam'}
      className={cn(
        'group relative inline-flex items-center shrink-0 cursor-pointer select-none rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B4D2EA] focus-visible:ring-offset-2',
        isSmall ? 'h-[26px] w-[48px] p-[2px]' : 'h-[30px] w-[56px] p-[2.5px]',
        isDark
          ? 'bg-[#162C5B] border border-[#B4D2EA]/40 shadow-[inset_0_2px_4px_rgba(4,10,26,0.55)]'
          : 'bg-[#E4EFF8] border border-[#0F2147]/20 shadow-[inset_0_1px_3px_rgba(15,33,71,0.12)]',
        'hover:scale-105 active:scale-95',
        className
      )}
    >
      <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none select-none">
        <Sun
          className={cn(
            isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5',
            'text-[#DFC9A8] transition-opacity duration-300',
            isDark ? 'opacity-45' : 'opacity-0'
          )}
        />
        <Moon
          className={cn(
            isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5',
            'text-[#1E40AF] transition-opacity duration-300',
            isDark ? 'opacity-0' : 'opacity-45'
          )}
        />
      </div>

      <motion.div
        layout
        transition={{
          type: 'spring',
          stiffness: 500,
          damping: 32,
        }}
        className={cn(
          'relative rounded-full flex items-center justify-center pointer-events-none z-10 transition-colors',
          isSmall ? 'h-[22px] w-[22px]' : 'h-[25px] w-[25px]',
          isDark ? (isSmall ? 'left-[22px]' : 'left-[26px]') : 'left-0',
          isDark
            ? 'bg-gradient-to-br from-[#0F2147] to-[#1B3468] text-[#B4D2EA] border border-[#B4D2EA]/55 shadow-[0_2px_6px_rgba(4,10,26,0.65)]'
            : 'bg-gradient-to-br from-[#FCF9F4] to-[#EFE7DA] text-[#0F2147] border border-[#0F2147]/20 shadow-[0_2px_6px_rgba(15,33,71,0.16)]'
        )}
      >
        <motion.div
          key={isDark ? 'moon' : 'sun'}
          initial={{ rotate: -45, scale: 0.7, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {isDark ? (
            <Moon className={cn(isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5', 'fill-[#B4D2EA]/35 text-[#B4D2EA]')} />
          ) : (
            <Sun className={cn(isSmall ? 'h-3 w-3' : 'h-3.5 w-3.5', 'fill-[#DFC9A8]/50 text-[#1E40AF]')} />
          )}
        </motion.div>
      </motion.div>
    </button>
  );
}
