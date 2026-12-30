'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function DesaWisataRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/potensi-desa/');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#0F2147] flex flex-col items-center justify-center gap-3 text-center p-6">
      <Loader2 className="h-7 w-7 animate-spin text-[#1E40AF]" />
      <p className="text-sm font-semibold">
        Mengalihkan ke halaman <strong>Potensi Desa Pangawaren</strong>...
      </p>
      <Link href="/potensi-desa/" className="text-xs font-bold text-[#1E40AF] underline">
        Klik di sini jika tidak dialihkan otomatis
      </Link>
    </div>
  );
}
