'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/logo';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { EyebrowPill, SpotlightCard } from '@/components/landing/MicroMotion';
import { SplitTextReveal, TrackingBlurText } from '@/components/landing/TypographyEffects';
import { EASE_LUXE } from '@/components/landing/motion-variants';

export default function PortalPage() {
  const router = useRouter();

  return (
    <div className="valen-subpage landing-valen relative min-h-screen flex items-center justify-center bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] p-4 font-sans overflow-x-clip">
      <BackgroundPattern />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: EASE_LUXE }}
        className="relative z-10 w-full max-w-md"
      >
        <SpotlightCard className="rounded-[26px] bg-[#FCF9F4] dark:bg-[#162C5B]/92 border-[#0F2147]/15 dark:border-[#B4D2EA]/28 p-7 sm:p-8 text-center hover:translate-y-0 shadow-lg">
          <div className="space-y-5">
            <div className="flex justify-center">
              <div className="inline-flex items-center justify-center rounded-2xl bg-[#0F2147] px-4 py-2 shadow-sm border border-[#B4D2EA]/20">
                <Logo />
              </div>
            </div>

            <div className="space-y-2.5">
              <EyebrowPill>PORTAL LAYANAN PUBLIK</EyebrowPill>
              <h1 className="font-sans font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#0F2147] dark:text-[#F5EFE6]">
                <SplitTextReveal text="Portal Layanan Digital" triggerOnMount />
              </h1>
              <TrackingBlurText
                triggerOnMount
                delay={0.14}
                className="text-xs sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed"
              >
                Warga dapat langsung menggunakan layanan publik tanpa mengisi data telepon atau email. Login hanya untuk perangkat &amp; admin desa.
              </TrackingBlurText>
            </div>

            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="group w-full h-12 rounded-full bg-[#1E40AF] dark:bg-[#F5EFE6] hover:bg-[#0F2147] dark:hover:bg-[#B4D2EA] text-[#F5EFE6] dark:text-[#0F2147] font-semibold text-xs uppercase tracking-[0.15em] inline-flex items-center justify-center gap-2 transition-all duration-300 active:scale-[0.98] cursor-pointer"
            >
              <span>Masuk ke Layanan</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <div className="pt-4 border-t border-[#0F2147]/12 dark:border-white/12 flex items-center justify-center gap-2 text-xs text-[#3B5075] dark:text-[#D2E4F4]">
              <ShieldCheck className="h-4 w-4 text-[#1E40AF] dark:text-[#DFC9A8] shrink-0" />
              <span>Akses layanan publik tersedia tanpa registrasi tambahan.</span>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}
