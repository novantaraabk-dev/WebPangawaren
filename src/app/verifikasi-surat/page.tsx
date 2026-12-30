import React, { Suspense } from 'react';
import { VerifikasiSuratClient } from './_components/verifikasi-surat-client';
import { Loader2 } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verifikasi Keabsahan Dokumen Surat | Desa Pangawaren',
  description: 'Halaman resmi verifikasi keabsahan tanda tangan elektronik dan penomoran surat digital Desa Pangawaren.',
};

export default function VerifikasiSuratPage() {
  return (
    <Suspense
      fallback={
        <div className="valen-subpage min-h-screen bg-[#F5EFE6] flex items-center justify-center p-4">
          <div className="bg-[#FCF9F4] p-8 rounded-2xl border border-[#0F2147]/12 shadow-lg text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#1E40AF] mx-auto" />
            <p className="text-xs font-mono font-bold text-[#3B5075] uppercase tracking-widest">
              Memuat data verifikasi...
            </p>
          </div>
        </div>
      }
    >
      <VerifikasiSuratClient />
    </Suspense>
  );
}

