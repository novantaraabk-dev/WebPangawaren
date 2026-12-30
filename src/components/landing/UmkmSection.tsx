'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useMemoFirebase, useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { ProductUmkm } from '@/lib/types';
import { normalizePhoneToWa } from '@/lib/village-identity';
import { EASE_LUXE, VIEWPORT_ONCE } from './motion-variants';
import { EyebrowPill, HairlineDivider, SpotlightCard } from './MicroMotion';
import { SpringPopText } from './TypographyEffects';

const DEFAULT_UMKM_PRODUCTS: ProductUmkm[] = [
  {
    id: 'beras-organik',
    name: 'Beras Organik Pandan Wangi',
    businessName: 'Gapoktan Sri Makmur',
    category: 'Pertanian & Pangan',
    owner: 'Bpk. Supardi',
    price: 78000,
    priceUnit: '5 kg',
    phone: '081234567890',
    description:
      'Beras pandan wangi pulen alami tanpa pestisida kimia dari sawah irigasi Desa Pangawaren.',
    imageUrl:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'kopi-robusta',
    name: 'Kopi Robusta Sangrai Pangawaren',
    businessName: 'Kopi Lereng Pangawaren',
    category: 'Kuliner & Olahan',
    owner: 'Ibu Rahayu',
    price: 45000,
    priceUnit: '250 gr',
    phone: '081234567891',
    description:
      'Biji kopi pilihan dipetik merah dan disangrai medium-dark khas pelaku UMKM Desa Pangawaren.',
    imageUrl:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 'kerajinan-bambu',
    name: 'Anyaman Bambu Kreatif Desa',
    businessName: 'Sanggar Kriya Pangawaren',
    category: 'Kerajinan & Kriya',
    owner: 'Bpk. Karsono',
    price: 65000,
    priceUnit: 'pcs',
    phone: '081234567892',
    description:
      'Kerajinan tangan anyaman bambu alami bernilai seni tinggi karya pengrajin lokal Desa Pangawaren.',
    imageUrl:
      'https://images.unsplash.com/photo-1590736969955-71cc94901144?q=80&w=1000&auto=format&fit=crop',
  },
];

function formatPrice(price?: number) {
  if (!price) return 'Hubungi Penjual';
  return `Rp ${Number(price).toLocaleString('id-ID')}`;
}

export function UmkmSection() {
  const firestore = useFirestore();

  const umkmQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'katalogProduk'), orderBy('createdAt', 'desc'), limit(6));
  }, [firestore]);

  const { data: remoteProducts, isLoading: isLoadingProducts } = useCollection<ProductUmkm>(umkmQuery, {
    realtime: true,
    suppressGlobalError: true,
  });

  const products = useMemo(() => {
    if (!remoteProducts || remoteProducts.length === 0) return [];
    return remoteProducts.slice(0, 6);
  }, [remoteProducts]);

  if (!isLoadingProducts && products.length === 0) {
    return null;
  }

  const buildWaUrl = (item: ProductUmkm) => {
    const wa = normalizePhoneToWa(item.phone || '081234567890').replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      `Halo ${item.businessName || item.owner || 'Pelaku UMKM Pangawaren'}, saya tertarik dengan produk "${item.name}" dari Portal Desa Pangawaren.`
    );
    return `https://wa.me/${wa}?text=${msg}`;
  };

  return (
    <section
      id="umkm-desa"
      aria-label="Etalase UMKM Desa Pangawaren"
      className="bg-[#F5EFE6] dark:bg-[#0F2147] border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
          <div className="space-y-3">
            <EyebrowPill>ETALASE EKONOMI WARGA</EyebrowPill>
            <h2 className="font-sans font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-[#0F2147] dark:text-[#F5EFE6]">
              <SpringPopText text="Produk Unggulan UMKM" />
            </h2>
          </div>

          <Link
            href="/umkm-dan-industri-kreatif/"
            className="group valen-link-draw inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#0F2147] dark:text-[#F5EFE6] hover:text-[#1E40AF] dark:hover:text-[#DFC9A8] transition-colors self-start md:self-auto"
          >
            <span>LIHAT SELURUH KATALOG UMKM</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <HairlineDivider className="mb-10" />

        {/* 3-Column Editorial Product Plates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {products.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.55, delay: (idx % 3) * 0.08, ease: EASE_LUXE }}
            >
              <SpotlightCard className="group h-full rounded-[20px] bg-[#FCF9F4] dark:bg-[#162C5B]">
                <div className="h-full flex flex-col">
                  <a
                    href={buildWaUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-dark-surface="true"
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F2147] block"
                  >
                    <Image
                      src={item.imageUrl || DEFAULT_UMKM_PRODUCTS[idx % DEFAULT_UMKM_PRODUCTS.length].imageUrl!}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div className="valen-photo-overlay absolute inset-0 bg-gradient-to-t from-[#0F2147]/75 via-transparent to-transparent" />
                    <span className="valen-photo-overlay absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFC9A8]">
                      {item.badge || `UMKM ${String(idx + 1).padStart(2, '0')}`}
                    </span>
                    <span className="valen-photo-overlay absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0F2147]/80 backdrop-blur-md border border-white/15 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F6EFE4]">
                      {formatPrice(item.price)}
                      {item.priceUnit ? ` / ${item.priceUnit}` : ''}
                    </span>

                    {/* Center Hover Pill */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span
                        data-light-btn="true"
                        className="px-4 py-2 rounded-full bg-[#F6EFE4] text-[#0F2147] font-mono text-[10px] font-bold uppercase tracking-[0.16em] shadow-[0_14px_30px_rgba(0,0,0,0.45)] opacity-0 scale-90 translate-y-2 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300"
                      >
                        PESAN WHATSAPP →
                      </span>
                    </div>
                  </a>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.12em] text-[#3B5075] dark:text-[#B4D2EA]">
                        <span className="truncate">{item.businessName || item.owner || 'Pelaku UMKM Pangawaren'}</span>
                        <span className="shrink-0 text-[#1E40AF] dark:text-[#DFC9A8]">{item.category || 'Produk Desa'}</span>
                      </div>
                      <h3 className="font-sans font-semibold text-lg sm:text-xl leading-snug text-[#0F2147] dark:text-[#F5EFE6] group-hover:text-[#1E40AF] dark:group-hover:text-[#DFC9A8] transition-colors line-clamp-2">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#3B5075] dark:text-[#D2E4F4] leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                      <div className="pt-0.5 flex flex-wrap items-center gap-1.5">
                        {[
                          item.category || 'Karya Warga',
                          'Asli Desa Pangawaren',
                        ].map((tg) => (
                          <span
                            key={tg}
                            className="px-2 py-0.5 rounded-full bg-[#E4EFF8] dark:bg-white/[0.06] border border-[#0F2147]/10 dark:border-white/12 font-mono text-[9px] tracking-wider text-[#0F2147] dark:text-[#F5EFE6]/85"
                          >
                            {tg}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-[#0F2147]/10 dark:border-white/10 flex items-center justify-between gap-2">
                      <a
                        href={buildWaUrl(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1E40AF] dark:text-[#DFC9A8] hover:text-[#0F2147] dark:hover:text-[#F5EFE6] transition-colors"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>PESAN VIA WA</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 shrink-0" />
                      </a>
                      <Link
                        href="/umkm-dan-industri-kreatif/?tab=katalog"
                        className="valen-link-draw text-[11px] font-mono text-[#3B5075] dark:text-[#B4D2EA] hover:text-[#0F2147] dark:hover:text-white transition-colors shrink-0"
                      >
                        Detail
                      </Link>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
