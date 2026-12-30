'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles, MessageSquareWarning } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMemoFirebase, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { VillageProfileInfo } from '@/lib/types';
import { useVillageIdentity } from '@/lib/village-identity';

export function CtaSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();

  const profileRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: profileData } = useDoc<VillageProfileInfo>(profileRef, {
    suppressGlobalError: true,
  });
  const pengaduanImageUrl = profileData?.pengaduanImageUrl || '';

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.35 }}
        className="overflow-hidden rounded-[2.5rem] border border-[#B4D2EA]/30 bg-gradient-to-br from-[#0F2147] via-[#162C5B] to-[#1E40AF] shadow-[0_30px_80px_rgba(15,33,71,0.28)]"
      >
        <div className="grid gap-0 lg:grid-cols-[auto_1fr_auto] lg:items-stretch">
          {/* LEFT: Poster Layanan Pengaduan / Kontak Siaga (jika diunggah di Admin) */}
          {pengaduanImageUrl ? (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-black/20 p-3"
              style={{ width: '280px', minWidth: '250px' }}
            >
              <Link
                href="/nomor-penting/"
                className="relative w-full h-full min-h-[320px] flex items-center justify-center group overflow-hidden rounded-2xl"
                aria-label="Layanan Pengaduan Masyarakat"
              >
                <Image
                  src={pengaduanImageUrl}
                  alt="Layanan Pengaduan Masyarakat"
                  fill
                  sizes="300px"
                  className="object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </Link>
            </motion.div>
          ) : (
            <div className="hidden lg:flex items-center justify-center bg-black/15 px-10">
              <Link
                href="/nomor-penting/"
                className="flex flex-col items-center text-center gap-3 group"
                aria-label="Nomor Penting & Siaga Desa"
              >
                <div className="h-20 w-20 rounded-2xl bg-[#F5EFE6]/12 border border-[#DFC9A8]/35 flex items-center justify-center text-[#DFC9A8] transition-transform group-hover:scale-105">
                  <MessageSquareWarning className="h-9 w-9" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B4D2EA] group-hover:text-[#DFC9A8]">
                  Kontak Siaga
                </span>
              </Link>
            </div>
          )}

          {/* CENTER: Main CTA Content */}
          <div className="p-8 text-[#F6EFE4] sm:p-12 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-[#B4D2EA] w-fit">
              <Sparkles className="h-4 w-4 text-[#DFC9A8]" />
              Layanan Desa Modern
            </div>
            <h2 className="mt-6 text-3xl font-black tracking-tight sm:text-4xl font-display">
              Butuh pelayanan desa?
            </h2>
            <p className="mt-4 max-w-2xl text-base sm:text-lg leading-8 text-[#E4EFF8]/90">
              Ajukan seluruh pelayanan administrasi desa secara online melalui Portal {identity.sebutanDesa} {identity.namaDesa}, cepat, aman, gratis, dan bisa diakses dari mana saja.
            </p>
            <div className="mt-6 flex lg:hidden">
              <Link href="/pengaduan/" aria-label="Buat pengaduan warga">
                <Button className="h-11 rounded-full bg-[#DFC9A8] px-6 font-bold text-[#0F2147] hover:bg-[#EFE0C8] gap-2">
                  Layanan Pengaduan
                  <MessageSquareWarning className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* RIGHT: Service Card */}
          <div className="p-8 sm:p-12 flex items-center">
            <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-6 backdrop-blur-md w-full lg:min-w-[260px]">
              <div className="flex items-center gap-3 text-[#F6EFE4]">
                <ShieldCheck className="h-6 w-6 text-[#DFC9A8] shrink-0" />
                <p className="text-base sm:text-lg font-bold leading-snug">
                  Layanan resmi, transparan, dan terpercaya
                </p>
              </div>
              <Link href="/layanan-surat/" aria-label="Ajukan layanan desa">
                <Button className="mt-7 h-12 rounded-full bg-[#F5EFE6] px-7 text-sm font-black uppercase tracking-wider text-[#0F2147] transition-all duration-300 hover:-translate-y-1 hover:bg-[#DFC9A8] w-full gap-2">
                  Ajukan Layanan
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
