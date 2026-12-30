'use client';

import React from 'react';

export function BackgroundPattern() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* 1. Base Canvas adaptif: Warm Beige (#F5EFE6) di Light Mode / Deep Royal Blue (#0F2147) di Dark Mode */}
      <div className="absolute inset-0 bg-[#F5EFE6] dark:bg-[#0F2147] pointer-events-none" />

      {/* 2. Ambient Powder Blue & Royal Blue Glow Orbs */}
      <div
        className="absolute -top-24 right-[10%] w-[640px] max-w-[90vw] h-[420px] rounded-full blur-[130px] pointer-events-none opacity-80 dark:opacity-100"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(180, 210, 234, 0.28) 0%, transparent 72%)',
        }}
      />
      <div
        className="absolute bottom-[18%] left-1/2 -translate-x-1/2 w-[820px] max-w-[92vw] h-[420px] rounded-full blur-[140px] pointer-events-none opacity-65 dark:opacity-100"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(30, 64, 175, 0.14) 0%, transparent 72%)',
        }}
      />

      {/* 3. Subtle Architectural Dot Grid */}
      <div
        className="absolute inset-0 opacity-[0.06] dark:opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(15, 33, 71, 0.45) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* 4. Siluet Pohon & Persawahan Desa Pangawaren */}
      <div
        className="absolute bottom-0 left-0 right-0 w-full h-[50vh] sm:h-[58vh] lg:h-[66vh] max-h-[700px] pointer-events-none flex items-end justify-center overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to top, rgba(0,0,0,1) 45%, rgba(0,0,0,0.82) 76%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, rgba(0,0,0,1) 45%, rgba(0,0,0,0.82) 76%, rgba(0,0,0,0) 100%)',
        }}
      >
        <div
          className="w-full h-full max-w-[2100px] mx-auto opacity-[0.06] dark:opacity-[0.12] bg-no-repeat bg-bottom bg-cover"
          style={{ backgroundImage: "url('/images/layansari-tree-silhouette-dark.webp')" }}
        />
      </div>

      {/* 5. Transisi Halus Dasar Horizon ke Footer */}
      <div className="absolute bottom-0 inset-x-0 h-24 sm:h-32 bg-gradient-to-t from-[#F5EFE6] dark:from-[#0F2147] to-transparent pointer-events-none" />
    </div>
  );
}
