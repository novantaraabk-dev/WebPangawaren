'use client';

import React, { useEffect, useState } from 'react';

export interface AtmosphericBackdropConfig {
  image: string;
  scrim?: string;
  glow?: string;
}

interface SubpageAtmosphericBackdropProps {
  image: string;
  scrim?: string;
  glow?: string;
  brightnessClassName?: string;
}

/**
 * Background foto atmosferik yang adaptif dengan tema 3 warna Desa Pangawaren:
 * - Light Mode (Default — Warm Beige Main): Foto lembut berkerudung Warm Beige (#F5EFE6 / #EFE7DA)
 *   agar judul Royal Blue (#0F2147) & deskripsi terbaca tajam dan hangat.
 * - Dark Mode (.dark — Deep Royal Blue): Foto redup berkerudung Deep Royal Navy (#0F2147)
 *   dengan pendar Powder Blue (#B4D2EA) lembut.
 */
export function SubpageAtmosphericBackdrop({
  image,
}: SubpageAtmosphericBackdropProps) {
  const [prevImage, setPrevImage] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string>(image);

  useEffect(() => {
    if (image === activeImage) return;
    setPrevImage(activeImage);
    setActiveImage(image);
    const timer = window.setTimeout(() => {
      setPrevImage(null);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [image, activeImage]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#F5EFE6] dark:bg-[#0F2147]"
      aria-hidden="true"
    >
      {prevImage && (
        <img
          src={prevImage}
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45 brightness-[1.04] saturate-[0.82] dark:opacity-45 dark:brightness-[0.48] dark:saturate-[1.08]"
        />
      )}
      <img
        key={activeImage}
        src={activeImage}
        alt=""
        decoding="async"
        fetchPriority="low"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-45 brightness-[1.04] saturate-[0.82] dark:opacity-45 dark:brightness-[0.48] dark:saturate-[1.08] animate-in fade-in duration-500"
      />

      {/* Light Mode Warm Beige Veil */}
      <div
        className="absolute inset-0 dark:hidden transition-all duration-500"
        style={{
          background:
            'linear-gradient(to bottom, rgba(245, 239, 230, 0.56) 0%, rgba(245, 239, 230, 0.74) 48%, rgba(239, 231, 218, 0.90) 100%)',
        }}
      />
      <div
        className="absolute inset-0 dark:hidden transition-all duration-500"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 85% 6%, rgba(180, 210, 234, 0.28), transparent 70%), radial-gradient(ellipse 55% 45% at 10% 85%, rgba(15, 33, 71, 0.06), transparent 72%)',
        }}
      />

      {/* Dark Mode Deep Royal Navy Veil */}
      <div
        className="absolute inset-0 hidden dark:block transition-all duration-500"
        style={{
          background:
            'linear-gradient(to bottom, rgba(15, 33, 71, 0.62) 0%, rgba(15, 33, 71, 0.76) 55%, rgba(11, 24, 54, 0.90) 100%)',
        }}
      />
      <div
        className="absolute inset-0 hidden dark:block transition-all duration-500"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 84% 8%, rgba(180, 210, 234, 0.16), transparent 72%), radial-gradient(ellipse 55% 45% at 12% 84%, rgba(223, 201, 168, 0.12), transparent 72%)',
        }}
      />
    </div>
  );
}

export const SUBPAGE_GLASS_CARD_CLASS =
  '[&_.neu-card-elevated]:!bg-[#FCF9F4]/95 dark:[&_.neu-card-elevated]:!bg-[#162C5B]/88 [&_.neu-card-elevated]:!border-[#0F2147]/12 dark:[&_.neu-card-elevated]:!border-[#B4D2EA]/20 [&_.neu-card-elevated]:shadow-[0_12px_30px_-10px_rgba(15,33,71,0.08)]';
