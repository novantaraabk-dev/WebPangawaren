'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useMemoFirebase, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { ArrowRight, BadgeCheck, Landmark, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVillageIdentity } from '@/lib/village-identity';

export function AboutSection() {
  const firestore = useFirestore();
  const { identity } = useVillageIdentity();

  const aboutRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'villageProfile', 'default');
  }, [firestore]);

  const { data: aboutData } = useDoc<{ description?: string; imageUrl?: string }>(aboutRef, {
    suppressGlobalError: true,
  });

  const description =
    aboutData?.description ||
    `${identity.sebutanDesa} ${identity.namaDesa} merupakan wilayah yang berkembang dengan semangat gotong royong, pelayanan publik yang responsif, dan komitmen menjaga kesejahteraan masyarakat melalui tata kelola pemerintahan yang modern dan terbuka.`;
  const imageUrl = aboutData?.imageUrl || '/images/hero-profil-layansari.webp';

  return (
    <section
      id="tentang-desa"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24 scroll-mt-20"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          whileHover={{ y: -6 }}
          className="relative group"
        >
          <div className="absolute inset-0 -translate-y-4 rotate-2 rounded-[2.5rem] bg-[#B4D2EA]/45 transition-transform duration-500 group-hover:rotate-1" />
          <div className="relative overflow-hidden rounded-[2.5rem] border border-[#0F2147]/15 bg-[#FCF9F4] p-3 shadow-[0_25px_70px_rgba(15,33,71,0.08)] group-hover:shadow-[0_30px_70px_rgba(15,33,71,0.14)] transition-all duration-500">
            <div className="relative h-[380px] sm:h-[420px] w-full rounded-[2rem] overflow-hidden bg-[#EFE7DA]">
              <Image
                src={imageUrl}
                alt={`Kantor ${identity.sebutanDesa} ${identity.namaDesa}`}
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1E40AF]/20 bg-[#E4EFF8] px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-[#1E40AF]">
            <Landmark className="h-4 w-4" />
            Tentang Desa
          </div>
          <h2 className="text-3xl font-black tracking-tight text-[#0F2147] sm:text-4xl font-display">
            Tentang {identity.sebutanDesa} {identity.namaDesa}
          </h2>
          <div className="space-y-4 text-base sm:text-lg leading-8 text-[#3B5075]">
            <p>{description}</p>
            <p>
              Melalui portal yang modern, masyarakat dapat mengakses pelayanan, memahami informasi publik, dan berpartisipasi dalam pembangunan desa secara lebih mudah.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-full border border-[#0F2147]/12 bg-[#FCF9F4] px-4 py-2 text-sm font-semibold text-[#0F2147]">
              <BadgeCheck className="h-4 w-4 text-[#1E40AF]" />
              Layanan resmi desa
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#0F2147]/12 bg-[#FCF9F4] px-4 py-2 text-sm font-semibold text-[#0F2147]">
              <Sparkles className="h-4 w-4 text-[#1E40AF]" />
              Digital dan modern
            </div>
          </div>
          <div className="pt-2">
            <Link href="/profil-desa/" aria-label="Lihat profil desa lengkap">
              <Button className="h-11 rounded-full bg-[#1E40AF] px-7 font-bold text-[#F6EFE4] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0F2147] shadow-[0_12px_28px_-8px_rgba(30,64,175,0.4)] gap-2">
                Selengkapnya
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
