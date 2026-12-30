'use client';

import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Check, ChevronDown, Plus, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  MIN_ELECTION_YEAR,
  MAX_ELECTION_YEAR,
  isValidElectionYear,
} from '@/lib/pemilu-pilkada-years';
import { PemiluPilkadaCategory } from '@/lib/types';

const CATEGORY_LABELS: Record<PemiluPilkadaCategory, string> = {
  pemilu: 'Pemilu',
  pilkada: 'Pilkada',
  pilkades: 'Pilkades',
};

interface CustomYearPickerProps {
  mode: 'admin' | 'public';
  category: PemiluPilkadaCategory;
  selectedYear: number;
  years: number[];
  onSelectYear: (year: number) => void;
  onAddYear?: (year: number) => Promise<void> | void;
  onRemoveYear?: (year: number) => Promise<void> | void;
  isUpdating?: boolean;
  className?: string;
}

export function CustomYearPicker({
  mode,
  category,
  selectedYear,
  years,
  onSelectYear,
  onAddYear,
  onRemoveYear,
  isUpdating = false,
  className,
}: CustomYearPickerProps) {
  const [open, setOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const isPublic = mode === 'public';
  const categoryLabel = CATEGORY_LABELS[category];

  // Pastikan tahun yang sedang aktif tetap tampil di daftar pilihan
  const displayYears = React.useMemo(() => {
    const merged = Array.from(new Set([...years, selectedYear]));
    return merged.sort((a, b) => b - a);
  }, [years, selectedYear]);

  const handleSelect = (year: number) => {
    onSelectYear(year);
    setOpen(false);
  };

  const handleAddCustomYear = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setInputError(null);
    const trimmed = customInput.trim();
    if (!/^\d{4}$/.test(trimmed)) {
      setInputError('Masukkan 4 digit tahun (contoh: 2029).');
      return;
    }
    const parsed = Number(trimmed);
    if (!isValidElectionYear(parsed)) {
      setInputError(`Tahun harus antara ${MIN_ELECTION_YEAR}–${MAX_ELECTION_YEAR}.`);
      return;
    }
    if (displayYears.includes(parsed)) {
      onSelectYear(parsed);
      setCustomInput('');
      setOpen(false);
      return;
    }
    if (onAddYear) {
      await onAddYear(parsed);
    }
    setCustomInput('');
    setOpen(false);
  };

  const handleRemove = async (e: React.MouseEvent, year: number) => {
    e.stopPropagation();
    if (!onRemoveYear || displayYears.length <= 1) return;
    await onRemoveYear(year);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={`Pilih tahun ${categoryLabel}`}
          className={cn(
            'justify-between gap-2 rounded-xl text-xs font-bold transition-all',
            isPublic
              ? 'w-40 h-9 sm:h-10 bg-slate-900/90 border border-white/20 text-white hover:bg-slate-800 hover:text-white font-mono focus-visible:ring-2 focus-visible:ring-[#D4B37A]'
              : 'w-40 h-10 bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700',
            className
          )}
        >
          <span className="flex items-center gap-1.5 truncate">
            <Calendar
              className={cn(
                'h-3.5 w-3.5 shrink-0',
                isPublic ? 'text-[#D4B37A]' : 'text-emerald-700 dark:text-emerald-400'
              )}
            />
            <span>Tahun {selectedYear}</span>
          </span>
          {isUpdating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin opacity-70 shrink-0" />
          ) : (
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
                open && 'rotate-180',
                isPublic ? 'text-stone-300' : 'text-slate-500'
              )}
            />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={6}
        className={cn(
          'w-72 p-3.5 rounded-2xl shadow-xl',
          isPublic
            ? 'bg-[#16221A] border border-white/15 text-[#F4F1EA]'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white'
        )}
      >
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'text-[11px] font-bold uppercase tracking-wider',
                isPublic ? 'text-[#D4B37A]' : 'text-slate-600 dark:text-slate-300'
              )}
            >
              Pilihan Tahun {categoryLabel}
            </span>
            <span
              className={cn(
                'text-[10px] font-mono px-2 py-0.5 rounded-full',
                isPublic
                  ? 'bg-white/10 text-stone-300'
                  : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold'
              )}
            >
              {displayYears.length} tahun
            </span>
          </div>

          {/* Grid Pilihan Tahun */}
          <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
            {displayYears.map((year) => {
              const isSelected = year === selectedYear;
              return (
                <div
                  key={year}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelect(year)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelect(year);
                    }
                  }}
                  className={cn(
                    'group relative flex items-center justify-center gap-1 h-9 px-2 rounded-xl text-xs font-mono font-bold cursor-pointer select-none transition-all border',
                    isPublic
                      ? isSelected
                        ? 'bg-[#DFC9A8] text-[#0F2147] border-[#DFC9A8] shadow-sm'
                        : 'bg-white/5 hover:bg-white/15 text-stone-200 border-white/10'
                      : isSelected
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-white/10'
                  )}
                >
                  {isSelected && <Check className="h-3 w-3 shrink-0" />}
                  <span>{year}</span>

                  {!isPublic && onRemoveYear && displayYears.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleRemove(e, year)}
                      title={`Hapus tahun ${year}`}
                      aria-label={`Hapus tahun ${year}`}
                      className={cn(
                        'absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity shadow-xs',
                        'bg-rose-600 text-white hover:bg-rose-700'
                      )}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tambah Tahun Custom (Khusus Admin) */}
          {!isPublic && onAddYear && (
            <div className="pt-2.5 border-t border-slate-200 dark:border-white/10 space-y-2">
              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Tambah Tahun Custom
              </div>
              <form onSubmit={handleAddCustomYear} className="flex items-center gap-1.5">
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={customInput}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setCustomInput(digitsOnly);
                    if (inputError) setInputError(null);
                  }}
                  placeholder="Contoh: 2029"
                  className="h-8 text-xs font-mono rounded-lg flex-1"
                  disabled={isUpdating}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={isUpdating || customInput.length !== 4}
                  className="h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold gap-1 shrink-0"
                >
                  {isUpdating ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Plus className="h-3 w-3" />
                  )}
                  <span>Tambah</span>
                </Button>
              </form>
              {inputError && (
                <p className="text-[10px] text-rose-600 font-medium">{inputError}</p>
              )}
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                Daftar tahun otomatis tersinkronisasi dengan halaman publik{' '}
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  /pemilu-pilkada
                </span>
                .
              </p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
