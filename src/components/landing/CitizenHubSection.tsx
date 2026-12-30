'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageSquareWarning, ArrowRight, PhoneCall } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { ImportantNumbersData } from '@/lib/types';
import { useVillageIdentity } from '@/lib/village-identity';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, SpotlightCard } from './MicroMotion';
import {
  HighlighterWipeText,
  StrokeFillText,
  TrackingBlurText,
} from './TypographyEffects';

export function CitizenHubSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();
  const numbersRef = useMemoFirebase(
    () => (firestore ? doc(firestore, 'villageProfile', 'importantNumbers') : null),
    [firestore]
  );
  const { data: numbersData } = useDoc<ImportantNumbersData>(numbersRef, {
    suppressGlobalError: true,
  });

  const servicePhone = numbersData?.servicePhoneNumber?.trim() || identity.teleponDesa;
  const servicePhoneHref = `tel:${servicePhone.replace(/[^0-9+]/g, '')}`;

  const findContact = (keyword: string) =>
    numbersData?.contacts?.find((c) => c.label.toLowerCase().includes(keyword.toLowerCase()));

  const bidanContact = findContact('bidan');
  const kadesContact = findContact('kepala desa');

  const emergencyContacts = [
    {
      code: '01',
      label: `Pelayanan Utama ${identity.sebutanDesa} ${identity.namaDesa}`,
      phone: servicePhone,
      href: servicePhoneHref,
    },
    {
      code: '02',
      label: bidanContact?.label || 'Bidan Desa (Kesehatan Ibu & Anak)',
      phone: bidanContact?.number || servicePhone,
      href: `tel:${(bidanContact?.number || servicePhone).replace(/[^0-9+]/g, '')}`,
    },
    {
      code: '03',
      label: kadesContact?.label || `Kantor Balai ${identity.sebutanDesa} ${identity.namaDesa}`,
      phone: kadesContact?.number || servicePhone,
      href: `tel:${(kadesContact?.number || servicePhone).replace(/[^0-9+]/g, '')}`,
    },
  ];

  return (
    <section
      id="hub-warga"
      aria-label="Pusat Aspirasi dan Kontak Siaga Desa Pangawaren"
      className="bg-[#EFE7DA] dark:bg-[#162C5B] border-t border-[#0F2147]/10 dark:border-white/[0.08] pt-10 sm:pt-24 pb-10 sm:pb-14 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12 space-y-6">
        {/* Framed Exceptional CTA Banner (Persis "Let's make something exceptional." di detik 00:17) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.65, ease: EASE_LUXE }}
        >
          <SpotlightCard className="relative rounded-[22px] sm:rounded-[28px] hover:translate-y-0 p-0 overflow-hidden bg-[#FCF9F4] dark:bg-[#0F2147]">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 65% 110% at 86% 52%, rgba(180, 210, 234, 0.34) 0%, rgba(180, 210, 234, 0.12) 44%, transparent 78%)',
              }}
            />
            <div className="relative z-10 p-5 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-4">
                <EyebrowPill>PARTISIPASI &amp; PELAYANAN WARGA</EyebrowPill>
                <h2 className="font-sans font-bold text-3xl sm:text-5xl tracking-[-0.03em] text-[#0F2147] dark:text-[#F5EFE6] leading-[1.08]">
                  <StrokeFillText text="Mari bangun Desa Pangawaren" />
                  <span className="block mt-1">
                    <HighlighterWipeText delay={0.38} className="text-[#1E40AF] dark:text-[#DFC9A8]">
                      yang semakin maju.
                    </HighlighterWipeText>
                  </span>
                </h2>
                <TrackingBlurText className="text-xs sm:text-sm text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed max-w-xl">
                  Baik Anda membutuhkan pengurusan surat mendesak maupun ingin menyampaikan aspirasi pembangunan lingkungan RT/RW, perangkat kami siap melayani dengan terbuka.
                </TrackingBlurText>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
                <Link
                  href="/layanan-surat/"
                  className="valen-btn-dark group inline-flex items-center justify-center gap-1.5 sm:gap-2.5 h-11 sm:h-12 px-3.5 sm:px-7 rounded-full bg-[#0F2147] hover:bg-[#1E40AF] text-[#F6EFE4] font-semibold text-[10.5px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.14em] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Ajukan Surat</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/pengaduan/"
                  className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 sm:h-12 px-3.5 sm:px-6 rounded-full bg-[#E4EFF8] hover:bg-[#1E40AF] border border-[#1E40AF]/25 hover:border-[#1E40AF] text-[#0F2147] hover:text-[#F6EFE4] text-[10.5px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] transition-all duration-300"
                >
                  <MessageSquareWarning className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#1E40AF] group-hover:text-[#F6EFE4]" />
                  <span>Aspirasi</span>
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Baris Kontak Siaga 24 Jam */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {emergencyContacts.map((contact, idx) => (
            <motion.a
              key={contact.code}
              href={contact.href}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_LUXE }}
              className="group flex items-center justify-between gap-3 p-4 sm:p-5 rounded-[20px] bg-[#FCF9F4] dark:bg-[#0F2147] hover:bg-[#0F2147] dark:hover:bg-[#1E40AF] border border-[#0F2147]/12 dark:border-[#B4D2EA]/22 hover:border-[#0F2147] transition-all duration-300 hover:-translate-y-0.5 shadow-sm"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="font-mono text-xs text-[#1E40AF] dark:text-[#DFC9A8] group-hover:text-[#DFC9A8] font-bold">
                  {contact.code}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0F2147] dark:text-[#F5EFE6] group-hover:text-[#F5EFE6] truncate">
                    {contact.label}
                  </p>
                  <p className="font-mono text-xs text-[#3B5075] dark:text-[#D2E4F4] group-hover:text-[#B4D2EA] mt-0.5">
                    {contact.phone}
                  </p>
                </div>
              </div>
              <span className="h-9 w-9 rounded-full bg-[#E4EFF8] dark:bg-[#B4D2EA]/16 text-[#1E40AF] dark:text-[#DFC9A8] group-hover:bg-[#1E40AF] dark:group-hover:bg-[#F5EFE6] group-hover:text-[#F5EFE6] dark:group-hover:text-[#0F2147] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <PhoneCall className="h-3.5 w-3.5" />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
