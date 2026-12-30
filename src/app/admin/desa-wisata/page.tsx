'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function AdminDesaWisataRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/potensi-desa?tab=landing');
  }, [router]);

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-center p-6">
      <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
      <p className="text-sm font-semibold text-slate-700">
        Pengelolaan Desa Wisata kini tergabung di menu <strong>Potensi Desa</strong>...
      </p>
      <Link
        href="/admin/potensi-desa?tab=landing"
        className="text-xs font-bold text-emerald-700 underline"
      >
        Klik di sini jika tidak dialihkan otomatis
      </Link>
    </div>
  );
}
