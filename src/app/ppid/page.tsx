'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { addDoc, collection, doc, serverTimestamp } from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSearch,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  DEFAULT_PPID_CONFIG,
  PORTAL_SETTINGS_COLLECTION,
  PPID_CONFIG_DOC_ID,
  PpidCategory,
  PpidConfig,
} from '@/lib/portal-modules-config';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const CATEGORY_META: Record<PpidCategory, { label: string; desc: string }> = {
  berkala: {
    label: 'Informasi Berkala',
    desc: 'Informasi yang wajib disediakan dan diumumkan secara berkala oleh Pemerintah Desa.',
  },
  'serta-merta': {
    label: 'Informasi Serta-Merta',
    desc: 'Informasi yang dapat mengancam hajat hidup orang banyak dan ketertiban umum.',
  },
  'setiap-saat': {
    label: 'Informasi Setiap Saat',
    desc: 'Informasi resmi desa yang wajib tersedia setiap saat apabila dimohonkan publik.',
  },
};

export default function PpidPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<'daftar' | 'permohonan'>('daftar');
  const [activeCategory, setActiveCategory] = useState<'semua' | PpidCategory>('semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Form Permohonan Informasi Publik
  const [namaPemohon, setNamaPemohon] = useState('');
  const [alamatPemohon, setAlamatPemohon] = useState('');
  const [kontakPemohon, setKontakPemohon] = useState('');
  const [rincianInfo, setRincianInfo] = useState('');
  const [tujuanPenggunaan, setTujuanPenggunaan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const ppidRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, PPID_CONFIG_DOC_ID);
  }, [firestore]);

  const { data: remotePpid } = useDoc<PpidConfig>(ppidRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const config: PpidConfig = useMemo(() => {
    if (!remotePpid) return { ...DEFAULT_PPID_CONFIG, items: [] };
    return {
      ...DEFAULT_PPID_CONFIG,
      ...remotePpid,
      items: Array.isArray(remotePpid.items) ? remotePpid.items : [],
    };
  }, [remotePpid]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return config.items.filter((item) => {
      if (activeCategory !== 'semua' && item.kategori !== activeCategory) return false;
      if (!q) return true;
      return (
        item.judul.toLowerCase().includes(q) ||
        item.ringkasan.toLowerCase().includes(q) ||
        (item.penanggungJawab || '').toLowerCase().includes(q)
      );
    });
  }, [config.items, activeCategory, searchQuery]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPemohon.trim() || !alamatPemohon.trim() || !rincianInfo.trim()) {
      toast({
        title: 'Data Belum Lengkap',
        description: 'Mohon lengkapi Nama Pemohon, Alamat, dan Rincian Informasi yang Dimohonkan.',
        variant: 'destructive',
      });
      return;
    }
    if (!firestore) return;

    setIsSubmitting(true);
    try {
      const description = `[PPID - PERMOHONAN INFORMASI PUBLIK]\nRincian Informasi: ${rincianInfo.trim()}\nTujuan Penggunaan: ${tujuanPenggunaan.trim() || '-'}\nKontak: ${kontakPemohon.trim() || '-'}`;
      const docRef = await addDoc(collection(firestore, 'complaints'), {
        description,
        summaryLLM: `Permohonan Informasi PPID: ${rincianInfo.trim().slice(0, 100)}`,
        sentiment: 'neutral',
        keywords: ['PPID', 'Permohonan Informasi', 'KIP'],
        reporterName: namaPemohon.trim().toUpperCase(),
        reporterAddress: alamatPemohon.trim(),
        phoneNumber: kontakPemohon.trim(),
        status: 'New',
        submissionDate: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedTicket(docRef.id.slice(0, 8).toUpperCase());
      setNamaPemohon('');
      setAlamatPemohon('');
      setKontakPemohon('');
      setRincianInfo('');
      setTujuanPenggunaan('');
      toast({
        title: 'Permohonan Informasi Terkirim',
        description: `Kode registrasi PPID Anda: #${docRef.id.slice(0, 8).toUpperCase()}.`,
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Mengirim',
        description: err?.message || 'Terjadi kesalahan saat mengirim permohonan.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="valen-subpage relative flex min-h-screen flex-col bg-[#F5EFE6] text-[#0F2147] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/profil/bg-kenali-balai.webp" />
      <Header />

      <main className={`relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20 ${SUBPAGE_GLASS_CARD_CLASS}`}>
        <ValenPageMotion className="mx-auto max-w-[1360px] px-3.5 sm:px-8 lg:px-12 space-y-5 sm:space-y-7 w-full min-w-0">
          <ValenSubpageHero
            eyebrow="KETERBUKAAN INFORMASI PUBLIK • UU NO. 14 TAHUN 2008"
            title="PPID Desa Pangawaren"
            subtitle="Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pemerintah Desa Pangawaren untuk menjamin hak masyarakat memperoleh informasi publik secara cepat, tepat, dan transparan."
          />

          {/* Kartu Profil PPID Ringkas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            <div className="neu-card-elevated rounded-2xl p-4 border border-[#0F2147]/12 flex items-start gap-3">
              <span className="h-10 w-10 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#3B5075]">Pejabat PPID</p>
                <p className="text-xs sm:text-sm font-bold text-[#0F2147] mt-0.5">{config.namaPejabatPpid}</p>
                <p className="text-[11px] text-[#3B5075] line-clamp-1">{config.jabatanPpid}</p>
              </div>
            </div>

            <div className="neu-card-elevated rounded-2xl p-4 border border-[#0F2147]/12 flex items-start gap-3">
              <span className="h-10 w-10 rounded-xl bg-[#EFE7DA] border border-[#DFC9A8] text-[#0F2147] flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#3B5075]">Jam Layanan PPID</p>
                <p className="text-xs sm:text-sm font-bold text-[#0F2147] mt-0.5">{config.jamLayanan}</p>
                <p className="text-[11px] text-[#3B5075] line-clamp-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0 text-[#1E40AF]" />
                  <span className="truncate">{config.alamatSekretariat}</span>
                </p>
              </div>
            </div>

            <div className="neu-card-elevated rounded-2xl p-4 border border-[#0F2147]/12 flex items-start gap-3">
              <span className="h-10 w-10 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center shrink-0">
                <Mail className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#3B5075]">Kontak Resmi PPID</p>
                <p className="text-xs sm:text-sm font-bold text-[#0F2147] mt-0.5 truncate">{config.emailPpid}</p>
                <p className="text-[11px] text-[#3B5075] flex items-center gap-1">
                  <MessageCircle className="h-3 w-3 text-[#1E40AF] shrink-0" />
                  <span>WA: {config.kontakWaPpid}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 2-Tab Utama PPID */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Menu PPID"
              className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#FCF9F4] border border-[#0F2147]/12 shadow-sm w-full sm:w-auto sm:min-w-[420px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'daftar'}
                data-state={activeTab === 'daftar' ? 'active' : 'inactive'}
                onClick={() => setActiveTab('daftar')}
                className="flex items-center justify-center gap-2 h-10 sm:h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-condensed font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                <FileSearch className="h-4 w-4 shrink-0" />
                <span className="truncate">Daftar Informasi Publik</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'permohonan'}
                data-state={activeTab === 'permohonan' ? 'active' : 'inactive'}
                onClick={() => setActiveTab('permohonan')}
                className="flex items-center justify-center gap-2 h-10 sm:h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-condensed font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span className="truncate">Ajukan Permohonan</span>
              </button>
            </div>
          </div>

          {activeTab === 'daftar' ? (
            <div className="space-y-4">
              {/* Filter & Pencarian DIP */}
              <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative flex-1 lg:max-w-md">
                  <Search className="h-4 w-4 text-[#B4D2EA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari dokumen informasi publik..."
                    className="h-10 pl-10 rounded-xl bg-[#F5EFE6] border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                  />
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
                  {[
                    { id: 'semua' as const, label: 'Semua' },
                    { id: 'berkala' as const, label: 'Berkala' },
                    { id: 'serta-merta' as const, label: 'Serta-Merta' },
                    { id: 'setiap-saat' as const, label: 'Setiap Saat' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer',
                        activeCategory === cat.id
                          ? 'bg-[#1E40AF] text-[#F6EFE4]'
                          : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid Daftar Informasi Publik */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {filteredItems.map((item) => {
                  const isExternal = Boolean(item.fileUrl && /^https?:\/\//i.test(item.fileUrl));
                  return (
                    <div
                      key={item.id}
                      className="neu-card-elevated rounded-2xl p-4 sm:p-5 border border-[#0F2147]/12 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <Badge
                            variant="outline"
                            className="bg-[#E4EFF8] text-[#1E40AF] border-[#1E40AF]/20 text-[9.5px] font-mono uppercase"
                          >
                            {CATEGORY_META[item.kategori]?.label || item.kategori}
                          </Badge>
                          <span className="text-[10px] font-mono text-[#3B5075]">Tahun {item.tahun}</span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-[#0F2147] leading-snug">
                          {item.judul}
                        </h3>
                        <p className="text-xs text-[#3B5075] leading-relaxed">{item.ringkasan}</p>
                      </div>

                      <div className="pt-3 border-t border-[#0F2147]/10 flex items-center justify-between gap-2">
                        <span className="text-[10.5px] text-[#3B5075] truncate">
                          PJ: <strong className="text-[#0F2147]">{item.penanggungJawab || 'PPID Desa'}</strong>
                        </span>
                        {item.fileUrl && (
                          isExternal ? (
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#1E40AF] hover:underline shrink-0"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>Akses</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <Link
                              href={item.fileUrl}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#1E40AF] hover:underline shrink-0"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>Lihat Data &rarr;</span>
                            </Link>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Form Permohonan Informasi Publik */
            <div className="max-w-3xl">
              <form
                onSubmit={handleSubmitRequest}
                className="neu-card-elevated rounded-2xl sm:rounded-[28px] p-5 sm:p-7 border border-white/15 space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-condensed font-black uppercase text-[#F6EFE4]">
                    Formulir Permohonan Informasi Publik
                  </h2>
                  <p className="text-xs sm:text-sm text-[#D2E4F4]">
                    Ajukan permohonan dokumen atau informasi desa yang belum tercantum pada Daftar Informasi Publik.
                  </p>
                </div>

                {submittedTicket && (
                  <div className="rounded-xl p-4 bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-emerald-900">
                        Permohonan Informasi Diterima — Kode Registrasi #{submittedTicket}
                      </p>
                      <p className="text-[#3B5075]">
                        Anda dapat memantau tanggapan PPID melalui menu{' '}
                        <Link href="/pengaduan" className="text-[#1E40AF] font-bold underline">
                          Pengaduan &amp; Pelacakan
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                      Nama Pemohon *
                    </label>
                    <input
                      value={namaPemohon}
                      onChange={(e) => setNamaPemohon(e.target.value)}
                      placeholder="Nama Lengkap"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                      No. WhatsApp / Email
                    </label>
                    <input
                      value={kontakPemohon}
                      onChange={(e) => setKontakPemohon(e.target.value)}
                      placeholder="08xxxxxxxxxx / email"
                      className="w-full h-11 px-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                    Alamat Lengkap *
                  </label>
                  <input
                    value={alamatPemohon}
                    onChange={(e) => setAlamatPemohon(e.target.value)}
                    placeholder="Dusun / RT / RW / Instansi"
                    className="w-full h-11 px-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                    Rincian Informasi yang Dimohonkan *
                  </label>
                  <textarea
                    value={rincianInfo}
                    onChange={(e) => setRincianInfo(e.target.value)}
                    rows={3}
                    placeholder="Jelaskan dokumen atau data desa yang ingin Anda peroleh..."
                    className="w-full p-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                    Tujuan Penggunaan Informasi
                  </label>
                  <input
                    value={tujuanPenggunaan}
                    onChange={(e) => setTujuanPenggunaan(e.target.value)}
                    placeholder="Contoh: Penelitian, keterbukaan warga, atau keperluan administrasi"
                    className="w-full h-11 px-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 h-11 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-black text-xs sm:text-sm uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  <span>Kirim Permohonan PPID</span>
                </button>
              </form>
            </div>
          )}
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
