'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { PELAYANAN_TAB_META } from '@/lib/pelayanan-content';

const VALID_CATEGORIES = new Set<string>(PELAYANAN_TAB_META.map((t) => t.id));

/**
 * Rute kompatibilitas `/pelayanan-desa/[category]`.
 * Mengarahkan langsung ke halaman utama `/pelayanan-desa/?tab=<category>`
 * agar seluruh konten selalu bersumber tunggal dari editor `/admin/pelayanan`.
 */
export function PelayananCategoryClient() {
  const params = useParams();
  const router = useRouter();
  const rawCategory = typeof params?.category === 'string' ? params.category : '';
  const targetTab = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'visi-misi';

  useEffect(() => {
    router.replace(`/pelayanan-desa/?tab=${targetTab}`);
  }, [router, targetTab]);

  return (
    <div className="min-h-[60vh] bg-[#F5EFE6] flex flex-col items-center justify-center gap-3 text-center p-6">
      <Loader2 className="h-8 w-8 animate-spin text-[#1E40AF]" />
      <p className="text-xs font-bold uppercase tracking-widest text-[#3B5075]">
        Mengalihkan ke Halaman Pelayanan Desa...
      </p>
    </div>
  );
}
