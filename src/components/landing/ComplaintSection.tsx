'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageSquareWarning, ArrowRight, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVillageIdentity } from '@/lib/village-identity';

export function ComplaintSection() {
  const { identity } = useVillageIdentity();

  return (
    <section
      id="hub-warga"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20 scroll-mt-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[#0F2147]/12 bg-[#FCF9F4] shadow-[0_25px_60px_rgba(15,33,71,0.06)]"
      >
        {/* Decorative Warm Beige & Powder Blue Circles */}
        <div className="absolute top-0 right-0 h-64 w-64 translate-x-16 -translate-y-16 rounded-full bg-[#E4EFF8] opacity-80 pointer-events-none" />
        <div className="absolute bottom-0 left-0 h-48 w-48 -translate-x-12 translate-y-12 rounded-full bg-[#EFE7DA] opacity-80 pointer-events-none" />

        <div className="relative grid items-center gap-8 p-8 lg:grid-cols-[1fr_auto] lg:gap-12 lg:p-12">
          {/* Content */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1E40AF]/20 bg-[#E4EFF8] px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-[#1E40AF]">
              <MessageSquareWarning className="h-3.5 w-3.5" />
              Pengaduan Warga
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-black tracking-tight text-[#0F2147] sm:text-3xl font-display">
                Sampaikan Aspirasi Anda
              </h2>
              <p className="max-w-2xl text-base leading-7 text-[#3B5075]">
                Punya keluhan, saran, atau masukan untuk kemajuan {identity.sebutanDesa} {identity.namaDesa}? Sampaikan langsung secara online dan kami akan menindaklanjuti setiap laporan yang masuk.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-full border border-[#0F2147]/12 bg-[#F5EFE6] px-3.5 py-1.5 text-xs font-bold text-[#0F2147]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1E40AF]" />
                Aman &amp; Terjamin
              </div>
              <div className="flex items-center gap-2 rounded-full border border-[#0F2147]/12 bg-[#F5EFE6] px-3.5 py-1.5 text-xs font-bold text-[#0F2147]">
                <Clock className="h-3.5 w-3.5 text-[#1E40AF]" />
                Ditindaklanjuti Cepat
              </div>
              <div className="flex items-center gap-2 rounded-full border border-[#0F2147]/12 bg-[#F5EFE6] px-3.5 py-1.5 text-xs font-bold text-[#0F2147]">
                <Sparkles className="h-3.5 w-3.5 text-[#1E40AF]" />
                Terintegrasi &amp; Transparan
              </div>
            </div>
          </div>

          {/* CTA */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="flex flex-col items-start gap-4 lg:items-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#0F2147] text-[#DFC9A8] shadow-xl shadow-[#0F2147]/25">
              <MessageSquareWarning className="h-9 w-9" />
            </div>
            <Link href="/pengaduan/" aria-label="Buat pengaduan warga">
              <Button className="h-12 rounded-full bg-[#1E40AF] px-7 font-bold text-[#F6EFE4] transition-all duration-300 hover:-translate-y-1 hover:bg-[#0F2147] shadow-[0_14px_35px_rgba(30,64,175,0.3)] gap-2">
                Buat Pengaduan
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
