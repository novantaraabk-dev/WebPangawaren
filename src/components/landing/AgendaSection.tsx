'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar } from 'lucide-react';
import { AgendaDesaPublicView } from '@/components/agenda/AgendaDesaPublicView';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, SpotlightCard } from './MicroMotion';
import { KineticScrollTitle, TrackingBlurText, TypewriterText } from './TypographyEffects';

const FOUR_PROCESS_STAGES = [
  {
    num: '01',
    title: 'Pengajuan & Konsultasi',
    desc: 'Warga memilih jenis surat keterangan, memeriksa PBB-P2, atau mengajukan aspirasi daring dari rumah tanpa antre.',
    badge: 'MENIT KE-1 • ONLINE 24 JAM',
  },
  {
    num: '02',
    title: 'Verifikasi Data Warga',
    desc: 'Perangkat desa memeriksa kesesuaian NIK, Kartu Keluarga, dan kelengkapan pengantar sesuai aturan administrasi.',
    badge: 'HARI KERJA • TERVERIFIKASI',
  },
  {
    num: '03',
    title: 'Register Nomor Resmi',
    desc: 'Dokumen dicatatkan secara otomatis ke buku agenda & tata naskah dinas Pemerintah Desa Pangawaren.',
    badge: 'ARSIP DIGITAL • AKUNTABEL',
  },
  {
    num: '04',
    title: 'Penyerahan Dokumen',
    desc: 'Surat resmi ditandatangani Kepala Desa / Sekretaris Desa dan siap digunakan — 100% bebas pungli.',
    badge: 'SELESAI • GRATIS RP 0',
  },
];

export function AgendaSection() {
  return (
    <div id="agenda-desa-section" className="scroll-mt-20">
      {/* ─── BAGIAN 1: 4-COLUMN FROSTED GLASS PROCESS OVER FULL-BLEED BACKDROP ─── */}
      <section
        data-dark-surface="true"
        aria-label="Tahapan Pelayanan Desa Pangawaren"
        className="relative w-full py-10 sm:py-28 overflow-hidden border-t border-white/10 bg-[#0F2147]"
      >
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/layanan/card_surat_mandiri.webp"
            alt="Alur Pelayanan Desa Pangawaren"
            fill
            sizes="100vw"
            className="object-cover object-center brightness-[0.52] contrast-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F2147]/88 via-[#162C5B]/55 to-[#0F2147]/92" />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 50% 45%, rgba(180, 210, 234, 0.18) 0%, transparent 72%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <EyebrowPill className="bg-[#0F2147]/65 backdrop-blur-sm border-[#B4D2EA]/40 text-[#DFC9A8]">
                ALUR PELAYANAN TERPADU
              </EyebrowPill>
              <h2 className="font-sans font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-[#F5EFE6]">
                <KineticScrollTitle leftText="Empat Tahap" rightText="Tanpa Ribet" />
              </h2>
            </div>
            <TrackingBlurText className="text-xs sm:text-sm text-[#D2E4F4] max-w-md md:text-right leading-relaxed">
              Kami memangkas jarak antara permohonan warga, verifikasi perangkat, hingga terbitnya dokumen resmi dalam satu alur transparan.
            </TrackingBlurText>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {FOUR_PROCESS_STAGES.map((st, idx) => (
              <motion.div
                key={st.num}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_LUXE }}
                className="group rounded-[18px] sm:rounded-[22px] bg-[#0F2147]/62 hover:bg-[#0F2147]/80 backdrop-blur-xl border border-[#B4D2EA]/25 hover:border-[#DFC9A8]/60 p-3.5 sm:p-7 flex flex-col justify-between min-h-[150px] sm:min-h-[285px] transition-all duration-300 hover:-translate-y-1 shadow-[0_18px_40px_-16px_rgba(4,10,26,0.5)]"
              >
                <div>
                  <span data-accent="royal" className="font-display text-2xl sm:text-4xl font-normal text-[#DFC9A8] block pb-2 sm:pb-4 mb-2 sm:mb-4 border-b border-white/15 group-hover:border-[#DFC9A8]/45 transition-colors">
                    {st.num}
                  </span>
                  <h3 className="font-sans font-semibold text-sm sm:text-lg text-[#F5EFE6] mb-1.5 sm:mb-2.5 leading-snug">
                    {st.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#D2E4F4] leading-relaxed line-clamp-3 sm:line-clamp-none">
                    {st.desc}
                  </p>
                </div>

                <p data-accent="royal" className="pt-2.5 sm:pt-5 mt-2.5 sm:mt-5 border-t border-white/12 font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#B4D2EA] truncate">
                  {st.badge}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── BAGIAN 2: PANEL AGENDA KEGIATAN DESA ─── */}
      <section
        aria-label="Agenda Kegiatan Desa Pangawaren"
        className="bg-[#F5EFE6] dark:bg-[#0F2147] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-20"
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
          <SpotlightCard className="rounded-[24px] hover:translate-y-0 p-6 sm:p-8 bg-[#FCF9F4] dark:bg-[#162C5B]">
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#0F2147]/10 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="h-9 w-9 rounded-xl bg-[#E4EFF8] dark:bg-[#B4D2EA]/16 border border-[#1E40AF]/25 dark:border-[#B4D2EA]/35 flex items-center justify-center text-[#1E40AF] dark:text-[#DFC9A8]">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#1E40AF] dark:text-[#DFC9A8]">
                      JADWAL KEDINASAN &amp; KEWILAYAHAN
                    </span>
                    <h3 className="font-sans font-semibold text-lg sm:text-xl text-[#0F2147] dark:text-[#F5EFE6]">
                      <TypewriterText text="Agenda Kegiatan Desa Pangawaren" />
                    </h3>
                  </div>
                </div>
                <Link
                  href="/pelayanan-desa?tab=agenda-desa"
                  className="group valen-link-draw inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#1E40AF] dark:text-[#DFC9A8] hover:text-[#0F2147] dark:hover:text-[#F5EFE6] transition-colors self-start sm:self-auto"
                >
                  <span>KALENDER LENGKAP</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
              <div className="pt-1">
                <AgendaDesaPublicView isLanding={true} />
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
}
