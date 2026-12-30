'use client';

import { useState, useMemo, useEffect } from 'react';
import { summarizeComplaintFeedback } from '@/lib/gemini-client';
import { Complaint, CitizenProfile } from '@/lib/types';
import {
  Loader2,
  Send,
  Lightbulb,
  MessageSquare,
  Tag,
  Calendar,
  CornerDownRight,
  User,
  MapPin,
  Search,
  Ticket,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  FilePlus2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { addDoc, collection, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { getCitizenProfile } from '@/lib/citizens';
import { cn } from '@/lib/utils';

export function ComplaintSystem() {
  const [activeTab, setActiveTab] = useState<'buat' | 'lacak'>('buat');
  const [newComplaintText, setNewComplaintText] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterAddress, setReporterAddress] = useState('');
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastTicketId, setLastTicketId] = useState<string | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'ditanggapi' | 'menunggu'>('semua');

  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  useEffect(() => {
    if (user && !user.isAnonymous && firestore) {
      getCitizenProfile(firestore, user.uid)
        .then(setProfile)
        .catch(() => setProfile(null));
    }
  }, [user, firestore]);

  const complaintsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'complaints'),
      orderBy('submissionDate', 'desc'),
      limit(60)
    );
  }, [firestore]);

  const {
    data: rawComplaints,
    isLoading: isLoadingComplaints,
    error: complaintsError,
  } = useCollection<Complaint>(complaintsQuery, {
    realtime: true,
    suppressGlobalError: true,
  });

  const complaints = useMemo(() => {
    if (!rawComplaints) return [];
    return [...rawComplaints].sort((a, b) => {
      const dateA = typeof a.submissionDate?.toMillis === 'function' ? a.submissionDate.toMillis() : Date.now();
      const dateB = typeof b.submissionDate?.toMillis === 'function' ? b.submissionDate.toMillis() : Date.now();
      return dateB - dateA;
    });
  }, [rawComplaints]);

  const stats = useMemo(() => {
    const total = complaints.length;
    const responded = complaints.filter((c) => Boolean(c.adminResponse)).length;
    const pending = total - responded;
    return { total, responded, pending };
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      const isResponded = Boolean(c.adminResponse);
      if (statusFilter === 'ditanggapi' && !isResponded) return false;
      if (statusFilter === 'menunggu' && isResponded) return false;
      if (!q) return true;
      const ticketCode = (c.id || '').toLowerCase();
      return (
        ticketCode.includes(q) ||
        (c.reporterName || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.reporterAddress || '').toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter]);

  const formatComplaintDate = (value: any) => {
    if (!value) return 'Baru saja';
    if (typeof value?.toDate === 'function') {
      return value.toDate().toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    return 'Baru saja';
  };

  const handleCopyTicket = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopiedTicket(true);
      setTimeout(() => setCopiedTicket(false), 2000);
    }
  };

  const handleSubmit = async () => {
    if (!reporterName.trim() || !reporterAddress.trim() || !newComplaintText.trim()) {
      toast({
        title: 'Data Belum Lengkap',
        description: 'Silakan isi Nama, Alamat, dan isi Pengaduan Anda.',
        variant: 'destructive',
      });
      return;
    }

    if (!firestore) {
      toast({
        title: 'Gagal Mengirim',
        description: 'Koneksi ke database gagal. Coba lagi nanti.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let summary = newComplaintText.trim().slice(0, 120);
      let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
      let keywords: string[] = ['Pengaduan', 'Aspirasi', 'Warga'];

      try {
        const aiResult = await summarizeComplaintFeedback({
          complaintText: newComplaintText.trim(),
        });
        if (aiResult?.summary) summary = aiResult.summary;
        if (aiResult?.sentiment) sentiment = aiResult.sentiment;
        if (Array.isArray(aiResult?.keywords) && aiResult.keywords.length > 0) {
          keywords = aiResult.keywords;
        }
      } catch (aiErr) {
        console.warn('AI summarization skipped/failed:', aiErr);
      }

      const complaintData = {
        description: newComplaintText.trim(),
        summaryLLM: summary,
        sentiment: sentiment,
        keywords: keywords,
        submitterAuthUid: user ? user.uid : null,
        reporterName: reporterName.trim().toUpperCase(),
        reporterAddress: reporterAddress.trim(),
        phoneNumber: profile?.phoneNumber || '',
        email: profile?.email || '',
        status: 'New',
        submissionDate: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(firestore, 'complaints'), complaintData);
      setLastTicketId(docRef.id);
      setNewComplaintText('');
      setReporterName('');
      setReporterAddress('');

      toast({
        title: 'Pengaduan Terkirim',
        description: `Kode tiket laporan Anda: ${docRef.id.slice(0, 8).toUpperCase()}. Simpan kode ini untuk memantau tanggapan desa.`,
      });
    } catch (error) {
      console.error('Gagal menyimpan pengaduan:', error);
      toast({
        title: 'Gagal Mengirim',
        description: 'Terjadi kesalahan saat memproses aduan. Silakan periksa koneksi dan coba lagi.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Strip Statistik Respon Desa */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-[#0F2147]/12 flex items-center gap-3">
          <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] flex items-center justify-center shrink-0">
            <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#3B5075] truncate">Total Aduan</p>
            <p className="text-lg sm:text-2xl font-condensed font-black text-[#0F2147] leading-tight">{stats.total}</p>
          </div>
        </div>

        <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-[#0F2147]/12 flex items-center gap-3">
          <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#3B5075] truncate">Menunggu</p>
            <p className="text-lg sm:text-2xl font-condensed font-black text-amber-800 leading-tight">{stats.pending}</p>
          </div>
        </div>

        <div className="neu-card-elevated rounded-2xl p-3.5 sm:p-4 border border-[#0F2147]/12 flex items-center gap-3">
          <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#3B5075] truncate">Ditanggapi</p>
            <p className="text-lg sm:text-2xl font-condensed font-black text-emerald-800 leading-tight">{stats.responded}</p>
          </div>
        </div>
      </div>

      {/* 2-Tab Switcher (Sejajar Tepi Kiri) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Sub Menu Pengaduan"
          className="grid grid-cols-2 sm:inline-grid sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#FCF9F4] border border-[#0F2147]/12 shadow-sm w-full sm:w-auto sm:min-w-[400px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'buat'}
            data-state={activeTab === 'buat' ? 'active' : 'inactive'}
            onClick={() => setActiveTab('buat')}
            className="flex items-center justify-center gap-2 h-10 sm:h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-condensed font-black uppercase tracking-wider transition-all cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4 shrink-0" />
            <span className="truncate">Kirim Pengaduan</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lacak'}
            data-state={activeTab === 'lacak' ? 'active' : 'inactive'}
            onClick={() => setActiveTab('lacak')}
            className="flex items-center justify-center gap-2 h-10 sm:h-11 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-condensed font-black uppercase tracking-wider transition-all cursor-pointer"
          >
            <Ticket className="h-4 w-4 shrink-0" />
            <span className="truncate">Lacak &amp; Daftar ({stats.total})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: KIRIM PENGADUAN */}
      {activeTab === 'buat' ? (
        <div className="max-w-3xl">
          <div className="neu-card-elevated rounded-2xl sm:rounded-[28px] overflow-hidden border border-[#0F2147]/12">
            <div data-dark-surface="true" data-valen-dark="true" className="bg-gradient-to-r from-[#0F2147] via-[#162C5B] to-[#1E40AF] text-[#F6EFE4] p-5 sm:p-7 space-y-1.5 border-b border-[#B4D2EA]/25">
              <div className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#DFC9A8]" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#DFC9A8]">
                  Form Laporan &amp; Aspirasi Warga
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-condensed font-black uppercase tracking-tight text-[#F6EFE4]">
                Sampaikan Pengaduan atau Saran
              </h3>
              <p className="text-[#D2E4F4] text-xs sm:text-sm leading-relaxed">
                Laporan Anda akan diteruskan langsung kepada Pemerintah Desa Pangawaren dan mendapatkan kode tiket pelacakan.
              </p>
            </div>

            <div className="p-4 sm:p-7 space-y-4">
              {lastTicketId && (
                <div className="rounded-2xl p-4 border border-emerald-200 bg-emerald-50 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                      <span className="text-xs sm:text-sm font-bold text-emerald-900">
                        Pengaduan Berhasil Dicatat!
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyTicket(lastTicketId.slice(0, 8).toUpperCase())}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-[11px] font-mono font-bold text-[#0F2147] cursor-pointer"
                    >
                      {copiedTicket ? <Check className="h-3 w-3 text-emerald-700" /> : <Copy className="h-3 w-3" />}
                      <span>{lastTicketId.slice(0, 8).toUpperCase()}</span>
                    </button>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#3B5075]">
                    Gunakan kode tiket di atas pada tab{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery(lastTicketId.slice(0, 8).toUpperCase());
                        setActiveTab('lacak');
                      }}
                      className="font-bold text-[#1E40AF] underline cursor-pointer"
                    >
                      Lacak &amp; Daftar
                    </button>{' '}
                    untuk memantau tanggapan pemerintah desa.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                    Nama Pengadu *
                  </label>
                  <input
                    placeholder="Nama Lengkap Anda"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full h-11 px-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75 font-medium focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                    Alamat (Dusun / RT / RW) *
                  </label>
                  <input
                    placeholder="Contoh: Dusun Tegalsari RT 02 RW 04"
                    value={reporterAddress}
                    onChange={(e) => setReporterAddress(e.target.value)}
                    disabled={isSubmitting}
                    className="w-full h-11 px-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75 font-medium focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#0F2147]">
                  Isi Pengaduan / Aspirasi *
                </label>
                <textarea
                  placeholder="Tuliskan keluhan, lokasi kejadian, atau saran Anda secara jelas di sini..."
                  className="w-full p-4 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75 font-medium min-h-[130px] focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/60 resize-y"
                  value={newComplaintText}
                  onChange={(e) => setNewComplaintText(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 h-11 rounded-xl bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] font-black transition-all text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>Kirim Pengaduan</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: LACAK & DAFTAR PENGADUAN */
        <div className="neu-card-elevated rounded-2xl sm:rounded-[28px] overflow-hidden border border-white/15">
          <div className="p-4 sm:p-6 border-b border-white/10 space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-xl font-condensed font-black uppercase tracking-tight text-[#F6EFE4]">
                  Lacak &amp; Daftar Pengaduan Warga
                </h3>
                <p className="text-[#D2E4F4] text-xs sm:text-sm">
                  Cari menggunakan kode tiket, nama pengadu, atau topik laporan.
                </p>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="h-4 w-4 text-[#B4D2EA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode tiket, nama, atau isi..."
                  className="w-full h-10 pl-10 pr-8 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/15 text-xs sm:text-sm text-[#0F2147] placeholder:text-[#3B5075]/75 focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-white/10 text-xs text-white flex items-center justify-center cursor-pointer"
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'semua' as const, label: `Semua (${stats.total})` },
                { id: 'ditanggapi' as const, label: `Ditanggapi (${stats.responded})` },
                { id: 'menunggu' as const, label: `Menunggu (${stats.pending})` },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer',
                    statusFilter === st.id
                      ? 'bg-[#1E40AF] text-[#F6EFE4]'
                      : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                  )}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {complaintsError ? (
              <div className="text-center py-10 rounded-2xl bg-rose-50 border border-rose-200 p-6">
                <MessageSquare className="h-8 w-8 text-rose-700 mx-auto mb-2" />
                <p className="text-rose-800 font-bold uppercase text-xs tracking-wider">
                  Gagal memuat daftar pengaduan. Silakan muat ulang halaman.
                </p>
              </div>
            ) : isLoadingComplaints ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-2xl bg-[#EFE7DA]" />
                <Skeleton className="h-16 w-full rounded-2xl bg-[#EFE7DA]" />
                <Skeleton className="h-16 w-full rounded-2xl bg-[#EFE7DA]" />
              </div>
            ) : filteredComplaints.length === 0 ? (
              <div className="text-center py-12 rounded-2xl bg-[#F5EFE6] border border-[#0F2147]/10 p-6">
                <MessageSquare className="h-8 w-8 text-[#1E40AF] mx-auto mb-2" />
                <p className="text-[#3B5075] font-bold uppercase text-xs tracking-wider">
                  {searchQuery ? 'Tidak ada pengaduan yang cocok dengan pencarian.' : 'Belum ada pengaduan yang tercatat.'}
                </p>
              </div>
            ) : (
              <Accordion type="single" collapsible className="w-full space-y-2.5">
                {filteredComplaints.map((complaint) => {
                  const shortCode = (complaint.id || '').slice(0, 8).toUpperCase();
                  return (
                    <AccordionItem
                      value={complaint.id}
                      key={complaint.id}
                      className="rounded-2xl px-4 sm:px-5 bg-[#FCF9F4] border border-[#0F2147]/12 overflow-hidden"
                    >
                      <AccordionTrigger className="py-3.5 hover:no-underline">
                        <div className="flex flex-col gap-1.5 text-left w-full pr-2">
                          <div className="flex justify-between items-start gap-2">
                            <p className="text-xs sm:text-sm font-bold text-[#0F2147] line-clamp-1">
                              {complaint.description}
                            </p>
                            <Badge
                              variant="outline"
                              className={cn(
                                'shrink-0 text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full',
                                complaint.adminResponse
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              )}
                            >
                              {complaint.adminResponse ? 'Ditanggapi' : 'Menunggu'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2.5 flex-wrap text-[10px] font-mono text-[#3B5075]">
                            <span className="px-2 py-0.5 rounded bg-[#E4EFF8] text-[#1E40AF] border border-[#1E40AF]/20">
                              #{shortCode}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-[#1E40AF]" />
                              {formatComplaintDate(complaint.submissionDate)}
                            </span>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-4 pt-1 pb-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <p className="font-bold uppercase tracking-wider text-[10px] text-[#1E40AF] flex items-center gap-1.5">
                              <User className="w-3 h-3" />
                              Identitas Pengadu
                            </p>
                            <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/10 text-xs sm:text-sm space-y-1">
                              <p className="uppercase font-bold text-[#0F2147]">
                                {complaint.reporterName || 'Anonim'}
                              </p>
                              <p className="text-[11px] text-[#3B5075] flex items-center gap-1.5">
                                <MapPin className="h-3 w-3 shrink-0 text-[#1E40AF]" />
                                {complaint.reporterAddress || '-'}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <p className="font-bold uppercase tracking-wider text-[10px] text-[#1E40AF] flex items-center gap-1.5">
                              <MessageSquare className="w-3 h-3" />
                              Detail Laporan
                            </p>
                            <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#0F2147]/10 text-[#0F2147] text-xs sm:text-sm leading-relaxed italic">
                              &quot;{complaint.description}&quot;
                            </div>
                          </div>
                        </div>

                        {complaint.summaryLLM && (
                          <div className="p-3.5 rounded-xl bg-[#E4EFF8]/60 border border-[#1E40AF]/15 space-y-2">
                            <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#1E40AF] flex items-center gap-1.5">
                              <Lightbulb className="w-3.5 h-3.5" />
                              Ringkasan &amp; Topik
                            </h4>
                            <p className="text-xs text-[#3B5075] italic">&quot;{complaint.summaryLLM}&quot;</p>
                            {complaint.keywords && complaint.keywords.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {complaint.keywords.map((kw, i) => (
                                  <span
                                    key={i}
                                    className="font-mono font-bold text-[#1E40AF] bg-[#E4EFF8] border border-[#1E40AF]/20 rounded-full uppercase text-[9px] px-2.5 py-0.5"
                                  >
                                    <Tag className="inline-block mr-1 h-2.5 w-2.5" />
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {complaint.adminResponse && (
                          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                            <h4 className="font-bold uppercase tracking-wider text-[10px] text-emerald-800 flex items-center gap-1.5">
                              <CornerDownRight className="w-3.5 h-3.5" />
                              Tanggapan Pemerintah Desa
                            </h4>
                            <p className="text-xs sm:text-sm font-medium leading-relaxed text-emerald-950">
                              &quot;{complaint.adminResponse}&quot;
                            </p>
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
