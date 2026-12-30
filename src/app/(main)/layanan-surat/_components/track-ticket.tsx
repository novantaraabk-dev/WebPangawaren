'use client';

import { useState } from 'react';
import { LetterSubmission } from '@/lib/types';
import {
  CheckCircle,
  Clock,
  FileCheck2,
  Info,
  Loader2,
  MapPin,
  Search,
  Ticket,
  XCircle,
} from 'lucide-react';
import { getSubmissionById } from '@/lib/submissions';
import { useFirebase } from '@/firebase';
import { cn } from '@/lib/utils';

export function TrackTicket() {
  const [ticketNumber, setTicketNumber] = useState('');
  const [searchResult, setSearchResult] = useState<LetterSubmission | 'not_found' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { firestore } = useFirebase();

  const handleSearch = async () => {
    if (!ticketNumber.trim()) {
      setSearchResult(null);
      return;
    }
    setIsLoading(true);
    setSearchResult(null);

    const foundSubmission = await getSubmissionById(firestore, ticketNumber.trim());

    if (foundSubmission) {
      setSearchResult(foundSubmission);
    } else {
      setSearchResult('not_found');
    }
    setIsLoading(false);
  };

  const getStatusInfo = (status: 'approved' | 'pending' | 'rejected' | 'processing') => {
    switch (status) {
      case 'approved':
        return {
          title: 'Telah Diproses & Siap Diambil',
          tone: 'emerald' as const,
          icon: <CheckCircle className="h-5 w-5 text-emerald-700" />,
          description:
            'Surat pengajuan Anda telah selesai diproses dan sudah bisa diambil di Pelayanan Desa Pangawaren pukul 07.00–16.00 WIB (Senin–Jumat). Terima kasih.',
        };
      case 'pending':
      case 'processing':
        return {
          title: 'Sedang Diproses',
          tone: 'amber' as const,
          icon: <Loader2 className="h-5 w-5 text-amber-700 animate-spin" />,
          description:
            'Pengajuan Anda sedang ditinjau oleh administrasi desa. Silakan cek kembali secara berkala menggunakan kode tiket ini.',
        };
      case 'rejected':
        return {
          title: 'Pengajuan Ditolak',
          tone: 'rose' as const,
          icon: <XCircle className="h-5 w-5 text-rose-700" />,
          description:
            'Maaf, pengajuan Anda ditolak atau memerlukan perbaikan berkas. Silakan hubungi kantor Balai Desa Pangawaren untuk informasi lebih lanjut.',
        };
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
      {/* Kartu Utama Pelacakan Tiket */}
      <div className="neu-card-elevated rounded-2xl sm:rounded-[28px] border border-[#0F2147]/12 p-4 sm:p-7 md:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 text-left">
          <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center shrink-0">
            <Ticket className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-base sm:text-xl font-condensed font-black uppercase tracking-wide text-[#0F2147]">
              Lacak Status Pengajuan Surat
            </h2>
            <p className="text-xs sm:text-sm text-[#3B5075] leading-relaxed">
              Masukkan kode tiket yang Anda terima setelah mengirim formulir pengajuan surat.
            </p>
          </div>
        </div>

        {/* Form Input & Tombol Cek */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#1E40AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Contoh: Abc123Xyz..."
              value={ticketNumber}
              onChange={(e) => setTicketNumber(e.target.value)}
              disabled={isLoading}
              onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full h-11 sm:h-12 pl-11 pr-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75 font-mono font-medium focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/60"
            />
          </div>
          <button
            type="button"
            onClick={handleSearch}
            disabled={isLoading || !firestore}
            className="h-11 sm:h-12 rounded-xl px-6 bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-black uppercase tracking-wider text-xs sm:text-sm shrink-0 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 shadow-sm"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>Cek Tiket</span>
          </button>
        </div>

        {/* Hasil Pelacakan */}
        {searchResult && (
          <div className="pt-1">
            {searchResult === 'not_found' ? (
              <div className="rounded-2xl p-4 border border-rose-200 bg-rose-50 flex items-start gap-3">
                <Info className="h-5 w-5 text-rose-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-rose-900">
                    Kode Tiket Tidak Ditemukan
                  </p>
                  <p className="text-[11px] sm:text-xs text-rose-800 leading-relaxed">
                    Pastikan Anda memasukkan kode tiket yang benar (perhatikan huruf besar/kecil) sesuai bukti pengajuan.
                  </p>
                </div>
              </div>
            ) : (
              (() => {
                const info = getStatusInfo(searchResult.status);
                const toneClass =
                  info.tone === 'emerald'
                    ? 'border-emerald-200 bg-emerald-50'
                    : info.tone === 'amber'
                      ? 'border-amber-200 bg-amber-50'
                      : 'border-rose-200 bg-rose-50';
                const titleClass =
                  info.tone === 'emerald'
                    ? 'text-emerald-900'
                    : info.tone === 'amber'
                      ? 'text-amber-900'
                      : 'text-rose-900';
                return (
                  <div className={cn('rounded-2xl p-4 sm:p-5 border space-y-2.5', toneClass)}>
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">{info.icon}</div>
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className={cn('text-sm sm:text-base font-bold', titleClass)}>
                            {info.title}
                          </p>
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white text-[#0F2147] border border-[#0F2147]/15">
                            {searchResult.ticketNumber || searchResult.id}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#1E40AF]">
                          {searchResult.letterType}
                          {searchResult.requesterName ? ` • ${searchResult.requesterName}` : ''}
                        </p>
                        <p className="text-[11px] sm:text-xs text-[#3B5075] leading-relaxed pt-0.5">
                          {info.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>

      {/* Info Panduan Status & Jam Pengambilan Surat */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
        <div className="neu-card-elevated rounded-2xl border border-[#0F2147]/12 p-3.5 sm:p-4 flex items-start gap-3">
          <span className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4" />
          </span>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#0F2147]">Sedang Diproses</p>
            <p className="text-[11px] text-[#3B5075] leading-snug">
              Berkas sedang diverifikasi &amp; diberi nomor surat oleh petugas.
            </p>
          </div>
        </div>

        <div className="neu-card-elevated rounded-2xl border border-[#0F2147]/12 p-3.5 sm:p-4 flex items-start gap-3">
          <span className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <FileCheck2 className="h-4 w-4" />
          </span>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#0F2147]">Siap Diambil</p>
            <p className="text-[11px] text-[#3B5075] leading-snug">
              Surat telah ditandatangani &amp; siap diambil di Balai Desa.
            </p>
          </div>
        </div>

        <div className="neu-card-elevated rounded-2xl border border-[#0F2147]/12 p-3.5 sm:p-4 flex items-start gap-3">
          <span className="h-8 w-8 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center shrink-0">
            <MapPin className="h-4 w-4" />
          </span>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#0F2147]">Jam Pelayanan</p>
            <p className="text-[11px] text-[#3B5075] leading-snug">
              Senin–Jumat, 07.00–16.00 WIB di Balai Desa Pangawaren.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
