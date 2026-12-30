'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { ValenPageMotion } from '@/components/landing/ValenPageShell';
import { BlurInText, SplitTextReveal } from '@/components/landing/TypographyEffects';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import {
  PemiluPilkadaCategory,
  PemiluPilkadaConfig,
  PemiluPilkadaMeta,
} from '@/lib/types';
import {
  HASIL_PILBUP_CILACAP_KECAMATAN,
  HASIL_PILGUB_TPS_PANGAWAREN,
  HASIL_PILGUB_PANGAWAREN_PASLON,
} from '@/lib/pemilu-pilkada-data';
import {
  PEMILU_META_COLLECTION,
  PEMILU_META_DOC_ID,
  PEMILU_PUBLIC_DATA_COLLECTION,
  getPublicElectionDocId,
  getYearsForCategory,
  getDefaultYearForCategory,
  parseYearParam,
  formatVisiMisiHtml,
} from '@/lib/pemilu-pilkada-years';
import { CustomYearPicker } from '@/components/pemilu/CustomYearPicker';
import { exportRekapitulasiToExcel, exportRekapitulasiToPdf } from '@/lib/pemilu-export';
import {
  Vote,
  Users,
  CheckCircle2,
  MapPin,
  BarChart3,
  Search,
  Award,
  ShieldCheck,
  Calendar,
  Layers,
  Table as TableIcon,
  LayoutGrid,
  HeartHandshake,
  UserCheck,
  ArrowRight,
  TrendingUp,
  Percent,
  Landmark,
  PieChart as PieIcon,
  Phone,
  FileCheck2,
  Info,
  ChevronDown,
  ChevronUp,
  FileText,
  Sparkles,
  CheckSquare,
  Download,
  FileSpreadsheet,
  Loader2,
  User
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { cn } from '@/lib/utils';

export default function PemiluPilkadaPage() {
  const firestore = useFirestore();

  // State Pilihan Kategori & Tahun
  const [activeTab, setActiveTab] = useState<PemiluPilkadaCategory>('pemilu');
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const urlYearAppliedRef = useRef<boolean>(false);
  const lastSyncedAdminYearRef = useRef<Partial<Record<PemiluPilkadaCategory, number>>>({});

  // Filter & View State untuk Tabel TPS
  const [searchTps, setSearchTps] = useState<string>('');
  const [tpsViewMode, setTpsViewMode] = useState<'table' | 'cards'>('table');

  // Sub-tab khusus Pemilu 2024 (5 kategori resmi)
  const [pemiluSubTab, setPemiluSubTab] = useState<'pilpres' | 'dpr_ri' | 'dprd_kab' | 'dpd' | 'audit_tps'>('pilpres');
  const [pilpresViewMode, setPilpresViewMode] = useState<'cards' | 'table'>('cards');
  const [dpdViewMode, setDpdViewMode] = useState<'ranking' | 'table'>('ranking');
  const [searchDprRi, setSearchDprRi] = useState<string>('');
  const [searchDprdKab, setSearchDprdKab] = useState<string>('');
  const [expandedDprParties, setExpandedDprParties] = useState<Record<number, boolean>>({});
  const [expandedDprdParties, setExpandedDprdParties] = useState<Record<number, boolean>>({});

  // Sub-tab khusus Pilkada 2024 (Bupati Cilacap vs Gubernur Jawa Tengah)
  const [pilkadaSubTab, setPilkadaSubTab] = useState<'pilbup' | 'pilgub'>('pilbup');
  const [pilbupViewMode, setPilbupViewMode] = useState<'cards' | 'table'>('table');
  const [pilgubViewMode, setPilgubViewMode] = useState<'cards' | 'table'>('table');
  const [pilkadesTpsViewMode, setPilkadesTpsViewMode] = useState<'table' | 'cards'>('table');
  const [searchPilkadesTps, setSearchPilkadesTps] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Navigasi seksi fokus di mobile agar 1 layar ringkas tanpa scroll panjang
  const [activeSection, setActiveSection] = useState<
    'all' | 'ringkasan' | 'demografi' | 'tps' | 'suara' | 'penyelenggara'
  >('all');
  const showSection = (sec: 'ringkasan' | 'demografi' | 'tps' | 'suara' | 'penyelenggara') =>
    activeSection === 'all' || activeSection === sec;

  // Baca query parameter URL secara aman di client side (?tab=pilkada&sub=pilgub&tahun=2024) + auto mode kartu di mobile
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 768) {
        setActiveSection('ringkasan');
        setTpsViewMode('cards');
        setPilbupViewMode('cards');
        setPilgubViewMode('cards');
        setPilkadesTpsViewMode('cards');
      }
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') || params.get('kategori');
      const yearParam = parseYearParam(params.get('tahun') || params.get('year'));

      if (tabParam === 'pilkada' || tabParam === 'pilkades' || tabParam === 'pemilu') {
        setActiveTab(tabParam);
        if (yearParam) {
          setSelectedYear(yearParam);
          urlYearAppliedRef.current = true;
        } else if (tabParam === 'pilkades') {
          setSelectedYear(2025);
        } else {
          setSelectedYear(2024);
        }
      } else if (yearParam) {
        setSelectedYear(yearParam);
        urlYearAppliedRef.current = true;
      }

      const sub = params.get('sub');
      if (sub === 'pilbup' || sub === 'pilgub') {
        setPilkadaSubTab(sub);
      }
    }
  }, []);

  // Metadata daftar tahun tersinkronisasi dari Admin (/admin/pemilu-pilkada)
  const metaDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PEMILU_META_COLLECTION, PEMILU_META_DOC_ID);
  }, [firestore]);

  const { data: metaData } = useDoc<PemiluPilkadaMeta>(metaDocRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  // Daftar Tahun yang Tersedia (sinkron realtime dengan pengaturan admin)
  const availableYears = useMemo(
    () => getYearsForCategory(metaData, activeTab),
    [metaData, activeTab]
  );

  // Sinkronkan tahun aktif publik secara realtime mengikuti tahun yang dipilih di /admin/pemilu-pilkada
  useEffect(() => {
    if (!metaData) return;
    const adminDefaultYear = getDefaultYearForCategory(metaData, activeTab);
    const prevAdminYear = lastSyncedAdminYearRef.current[activeTab];

    // Jika URL memiliki ?tahun=XXXX eksplisit saat pertama kali dibuka, hormati dulu pada load awal,
    // tetapi tetap ikuti jika admin mengubah tahun secara live sesudahnya.
    if (urlYearAppliedRef.current && prevAdminYear === undefined) {
      lastSyncedAdminYearRef.current[activeTab] = adminDefaultYear;
      return;
    }

    if (prevAdminYear !== adminDefaultYear) {
      lastSyncedAdminYearRef.current[activeTab] = adminDefaultYear;
      setSelectedYear(adminDefaultYear);
    } else if (!availableYears.includes(selectedYear)) {
      setSelectedYear(adminDefaultYear);
    }
  }, [metaData, availableYears, activeTab, selectedYear]);

  // Dokumen Firestore utama dari `settings/pemilu_data_${kategori}_${tahun}` (selalu terbaca publik realtime)
  // dengan fallback ke `pemiluPilkada/${kategori}_${tahun}`
  const docId = `${activeTab}_${selectedYear}`;
  const publicDocId = getPublicElectionDocId(activeTab, selectedYear);

  const publicElectionDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PEMILU_PUBLIC_DATA_COLLECTION, publicDocId);
  }, [firestore, publicDocId]);

  const legacyElectionDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'pemiluPilkada', docId);
  }, [firestore, docId]);

  const { data: publicFirestoreData } = useDoc<PemiluPilkadaConfig>(publicElectionDocRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const { data: legacyFirestoreData } = useDoc<PemiluPilkadaConfig>(legacyElectionDocRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const firestoreData = publicFirestoreData || legacyFirestoreData;

  // Tampilkan data resmi dari Firestore; jika belum diisi admin, tampilkan struktur kosong bersih (tanpa data dummy desa lain)
  const currentData: PemiluPilkadaConfig = useMemo(() => {
    const judulMap = {
      pemilu: `Pemilihan Umum (Pemilu) ${selectedYear}`,
      pilkada: `Pemilihan Kepala Daerah (Pilkada) ${selectedYear}`,
      pilkades: `Pemilihan Kepala Desa (Pilkades) ${selectedYear}`,
    };
    const emptyBase: PemiluPilkadaConfig = {
      tahun: selectedYear,
      kategori: activeTab,
      namaKegiatan: judulMap[activeTab],
      tanggalPelaksanaan: '-',
      deskripsi: 'Data resmi Desa Pangawaren belum diinput oleh Administrator.',
      totalDpt: 0,
      dptLaki: 0,
      dptPerempuan: 0,
      jumlahTps: 0,
      totalSuaraMasuk: 0,
      totalSuaraSah: 0,
      totalSuaraTidakSah: 0,
      tingkatPartisipasi: 0,
      tpsList: [],
      demografiGenerasi: [],
      demografiDisabilitas: [],
      rekapitulasiList: [],
      penyelenggaraList: [],
      dprRiList: [],
      dprdKabList: [],
      dpdList: [],
      pilpresTpsList: [],
      tpsRekapDetail: [],
      pilkadaBupatiDesaList: [],
      pilgubTpsList: [],
      rekapitulasiPilgubList: [],
      pilkadesTpsVotes: [],
    };

    if (firestoreData) {
      const mergedTpsList = firestoreData.tpsList || [];
      const resolvedJumlahTps =
        (firestoreData.jumlahTps || 0) > 0 ? firestoreData.jumlahTps : mergedTpsList.length;
      const resolvedTotalDpt =
        (firestoreData.totalDpt || 0) > 0
          ? firestoreData.totalDpt
          : (firestoreData.dptLaki || 0) + (firestoreData.dptPerempuan || 0);
      const resolvedSuaraMasuk =
        (firestoreData.totalSuaraMasuk || 0) > 0
          ? Number(firestoreData.totalSuaraMasuk)
          : (firestoreData.totalSuaraSah || 0) + (firestoreData.totalSuaraTidakSah || 0);
      const resolvedPartisipasi =
        (firestoreData.tingkatPartisipasi || 0) > 0
          ? firestoreData.tingkatPartisipasi
          : resolvedTotalDpt > 0 && resolvedSuaraMasuk > 0
            ? Number(((resolvedSuaraMasuk / resolvedTotalDpt) * 100).toFixed(1))
            : 0;

      return {
        ...emptyBase,
        ...firestoreData,
        namaKegiatan: firestoreData.namaKegiatan?.trim() || emptyBase.namaKegiatan,
        deskripsi: firestoreData.deskripsi?.trim() || '',
        jumlahTps: resolvedJumlahTps,
        totalDpt: resolvedTotalDpt,
        totalSuaraMasuk: resolvedSuaraMasuk,
        tingkatPartisipasi: resolvedPartisipasi,
      };
    }
    return emptyBase;
  }, [firestoreData, activeTab, selectedYear]);

  // Handler pergantian tab otomatis menyesuaikan tahun rekomendasi dari metadata admin
  const handleTabChange = (tab: PemiluPilkadaCategory) => {
    setActiveTab(tab);
    urlYearAppliedRef.current = false;
    const targetYear = getDefaultYearForCategory(metaData, tab);
    lastSyncedAdminYearRef.current[tab] = targetYear;
    setSelectedYear(targetYear);
  };

  // Filter Sebaran TPS
  const filteredTps = useMemo(() => {
    const list = currentData.tpsList || [];
    if (!searchTps.trim()) return list;
    const q = searchTps.toLowerCase();
    return list.filter(
      t =>
        t.nomorTps.toLowerCase().includes(q) ||
        t.namaTempat.toLowerCase().includes(q) ||
        t.cakupanWilayah.toLowerCase().includes(q)
    );
  }, [currentData.tpsList, searchTps]);

  // Daftar Calon Kepala Desa terurut & Rincian Perolehan Suara Pilkades Per TPS
  const pilkadesSortedCandidates = useMemo(() => {
    return [...(currentData.rekapitulasiList || [])].sort(
      (a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0)
    );
  }, [currentData.rekapitulasiList]);

  const pilkadesTpsRows = useMemo(() => {
    const savedVotes = currentData.pilkadesTpsVotes || [];
    const baseTps = currentData.tpsList || [];

    const rows =
      baseTps.length > 0
        ? baseTps.map((tps, idx) => {
            const tpsKey = tps.id || `tps-row-${idx}`;
            const matched = savedVotes.find(
              (v) => v.tpsId === tpsKey || (v.nomorTps && v.nomorTps === tps.nomorTps)
            );
            return {
              tpsId: tpsKey,
              nomorTps: tps.nomorTps,
              namaTempat: tps.namaTempat,
              cakupanWilayah: tps.cakupanWilayah,
              dptTotal: tps.totalDpt || (tps.dptLaki || 0) + (tps.dptPerempuan || 0),
              suaraCalon: matched?.suaraCalon || {},
              suaraTidakSah: Number(matched?.suaraTidakSah) || 0,
            };
          })
        : savedVotes.map((v, idx) => ({
            tpsId: v.tpsId || `saved-${idx}`,
            nomorTps: v.nomorTps,
            namaTempat: v.namaTempat || '-',
            cakupanWilayah: '',
            dptTotal: Number(v.dptTotal) || 0,
            suaraCalon: v.suaraCalon || {},
            suaraTidakSah: Number(v.suaraTidakSah) || 0,
          }));

    if (!searchPilkadesTps.trim()) return rows;
    const q = searchPilkadesTps.toLowerCase();
    return rows.filter(
      (r) =>
        r.nomorTps.toLowerCase().includes(q) ||
        (r.namaTempat || '').toLowerCase().includes(q) ||
        (r.cakupanWilayah || '').toLowerCase().includes(q)
    );
  }, [currentData.tpsList, currentData.pilkadesTpsVotes, searchPilkadesTps]);

  // Filter DPR RI
  const filteredDprRi = useMemo(() => {
    const list = currentData.dprRiList || [];
    if (!searchDprRi.trim()) return list;
    const q = searchDprRi.toLowerCase();
    return list.filter(p =>
      p.namaParpol.toLowerCase().includes(q) ||
      p.calegList.some(c => c.namaCaleg.toLowerCase().includes(q))
    );
  }, [currentData.dprRiList, searchDprRi]);

  // Filter DPRD Kabupaten
  const filteredDprdKab = useMemo(() => {
    const list = currentData.dprdKabList || [];
    if (!searchDprdKab.trim()) return list;
    const q = searchDprdKab.toLowerCase();
    return list.filter(p =>
      p.namaParpol.toLowerCase().includes(q) ||
      p.calegList.some(c => c.namaCaleg.toLowerCase().includes(q))
    );
  }, [currentData.dprdKabList, searchDprdKab]);

  // Toggle Accordion Parpol
  const toggleDprParty = (no: number) => {
    setExpandedDprParties(prev => ({ ...prev, [no]: !prev[no] }));
  };
  const toggleAllDpr = (expand: boolean) => {
    if (!expand) {
      setExpandedDprParties({});
    } else {
      const all: Record<number, boolean> = {};
      (currentData.dprRiList || []).forEach(p => { all[p.nomorParpol] = true; });
      setExpandedDprParties(all);
    }
  };

  const toggleDprdParty = (no: number) => {
    setExpandedDprdParties(prev => ({ ...prev, [no]: !prev[no] }));
  };
  const toggleAllDprd = (expand: boolean) => {
    if (!expand) {
      setExpandedDprdParties({});
    } else {
      const all: Record<number, boolean> = {};
      (currentData.dprdKabList || []).forEach(p => { all[p.nomorParpol] = true; });
      setExpandedDprdParties(all);
    }
  };

  // Kalkulasi total agregat TPS
  const tpsTotals = useMemo(() => {
    const list = currentData.tpsList || [];
    return list.reduce(
      (acc, curr) => ({
        laki: acc.laki + (curr.dptLaki || 0),
        perempuan: acc.perempuan + (curr.dptPerempuan || 0),
        total: acc.total + (curr.totalDpt || 0),
      }),
      { laki: 0, perempuan: 0, total: 0 }
    );
  }, [currentData.tpsList]);

  // Format Helper Angka
  const formatNum = (val: number | undefined) => {
    return new Intl.NumberFormat('id-ID').format(val || 0);
  };

  // Handler Download PDF & Excel Rekapitulasi
  const handleDownloadPdf = async () => {
    try {
      setIsExportingPdf(true);
      await exportRekapitulasiToPdf(currentData, activeTab, selectedYear);
    } catch (err) {
      console.error('Gagal mengunduh PDF rekapitulasi:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      setIsExportingExcel(true);
      await exportRekapitulasiToExcel(currentData, activeTab, selectedYear);
    } catch (err) {
      console.error('Gagal mengunduh Excel rekapitulasi:', err);
    } finally {
      setIsExportingExcel(false);
    }
  };

  return (
    <div className="valen-subpage landing-valen relative flex flex-col min-h-screen bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] font-sans overflow-x-clip w-full">
      <SubpageAtmosphericBackdrop image="/images/bg-pengumuman-layansari.webp" />

      <Header />

      <main className="relative z-10 flex-1 pt-24 sm:pt-32 pb-16 sm:pb-20">
        <ValenPageMotion className="mx-auto px-3 sm:px-8 lg:px-12 py-1 sm:py-4 max-w-[1360px] space-y-3.5 sm:space-y-7 w-full min-w-0">

          {/* ─── HEADER CARD WARM IVORY + ROYAL BLUE ACCENT ─── */}
          <div className="p-5 sm:p-8 md:p-10 rounded-[2rem] sm:rounded-[2.5rem] text-[#0F2147] relative overflow-hidden border border-[#0F2147]/12 shadow-[0_20px_50px_rgba(15,33,71,0.06)] bg-[#FCF9F4]">
            <div
              aria-hidden="true"
              className="h-1.5 w-full absolute top-0 inset-x-0 bg-gradient-to-r from-[#0F2147] via-[#1E40AF] to-[#B4D2EA]"
            />
            {/* Warm Gold & Powder Blue Soft Glow */}
            <div
              className="absolute -top-24 -right-20 w-[440px] h-[380px] rounded-full blur-[95px] pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(223, 201, 168, 0.32) 0%, transparent 72%)',
              }}
            />
            <div
              className="absolute -bottom-24 left-[12%] w-[420px] h-[260px] rounded-full blur-[90px] pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(180, 210, 234, 0.35) 0%, transparent 72%)',
              }}
            />
            <div className="relative z-10 space-y-2 sm:space-y-4 max-w-3xl">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-full bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF] text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase">
                <Vote className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span className="truncate">Portal Demokrasi Desa Pangawaren</span>
              </div>
              <h1 className="text-xl sm:text-4xl md:text-5xl font-condensed font-black uppercase tracking-tight text-[#0F2147] leading-tight sm:leading-none">
                Data Pemilu, Pilkada &amp; Pilkades
              </h1>
              <p className="text-[11px] sm:text-sm md:text-base text-[#3B5075] leading-relaxed line-clamp-2 sm:line-clamp-none">
                Transparansi penetapan Daftar Pemilih Tetap (DPT), sebaran lokasi Tempat Pemungutan Suara (TPS), visualisasi demografi pemilih, rekapitulasi hasil penghitungan suara, dan daftar nama penyelenggara tingkat desa.
              </p>
            </div>

            {/* Filter Bar: Tab Kategori (3-Col Seimbang di Mobile) + Pilih Tahun */}
            <div className="relative z-10 pt-3 sm:pt-6 mt-3 sm:mt-6 border-t border-[#0F2147]/12 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-4">
              {/* Tab Kategori Pemilihan */}
              <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 w-full md:w-auto">
                <Button
                  onClick={() => handleTabChange('pemilu')}
                  className={cn(
                    'h-9 sm:h-10 px-2 sm:px-4 rounded-xl font-sans font-bold uppercase text-[10.5px] sm:text-xs tracking-wide transition-all gap-1.5 min-w-0',
                    activeTab === 'pemilu'
                      ? 'bg-[#1E40AF] text-[#F6EFE4] hover:bg-[#0F2147] shadow-md'
                      : 'bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 text-[#0F2147] border border-[#0F2147]/12'
                  )}
                >
                  <Vote className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate"><span className="sm:hidden">Pemilu</span><span className="hidden sm:inline">Tab 1. Pemilu</span></span>
                </Button>
                <Button
                  onClick={() => handleTabChange('pilkada')}
                  className={cn(
                    'h-9 sm:h-10 px-2 sm:px-4 rounded-xl font-sans font-bold uppercase text-[10.5px] sm:text-xs tracking-wide transition-all gap-1.5 min-w-0',
                    activeTab === 'pilkada'
                      ? 'bg-[#1E40AF] text-[#F6EFE4] hover:bg-[#0F2147] shadow-md'
                      : 'bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 text-[#0F2147] border border-[#0F2147]/12'
                  )}
                >
                  <Landmark className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate"><span className="sm:hidden">Pilkada</span><span className="hidden sm:inline">Tab 2. Pilkada</span></span>
                </Button>
                <Button
                  onClick={() => handleTabChange('pilkades')}
                  className={cn(
                    'h-9 sm:h-10 px-2 sm:px-4 rounded-xl font-sans font-bold uppercase text-[10.5px] sm:text-xs tracking-wide transition-all gap-1.5 min-w-0',
                    activeTab === 'pilkades'
                      ? 'bg-[#1E40AF] text-[#F6EFE4] hover:bg-[#0F2147] shadow-md'
                      : 'bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 text-[#0F2147] border border-[#0F2147]/12'
                  )}
                >
                  <Users className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate"><span className="sm:hidden">Pilkades</span><span className="hidden sm:inline">Tab 3. Pilkades</span></span>
                </Button>
              </div>

              {/* Selector Tahun (Custom Popover tersinkronisasi dengan Admin) */}
              <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full md:w-auto">
                <span className="text-[10.5px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#3B5075] flex items-center gap-1.5 shrink-0">
                  <Calendar className="h-3.5 w-3.5 text-[#1E40AF]" />
                  <span>Tahun:</span>
                </span>
                <CustomYearPicker
                  mode="public"
                  category={activeTab}
                  selectedYear={selectedYear}
                  years={availableYears}
                  onSelectYear={(year) => {
                    setSelectedYear(year);
                  }}
                />
              </div>
            </div>

            {/* Navigasi Seksi Cepat (1 Layar Fokus di Mobile Tanpa Scroll Panjang) */}
            <div className="relative z-10 pt-3 mt-3 border-t border-[#0F2147]/12">
              <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSection('all')}
                  className={cn(
                    'hidden sm:inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase tracking-wide transition-all cursor-pointer',
                    activeSection === 'all'
                      ? 'bg-[#1E40AF] text-[#F6EFE4] shadow-sm'
                      : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                  )}
                >
                  Semua
                </button>
                {[
                  { id: 'ringkasan' as const, label: 'Statistik' },
                  { id: 'demografi' as const, label: 'Demografi' },
                  { id: 'tps' as const, label: 'TPS' },
                  { id: 'suara' as const, label: 'Suara' },
                  { id: 'penyelenggara' as const, label: activeTab === 'pilkades' ? 'Panitia' : 'PPS' },
                ].map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={cn(
                      'px-1 sm:px-3 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-bold uppercase tracking-tight sm:tracking-wide transition-all truncate text-center cursor-pointer',
                      activeSection === sec.id
                        ? 'bg-[#1E40AF] text-[#F6EFE4] shadow-sm'
                        : 'bg-[#E4EFF8] text-[#0F2147] border border-[#0F2147]/12 hover:bg-[#B4D2EA]/60'
                    )}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ─── SEKSI 1: BANNER & RINGKASAN STATISTIK PEMILIH ─── */}
          {showSection('ringkasan') && (
            <>
              {/* Banner Nama Kegiatan & Deskripsi */}
              <div className="neu-card-elevated p-3 sm:p-5 rounded-2xl border border-white/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                <div className="space-y-1 sm:space-y-1.5">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <Badge variant="outline" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/40 font-bold uppercase text-[10px]">
                      {activeTab.toUpperCase()}
                    </Badge>
                    {activeTab === 'pilkades' && currentData.statusPelaksanaan && (
                      <Badge variant="outline" className="bg-[#DFC9A8]/20 text-[#F4D89C] border-[#DFC9A8]/45 font-bold text-[10px]">
                        {currentData.statusPelaksanaan}
                      </Badge>
                    )}
                    {activeTab === 'pilkades' && currentData.periodeJabatan && (
                      <Badge variant="outline" className="bg-sky-500/20 text-sky-200 border-sky-400/40 font-mono font-bold text-[10px]">
                        Periode {currentData.periodeJabatan}
                      </Badge>
                    )}
                    <span className="text-[11px] sm:text-xs text-[#D2E4F4] font-mono">Pelaksanaan: {currentData.tanggalPelaksanaan || `${selectedYear}`}</span>
                  </div>
                  <h2 className="text-base sm:text-xl font-condensed font-black uppercase tracking-tight text-slate-900">
                    <SplitTextReveal
                      key={`${activeTab}-${selectedYear}-${currentData?.namaKegiatan || ''}`}
                      text={currentData?.namaKegiatan || `Rekapitulasi ${activeTab.toUpperCase()} Tahun ${selectedYear}`}
                      triggerOnMount
                    />
                  </h2>
                  {activeTab === 'pilkades' && currentData.nomorSkPenetapan && (
                    <p className="text-[10.5px] sm:text-[11px] font-mono text-stone-500">
                      Dasar Penetapan: <strong className="text-slate-700">{currentData.nomorSkPenetapan}</strong>
                    </p>
                  )}
                </div>
                {currentData.deskripsi && (
                  <BlurInText
                    key={`desc-${activeTab}-${selectedYear}-${currentData.deskripsi}`}
                    triggerOnMount
                    className="text-[11px] sm:text-xs text-stone-600 sm:max-w-md leading-relaxed sm:text-right"
                  >
                    {currentData.deskripsi}
                  </BlurInText>
                )}
              </div>

              {/* ─── BAGIAN 1: KARTU RINGKASAN STATISTIK PEMILIH ─── */}
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-800 text-white">
                    <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <h3 className="text-sm sm:text-lg font-condensed font-black uppercase tracking-wider text-slate-900">
                    1. Ringkasan Statistik Pemilih
                  </h3>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                  {/* Card 1: Total DPT */}
                  <div className="neu-card-elevated p-3 sm:p-5 rounded-2xl border border-white/80 space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 truncate">Total DPT</span>
                      <span className="p-1.5 sm:p-2 bg-emerald-500/15 text-emerald-300 rounded-xl shrink-0">
                        <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xl sm:text-3xl font-condensed font-black text-slate-900">
                        {formatNum(currentData.totalDpt)} <span className="text-xs sm:text-sm font-sans font-bold text-stone-500">Jiwa</span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-stone-500 line-clamp-1">DPT Terverifikasi</p>
                    </div>
                  </div>

                  {/* Card 2: Rasio L vs P */}
                  <div className="neu-card-elevated p-3 sm:p-5 rounded-2xl border border-white/80 space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 truncate">Rasio L / P</span>
                      <span className="p-1.5 sm:p-2 bg-sky-500/15 text-sky-300 rounded-xl shrink-0">
                        <UserCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-baseline text-[10.5px] sm:text-xs font-mono font-bold">
                        <span className="text-sky-300">L: {formatNum(currentData.dptLaki)}</span>
                        <span className="text-rose-300">P: {formatNum(currentData.dptPerempuan)}</span>
                      </div>
                      {/* Progress Bar L vs P */}
                      <div className="w-full h-2 rounded-full bg-rose-400/30 overflow-hidden flex">
                        <div
                          className="h-full bg-sky-500"
                          style={{
                            width: `${currentData.totalDpt ? ((currentData.dptLaki / currentData.totalDpt) * 100).toFixed(1) : 50}%`
                          }}
                          title={`Laki-laki: ${currentData.totalDpt ? ((currentData.dptLaki / currentData.totalDpt) * 100).toFixed(1) : 50}%`}
                        />
                      </div>
                      <div className="flex justify-between text-[9.5px] sm:text-[10px] text-stone-500">
                        <span>{currentData.totalDpt ? ((currentData.dptLaki / currentData.totalDpt) * 100).toFixed(1) : 0}% L</span>
                        <span>{currentData.totalDpt ? ((currentData.dptPerempuan / currentData.totalDpt) * 100).toFixed(1) : 0}% P</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Jumlah Lokasi TPS */}
                  <div className="neu-card-elevated p-3 sm:p-5 rounded-2xl border border-white/80 space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 truncate">Lokasi TPS</span>
                      <span className="p-1.5 sm:p-2 bg-[#DFC9A8]/15 text-[#F4D89C] rounded-xl shrink-0">
                        <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xl sm:text-3xl font-condensed font-black text-slate-900">
                        {currentData.jumlahTps} <span className="text-xs sm:text-sm font-sans font-bold text-stone-500">TPS</span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-stone-500 line-clamp-1">
                        ±{currentData.jumlahTps ? Math.round(currentData.totalDpt / currentData.jumlahTps) : 0} pemilih / TPS
                      </p>
                    </div>
                  </div>

                  {/* Card 4: Tingkat Partisipasi */}
                  <div className="neu-card-elevated p-3 sm:p-5 rounded-2xl border border-white/80 space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-500 truncate">Partisipasi</span>
                      <span className="p-1.5 sm:p-2 bg-emerald-500/15 text-emerald-300 rounded-xl shrink-0">
                        <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xl sm:text-3xl font-condensed font-black text-emerald-900">
                        {currentData.tingkatPartisipasi}%
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-stone-500 line-clamp-1">
                        {currentData.totalSuaraMasuk ? `${formatNum(currentData.totalSuaraMasuk)} suara hadir` : 'Tingkat kehadiran'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ─── BAGIAN 2: VISUALISASI DEMOGRAFI PEMILIH (GRAFIK INTERAKTIF) ─── */}
          {showSection('demografi') && (
          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-800 text-white">
                <PieIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              <h3 className="text-sm sm:text-lg font-condensed font-black uppercase tracking-wider text-slate-900">
                2. Visualisasi Demografi Pemilih (Interaktif)
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5">
              {/* Grafik Usia / Generasi Pemilih */}
              <div className="lg:col-span-7 neu-card-elevated p-3.5 sm:p-6 rounded-2xl border border-white/80 space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                      Klasifikasi Usia &amp; Generasi Pemilih
                    </h4>
                    <p className="text-[11px] sm:text-xs text-stone-500">Proporsi pemilih berdasarkan rentang generasi umur</p>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px] sm:text-xs font-bold text-emerald-200 bg-emerald-500/15 border-emerald-400/35 shrink-0">
                    {(currentData.demografiGenerasi || []).length} Kelompok
                  </Badge>
                </div>

                {(currentData.demografiGenerasi || []).some((g) => (g.jumlah || 0) > 0 || (g.persen || 0) > 0) ? (
                  <>
                    <div className="h-52 sm:h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={currentData.demografiGenerasi || []} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                          <XAxis dataKey="nama" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0f172a',
                              borderColor: 'rgba(255,255,255,0.1)',
                              borderRadius: '12px',
                              color: '#fff',
                              fontSize: '12px'
                            }}
                            formatter={(value: any, name: any, props: any) => [
                              `${formatNum(value)} Jiwa (${props.payload.persen}%)`,
                              `Rentang: ${props.payload.rentangUsia}`
                            ]}
                          />
                          <Bar dataKey="jumlah" radius={[8, 8, 0, 0]}>
                            {(currentData.demografiGenerasi || []).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color || '#059669'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Legend Chips Generasi */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-300/60">
                      {(currentData.demografiGenerasi || []).map((gen, idx) => (
                        <div key={idx} className="p-2 rounded-xl neu-inset text-center space-y-0.5">
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: gen.color || '#059669' }} />
                            <span className="text-[11px] font-bold text-slate-800">{gen.nama}</span>
                          </div>
                          <p className="text-[10px] text-stone-500">{gen.rentangUsia}</p>
                          <p className="text-xs font-mono font-bold text-slate-900">{formatNum(gen.jumlah)} ({gen.persen}%)</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="h-48 rounded-2xl neu-inset border border-dashed border-stone-300/80 flex flex-col items-center justify-center text-center p-4 space-y-1">
                    <BarChart3 className="h-7 w-7 text-stone-400" />
                    <p className="text-xs font-bold text-stone-600">Data Demografi Usia Belum Diinput</p>
                    <p className="text-[11px] text-stone-500">Grafik akan tampil otomatis setelah data diisi oleh Administrator.</p>
                  </div>
                )}
              </div>

              {/* Data Pemilih Disabilitas */}
              <div className="lg:col-span-5 neu-card-elevated p-3.5 sm:p-6 rounded-2xl border border-white/80 space-y-3 sm:space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                        Pemilih Disabilitas &amp; Kebutuhan Khusus
                      </h4>
                      <p className="text-xs text-stone-500">Pendataan hak pilih inklusif ramah disabilitas</p>
                    </div>
                    <Badge variant="outline" className="font-mono text-xs font-bold text-sky-200 bg-sky-500/15 border-sky-400/35">
                      Inklusif
                    </Badge>
                  </div>

                  <div className="space-y-3 mt-4">
                    {(currentData.demografiDisabilitas || []).length > 0 ? (
                      (currentData.demografiDisabilitas || []).map((dis, idx) => (
                        <div key={idx} className="p-3 rounded-xl neu-inset flex items-center justify-between border border-white/10">
                          <div className="flex items-center gap-2.5">
                            <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: dis.color || '#0284c7' }} />
                            <span className="text-xs font-bold text-[#F6EFE4]">{dis.jenis}</span>
                          </div>
                          <span className="font-mono font-bold text-xs text-[#F4D89C] bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/15">
                            {dis.jumlah} Pemilih
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 rounded-xl neu-inset border border-dashed border-white/15 text-center text-xs text-[#D2E4F4]">
                        Data pemilih disabilitas belum diinput.
                      </div>
                    )}
                  </div>
                </div>

                {/* Banner Aksesibilitas TPS */}
                <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-100 space-y-1 mt-4">
                  <div className="flex items-center gap-1.5 font-bold text-[11px] uppercase tracking-wider text-emerald-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Layanan TPS Ramah Disabilitas:</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#D2E4F4]">
                    Seluruh TPS Desa Pangawaren difasilitasi akses jalan tanpa undakan tangga curam, template surat suara braille untuk tuna netra, dan izin pendampingan pemilih prioritas.
                  </p>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* ─── BAGIAN 3: TABEL SEBARAN TPS & WILAYAH CAKUPAN ─── */}
          {showSection('tps') && (
          <div className="space-y-2.5 sm:space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-800 text-white shrink-0">
                  <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-lg font-condensed font-black uppercase tracking-wider text-slate-900">
                    3. Tabel Sebaran TPS &amp; Wilayah Cakupan
                  </h3>
                  <p className="text-[11px] sm:text-xs text-stone-500">Nomor TPS, lokasi penempatan, rincian DPT laki/perempuan, dan wilayah RT/RW</p>
                </div>
              </div>

              {/* Search & Toggle Mode */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-60">
                  <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={searchTps}
                    onChange={(e) => setSearchTps(e.target.value)}
                    placeholder="Cari TPS, Lokasi, Dusun..."
                    className="h-9 pl-8 pr-3 text-xs bg-white/80 border-stone-300 rounded-xl w-full"
                  />
                </div>
                <div className="flex items-center p-0.5 rounded-xl neu-inset border border-white/15">
                  <button
                    onClick={() => setTpsViewMode('table')}
                    className={cn(
                      'p-1.5 rounded-lg text-xs font-bold transition-all',
                      tpsViewMode === 'table' ? 'bg-[#DFC9A8] shadow-xs text-[#0F2147]' : 'text-[#D2E4F4] hover:text-white'
                    )}
                    title="Tampilan Tabel"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setTpsViewMode('cards')}
                    className={cn(
                      'p-1.5 rounded-lg text-xs font-bold transition-all',
                      tpsViewMode === 'cards' ? 'bg-[#DFC9A8] shadow-xs text-[#0F2147]' : 'text-[#D2E4F4] hover:text-white'
                    )}
                    title="Tampilan Kartu"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* TABEL VIEW */}
            {tpsViewMode === 'table' ? (
              <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 shadow-sm">
                <div className="overflow-x-auto max-h-[520px] relative scrollbar-thin">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-900 text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20 shadow-xs">
                      <tr>
                        <th className="py-3 px-3.5 text-center w-28 min-w-[110px] border-r border-slate-800">Nomor TPS</th>
                        <th className="py-3 px-3.5 min-w-[220px] border-r border-slate-800">Lokasi / Nama Tempat TPS</th>
                        <th className="py-3 px-3.5 min-w-[260px] border-r border-slate-800">Cakupan Wilayah (Dusun / RT / RW)</th>
                        <th className="py-3 px-3.5 text-right w-28 min-w-[95px] border-r border-slate-800 text-sky-300">DPT (L)</th>
                        <th className="py-3 px-3.5 text-right w-28 min-w-[95px] border-r border-slate-800 text-rose-300">DPT (P)</th>
                        <th className="py-3 px-3.5 text-right w-32 min-w-[110px] bg-emerald-950 text-[#d4e157]">Total DPT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 bg-[#0F2147]/75">
                      {filteredTps.length > 0 ? (
                        filteredTps.map((tps, idx) => (
                          <tr key={tps.id || idx} className="hover:bg-white/[0.04] transition-colors">
                            <td className="py-2.5 px-3 text-center border-r border-white/10">
                              <span className="inline-flex items-center justify-center whitespace-nowrap px-2.5 py-1 rounded-md bg-[#1D3125] border border-[#DFC9A8]/55 font-mono font-bold text-xs text-[#F4D89C] shadow-2xs">
                                {tps.nomorTps}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 font-bold text-[#F6EFE4] border-r border-white/10">
                              {tps.namaTempat}
                            </td>
                            <td className="py-2.5 px-3.5 text-[#D2E4F4] border-r border-white/10">
                              {tps.cakupanWilayah}
                            </td>
                            <td className="py-2.5 px-3.5 text-right font-mono text-sky-300 font-bold border-r border-white/10 whitespace-nowrap">
                              {formatNum(tps.dptLaki)}
                            </td>
                            <td className="py-2.5 px-3.5 text-right font-mono text-rose-300 font-bold border-r border-white/10 whitespace-nowrap">
                              {formatNum(tps.dptPerempuan)}
                            </td>
                            <td className="py-2.5 px-3.5 text-right font-mono font-black text-[#F4D89C] bg-emerald-950/60 whitespace-nowrap">
                              {formatNum(tps.totalDpt)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-[#D2E4F4] text-xs">
                            Tidak ditemukan TPS yang cocok dengan kata kunci pencarian.
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot className="bg-slate-900 text-white font-bold sticky bottom-0 z-20 shadow-[0_-4px_14px_rgba(0,0,0,0.2)] border-t-2 border-emerald-500">
                      <tr>
                        <td colSpan={3} className="py-3 px-4 uppercase tracking-wider text-xs font-sans text-amber-300 font-bold border-r border-slate-800">
                          Total Agregat ({filteredTps.length} TPS Terpilih):
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono text-xs font-bold text-sky-300 border-r border-slate-800 whitespace-nowrap">
                          {formatNum(filteredTps.reduce((acc, c) => acc + (c.dptLaki || 0), 0))}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono text-xs font-bold text-rose-300 border-r border-slate-800 whitespace-nowrap">
                          {formatNum(filteredTps.reduce((acc, c) => acc + (c.dptPerempuan || 0), 0))}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono font-black text-sm text-[#d4e157] bg-emerald-950 whitespace-nowrap">
                          {formatNum(filteredTps.reduce((acc, c) => acc + (c.totalDpt || 0), 0))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ) : (
              /* CARDS VIEW */
              filteredTps.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                  {filteredTps.map((tps, idx) => (
                    <div key={tps.id || idx} className="neu-card-elevated p-3 sm:p-4 rounded-2xl border border-white/15 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-black text-xs text-[#F4D89C] px-2.5 py-0.5 rounded-lg bg-[#1D3125] border border-[#DFC9A8]/50">
                          {tps.nomorTps}
                        </span>
                        <span className="font-mono font-black text-[#F6EFE4] text-sm">
                          {formatNum(tps.totalDpt)} <span className="text-[10px] font-sans font-bold text-[#D2E4F4]">DPT</span>
                        </span>
                      </div>
                      <div>
                        <h4 className="font-bold text-[#F6EFE4] text-xs line-clamp-1">{tps.namaTempat}</h4>
                        <p className="text-[11px] text-[#D2E4F4] line-clamp-2 mt-0.5">{tps.cakupanWilayah}</p>
                      </div>
                      <div className="pt-2 border-t border-white/10 flex justify-between text-[11px] font-mono">
                        <span className="text-sky-300 font-bold">L: {formatNum(tps.dptLaki)}</span>
                        <span className="text-rose-300 font-bold">P: {formatNum(tps.dptPerempuan)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="neu-card-elevated p-8 rounded-2xl border border-white/80 text-center text-xs text-stone-500">
                  {searchTps.trim()
                    ? 'Tidak ditemukan TPS yang cocok dengan kata kunci pencarian.'
                    : 'Data sebaran TPS belum diinput oleh Administrator.'}
                </div>
              )
            )}
          </div>
          )}

          {/* ─── BAGIAN 4: REKAPITULASI & ARSIP HASIL SUARA TINGKAT DESA ─── */}
          {showSection('suara') && (
          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-800 text-white shrink-0">
                  <Award className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-lg font-condensed font-black uppercase tracking-wider text-slate-900">
                    4. Rekapitulasi &amp; Arsip Hasil Suara Tingkat Desa
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#D2E4F4]">
                    {activeTab === 'pemilu'
                      ? `Arsip resmi perolehan suara Pemilu ${selectedYear} (Pilpres, DPR RI, DPRD Kab, DPD RI & Rekap TPS)`
                      : activeTab === 'pilkada'
                        ? `Arsip perolehan suara resmi Pemilihan Bupati Cilacap & Gubernur Jawa Tengah ${selectedYear}`
                        : `Perolehan suara Calon Kepala Desa Pangawaren ${selectedYear} berdasarkan berita acara pleno rekapitulasi`}
                  </p>
                </div>
              </div>

              {/* Tombol Unduh Hasil Rekapitulasi (PDF & Excel) */}
              <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadPdf}
                  disabled={isExportingPdf}
                  className="h-9 px-3 sm:px-3.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400/40 text-xs font-bold gap-1.5 shadow-sm w-full sm:w-auto"
                >
                  {isExportingPdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Download PDF</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadExcel}
                  disabled={isExportingExcel}
                  className="h-9 px-3 sm:px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-400/40 text-xs font-bold gap-1.5 shadow-sm w-full sm:w-auto"
                >
                  {isExportingExcel ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                  )}
                  <span>Download Excel</span>
                </Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">

              {/* Sub-Tabs Khusus Pemilu 2024 — Grid Seimbang 3+2 di Mobile (Tanpa Geser Kanan) */}
              {activeTab === 'pemilu' && (
                <div className="grid grid-cols-6 sm:flex sm:flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#162C5B] border border-white/12 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setPemiluSubTab('pilpres')}
                    className={cn(
                      'col-span-2 sm:col-auto px-2 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1 min-w-0 cursor-pointer',
                      pemiluSubTab === 'pilpres'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <Vote className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Pilpres</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPemiluSubTab('dpr_ri')}
                    className={cn(
                      'col-span-2 sm:col-auto px-2 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1 min-w-0 cursor-pointer',
                      pemiluSubTab === 'dpr_ri'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <Landmark className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">DPR RI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPemiluSubTab('dprd_kab')}
                    className={cn(
                      'col-span-2 sm:col-auto px-2 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1 min-w-0 cursor-pointer',
                      pemiluSubTab === 'dprd_kab'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">DPRD Kab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPemiluSubTab('dpd')}
                    className={cn(
                      'col-span-3 sm:col-auto px-2 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1 min-w-0 cursor-pointer',
                      pemiluSubTab === 'dpd'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">DPD RI Jateng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPemiluSubTab('audit_tps')}
                    className={cn(
                      'col-span-3 sm:col-auto px-2 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1 min-w-0 cursor-pointer',
                      pemiluSubTab === 'audit_tps'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <TableIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Audit 24 TPS</span>
                  </button>
                </div>
              )}

              {/* Sub-Tabs Khusus Pilkada 2024 — Grid 2 Kolom Seimbang di Mobile */}
              {activeTab === 'pilkada' && (
                <div className="grid grid-cols-2 sm:flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#162C5B] border border-white/12 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setPilkadaSubTab('pilbup')}
                    className={cn(
                      'px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 min-w-0 cursor-pointer',
                      pilkadaSubTab === 'pilbup'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <Landmark className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate"><span className="sm:hidden">Bupati Cilacap</span><span className="hidden sm:inline">Pemilihan Bupati Cilacap</span></span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPilkadaSubTab('pilgub')}
                    className={cn(
                      'px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[10.5px] sm:text-xs font-sans font-bold uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 min-w-0 cursor-pointer',
                      pilkadaSubTab === 'pilgub'
                        ? 'bg-[#DFC9A8] text-[#0F2147] shadow-sm'
                        : 'bg-white/[0.04] text-[#D2E4F4] hover:text-[#F6EFE4]'
                    )}
                  >
                    <Vote className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate"><span className="sm:hidden">Gubernur Jateng</span><span className="hidden sm:inline">Pemilihan Gubernur Jateng</span></span>
                  </button>
                </div>
              )}
            </div>

            {/* ── KONTEN TAB 1: PILPRES 2024 ── */}
            {activeTab === 'pemilu' && pemiluSubTab === 'pilpres' && (
              <div className="space-y-4">
                {/* Header Sub & View Toggle */}
                <div className="neu-card-elevated p-4 rounded-2xl border border-white/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-condensed font-black uppercase text-slate-900 text-sm sm:text-base">
                      Perolehan Calon Presiden &amp; Wakil Presiden 2024
                    </h4>
                    <p className="text-xs text-stone-500">Hasil Pemilihan Umum Presiden di Desa Pangawaren (24 TPS)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={pilpresViewMode === 'cards' ? 'default' : 'outline'}
                      onClick={() => setPilpresViewMode('cards')}
                      className={cn(
                        'h-8 px-3 text-xs font-condensed font-bold uppercase',
                        pilpresViewMode === 'cards' ? 'bg-slate-900 text-white' : 'bg-white/80'
                      )}
                    >
                      <LayoutGrid className="h-3.5 w-3.5 mr-1" />
                      Ringkasan Paslon
                    </Button>
                    <Button
                      size="sm"
                      variant={pilpresViewMode === 'table' ? 'default' : 'outline'}
                      onClick={() => setPilpresViewMode('table')}
                      className={cn(
                        'h-8 px-3 text-xs font-condensed font-bold uppercase',
                        pilpresViewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white/80'
                      )}
                    >
                      <TableIcon className="h-3.5 w-3.5 mr-1" />
                      Tabel Rincian 24 TPS
                    </Button>
                  </div>
                </div>

                {pilpresViewMode === 'cards' ? (
                  /* KARTU PASLON PRESIDEN */
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(currentData.rekapitulasiList || []).map((paslon, idx) => (
                      <div
                        key={paslon.id || idx}
                        className={cn(
                          'neu-card-elevated p-5 sm:p-6 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between',
                          paslon.isPemenang ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-white/80'
                        )}
                      >
                        {paslon.isPemenang && (
                          <div className="absolute top-0 right-0 bg-amber-400 text-slate-950 font-bold text-[10px] font-mono px-3 py-1 rounded-bl-xl shadow-xs uppercase tracking-wider flex items-center gap-1">
                            <Award className="h-3 w-3" />
                            <span>Suara Terbanyak</span>
                          </div>
                        )}

                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-mono font-black text-lg shrink-0 shadow-sm">
                              0{paslon.nomorUrut}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">Pasangan Calon 0{paslon.nomorUrut}</span>
                              <h4 className="font-condensed font-bold uppercase text-slate-900 text-sm sm:text-base leading-tight truncate">
                                {paslon.namaKandidat}
                              </h4>
                            </div>
                          </div>

                          {paslon.namaWakil && (
                            <p className="text-xs text-stone-600 font-semibold">
                              Wakil: <span className="text-slate-800 font-bold">{paslon.namaWakil}</span>
                            </p>
                          )}

                          {paslon.keterangan && (
                            <p className="text-[11px] text-stone-500 line-clamp-2 italic leading-relaxed">
                              {paslon.keterangan}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-stone-200 space-y-2">
                          <div className="flex justify-between items-baseline">
                            <span className="text-xs text-stone-500 font-bold uppercase">Perolehan Suara:</span>
                            <span className="text-xl sm:text-2xl font-mono font-black text-slate-950">
                              {formatNum(paslon.perolehanSuara)} <span className="text-xs font-sans font-bold text-stone-500">Suara</span>
                            </span>
                          </div>

                          {/* Progress Bar Persentase */}
                          <div className="space-y-1">
                            <div className="w-full h-2.5 rounded-full bg-stone-200 overflow-hidden">
                              <div
                                className={cn('h-full transition-all', paslon.isPemenang ? 'bg-amber-500' : 'bg-emerald-700')}
                                style={{ width: `${paslon.persentase || 0}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[11px] font-mono font-bold text-stone-600">
                              <span>Persentase Sah:</span>
                              <span className={paslon.isPemenang ? 'text-amber-800' : 'text-emerald-800'}>{paslon.persentase || 0}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* TABEL PEROLEHAN CALON PRESIDEN 2024 BERDASARKAN TPS (SESUAI GAMBAR 1) */
                  <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 shadow-sm">
                    <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-emerald-500/20 text-emerald-300 border-emerald-400/40 text-[10px]">
                          DATA RESMI FORM HASIL
                        </Badge>
                        <span className="font-bold uppercase tracking-wider">Perolehan Suara Calon Presiden 2024 Berdasarkan TPS</span>
                      </div>
                      <div className="text-stone-300 text-[11px]">
                        Total 24 TPS • DPT Desa: 6.026
                      </div>
                    </div>
                    <div className="overflow-x-auto max-h-[550px] relative scrollbar-thin">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead className="bg-slate-800 text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20 shadow-xs">
                          <tr>
                            <th className="py-2.5 px-3 text-center w-20 border-r border-slate-700">Desa</th>
                            <th className="py-2.5 px-3 text-center w-20 border-r border-slate-700">TPS</th>
                            <th className="py-2.5 px-3 text-right w-20 border-r border-slate-700">DPT</th>
                            <th className="py-2.5 px-3 text-right w-20 bg-sky-950 text-sky-200 border-r border-slate-700">01</th>
                            <th className="py-2.5 px-2 text-right w-16 bg-sky-950 text-sky-200 border-r border-slate-700">%</th>
                            <th className="py-2.5 px-3 text-right w-20 bg-amber-950 text-amber-200 border-r border-slate-700">02</th>
                            <th className="py-2.5 px-2 text-right w-16 bg-amber-950 text-amber-200 border-r border-slate-700">%</th>
                            <th className="py-2.5 px-3 text-right w-20 bg-red-950 text-red-200 border-r border-slate-700">03</th>
                            <th className="py-2.5 px-2 text-right w-16 bg-red-950 text-red-200 border-r border-slate-700">%</th>
                            <th className="py-2.5 px-3 text-right w-20 border-r border-slate-700 text-rose-300">Tidak Sah</th>
                            <th className="py-2.5 px-3 text-right w-20 border-r border-slate-700 text-emerald-300">Sah</th>
                            <th className="py-2.5 px-3 text-right w-24 bg-emerald-950 text-[#d4e157] border-r border-slate-700">Kehadiran</th>
                            <th className="py-2.5 px-3 text-right w-20 bg-emerald-950 text-[#d4e157]">% HDR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200/80 bg-white/70 font-mono">
                          {(currentData.pilpresTpsList || []).map((row, idx) => (
                            <tr key={idx} className="hover:bg-emerald-50/60 transition-colors">
                              <td className="py-2 px-3 text-center font-sans font-bold text-stone-600 text-[11px] border-r border-stone-200/80">PANGAWAREN</td>
                              <td className="py-2 px-3 text-center font-bold text-emerald-900 bg-emerald-50/40 border-r border-stone-200/80">{row.tps}</td>
                              <td className="py-2 px-3 text-right font-bold text-slate-800 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.dpt)}</td>
                              <td className="py-2 px-3 text-right font-bold text-sky-900 bg-sky-50/50 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.suara01)}</td>
                              <td className="py-2 px-2 text-right text-[11px] text-sky-700 bg-sky-50/30 border-r border-stone-200/80 whitespace-nowrap">{row.persen01}</td>
                              <td className="py-2 px-3 text-right font-bold text-amber-900 bg-amber-50/50 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.suara02)}</td>
                              <td className="py-2 px-2 text-right text-[11px] text-amber-700 bg-amber-50/30 border-r border-stone-200/80 whitespace-nowrap">{row.persen02}</td>
                              <td className="py-2 px-3 text-right font-bold text-red-900 bg-red-50/50 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.suara03)}</td>
                              <td className="py-2 px-2 text-right text-[11px] text-red-700 bg-red-50/30 border-r border-stone-200/80 whitespace-nowrap">{row.persen03}</td>
                              <td className="py-2 px-3 text-right font-bold text-rose-800 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.tidakSah)}</td>
                              <td className="py-2 px-3 text-right font-bold text-slate-900 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.sah)}</td>
                              <td className="py-2 px-3 text-right font-black text-emerald-950 bg-emerald-100/60 border-r border-stone-200/80 whitespace-nowrap">{formatNum(row.kehadiran)}</td>
                              <td className="py-2 px-3 text-right font-bold text-emerald-800 bg-emerald-100/40 whitespace-nowrap">{row.persenHdr}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-900 text-white font-bold sticky bottom-0 z-20 font-mono text-[11px] shadow-[0_-4px_14px_rgba(0,0,0,0.2)] border-t-2 border-emerald-500">
                          <tr>
                            <td colSpan={2} className="py-3 px-3 uppercase text-center font-sans tracking-wider text-amber-300 border-r border-slate-800">TOTAL DESA</td>
                            <td className="py-3 px-3 text-right text-stone-200 border-r border-slate-800 whitespace-nowrap">6.026</td>
                            <td className="py-3 px-3 text-right text-sky-300 font-black border-r border-slate-800 whitespace-nowrap">657</td>
                            <td className="py-3 px-2 text-right text-sky-300 border-r border-slate-800 whitespace-nowrap">15,2%</td>
                            <td className="py-3 px-3 text-right text-amber-300 font-black border-r border-slate-800 whitespace-nowrap">2.430</td>
                            <td className="py-3 px-2 text-right text-amber-300 border-r border-slate-800 whitespace-nowrap">56,1%</td>
                            <td className="py-3 px-3 text-right text-red-300 font-black border-r border-slate-800 whitespace-nowrap">1.248</td>
                            <td className="py-3 px-2 text-right text-red-300 border-r border-slate-800 whitespace-nowrap">28,8%</td>
                            <td className="py-3 px-3 text-right text-rose-300 font-black border-r border-slate-800 whitespace-nowrap">74</td>
                            <td className="py-3 px-3 text-right text-emerald-300 font-black border-r border-slate-800 whitespace-nowrap">4.335</td>
                            <td className="py-3 px-3 text-right text-[#d4e157] font-black text-xs border-r border-slate-800 whitespace-nowrap">4.409</td>
                            <td className="py-3 px-3 text-right text-[#d4e157] font-black whitespace-nowrap">73,2%</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                {/* Ringkasan Angka Sah/Tidak Sah */}
                <div className="p-4 rounded-2xl neu-inset border border-stone-300/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Total Hak Pilih (DPT)</span>
                    <span className="font-mono font-black text-slate-900 text-sm sm:text-base">{formatNum(currentData.totalDpt)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Total Pengguna Hak Pilih</span>
                    <span className="font-mono font-black text-emerald-900 text-sm sm:text-base">{formatNum(currentData.totalSuaraMasuk)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Sah Pilpres</span>
                    <span className="font-mono font-black text-sky-900 text-sm sm:text-base">{formatNum(currentData.totalSuaraSah)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Tidak Sah</span>
                    <span className="font-mono font-black text-rose-900 text-sm sm:text-base">{formatNum(currentData.totalSuaraTidakSah)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── KONTEN TAB 2: DPR RI (DAPIL JATENG VIII) ── */}
            {activeTab === 'pemilu' && pemiluSubTab === 'dpr_ri' && (
              <div className="space-y-4">
                <div className="neu-card-elevated p-4 sm:p-5 rounded-2xl border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-sky-100 text-sky-900 border-sky-300 text-[10px] font-bold">
                        DAPIL JAWA TENGAH VIII
                      </Badge>
                      <span className="text-xs text-stone-500 font-mono">Banyumas &amp; Cilacap</span>
                    </div>
                    <h4 className="font-condensed font-black uppercase text-slate-900 text-base sm:text-lg mt-0.5">
                      Perolehan Suara Pemilu DPR RI 2024
                    </h4>
                    <p className="text-xs text-stone-600">
                      Rincian perolehan suara 18 Partai Politik dan Calon Anggota DPR RI di Desa Pangawaren serta perbandingan total Dapil (D HSL)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAllDpr(true)}
                      className="h-8 px-2.5 text-xs font-condensed font-bold uppercase bg-white/80"
                    >
                      Buka Semua
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAllDpr(false)}
                      className="h-8 px-2.5 text-xs font-condensed font-bold uppercase bg-white/80"
                    >
                      Tutup Semua
                    </Button>
                  </div>
                </div>

                {/* Search Bar DPR RI */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input
                    placeholder="Cari nama partai atau nama calon legislatif DPR RI..."
                    value={searchDprRi}
                    onChange={(e) => setSearchDprRi(e.target.value)}
                    className="pl-10 h-10 bg-white/80 rounded-xl border-stone-300 text-xs font-medium"
                  />
                </div>

                {/* List 18 Partai Politik DPR RI */}
                <div className="space-y-3">
                  {filteredDprRi.map((parpol) => {
                    const isExpanded = expandedDprParties[parpol.nomorParpol] ?? false;
                    return (
                      <div
                        key={parpol.nomorParpol}
                        className="neu-card-elevated rounded-2xl border border-white/80 overflow-hidden transition-all"
                      >
                        {/* Header Bar Partai */}
                        <div
                          onClick={() => toggleDprParty(parpol.nomorParpol)}
                          className="p-3.5 sm:p-4 bg-white/90 hover:bg-emerald-50/50 cursor-pointer transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                              {parpol.nomorParpol}
                            </span>
                            <div className="min-w-0">
                              <h5 className="font-condensed font-bold uppercase text-slate-900 text-xs sm:text-sm truncate">
                                {parpol.namaParpol}
                              </h5>
                              <p className="text-[11px] text-stone-500 font-mono">
                                Suara Partai: <span className="font-bold text-slate-800">{formatNum(parpol.suaraPartai)}</span> (Pangawaren) • <span className="font-bold text-stone-700">{formatNum(parpol.suaraPartaiDapil)}</span> (D HSL)
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <span className="text-[10px] font-mono uppercase text-stone-500 block">Total Suara:</span>
                              <span className="font-mono font-black text-emerald-950 text-sm sm:text-base">
                                {formatNum(parpol.totalSuaraPangawaren)} <span className="text-[10px] font-sans font-bold text-stone-500">Suara</span>
                              </span>
                            </div>
                            <span className="p-1 rounded-lg bg-stone-100 text-stone-600">
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </span>
                          </div>
                        </div>

                        {/* Collapsible Caleg Table */}
                        {isExpanded && (
                          <div className="p-3 sm:p-4 bg-stone-50/70 border-t border-stone-200">
                            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                              <table className="w-full text-xs text-left">
                                <thead className="bg-slate-100 text-slate-800 font-condensed font-bold uppercase text-[11px]">
                                  <tr>
                                    <th className="py-2 px-3 text-center w-12">No</th>
                                    <th className="py-2 px-3">Nama Calon Anggota DPR RI</th>
                                    <th className="py-2 px-3 text-right w-32 bg-emerald-50 text-emerald-950">Suara Pangawaren</th>
                                    <th className="py-2 px-3 text-right w-32 bg-sky-50 text-sky-950">D HSL (Dapil)</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                  {/* Baris Coblos Partai */}
                                  <tr className="bg-stone-50/80 font-bold text-stone-800">
                                    <td className="py-2 px-3 text-center font-mono">-</td>
                                    <td className="py-2 px-3 italic">Suara Coblos Partai ({parpol.namaParpol})</td>
                                    <td className="py-2 px-3 text-right font-mono font-bold text-emerald-900 bg-emerald-50/40">
                                      {formatNum(parpol.suaraPartai)}
                                    </td>
                                    <td className="py-2 px-3 text-right font-mono font-bold text-sky-900 bg-sky-50/40">
                                      {formatNum(parpol.suaraPartaiDapil)}
                                    </td>
                                  </tr>

                                  {/* Baris Caleg */}
                                  {parpol.calegList.map((caleg) => {
                                    const maxVotes = Math.max(...parpol.calegList.map(c => c.suaraPangawaren));
                                    const isTop = caleg.suaraPangawaren > 0 && caleg.suaraPangawaren === maxVotes;
                                    return (
                                      <tr key={caleg.noUrut} className={cn('hover:bg-slate-50 transition-colors', isTop && 'bg-amber-50/40')}>
                                        <td className="py-2 px-3 text-center font-mono font-bold text-stone-600">
                                          {caleg.noUrut}
                                        </td>
                                        <td className="py-2 px-3 font-medium text-slate-900">
                                          <div className="flex items-center gap-1.5">
                                            <span>{caleg.namaCaleg}</span>
                                            {isTop && (
                                              <Badge className="bg-amber-400 text-slate-950 text-[9px] font-bold px-1.5 py-0">
                                                Tertinggi
                                              </Badge>
                                            )}
                                          </div>
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono font-bold text-emerald-950 bg-emerald-50/30">
                                          {caleg.suaraPangawaren > 0 ? formatNum(caleg.suaraPangawaren) : '-'}
                                        </td>
                                        <td className="py-2 px-3 text-right font-mono font-bold text-sky-950 bg-sky-50/30">
                                          {caleg.suaraDapil && caleg.suaraDapil > 0 ? formatNum(caleg.suaraDapil) : '-'}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                                <tfoot className="bg-slate-900 text-white font-bold text-xs font-mono">
                                  <tr>
                                    <td colSpan={2} className="py-2.5 px-3 uppercase tracking-wider font-sans text-center">
                                      TOTAL SUARA SAH PARTAI &amp; CALEG
                                    </td>
                                    <td className="py-2.5 px-3 text-right text-[#d4e157] font-black text-sm">
                                      {formatNum(parpol.totalSuaraPangawaren)}
                                    </td>
                                    <td className="py-2.5 px-3 text-right text-sky-300 font-black text-sm">
                                      {formatNum(parpol.totalSuaraDapil)}
                                    </td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── KONTEN TAB 3: DPRD KABUPATEN CILACAP ── */}
            {activeTab === 'pemilu' && pemiluSubTab === 'dprd_kab' && (
              <div className="space-y-4">
                <div className="neu-card-elevated p-4 sm:p-5 rounded-2xl border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-900 border-emerald-300 text-[10px] font-bold">
                        DAPIL CILACAP
                      </Badge>
                      <span className="text-xs text-stone-500 font-mono">Desa Pangawaren</span>
                    </div>
                    <h4 className="font-condensed font-black uppercase text-slate-900 text-base sm:text-lg mt-0.5">
                      Perolehan Suara Pemilu DPRD Kabupaten Cilacap 2024
                    </h4>
                    <p className="text-xs text-stone-600">
                      Rincian perolehan suara 18 Partai Politik dan Calon Anggota DPRD Kabupaten di TPS Desa Pangawaren
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAllDprd(true)}
                      className="h-8 px-2.5 text-xs font-condensed font-bold uppercase bg-white/80"
                    >
                      Buka Semua
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleAllDprd(false)}
                      className="h-8 px-2.5 text-xs font-condensed font-bold uppercase bg-white/80"
                    >
                      Tutup Semua
                    </Button>
                  </div>
                </div>

                {/* Search Bar DPRD Kab */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input
                    placeholder="Cari nama partai atau nama calon legislatif DPRD Kabupaten..."
                    value={searchDprdKab}
                    onChange={(e) => setSearchDprdKab(e.target.value)}
                    className="pl-10 h-10 bg-white/80 rounded-xl border-stone-300 text-xs font-medium"
                  />
                </div>

                {/* List 18 Partai Politik DPRD Kab */}
                <div className="space-y-3">
                  {filteredDprdKab.map((parpol) => {
                    const isExpanded = expandedDprdParties[parpol.nomorParpol] ?? false;
                    return (
                      <div
                        key={parpol.nomorParpol}
                        className="neu-card-elevated rounded-2xl border border-white/80 overflow-hidden transition-all"
                      >
                        {/* Header Bar Partai */}
                        <div
                          onClick={() => toggleDprdParty(parpol.nomorParpol)}
                          className="p-3.5 sm:p-4 bg-white/90 hover:bg-emerald-50/50 cursor-pointer transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                              {parpol.nomorParpol}
                            </span>
                            <div className="min-w-0">
                              <h5 className="font-condensed font-bold uppercase text-slate-900 text-xs sm:text-sm truncate">
                                {parpol.namaParpol}
                              </h5>
                              <p className="text-[11px] text-stone-500 font-mono">
                                Suara Partai: <span className="font-bold text-slate-800">{formatNum(parpol.suaraPartai)}</span> Suara
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <span className="text-[10px] font-mono uppercase text-stone-500 block">Total Suara:</span>
                              <span className="font-mono font-black text-emerald-950 text-sm sm:text-base">
                                {formatNum(parpol.totalSuaraPangawaren)} <span className="text-[10px] font-sans font-bold text-stone-500">Suara</span>
                              </span>
                            </div>
                            <span className="p-1 rounded-lg bg-stone-100 text-stone-600">
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </span>
                          </div>
                        </div>

                        {/* Collapsible Caleg Table */}
                        {isExpanded && (
                          <div className="p-3 sm:p-4 bg-stone-50/70 border-t border-stone-200">
                            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                              <table className="w-full text-xs text-left">
                                <thead className="bg-slate-100 text-slate-800 font-condensed font-bold uppercase text-[11px]">
                                  <tr>
                                    <th className="py-2 px-3 text-center w-12">No</th>
                                    <th className="py-2 px-3">Nama Calon Anggota DPRD Kabupaten</th>
                                    <th className="py-2 px-3 text-right w-36 bg-emerald-50 text-emerald-950">Suara Pangawaren</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                  {/* Baris Coblos Partai */}
                                  <tr className="bg-stone-50/80 font-bold text-stone-800">
                                    <td className="py-2 px-3 text-center font-mono">-</td>
                                    <td className="py-2 px-3 italic">Suara Coblos Partai ({parpol.namaParpol})</td>
                                    <td className="py-2 px-3 text-right font-mono font-bold text-emerald-900 bg-emerald-50/40">
                                      {formatNum(parpol.suaraPartai)}
                                    </td>
                                  </tr>

                                  {/* Baris Caleg */}
                                  {parpol.calegList.length > 0 ? (
                                    parpol.calegList.map((caleg) => {
                                      const maxVotes = Math.max(...parpol.calegList.map(c => c.suaraPangawaren));
                                      const isTop = caleg.suaraPangawaren > 0 && caleg.suaraPangawaren === maxVotes;
                                      return (
                                        <tr key={caleg.noUrut} className={cn('hover:bg-slate-50 transition-colors', isTop && 'bg-amber-50/40')}>
                                          <td className="py-2 px-3 text-center font-mono font-bold text-stone-600">
                                            {caleg.noUrut}
                                          </td>
                                          <td className="py-2 px-3 font-medium text-slate-900">
                                            <div className="flex items-center gap-1.5">
                                              <span>{caleg.namaCaleg}</span>
                                              {isTop && (
                                                <Badge className="bg-amber-400 text-slate-950 text-[9px] font-bold px-1.5 py-0">
                                                  Tertinggi ({formatNum(caleg.suaraPangawaren)})
                                                </Badge>
                                              )}
                                            </div>
                                          </td>
                                          <td className="py-2 px-3 text-right font-mono font-bold text-emerald-950 bg-emerald-50/30">
                                            {caleg.suaraPangawaren > 0 ? formatNum(caleg.suaraPangawaren) : '-'}
                                          </td>
                                        </tr>
                                      );
                                    })
                                  ) : (
                                    <tr>
                                      <td colSpan={3} className="py-3 text-center text-stone-400 text-xs italic">
                                        Tidak ada calon legislatif yang terdaftar / suara kosong
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                                <tfoot className="bg-slate-900 text-white font-bold text-xs font-mono">
                                  <tr>
                                    <td colSpan={2} className="py-2.5 px-3 uppercase tracking-wider font-sans text-center">
                                      TOTAL SUARA SAH PARTAI &amp; CALEG
                                    </td>
                                    <td className="py-2.5 px-3 text-right text-[#d4e157] font-black text-sm">
                                      {formatNum(parpol.totalSuaraPangawaren)}
                                    </td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── KONTEN TAB 4: DPD RI JAWA TENGAH ── */}
            {activeTab === 'pemilu' && pemiluSubTab === 'dpd' && (
              <div className="space-y-4">
                <div className="neu-card-elevated p-4 sm:p-5 rounded-2xl border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-purple-100 text-purple-900 border-purple-300 text-[10px] font-bold">
                        DEWAN PERWAKILAN DAERAH (DPD)
                      </Badge>
                      <span className="text-xs text-stone-500 font-mono">Provinsi Jawa Tengah</span>
                    </div>
                    <h4 className="font-condensed font-black uppercase text-slate-900 text-base sm:text-lg mt-0.5">
                      Perolehan Calon DPD RI Jawa Tengah 2024
                    </h4>
                    <p className="text-xs text-stone-600">
                      Hasil pemungutan suara 11 Calon DPD di TPS 1 s/d TPS 24 Desa Pangawaren (Total 4.099 Suara) dan perbandingan total Kecamatan (51.503 Suara)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={dpdViewMode === 'ranking' ? 'default' : 'outline'}
                      onClick={() => setDpdViewMode('ranking')}
                      className={cn(
                        'h-8 px-3 text-xs font-condensed font-bold uppercase',
                        dpdViewMode === 'ranking' ? 'bg-slate-900 text-white' : 'bg-white/80'
                      )}
                    >
                      <Award className="h-3.5 w-3.5 mr-1" />
                      Peringkat Suara
                    </Button>
                    <Button
                      size="sm"
                      variant={dpdViewMode === 'table' ? 'default' : 'outline'}
                      onClick={() => setDpdViewMode('table')}
                      className={cn(
                        'h-8 px-3 text-xs font-condensed font-bold uppercase',
                        dpdViewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white/80'
                      )}
                    >
                      <TableIcon className="h-3.5 w-3.5 mr-1" />
                      Tabel Rincian 24 TPS
                    </Button>
                  </div>
                </div>

                {dpdViewMode === 'ranking' ? (
                  /* RANKING VIEW 11 CALON DPD */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {[...(currentData.dpdList || [])]
                      .sort((a, b) => b.suaraPangawaren - a.suaraPangawaren)
                      .map((calon, rankIdx) => {
                        const totalPangawaren = 4099;
                        const persen = ((calon.suaraPangawaren / totalPangawaren) * 100).toFixed(1);
                        const isTop = rankIdx === 0;
                        return (
                          <div
                            key={calon.noUrut}
                            className={cn(
                              'neu-card-elevated p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3',
                              isTop ? 'border-amber-400 ring-2 ring-amber-400/30 bg-amber-50/20' : 'border-white/80'
                            )}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className={cn(
                                  'font-mono font-bold text-xs px-2.5 py-0.5 rounded-lg border',
                                  isTop ? 'bg-amber-400 text-slate-950 border-amber-500' : 'bg-stone-100 text-stone-700 border-stone-200'
                                )}>
                                  Peringkat #{rankIdx + 1}
                                </span>
                                <span className="text-[10px] font-mono text-stone-500">
                                  No Urut {calon.noUrut}
                                </span>
                              </div>
                              <h5 className="font-condensed font-bold uppercase text-slate-900 text-xs sm:text-sm line-clamp-2">
                                {calon.namaCalon}
                              </h5>
                            </div>

                            <div className="pt-2 border-t border-stone-200 space-y-1.5">
                              <div className="flex justify-between items-baseline">
                                <span className="text-[11px] text-stone-500 uppercase font-bold">Suara Pangawaren:</span>
                                <span className="font-mono font-black text-slate-950 text-base">
                                  {formatNum(calon.suaraPangawaren)} <span className="text-xs font-sans font-bold text-stone-500">Suara</span>
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                                <div
                                  className={cn('h-full', isTop ? 'bg-amber-500' : 'bg-purple-600')}
                                  style={{ width: `${persen}%` }}
                                />
                              </div>
                              <div className="flex justify-between text-[10px] font-mono font-bold text-stone-600">
                                <span>Porsi: {persen}%</span>
                                <span>Kecamatan: {formatNum(calon.suaraKecamatan)}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  /* TABEL RINCIAN DPD 24 TPS (SESUAI GAMBAR 2) */
                  <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 shadow-sm">
                    <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-purple-500/20 text-purple-300 border-purple-400/40 text-[10px]">
                          DATA RESMI
                        </Badge>
                        <span className="font-bold uppercase tracking-wider">Perolehan Calon DPD Jateng Berdasarkan TPS (1-24)</span>
                      </div>
                      <div className="text-stone-300 text-[11px]">
                        TTL Desa: 4.099 Suara • TTL Kec: 51.503 Suara
                      </div>
                    </div>
                    <div className="overflow-x-auto max-h-[550px] relative scrollbar-thin">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead className="bg-slate-800 text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20 shadow-xs">
                          <tr>
                            <th className="py-2.5 px-3 text-center w-12 sticky left-0 bg-slate-800 z-30 border-r border-slate-700">No</th>
                            <th className="py-2.5 px-3 min-w-[220px] sticky left-12 bg-slate-800 z-30 border-r border-slate-700">Nama Calon DPD</th>
                            <th className="py-2.5 px-3 text-right min-w-[90px] bg-amber-950 text-amber-200 border-r border-slate-700">Kec. TTL</th>
                            {Array.from({ length: 24 }, (_, i) => (
                              <th key={i} className="py-2.5 px-2 text-center w-10 text-[10px] text-stone-300 border-r border-slate-700/60">
                                {i + 1}
                              </th>
                            ))}
                            <th className="py-2.5 px-3 text-right min-w-[90px] bg-emerald-950 text-[#d4e157] sticky right-0 z-30">
                              Pangawaren TTL
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200/80 bg-white/70 font-mono">
                          {(currentData.dpdList || []).map((calon) => (
                            <tr key={calon.noUrut} className="hover:bg-purple-50/50 transition-colors">
                              <td className="py-2 px-3 text-center font-bold text-stone-600 sticky left-0 bg-white/95 z-10 border-r border-stone-200/80">
                                {calon.noUrut}
                              </td>
                              <td className="py-2 px-3 font-sans font-bold text-slate-900 sticky left-12 bg-white/95 z-10 whitespace-nowrap border-r border-stone-200/80">
                                {calon.namaCalon}
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-amber-900 bg-amber-50/40 border-r border-stone-200/80 whitespace-nowrap">
                                {formatNum(calon.suaraKecamatan)}
                              </td>
                              {(calon.suaraPerTps || []).map((val: number, tpsIdx: number) => (
                                <td key={tpsIdx} className="py-2 px-2 text-center text-slate-800 border-r border-stone-200/50">
                                  {val > 0 ? val : '-'}
                                </td>
                              ))}
                              <td className="py-2 px-3 text-right font-black text-emerald-950 bg-emerald-100/70 sticky right-0 z-10 whitespace-nowrap">
                                {formatNum(calon.suaraPangawaren)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-900 text-white font-bold sticky bottom-0 z-20 font-mono text-[11px] shadow-[0_-4px_14px_rgba(0,0,0,0.2)] border-t-2 border-purple-500">
                          <tr>
                            <td colSpan={2} className="py-3 px-3 uppercase text-center font-sans tracking-wider text-amber-300 sticky left-0 bg-slate-900 z-30 border-r border-slate-800">
                              TOTAL SUARA DPD
                            </td>
                            <td className="py-3 px-3 text-right text-amber-300 font-black border-r border-slate-800 whitespace-nowrap">51.503</td>
                            {/* Hitung total per TPS */}
                            {Array.from({ length: 24 }, (_, tIdx) => {
                              const tpsSum = (currentData.dpdList || []).reduce((acc, c) => acc + (c.suaraPerTps?.[tIdx] || 0), 0);
                              return (
                                <td key={tIdx} className="py-3 px-2 text-center text-stone-300 text-[10px] border-r border-slate-800/60 whitespace-nowrap">
                                  {tpsSum}
                                </td>
                              );
                            })}
                            <td className="py-3 px-3 text-right text-[#d4e157] font-black text-xs sticky right-0 bg-slate-900 z-30 whitespace-nowrap">
                              4.099
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── KONTEN TAB 5: AUDIT 24 TPS (DPT & SURAT SUARA LENGKAP DARI GAMBAR 3) ── */}
            {activeTab === 'pemilu' && pemiluSubTab === 'audit_tps' && (
              <div className="space-y-4">
                <div className="neu-card-elevated p-4 sm:p-5 rounded-2xl border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-900 border-emerald-300 text-[10px] font-bold">
                        FORM MODEL D.HASIL DESA
                      </Badge>
                      <span className="text-xs text-stone-500 font-mono">Kelurahan / Desa Pangawaren</span>
                    </div>
                    <h4 className="font-condensed font-black uppercase text-slate-900 text-base sm:text-lg mt-0.5">
                      Rekapitulasi Pemilih Terdaftar DPT &amp; Audit Penggunaan Surat Suara (TPS 01 - 24)
                    </h4>
                    <p className="text-xs text-stone-600">
                      Data resmi hasil rekapitulasi 24 TPS: DPT L/P, Pengguna Hak Pilih, Surat Suara Diterima, Sah, Tidak Sah, Rusak, &amp; Tidak Digunakan
                    </p>
                  </div>
                </div>

                {/* Ringkasan Angka Audit */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block">DPT Total</span>
                    <span className="font-mono font-black text-slate-900 text-sm">6.026</span>
                    <span className="text-[9px] text-stone-400 block font-mono">L:3.046 P:2.980</span>
                  </div>
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block">Kehadiran Pemilih</span>
                    <span className="font-mono font-black text-emerald-900 text-sm">4.362</span>
                    <span className="text-[9px] text-emerald-700 block font-mono">DPK: 20</span>
                  </div>
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block">Surat Suara Diterima</span>
                    <span className="font-mono font-black text-slate-900 text-sm">6.162</span>
                    <span className="text-[9px] text-stone-400 block">Inc. Cadangan 2%</span>
                  </div>
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center bg-sky-50/40">
                    <span className="text-[10px] font-bold uppercase text-sky-900 block">Surat Suara Sah</span>
                    <span className="font-mono font-black text-sky-950 text-sm">4.056</span>
                    <span className="text-[9px] text-sky-700 block font-mono">93.0%</span>
                  </div>
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center bg-rose-50/40">
                    <span className="text-[10px] font-bold uppercase text-rose-900 block">Suara Tidak Sah</span>
                    <span className="font-mono font-black text-rose-950 text-sm">306</span>
                    <span className="text-[9px] text-rose-700 block font-mono">7.0%</span>
                  </div>
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center bg-amber-50/40">
                    <span className="text-[10px] font-bold uppercase text-amber-900 block">Suara Rusak</span>
                    <span className="font-mono font-black text-amber-950 text-sm">1</span>
                    <span className="text-[9px] text-amber-700 block">Keliru Coblos</span>
                  </div>
                  <div className="neu-card-elevated p-3 rounded-xl border border-white/80 text-center">
                    <span className="text-[10px] font-bold uppercase text-stone-500 block">Tidak Digunakan</span>
                    <span className="font-mono font-black text-stone-800 text-sm">1.799</span>
                    <span className="text-[9px] text-stone-400 block">Sisa Blanko</span>
                  </div>
                </div>

                {/* Tabel Audit 24 TPS (Gambar 3) */}
                <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 shadow-sm">
                  <div className="overflow-x-auto max-h-[550px] relative scrollbar-thin">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-slate-900 text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20 shadow-xs">
                        <tr>
                          <th rowSpan={2} className="py-2.5 px-3 text-center border-r border-slate-700 sticky left-0 bg-slate-900 z-30">TPS</th>
                          <th colSpan={3} className="py-2 px-3 text-center border-r border-slate-700 bg-slate-800">Pemilih Terdaftar DPT</th>
                          <th colSpan={4} className="py-2 px-3 text-center border-r border-slate-700 bg-slate-800/90">Pengguna Hak Pilih</th>
                          <th colSpan={6} className="py-2 px-3 text-center bg-emerald-950 text-[#d4e157]">Audit Surat Suara</th>
                        </tr>
                        <tr className="text-[10px] bg-slate-800 border-t border-slate-700">
                          <th className="py-2 px-2.5 text-right w-14 border-r border-slate-700/60">Laki</th>
                          <th className="py-2 px-2.5 text-right w-14 border-r border-slate-700/60">Peremp</th>
                          <th className="py-2 px-2.5 text-right w-16 border-r border-slate-700 bg-slate-800">Total DPT</th>
                          <th className="py-2 px-2 text-right w-14 border-r border-slate-700/60">DPT</th>
                          <th className="py-2 px-2 text-right w-12 border-r border-slate-700/60">DPTb</th>
                          <th className="py-2 px-2 text-right w-12 border-r border-slate-700/60">DPK</th>
                          <th className="py-2 px-2.5 text-right w-16 border-r border-slate-700 bg-emerald-900/60 text-white">Jumlah</th>
                          <th className="py-2 px-2.5 text-right w-16 border-r border-slate-700/60">Diterima</th>
                          <th className="py-2 px-2.5 text-right w-16 text-sky-300 border-r border-slate-700/60">Sah</th>
                          <th className="py-2 px-2 text-right w-14 text-rose-300 border-r border-slate-700/60">Tdk Sah</th>
                          <th className="py-2 px-2.5 text-right w-16 font-bold border-r border-slate-700/60">Jml Suara</th>
                          <th className="py-2 px-2 text-right w-12 text-amber-300 border-r border-slate-700/60">Rusak</th>
                          <th className="py-2 px-2.5 text-right w-16 text-stone-300">Sisa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/80 bg-white/70 font-mono text-[11px]">
                        {(currentData.tpsRekapDetail || []).map((row, idx) => (
                          <tr key={idx} className="hover:bg-emerald-50/60 transition-colors">
                            <td className="py-2 px-3 text-center font-bold text-emerald-900 bg-emerald-50/40 border-r border-stone-200 sticky left-0 z-10 whitespace-nowrap">
                              {row.tps}
                            </td>
                            <td className="py-2 px-2.5 text-right text-sky-900 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.dptL)}</td>
                            <td className="py-2 px-2.5 text-right text-rose-900 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.dptP)}</td>
                            <td className="py-2 px-2.5 text-right font-bold text-slate-900 border-r border-stone-200 bg-stone-50 whitespace-nowrap">
                              {formatNum(row.dptTotal)}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-800 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.penggunaDpt)}</td>
                            <td className="py-2 px-2 text-right text-stone-500 border-r border-stone-200/60 whitespace-nowrap">{row.penggunaDptb ? row.penggunaDptb : '0'}</td>
                            <td className="py-2 px-2 text-right text-emerald-700 font-bold border-r border-stone-200/60 whitespace-nowrap">{row.penggunaDpk > 0 ? row.penggunaDpk : '0'}</td>
                            <td className="py-2 px-2.5 text-right font-bold text-emerald-950 bg-emerald-50/60 border-r border-stone-200 whitespace-nowrap">
                              {formatNum(row.penggunaTotal)}
                            </td>
                            <td className="py-2 px-2.5 text-right text-slate-800 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.ssDiterima)}</td>
                            <td className="py-2 px-2.5 text-right font-bold text-sky-900 bg-sky-50/30 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.ssSah)}</td>
                            <td className="py-2 px-2 text-right text-rose-800 bg-rose-50/30 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.ssTidakSah)}</td>
                            <td className="py-2 px-2.5 text-right font-bold text-slate-950 border-r border-stone-200/60 whitespace-nowrap">{formatNum(row.ssSah + row.ssTidakSah)}</td>
                            <td className="py-2 px-2 text-right text-amber-800 border-r border-stone-200/60 whitespace-nowrap">{row.ssRusak > 0 ? row.ssRusak : '0'}</td>
                            <td className="py-2 px-2.5 text-right text-stone-600 whitespace-nowrap">{formatNum(row.ssTidakDigunakan)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-900 text-white font-bold sticky bottom-0 z-20 font-mono text-[11px] shadow-[0_-4px_14px_rgba(0,0,0,0.2)] border-t-2 border-emerald-500">
                        <tr>
                          <td className="py-3 px-3 uppercase text-center font-sans tracking-wider text-amber-300 sticky left-0 bg-slate-900 z-30 border-r border-slate-700 whitespace-nowrap">
                            TOTAL PANGAWAREN
                          </td>
                          <td className="py-3 px-2.5 text-right text-sky-300 border-r border-slate-800 whitespace-nowrap">3.046</td>
                          <td className="py-3 px-2.5 text-right text-rose-300 border-r border-slate-800 whitespace-nowrap">2.980</td>
                          <td className="py-3 px-2.5 text-right text-[#d4e157] font-black border-r border-slate-700 whitespace-nowrap">6.026</td>
                          <td className="py-3 px-2 text-right border-r border-slate-800 whitespace-nowrap">4.342</td>
                          <td className="py-3 px-2 text-right text-stone-400 border-r border-slate-800 whitespace-nowrap">0</td>
                          <td className="py-3 px-2 text-right text-emerald-300 border-r border-slate-800 whitespace-nowrap">20</td>
                          <td className="py-3 px-2.5 text-right text-[#d4e157] font-black border-r border-slate-700 whitespace-nowrap">4.362</td>
                          <td className="py-3 px-2.5 text-right border-r border-slate-800 whitespace-nowrap">6.162</td>
                          <td className="py-3 px-2.5 text-right text-sky-300 font-black border-r border-slate-800 whitespace-nowrap">4.056</td>
                          <td className="py-3 px-2 text-right text-rose-300 font-black border-r border-slate-800 whitespace-nowrap">306</td>
                          <td className="py-3 px-2.5 text-right font-black border-r border-slate-800 whitespace-nowrap">4.362</td>
                          <td className="py-3 px-2 text-right text-amber-300 font-black border-r border-slate-800 whitespace-nowrap">1</td>
                          <td className="py-3 px-2.5 text-right text-stone-300 font-black whitespace-nowrap">1.799</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── KONTEN KHUSUS PILKADA 2024 (BUPATI CILACAP & GUBERNUR JATENG) ── */}
            {activeTab === 'pilkada' && (
              <div className="space-y-4">
                {/* 1. SUB-TAB PEMILIHAN BUPATI CILACAP */}
                {pilkadaSubTab === 'pilbup' && (
                  <div className="space-y-4">
                    {/* Header Banner & View Toggle */}
                    <div className="neu-card-elevated p-4 sm:p-5 rounded-2xl border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-amber-100 text-amber-950 border-amber-300 text-[10px] font-bold">
                            PILKADA KABUPATEN CILACAP 2024
                          </Badge>
                          <span className="text-xs text-stone-500 font-mono">Kecamatan Karangpucung</span>
                        </div>
                        <h4 className="font-condensed font-black uppercase text-slate-900 text-base sm:text-lg mt-0.5">
                          Pemilihan Bupati &amp; Wakil Bupati Cilacap
                        </h4>
                        <p className="text-xs text-stone-600">
                          Hasil perolehan suara 4 pasangan calon di Desa Pangawaren dan rekapitulasi pleno 14 Desa se-Kecamatan Karangpucung (172 TPS Masuk 100%)
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant={pilbupViewMode === 'cards' ? 'default' : 'outline'}
                          onClick={() => setPilbupViewMode('cards')}
                          className={cn(
                            'h-8 px-3 text-xs font-condensed font-bold uppercase',
                            pilbupViewMode === 'cards' ? 'bg-slate-900 text-white' : 'bg-white/80'
                          )}
                        >
                          <LayoutGrid className="h-3.5 w-3.5 mr-1" />
                          Ringkasan 4 Paslon
                        </Button>
                        <Button
                          size="sm"
                          variant={pilbupViewMode === 'table' ? 'default' : 'outline'}
                          onClick={() => setPilbupViewMode('table')}
                          className={cn(
                            'h-8 px-3 text-xs font-condensed font-bold uppercase',
                            pilbupViewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white/80'
                          )}
                        >
                          <TableIcon className="h-3.5 w-3.5 mr-1" />
                          Tabel 14 Desa se-Kecamatan
                        </Button>
                      </div>
                    </div>

                    {pilbupViewMode === 'cards' ? (
                      /* KARTU 4 PASLON BUPATI CILACAP */
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {(currentData.rekapitulasiList || []).map((paslon, idx) => {
                          const badgeColors = [
                            'bg-red-600 text-white',
                            'bg-blue-600 text-white',
                            'bg-emerald-600 text-white',
                            'bg-amber-600 text-white',
                          ];
                          const kecVotes = [3300, 7227, 20322, 19533];
                          const kecPct = ['6,5%', '14,3%', '40,3%', '38,8%'];

                          return (
                            <div
                              key={paslon.id || idx}
                              className={cn(
                                'neu-card-elevated p-5 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between space-y-3',
                                paslon.isPemenang ? 'border-emerald-500 ring-2 ring-emerald-400/40 bg-emerald-50/20' : 'border-white/80'
                              )}
                            >
                              {paslon.isPemenang && (
                                <div className="absolute top-0 right-0 bg-emerald-600 text-white font-bold text-[10px] font-mono px-3 py-1 rounded-bl-xl shadow-xs uppercase tracking-wider flex items-center gap-1">
                                  <Award className="h-3 w-3" />
                                  <span>Suara Terbanyak</span>
                                </div>
                              )}

                              <div className="space-y-2">
                                <div className="flex items-center gap-2.5">
                                  <div className={cn(
                                    'w-10 h-10 rounded-xl flex items-center justify-center font-mono font-black text-lg shrink-0 shadow-sm',
                                    badgeColors[idx % 4]
                                  )}>
                                    0{paslon.nomorUrut}
                                  </div>
                                  <div className="min-w-0">
                                    <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">
                                      Paslon 0{paslon.nomorUrut}
                                    </span>
                                    <h4 className="font-condensed font-black uppercase text-slate-900 text-xs sm:text-sm leading-tight line-clamp-2">
                                      {paslon.namaKandidat}
                                    </h4>
                                  </div>
                                </div>

                                {paslon.namaWakil && (
                                  <p className="text-xs text-stone-700 font-medium">
                                    Wakil: <span className="text-slate-900 font-bold">{paslon.namaWakil}</span>
                                  </p>
                                )}

                                {paslon.keterangan && (
                                  <p className="text-[11px] text-stone-500 line-clamp-2 italic leading-relaxed">
                                    {paslon.keterangan}
                                  </p>
                                )}
                              </div>

                              <div className="pt-2 border-t border-stone-200 space-y-2">
                                <div>
                                  <div className="flex justify-between items-baseline">
                                    <span className="text-[11px] text-stone-500 font-bold uppercase">Suara Pangawaren:</span>
                                    <span className="text-lg font-mono font-black text-slate-950">
                                      {formatNum(paslon.perolehanSuara)} <span className="text-xs font-sans font-bold text-stone-500">Suara</span>
                                    </span>
                                  </div>
                                  <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden mt-1">
                                    <div
                                      className={cn('h-full', paslon.isPemenang ? 'bg-emerald-600' : 'bg-slate-700')}
                                      style={{ width: `${paslon.persentase || 0}%` }}
                                    />
                                  </div>
                                  <div className="flex justify-between text-[10px] font-mono font-bold text-stone-600 mt-0.5">
                                    <span>Porsi Pangawaren:</span>
                                    <span className={paslon.isPemenang ? 'text-emerald-800' : 'text-slate-800'}>
                                      {paslon.persentase}%
                                    </span>
                                  </div>
                                </div>

                                <div className="p-2 rounded-lg bg-stone-100/90 text-[10px] font-mono flex justify-between items-center text-stone-700">
                                  <span>Total Kecamatan:</span>
                                  <span className="font-bold text-slate-900">
                                    {formatNum(kecVotes[idx])} ({kecPct[idx]})
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* TABEL 14 DESA SE-KECAMATAN KARANGPUCUNG (SESUAI GAMBAR 1) */
                      <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 shadow-sm">
                        <div className="p-3.5 bg-[#3e2723] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="bg-amber-400/20 text-amber-300 border-amber-400/50 text-[10px] font-bold">
                              DATA RESMI REKAPITULASI
                            </Badge>
                            <span className="font-bold uppercase tracking-wider text-sm text-[#fff8e1]">
                              PEMILIHAN BUPATI CILACAP (14 DESA SE-KECAMATAN KARANGPUCUNG)
                            </span>
                          </div>
                          <div className="text-amber-200 text-[11px]">
                            172 TPS Masuk 100% • DPT Kec: 85.539 • Hadir: 52.927 (61,9%)
                          </div>
                        </div>

                        <div className="overflow-x-auto max-h-[550px] relative scrollbar-thin">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead className="bg-[#4a2e18] text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20 shadow-xs">
                              <tr>
                                <th rowSpan={2} className="py-2.5 px-3 text-center border-r border-[#5d3a1e] sticky left-0 bg-[#4a2e18] z-30 w-12">
                                  NO
                                </th>
                                <th rowSpan={2} className="py-2.5 px-3 border-r border-[#5d3a1e] sticky left-12 bg-[#4a2e18] z-30 min-w-[150px]">
                                  DESA
                                </th>
                                <th colSpan={2} className="py-1 px-2 text-center border-r border-red-700 bg-[#e53935] text-white">
                                  1
                                </th>
                                <th colSpan={2} className="py-1 px-2 text-center border-r border-blue-700 bg-[#1e88e5] text-white">
                                  2
                                </th>
                                <th colSpan={2} className="py-1 px-2 text-center border-r border-emerald-700 bg-[#43a047] text-white">
                                  3
                                </th>
                                <th colSpan={2} className="py-1 px-2 text-center border-r border-orange-700 bg-[#fb8c00] text-white">
                                  4
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2.5 text-right border-r border-[#5d3a1e] min-w-[70px]">
                                  TDK SAH
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2.5 text-right border-r border-[#5d3a1e] min-w-[75px]">
                                  SAH
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2 text-center border-r border-[#5d3a1e] min-w-[65px]">
                                  TPS MASUK
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2 text-center border-r border-[#5d3a1e] min-w-[65px]">
                                  % TPS MSK
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2 text-center border-r border-[#5d3a1e] min-w-[50px]">
                                  TPS
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2.5 text-right border-r border-[#5d3a1e] min-w-[75px]">
                                  DPT
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2.5 text-right border-r border-[#5d3a1e] min-w-[75px] bg-[#3e2723] text-amber-200">
                                  Hadir
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2 text-center min-w-[65px] bg-[#3e2723] text-[#d4e157]">
                                  % Hadir
                                </th>
                              </tr>
                              <tr className="text-[10px]">
                                <th className="py-1 px-2 text-right bg-[#c62828] text-white w-14">Jml</th>
                                <th className="py-1 px-1.5 text-center bg-[#b71c1c] text-white border-r border-red-900 w-12">%1</th>
                                <th className="py-1 px-2 text-right bg-[#1565c0] text-white w-14">Jml</th>
                                <th className="py-1 px-1.5 text-center bg-[#0d47a1] text-white border-r border-blue-900 w-12">%2</th>
                                <th className="py-1 px-2 text-right bg-[#2e7d32] text-white w-14">Jml</th>
                                <th className="py-1 px-1.5 text-center bg-[#1b5e20] text-white border-r border-emerald-900 w-12">%3</th>
                                <th className="py-1 px-2 text-right bg-[#ef6c00] text-white w-14">Jml</th>
                                <th className="py-1 px-1.5 text-center bg-[#e65100] text-white border-r border-orange-900 w-12">%4</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200/80 bg-white/70 font-mono text-[11px]">
                              {(currentData.pilkadaBupatiDesaList || HASIL_PILBUP_CILACAP_KECAMATAN).map((row) => {
                                const isPangawaren = row.namaDesa === 'PANGAWAREN';
                                return (
                                  <tr
                                    key={row.no}
                                    className={cn(
                                      'transition-colors',
                                      isPangawaren
                                        ? 'bg-amber-100/90 font-bold border-y-2 border-amber-500 text-slate-950'
                                        : 'hover:bg-stone-100/80'
                                    )}
                                  >
                                    <td className={cn(
                                      'py-2 px-3 text-center border-r border-stone-200 sticky left-0 z-10 whitespace-nowrap',
                                      isPangawaren ? 'bg-amber-100 font-black' : 'bg-white/95 text-stone-600'
                                    )}>
                                      {row.no}
                                    </td>
                                    <td className={cn(
                                      'py-2 px-3 font-sans font-bold border-r border-stone-200 sticky left-12 z-10 whitespace-nowrap',
                                      isPangawaren ? 'bg-amber-100 text-emerald-950' : 'bg-white/95 text-slate-900'
                                    )}>
                                      <span>{row.namaDesa}</span>
                                      {isPangawaren && (
                                        <Badge className="ml-1.5 bg-emerald-700 text-white text-[9px] px-1 py-0 uppercase">
                                          Desa Kita
                                        </Badge>
                                      )}
                                    </td>
                                    <td className="py-2 px-2 text-right text-red-900 whitespace-nowrap">{formatNum(row.paslon1)}</td>
                                    <td className="py-2 px-1.5 text-center text-stone-600 border-r border-stone-200 text-[10px] whitespace-nowrap">{row.persen1}%</td>
                                    <td className="py-2 px-2 text-right text-blue-900 whitespace-nowrap">{formatNum(row.paslon2)}</td>
                                    <td className="py-2 px-1.5 text-center text-stone-600 border-r border-stone-200 text-[10px] whitespace-nowrap">{row.persen2}%</td>
                                    <td className="py-2 px-2 text-right text-emerald-900 font-bold bg-emerald-50/40 whitespace-nowrap">{formatNum(row.paslon3)}</td>
                                    <td className="py-2 px-1.5 text-center text-emerald-700 font-bold border-r border-stone-200 text-[10px] bg-emerald-50/40 whitespace-nowrap">{row.persen3}%</td>
                                    <td className="py-2 px-2 text-right text-orange-900 whitespace-nowrap">{formatNum(row.paslon4)}</td>
                                    <td className="py-2 px-1.5 text-center text-stone-600 border-r border-stone-200 text-[10px] whitespace-nowrap">{row.persen4}%</td>
                                    <td className="py-2 px-2.5 text-right text-stone-600 border-r border-stone-200 whitespace-nowrap">{formatNum(row.tdkSah)}</td>
                                    <td className="py-2 px-2.5 text-right font-bold text-slate-900 border-r border-stone-200 whitespace-nowrap">{formatNum(row.sah)}</td>
                                    <td className="py-2 px-2 text-center text-stone-700 border-r border-stone-200 whitespace-nowrap">{row.tpsMasuk}</td>
                                    <td className="py-2 px-2 text-center text-stone-700 border-r border-stone-200 whitespace-nowrap">{row.persenTpsMsk}%</td>
                                    <td className="py-2 px-2 text-center text-stone-700 border-r border-stone-200 whitespace-nowrap">{row.tps}</td>
                                    <td className="py-2 px-2.5 text-right text-slate-800 border-r border-stone-200 whitespace-nowrap">{formatNum(row.dpt)}</td>
                                    <td className={cn(
                                      'py-2 px-2.5 text-right font-bold border-r border-stone-200 whitespace-nowrap',
                                      isPangawaren ? 'text-emerald-950 font-black' : 'text-slate-950 bg-stone-50'
                                    )}>
                                      {formatNum(row.hadir)}
                                    </td>
                                    <td className={cn(
                                      'py-2 px-2 text-center font-bold whitespace-nowrap',
                                      isPangawaren ? 'text-emerald-900 font-black' : 'text-stone-800'
                                    )}>
                                      {row.persenHadir}%
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                            <tfoot className="bg-[#3e2723] text-white font-bold sticky bottom-0 z-20 font-mono text-[11px] border-t-2 border-amber-500 shadow-[0_-4px_14px_rgba(0,0,0,0.2)]">
                              <tr>
                                <td colSpan={2} className="py-3 px-3 uppercase text-center font-sans sticky left-0 bg-[#3e2723] z-30 border-r border-[#5d3a1e] tracking-wider text-amber-200 whitespace-nowrap">
                                  JUMLAH KECAMATAN
                                </td>
                                <td className="py-3 px-2 text-right text-red-200 font-black bg-[#c62828] whitespace-nowrap">3.300</td>
                                <td className="py-3 px-1.5 text-center text-red-100 bg-[#b71c1c] border-r border-red-900 whitespace-nowrap">6,5%</td>
                                <td className="py-3 px-2 text-right text-blue-200 font-black bg-[#1565c0] whitespace-nowrap">7.227</td>
                                <td className="py-3 px-1.5 text-center text-blue-100 bg-[#0d47a1] border-r border-blue-900 whitespace-nowrap">14,3%</td>
                                <td className="py-3 px-2 text-right text-emerald-200 font-black bg-[#2e7d32] whitespace-nowrap">20.322</td>
                                <td className="py-3 px-1.5 text-center text-emerald-100 bg-[#1b5e20] border-r border-emerald-900 whitespace-nowrap">40,3%</td>
                                <td className="py-3 px-2 text-right text-orange-200 font-black bg-[#ef6c00] whitespace-nowrap">19.533</td>
                                <td className="py-3 px-1.5 text-center text-orange-100 bg-[#e65100] border-r border-orange-900 whitespace-nowrap">38,8%</td>
                                <td className="py-3 px-2.5 text-right text-stone-200 border-r border-[#5d3a1e] whitespace-nowrap">2.545</td>
                                <td className="py-3 px-2.5 text-right text-emerald-300 font-black border-r border-[#5d3a1e] whitespace-nowrap">50.382</td>
                                <td className="py-3 px-2 text-center text-stone-200 border-r border-[#5d3a1e] whitespace-nowrap">172</td>
                                <td className="py-3 px-2 text-center text-emerald-300 border-r border-[#5d3a1e] whitespace-nowrap">100%</td>
                                <td className="py-3 px-2 text-center text-stone-200 border-r border-[#5d3a1e] whitespace-nowrap">172</td>
                                <td className="py-3 px-2.5 text-right text-stone-200 border-r border-[#5d3a1e] whitespace-nowrap">85.539</td>
                                <td className="py-3 px-2.5 text-right text-[#d4e157] font-black border-r border-[#5d3a1e] whitespace-nowrap">52.927</td>
                                <td className="py-3 px-2 text-center text-[#d4e157] font-black whitespace-nowrap">61,9%</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Ringkasan Angka Rekapitulasi Desa Pangawaren (Bupati) */}
                    <div className="p-4 rounded-2xl neu-inset border border-stone-300/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Total Hak Pilih (DPT Pangawaren)</span>
                        <span className="font-mono font-black text-slate-900 text-sm sm:text-base">6.116</span>
                        <span className="text-[9px] text-stone-400 block font-mono">12 TPS (100% Masuk)</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Pengguna Hak Pilih (Hadir)</span>
                        <span className="font-mono font-black text-emerald-900 text-sm sm:text-base">3.932</span>
                        <span className="text-[9px] text-emerald-700 block font-mono">Partisipasi 64,3%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Sah (Bupati)</span>
                        <span className="font-mono font-black text-sky-900 text-sm sm:text-base">3.750</span>
                        <span className="text-[9px] text-sky-700 block font-mono">95,4% dari Suara Hadir</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Tidak Sah</span>
                        <span className="font-mono font-black text-rose-900 text-sm sm:text-base">182</span>
                        <span className="text-[9px] text-rose-700 block font-mono">4,6% dari Suara Hadir</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. SUB-TAB PEMILIHAN GUBERNUR JAWA TENGAH */}
                {pilkadaSubTab === 'pilgub' && (
                  <div className="space-y-4">
                    {/* Header Banner & View Toggle */}
                    <div className="neu-card-elevated p-4 sm:p-5 rounded-2xl border border-white/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-sky-100 text-sky-950 border-sky-300 text-[10px] font-bold">
                            PILKADA PROVINSI JAWA TENGAH 2024
                          </Badge>
                          <span className="text-xs text-stone-500 font-mono">Desa Pangawaren (12 TPS)</span>
                        </div>
                        <h4 className="font-condensed font-black uppercase text-slate-900 text-base sm:text-lg mt-0.5">
                          Pemilihan Gubernur &amp; Wakil Gubernur Jawa Tengah
                        </h4>
                        <p className="text-xs text-stone-600">
                          Hasil perolehan suara 2 pasangan calon di Desa Pangawaren berdasarkan rincian resmi TPS 1 s/d TPS 12 (100% Masuk)
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant={pilgubViewMode === 'cards' ? 'default' : 'outline'}
                          onClick={() => setPilgubViewMode('cards')}
                          className={cn(
                            'h-8 px-3 text-xs font-condensed font-bold uppercase',
                            pilgubViewMode === 'cards' ? 'bg-slate-900 text-white' : 'bg-white/80'
                          )}
                        >
                          <LayoutGrid className="h-3.5 w-3.5 mr-1" />
                          Ringkasan 2 Paslon
                        </Button>
                        <Button
                          size="sm"
                          variant={pilgubViewMode === 'table' ? 'default' : 'outline'}
                          onClick={() => setPilgubViewMode('table')}
                          className={cn(
                            'h-8 px-3 text-xs font-condensed font-bold uppercase',
                            pilgubViewMode === 'table' ? 'bg-slate-900 text-white' : 'bg-white/80'
                          )}
                        >
                          <TableIcon className="h-3.5 w-3.5 mr-1" />
                          Tabel 12 TPS Pangawaren
                        </Button>
                      </div>
                    </div>

                    {pilgubViewMode === 'cards' ? (
                      /* KARTU 2 PASLON GUBERNUR JATENG */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(currentData.rekapitulasiPilgubList || HASIL_PILGUB_PANGAWAREN_PASLON).map((paslon, idx) => {
                          const isP1 = paslon.nomorUrut === 1;
                          return (
                            <div
                              key={paslon.id || idx}
                              className={cn(
                                'neu-card-elevated p-6 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between space-y-4',
                                paslon.isPemenang ? 'border-blue-500 ring-2 ring-blue-400/40 bg-blue-50/20' : 'border-white/80'
                              )}
                            >
                              {paslon.isPemenang && (
                                <div className="absolute top-0 right-0 bg-blue-600 text-white font-bold text-[10px] font-mono px-3 py-1 rounded-bl-xl shadow-xs uppercase tracking-wider flex items-center gap-1">
                                  <Award className="h-3 w-3" />
                                  <span>Suara Terbanyak</span>
                                </div>
                              )}

                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  <div className={cn(
                                    'w-12 h-12 rounded-xl flex items-center justify-center font-mono font-black text-xl shrink-0 shadow-sm text-white',
                                    isP1 ? 'bg-red-600' : 'bg-blue-600'
                                  )}>
                                    0{paslon.nomorUrut}
                                  </div>
                                  <div className="min-w-0">
                                    <span className="text-[10px] font-mono font-bold text-stone-500 uppercase">
                                      Pasangan Calon 0{paslon.nomorUrut}
                                    </span>
                                    <h4 className="font-condensed font-black uppercase text-slate-900 text-sm sm:text-base leading-tight line-clamp-2">
                                      {paslon.namaKandidat}
                                    </h4>
                                  </div>
                                </div>

                                {paslon.namaWakil && (
                                  <p className="text-xs text-stone-700 font-medium">
                                    Wakil: <span className="text-slate-900 font-bold">{paslon.namaWakil}</span>
                                  </p>
                                )}

                                {paslon.keterangan && (
                                  <p className="text-xs text-stone-500 italic leading-relaxed">
                                    {paslon.keterangan}
                                  </p>
                                )}
                              </div>

                              <div className="pt-3 border-t border-stone-200 space-y-2">
                                <div className="flex justify-between items-baseline">
                                  <span className="text-xs text-stone-500 font-bold uppercase">Perolehan Suara:</span>
                                  <span className="text-2xl font-mono font-black text-slate-950">
                                    {formatNum(paslon.perolehanSuara)} <span className="text-xs font-sans font-bold text-stone-500">Suara</span>
                                  </span>
                                </div>

                                <div className="w-full h-3 rounded-full bg-stone-200 overflow-hidden">
                                  <div
                                    className={cn('h-full', isP1 ? 'bg-red-600' : 'bg-blue-600')}
                                    style={{ width: `${paslon.persentase || 0}%` }}
                                  />
                                </div>

                                <div className="flex justify-between text-xs font-mono font-bold text-stone-700">
                                  <span>Persentase Suara Sah:</span>
                                  <span className={isP1 ? 'text-red-700' : 'text-blue-700'}>
                                    {paslon.persentase}% ({formatNum(paslon.perolehanSuara)} / 3.773)
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      /* TABEL RINCIAN 12 TPS DESA PANGAWAREN (SESUAI GAMBAR 2) */
                      <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/80 shadow-sm">
                        <div className="p-3.5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="bg-sky-400/20 text-sky-300 border-sky-400/50 text-[10px] font-bold">
                              DATA FORM HASIL TPS
                            </Badge>
                            <span className="font-bold uppercase tracking-wider text-sm text-white">
                              PEMILIHAN GUBERNUR JAWA TENGAH (RINCIAN TPS DESA PANGAWAREN)
                            </span>
                          </div>
                          <div className="text-stone-300 text-[11px]">
                            Kecamatan: KARANGPUCUNG • Desa: PANGAWAREN • Total: 12 TPS
                          </div>
                        </div>

                        <div className="overflow-x-auto max-h-[550px] relative scrollbar-thin">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead className="bg-slate-800 text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20 shadow-xs">
                              <tr>
                                <th className="py-2.5 px-3 border-r border-slate-700 min-w-[130px]">KECAMATAN</th>
                                <th className="py-2.5 px-3 border-r border-slate-700 min-w-[110px]">DESA</th>
                                <th className="py-2.5 px-3 text-center border-r border-slate-700 min-w-[80px]">TPS</th>
                                <th className="py-2.5 px-3 text-right border-r border-slate-700 min-w-[80px]">DPT</th>
                                <th className="py-2.5 px-3 text-right border-r border-slate-700 min-w-[100px] bg-red-700 text-white">
                                  Paslon 1
                                </th>
                                <th className="py-2.5 px-3 text-right border-r border-slate-700 min-w-[100px] bg-blue-700 text-white">
                                  Paslon 2
                                </th>
                                <th className="py-2.5 px-3 text-right border-r border-slate-700 min-w-[90px]">Tidak Sah</th>
                                <th className="py-2.5 px-3 text-right border-r border-slate-700 min-w-[100px] font-bold">Total Suara</th>
                                <th className="py-2.5 px-2.5 text-center border-r border-slate-700 min-w-[70px]">Status</th>
                                <th className="py-2.5 px-3 text-right min-w-[100px] bg-emerald-950 text-[#d4e157]">
                                  Kehadiran (%)
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200/80 bg-white/70 font-mono text-[11px]">
                              {(currentData.pilgubTpsList || HASIL_PILGUB_TPS_PANGAWAREN).map((row, idx) => (
                                <tr key={idx} className="hover:bg-sky-50/60 transition-colors">
                                  <td className="py-2 px-3 text-stone-600 font-sans border-r border-stone-200 whitespace-nowrap">{row.kecamatan}</td>
                                  <td className="py-2 px-3 font-sans font-bold text-slate-800 border-r border-stone-200 whitespace-nowrap">{row.desa}</td>
                                  <td className="py-2 px-3 text-center font-bold text-sky-950 bg-sky-50/40 border-r border-stone-200 whitespace-nowrap">{row.nomorTps}</td>
                                  <td className="py-2 px-3 text-right font-bold text-slate-800 border-r border-stone-200 whitespace-nowrap">{formatNum(row.dpt)}</td>
                                  <td className="py-2 px-3 text-right text-red-900 font-bold bg-red-50/40 border-r border-stone-200 whitespace-nowrap">{formatNum(row.paslon1)}</td>
                                  <td className="py-2 px-3 text-right text-blue-900 font-bold bg-blue-50/40 border-r border-stone-200 whitespace-nowrap">{formatNum(row.paslon2)}</td>
                                  <td className="py-2 px-3 text-right text-stone-600 border-r border-stone-200 whitespace-nowrap">{formatNum(row.tidakSah)}</td>
                                  <td className="py-2 px-3 text-right font-black text-slate-950 border-r border-stone-200 whitespace-nowrap">{formatNum(row.totalSuara)}</td>
                                  <td className="py-2 px-2.5 text-center border-r border-stone-200 whitespace-nowrap">
                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-300 text-[9px] px-1.5 py-0 font-bold">
                                      {row.status === 1 ? '1' : row.status}
                                    </Badge>
                                  </td>
                                  <td className="py-2 px-3 text-right font-black text-emerald-950 bg-emerald-50/50 whitespace-nowrap">
                                    {row.kehadiran}%
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot className="bg-slate-900 text-white font-bold sticky bottom-0 z-20 font-mono text-[11px] border-t-2 border-sky-400 shadow-[0_-4px_14px_rgba(0,0,0,0.2)]">
                              <tr>
                                <td colSpan={3} className="py-3 px-3 uppercase text-center font-sans tracking-wider text-sky-300 border-r border-slate-700 whitespace-nowrap">
                                  TOTAL DESA PANGAWAREN (12 TPS)
                                </td>
                                <td className="py-3 px-3 text-right text-stone-200 border-r border-slate-700 whitespace-nowrap">6.116</td>
                                <td className="py-3 px-3 text-right text-red-200 font-black bg-red-900 border-r border-slate-700 whitespace-nowrap">1.319 (35,0%)</td>
                                <td className="py-3 px-3 text-right text-blue-200 font-black bg-blue-900 border-r border-slate-700 whitespace-nowrap">2.454 (65,0%)</td>
                                <td className="py-3 px-3 text-right text-stone-200 border-r border-slate-700 whitespace-nowrap">159</td>
                                <td className="py-3 px-3 text-right text-white font-black border-r border-slate-700 whitespace-nowrap">3.932</td>
                                <td className="py-3 px-2.5 text-center text-emerald-300 border-r border-slate-700 whitespace-nowrap">12 / 12</td>
                                <td className="py-3 px-3 text-right text-[#d4e157] font-black text-xs whitespace-nowrap">64,29%</td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Ringkasan Angka Rekapitulasi Desa Pangawaren (Gubernur) */}
                    <div className="p-4 rounded-2xl neu-inset border border-stone-300/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Total Hak Pilih (DPT Pangawaren)</span>
                        <span className="font-mono font-black text-slate-900 text-sm sm:text-base">6.116</span>
                        <span className="text-[9px] text-stone-400 block font-mono">12 TPS (100% Masuk)</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Pengguna Hak Pilih (Hadir)</span>
                        <span className="font-mono font-black text-emerald-900 text-sm sm:text-base">3.932</span>
                        <span className="text-[9px] text-emerald-700 block font-mono">Partisipasi 64,29%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Sah (Gubernur)</span>
                        <span className="font-mono font-black text-sky-900 text-sm sm:text-base">3.773</span>
                        <span className="text-[9px] text-sky-700 block font-mono">95,96% dari Suara Hadir</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Tidak Sah</span>
                        <span className="font-mono font-black text-rose-900 text-sm sm:text-base">159</span>
                        <span className="text-[9px] text-rose-700 block font-mono">4,04% dari Suara Hadir</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── KONTEN KHUSUS PILKADES ── */}
            {activeTab === 'pilkades' && (
              <div className="space-y-4">
                {(currentData.rekapitulasiList || []).length === 0 ? (
                  <div className="neu-card-elevated p-8 rounded-2xl border border-white/80 text-center space-y-1.5">
                    <Award className="h-8 w-8 text-stone-400 mx-auto" />
                    <p className="text-sm font-bold text-slate-800">Data Calon Kepala Desa Belum Diinput</p>
                    <p className="text-xs text-stone-500">
                      Daftar Calon Kepala Desa dan rekapitulasi hasil suara Pilkades {selectedYear} akan tampil otomatis setelah disimpan oleh Administrator.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[...(currentData.rekapitulasiList || [])]
                        .sort((a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0))
                        .map((paslon, idx) => {
                          const noUrutFormatted = String(paslon.nomorUrut || idx + 1).padStart(2, '0');
                          return (
                            <div
                              key={paslon.id || idx}
                              className={cn(
                                'neu-card-elevated p-3.5 sm:p-6 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between',
                                paslon.isPemenang ? 'border-[#DFC9A8] ring-2 ring-[#DFC9A8]/35' : 'border-white/15'
                              )}
                            >
                              {paslon.isPemenang && (
                                <div className="absolute top-0 right-0 bg-[#DFC9A8] text-[#0F2147] font-bold text-[10px] font-mono px-3 py-1 rounded-bl-xl shadow-xs uppercase tracking-wider flex items-center gap-1 z-10">
                                  <Award className="h-3 w-3 text-[#0F2147]" />
                                  <span className="text-[#0F2147]">Calon Terpilih</span>
                                </div>
                              )}

                              <div className="space-y-3">
                                {/* Header Kartu: Foto Calon + Nomor Urut + Nama & Info Singkat */}
                                <div className="flex items-start gap-3 sm:gap-4">
                                  <div className="relative w-16 h-20 sm:w-24 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-[#DFC9A8]/45 bg-[#101A14] shrink-0 shadow-md flex items-center justify-center">
                                    {paslon.fotoUrl ? (
                                      <img
                                        src={paslon.fotoUrl}
                                        alt={`Foto Calon Kepala Desa ${paslon.namaKandidat}`}
                                        loading="lazy"
                                        className="w-full h-full object-cover object-top"
                                      />
                                    ) : (
                                      <div className="flex flex-col items-center justify-center text-[#B4D2EA]/70 gap-1">
                                        <User className="h-8 w-8" />
                                        <span className="text-[9px] font-mono uppercase">Cakades</span>
                                      </div>
                                    )}
                                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-[#0F2147]/90 border border-[#DFC9A8]/60 text-[#F4D89C] font-mono font-black text-[11px] leading-none shadow-sm">
                                      {noUrutFormatted}
                                    </span>
                                  </div>

                                  <div className="min-w-0 flex-1 space-y-2 pt-0.5">
                                    <div className={paslon.isPemenang ? 'pr-24 sm:pr-28' : ''}>
                                      <span className="text-[10px] font-mono font-bold text-[#DFC9A8] uppercase tracking-wider block">
                                        Calon Kepala Desa • No. Urut {noUrutFormatted}
                                      </span>
                                      <h4 className="font-condensed font-black uppercase text-[#F6EFE4] text-base sm:text-xl leading-snug mt-0.5">
                                        {paslon.namaKandidat}
                                      </h4>
                                    </div>

                                    {(paslon.asalWilayah || paslon.pendidikan) && (
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {paslon.asalWilayah && (
                                          <Badge variant="outline" className="text-[10px] bg-emerald-500/15 text-emerald-200 border-emerald-400/35 font-semibold">
                                            {paslon.asalWilayah}
                                          </Badge>
                                        )}
                                        {paslon.pendidikan && (
                                          <Badge variant="outline" className="text-[10px] bg-[#DFC9A8]/15 text-[#F4D89C] border-[#DFC9A8]/40 font-semibold">
                                            {paslon.pendidikan}
                                          </Badge>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {paslon.keterangan && (
                                  <div data-valen-dark="true" className="p-3 sm:p-4 rounded-xl bg-[#0F2147] border border-[#B4D2EA]/20 space-y-1.5 sm:space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#DFC9A8] block">
                                      Visi &amp; Misi / Program Unggulan:
                                    </span>
                                    <div
                                      className="text-xs sm:text-[13px] text-[#E5EAE6] leading-relaxed space-y-2 [&_p]:leading-relaxed [&_p:last-child]:mb-0 [&_strong]:text-[#F6EFE4] [&_strong]:font-bold [&_b]:text-[#F6EFE4] [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_li]:pl-0.5 [&_li]:leading-relaxed [&_li::marker]:text-[#DFC9A8] [&_li::marker]:font-bold [&_h3]:text-[#F4D89C] [&_h3]:font-bold [&_h3]:text-sm [&_h4]:text-[#F4D89C] [&_h4]:font-bold [&_blockquote]:border-l-2 [&_blockquote]:border-[#DFC9A8] [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-[#D2E4F4]"
                                      dangerouslySetInnerHTML={{ __html: formatVisiMisiHtml(paslon.keterangan) }}
                                    />
                                  </div>
                                )}
                              </div>

                              <div className="mt-4 pt-3.5 border-t border-white/12 space-y-2">
                                <div className="flex justify-between items-baseline">
                                  <span className="text-xs text-[#D2E4F4] font-bold uppercase">Perolehan Suara:</span>
                                  <span className="text-xl sm:text-2xl font-mono font-black text-[#F6EFE4]">
                                    {formatNum(paslon.perolehanSuara)}{' '}
                                    <span className="text-xs font-sans font-bold text-[#D2E4F4]">Suara</span>
                                  </span>
                                </div>

                                {/* Progress Bar Persentase */}
                                <div className="space-y-1">
                                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                                    <div
                                      className={cn('h-full transition-all', paslon.isPemenang ? 'bg-[#DFC9A8]' : 'bg-emerald-500')}
                                      style={{ width: `${Math.min(100, Math.max(0, paslon.persentase || 0))}%` }}
                                    />
                                  </div>
                                  <div className="flex justify-between text-[11px] font-mono font-bold text-[#D2E4F4]">
                                    <span>Persentase Suara Sah:</span>
                                    <span className={paslon.isPemenang ? 'text-[#F4D89C]' : 'text-emerald-300'}>
                                      {paslon.persentase || 0}%
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>

                    {/* Grafik Perbandingan Suara Calon Kepala Desa */}
                    {(currentData.rekapitulasiList || []).some((c) => (c.perolehanSuara || 0) > 0) && (
                      <div className="neu-card-elevated p-5 rounded-2xl border border-white/80 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                              Grafik Perbandingan Perolehan Suara Calon Kepala Desa
                            </h4>
                            <p className="text-[11px] text-stone-500">Visualisasi perolehan suara sah tingkat Desa Pangawaren</p>
                          </div>
                          <Badge variant="outline" className="font-mono text-[11px] font-bold text-emerald-200 bg-emerald-500/15 border-emerald-400/35">
                            {(currentData.rekapitulasiList || []).length} Calon
                          </Badge>
                        </div>
                        <div className="h-56 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={[...(currentData.rekapitulasiList || [])]
                                .sort((a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0))
                                .map((c, idx) => ({
                                  label: `${String(c.nomorUrut || idx + 1).padStart(2, '0')} • ${c.namaKandidat}`,
                                  suara: c.perolehanSuara || 0,
                                  persentase: c.persentase || 0,
                                  isPemenang: !!c.isPemenang,
                                }))}
                              margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
                            >
                              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#B4D2EA' }} />
                              <YAxis tick={{ fontSize: 11, fill: '#B4D2EA' }} />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: '#0f172a',
                                  borderColor: 'rgba(255,255,255,0.1)',
                                  borderRadius: '12px',
                                  color: '#fff',
                                  fontSize: '12px',
                                }}
                                formatter={(value: any, _name: any, props: any) => [
                                  `${formatNum(value)} Suara (${props.payload.persentase}%)`,
                                  'Perolehan Suara',
                                ]}
                              />
                              <Bar dataKey="suara" radius={[8, 8, 0, 0]} maxBarSize={72}>
                                {[...(currentData.rekapitulasiList || [])]
                                  .sort((a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0))
                                  .map((entry, index) => (
                                    <Cell
                                      key={`cakades-bar-${index}`}
                                      fill={entry.isPemenang ? '#DFC9A8' : '#10b981'}
                                    />
                                  ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Rekap Suara Sah & Tidak Sah */}
                <div className="p-3 sm:p-4 rounded-2xl neu-inset border border-stone-300/60 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-center">
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Total Hak Pilih (DPT)</span>
                    <span className="font-mono font-black text-slate-900 text-sm sm:text-base">{formatNum(currentData.totalDpt)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Total Pengguna Hak Pilih</span>
                    <span className="font-mono font-black text-emerald-900 text-sm sm:text-base">{formatNum(currentData.totalSuaraMasuk)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Sah</span>
                    <span className="font-mono font-black text-sky-900 text-sm sm:text-base">{formatNum(currentData.totalSuaraSah)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 font-bold uppercase block">Suara Tidak Sah</span>
                    <span className="font-mono font-black text-rose-900 text-sm sm:text-base">{formatNum(currentData.totalSuaraTidakSah)}</span>
                  </div>
                </div>

                {/* ── RINCIAN PEROLEHAN SUARA PILKADES PER TPS ── */}
                {pilkadesSortedCandidates.length > 0 && (currentData.tpsList?.length || 0) > 0 && (
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm sm:text-base font-condensed font-black uppercase tracking-wider text-[#F6EFE4] flex items-center gap-2">
                          <TableIcon className="h-4 w-4 text-[#DFC9A8]" />
                          <span>Rincian Perolehan Suara Per TPS ({pilkadesTpsRows.length} TPS)</span>
                        </h4>
                        <p className="text-xs text-[#D2E4F4]">
                          Hasil penghitungan suara masing-masing Calon Kepala Desa pada setiap TPS di Desa Pangawaren
                        </p>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-56">
                          <Search className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <Input
                            value={searchPilkadesTps}
                            onChange={(e) => setSearchPilkadesTps(e.target.value)}
                            placeholder="Cari TPS / Lokasi..."
                            className="h-9 pl-8 pr-3 text-xs rounded-xl w-full"
                          />
                        </div>
                        <div className="flex items-center p-0.5 rounded-xl neu-inset border border-white/15">
                          <button
                            type="button"
                            onClick={() => setPilkadesTpsViewMode('table')}
                            className={cn(
                              'p-1.5 rounded-lg text-xs font-bold transition-all',
                              pilkadesTpsViewMode === 'table'
                                ? 'bg-[#DFC9A8] shadow-xs text-[#0F2147]'
                                : 'text-[#D2E4F4] hover:text-white'
                            )}
                            title="Tampilan Tabel"
                          >
                            <TableIcon className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPilkadesTpsViewMode('cards')}
                            className={cn(
                              'p-1.5 rounded-lg text-xs font-bold transition-all',
                              pilkadesTpsViewMode === 'cards'
                                ? 'bg-[#DFC9A8] shadow-xs text-[#0F2147]'
                                : 'text-[#D2E4F4] hover:text-white'
                            )}
                            title="Tampilan Kartu"
                          >
                            <LayoutGrid className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {pilkadesTpsViewMode === 'table' ? (
                      <div className="neu-card-elevated rounded-2xl overflow-hidden border border-white/15 shadow-sm">
                        <div className="overflow-x-auto max-h-[540px] relative scrollbar-thin">
                          <table className="w-full text-xs text-left border-collapse">
                            <thead className="bg-slate-900 text-white font-condensed font-bold uppercase tracking-wider text-[11px] sticky top-0 z-20">
                              <tr>
                                <th className="py-3 px-3 text-center min-w-[100px] border-r border-white/10">TPS</th>
                                <th className="py-3 px-3 min-w-[175px] border-r border-white/10">Lokasi TPS</th>
                                <th className="py-3 px-3 text-right min-w-[75px] border-r border-white/10">DPT</th>
                                {pilkadesSortedCandidates.map((calon, cIdx) => (
                                  <th
                                    key={calon.id}
                                    className="py-3 px-3 text-right min-w-[125px] border-r border-white/10 text-[#F4D89C]"
                                  >
                                    <div className="text-[9.5px] opacity-80 font-mono">
                                      No. {String(calon.nomorUrut || cIdx + 1).padStart(2, '0')}
                                    </div>
                                    <div className="truncate max-w-[130px] ml-auto">{calon.namaKandidat}</div>
                                  </th>
                                ))}
                                <th className="py-3 px-3 text-right min-w-[85px] border-r border-white/10 text-emerald-300">
                                  Sah
                                </th>
                                <th className="py-3 px-3 text-right min-w-[85px] border-r border-white/10 text-rose-300">
                                  Tdk Sah
                                </th>
                                <th className="py-3 px-3 text-right min-w-[110px] bg-emerald-950 text-[#F4D89C]">
                                  Hadir (%)
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10 bg-[#0F2147]/75">
                              {pilkadesTpsRows.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={6 + pilkadesSortedCandidates.length}
                                    className="py-8 text-center text-[#D2E4F4] text-xs"
                                  >
                                    Tidak ditemukan TPS yang cocok dengan pencarian.
                                  </td>
                                </tr>
                              ) : (
                                pilkadesTpsRows.map((row) => {
                                  const rowSah = pilkadesSortedCandidates.reduce(
                                    (acc, c) => acc + (Number(row.suaraCalon[c.id]) || 0),
                                    0
                                  );
                                  const rowHadir = rowSah + (Number(row.suaraTidakSah) || 0);
                                  const rowPct =
                                    row.dptTotal > 0 ? ((rowHadir / row.dptTotal) * 100).toFixed(1) : '0.0';
                                  const maxInRow = Math.max(
                                    0,
                                    ...pilkadesSortedCandidates.map((c) => Number(row.suaraCalon[c.id]) || 0)
                                  );

                                  return (
                                    <tr key={row.tpsId} className="hover:bg-white/[0.04] transition-colors">
                                      <td className="py-2.5 px-3 text-center border-r border-white/10">
                                        <span className="inline-flex items-center justify-center whitespace-nowrap px-2.5 py-1 rounded-md bg-[#1D3125] border border-[#DFC9A8]/55 font-mono font-bold text-xs text-[#F4D89C]">
                                          {row.nomorTps}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3 font-semibold text-[#F6EFE4] border-r border-white/10">
                                        {row.namaTempat || '-'}
                                      </td>
                                      <td className="py-2.5 px-3 text-right font-mono text-[#D2E4F4] border-r border-white/10 whitespace-nowrap">
                                        {formatNum(row.dptTotal)}
                                      </td>
                                      {pilkadesSortedCandidates.map((calon) => {
                                        const v = Number(row.suaraCalon[calon.id]) || 0;
                                        const pct = rowSah > 0 ? ((v / rowSah) * 100).toFixed(1) : '0.0';
                                        const isRowTop = maxInRow > 0 && v === maxInRow;
                                        return (
                                          <td
                                            key={calon.id}
                                            className={cn(
                                              'py-2.5 px-3 text-right font-mono border-r border-white/10 whitespace-nowrap',
                                              isRowTop
                                                ? 'bg-[#DFC9A8]/15 text-[#F4D89C] font-black'
                                                : 'text-[#F6EFE4] font-bold'
                                            )}
                                          >
                                            <span>{formatNum(v)}</span>
                                            <span className="block text-[10px] font-normal opacity-80">{pct}%</span>
                                          </td>
                                        );
                                      })}
                                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-300 border-r border-white/10 whitespace-nowrap">
                                        {formatNum(rowSah)}
                                      </td>
                                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-300 border-r border-white/10 whitespace-nowrap">
                                        {formatNum(row.suaraTidakSah)}
                                      </td>
                                      <td className="py-2.5 px-3 text-right font-mono font-black text-[#F4D89C] bg-emerald-950/55 whitespace-nowrap">
                                        {formatNum(rowHadir)}
                                        <span className="block text-[10px] font-normal text-[#D2E4F4]">
                                          {rowPct}%
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                            <tfoot className="bg-slate-900 text-white font-mono font-bold sticky bottom-0 z-20 border-t-2 border-[#DFC9A8]">
                              {(() => {
                                const sumDpt = pilkadesTpsRows.reduce((a, r) => a + (r.dptTotal || 0), 0);
                                const sumTdkSah = pilkadesTpsRows.reduce(
                                  (a, r) => a + (Number(r.suaraTidakSah) || 0),
                                  0
                                );
                                const sumSah = pilkadesTpsRows.reduce(
                                  (a, r) =>
                                    a +
                                    pilkadesSortedCandidates.reduce(
                                      (acc, c) => acc + (Number(r.suaraCalon[c.id]) || 0),
                                      0
                                    ),
                                  0
                                );
                                const sumHadir = sumSah + sumTdkSah;
                                const sumPct = sumDpt > 0 ? ((sumHadir / sumDpt) * 100).toFixed(1) : '0.0';
                                return (
                                  <tr>
                                    <td colSpan={2} className="py-3 px-3.5 uppercase font-sans text-xs text-[#F4D89C] border-r border-white/10">
                                      Total Agregat ({pilkadesTpsRows.length} TPS)
                                    </td>
                                    <td className="py-3 px-3 text-right border-r border-white/10 whitespace-nowrap">
                                      {formatNum(sumDpt)}
                                    </td>
                                    {pilkadesSortedCandidates.map((calon) => {
                                      const cSum = pilkadesTpsRows.reduce(
                                        (a, r) => a + (Number(r.suaraCalon[calon.id]) || 0),
                                        0
                                      );
                                      const cPct = sumSah > 0 ? ((cSum / sumSah) * 100).toFixed(1) : '0.0';
                                      return (
                                        <td
                                          key={calon.id}
                                          className="py-3 px-3 text-right text-[#F4D89C] border-r border-white/10 whitespace-nowrap"
                                        >
                                          {formatNum(cSum)}
                                          <span className="block text-[10px] font-normal text-[#D2E4F4]">
                                            {cPct}%
                                          </span>
                                        </td>
                                      );
                                    })}
                                    <td className="py-3 px-3 text-right text-emerald-300 border-r border-white/10 whitespace-nowrap">
                                      {formatNum(sumSah)}
                                    </td>
                                    <td className="py-3 px-3 text-right text-rose-300 border-r border-white/10 whitespace-nowrap">
                                      {formatNum(sumTdkSah)}
                                    </td>
                                    <td className="py-3 px-3 text-right bg-emerald-950 text-[#F4D89C] whitespace-nowrap">
                                      {formatNum(sumHadir)}
                                      <span className="block text-[10px] font-normal text-[#D2E4F4]">
                                        {sumPct}%
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })()}
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                        {pilkadesTpsRows.map((row) => {
                          const rowSah = pilkadesSortedCandidates.reduce(
                            (acc, c) => acc + (Number(row.suaraCalon[c.id]) || 0),
                            0
                          );
                          const rowHadir = rowSah + (Number(row.suaraTidakSah) || 0);
                          const rowPct =
                            row.dptTotal > 0 ? ((rowHadir / row.dptTotal) * 100).toFixed(1) : '0.0';
                          const maxInRow = Math.max(
                            0,
                            ...pilkadesSortedCandidates.map((c) => Number(row.suaraCalon[c.id]) || 0)
                          );

                          return (
                            <div
                              key={row.tpsId}
                              className="neu-card-elevated p-3 sm:p-4 rounded-2xl border border-white/15 space-y-2.5 sm:space-y-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="inline-flex px-2.5 py-0.5 rounded-lg bg-[#1D3125] border border-[#DFC9A8]/50 font-mono font-black text-xs text-[#F4D89C]">
                                    {row.nomorTps}
                                  </span>
                                  <h5 className="font-bold text-[#F6EFE4] text-xs mt-1.5 line-clamp-1">
                                    {row.namaTempat || '-'}
                                  </h5>
                                </div>
                                <div className="text-right font-mono">
                                  <span className="text-[10px] text-[#D2E4F4] block">DPT</span>
                                  <span className="font-black text-xs text-[#F6EFE4]">
                                    {formatNum(row.dptTotal)}
                                  </span>
                                </div>
                              </div>

                              <div className="space-y-2 pt-2 border-t border-white/10">
                                {pilkadesSortedCandidates.map((calon, cIdx) => {
                                  const v = Number(row.suaraCalon[calon.id]) || 0;
                                  const pct = rowSah > 0 ? Number(((v / rowSah) * 100).toFixed(1)) : 0;
                                  const isTop = maxInRow > 0 && v === maxInRow;
                                  return (
                                    <div key={calon.id} className="space-y-1">
                                      <div className="flex items-center justify-between text-[11px]">
                                        <span className="font-semibold text-[#F6EFE4] truncate pr-2">
                                          {String(calon.nomorUrut || cIdx + 1).padStart(2, '0')}. {calon.namaKandidat}
                                        </span>
                                        <span
                                          className={cn(
                                            'font-mono font-bold shrink-0',
                                            isTop ? 'text-[#F4D89C]' : 'text-[#D2E4F4]'
                                          )}
                                        >
                                          {formatNum(v)} ({pct}%)
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                                        <div
                                          className={cn('h-full', isTop ? 'bg-[#DFC9A8]' : 'bg-emerald-500')}
                                          style={{ width: `${Math.min(100, pct)}%` }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10.5px] font-mono text-[#D2E4F4]">
                                <span>
                                  Sah: <strong className="text-emerald-300">{formatNum(rowSah)}</strong>
                                </span>
                                <span>
                                  Tdk Sah: <strong className="text-rose-300">{formatNum(row.suaraTidakSah)}</strong>
                                </span>
                                <span>
                                  Hadir: <strong className="text-[#F4D89C]">{rowPct}%</strong>
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* ─── BAGIAN 5: PENYELENGGARA TINGKAT DESA (TERMASUK PANITIA & PANWAS PILKADES) ─── */}
          {showSection('penyelenggara') && (
          <>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-800 text-white shrink-0">
                <HeartHandshake className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              <div>
                <h3 className="text-sm sm:text-lg font-condensed font-black uppercase tracking-wider text-slate-900">
                  {activeTab === 'pilkades'
                    ? '5. Penyelenggara & Pengawas Pilkades (Panitia & Panwas)'
                    : '5. Penyelenggara Tingkat Desa (PPS & Sekretariat PPS)'}
                </h3>
                <p className="text-[11px] sm:text-xs text-stone-500">
                  {activeTab === 'pilkades'
                    ? 'Struktur Panitia Pemilihan Kepala Desa (P2KD) dan Panitia Pengawas (Panwas) Pilkades Desa Pangawaren'
                    : 'Struktur personalia penyelenggara dan sekretariat pemungutan suara Desa Pangawaren'}
                </p>
              </div>
            </div>

            {activeTab === 'pilkades' ? (
              <div className="space-y-4 sm:space-y-5">
                {/* Sub A: Daftar Panitia Pilkades (P2KD) */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-emerald-700 shrink-0" />
                      <span>A. Daftar Panitia Pemilihan Kepala Desa (P2KD)</span>
                    </h4>
                    <Badge variant="outline" className="font-mono text-[10px] sm:text-[11px] font-bold text-[#F4D89C] bg-[#DFC9A8]/15 border-[#DFC9A8]/40 shrink-0">
                      {(currentData.penyelenggaraList || []).filter((p) => p.kategori !== 'panwas').length} Personel
                    </Badge>
                  </div>
                  {(currentData.penyelenggaraList || []).filter((p) => p.kategori !== 'panwas').length === 0 ? (
                    <div className="neu-card-elevated p-5 rounded-2xl border border-white/15 text-center text-xs text-[#D2E4F4]">
                      Daftar Panitia Pilkades (P2KD) belum diinput oleh Administrator.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                      {(currentData.penyelenggaraList || [])
                        .filter((p) => p.kategori !== 'panwas')
                        .map((person, idx) => (
                          <div key={person.id || idx} className="neu-card-elevated p-3 sm:p-4 rounded-2xl border border-white/15 space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Badge variant="outline" className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 bg-[#DFC9A8]/20 text-[#F4D89C] border-[#DFC9A8]/40">
                                  PANITIA PILKADES
                                </Badge>
                                {(person.jenisKelamin || person.agama) && (
                                  <Badge variant="secondary" className="text-[9px] font-mono px-1.5 py-0.5 bg-white/10 text-[#E5EAE6] border-white/15">
                                    {person.jenisKelamin || '-'}{person.agama ? ` • ${person.agama}` : ''}
                                  </Badge>
                                )}
                              </div>
                              <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            </div>
                            <div>
                              <h4 className="font-bold text-[#F6EFE4] text-xs sm:text-sm leading-snug">{person.nama}</h4>
                              <p className="text-[11px] text-[#D2E4F4] font-medium mt-1 leading-relaxed">{person.jabatan}</p>
                            </div>
                            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                              <span className="text-[#D2E4F4] text-[10px]">Desa: <strong className="text-[#F6EFE4]">{person.desa || 'PANGAWAREN'}</strong></span>
                              {person.kontak ? (
                                <a
                                  href={`https://wa.me/${person.kontak.replace(/[^0-9]/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-emerald-300 font-bold hover:underline flex items-center gap-1 font-mono text-[11px]"
                                >
                                  <Phone className="h-3 w-3" />
                                  <span>{person.kontak}</span>
                                </a>
                              ) : (
                                <span className="text-[#B4D2EA] text-[10px]">-</span>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Sub B: Daftar Panwas Pilkades */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-sky-300" />
                      <span>B. Daftar Panitia Pengawas Pilkades (Panwas Pilkades)</span>
                    </h4>
                    <Badge variant="outline" className="font-mono text-[11px] font-bold text-sky-200 bg-sky-500/15 border-sky-400/35">
                      {(currentData.penyelenggaraList || []).filter((p) => p.kategori === 'panwas').length} Personel
                    </Badge>
                  </div>
                  {(currentData.penyelenggaraList || []).filter((p) => p.kategori === 'panwas').length === 0 ? (
                    <div className="neu-card-elevated p-6 rounded-2xl border border-sky-400/25 text-center text-xs text-stone-500">
                      Daftar Panwas Pilkades belum diinput oleh Administrator.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                      {(currentData.penyelenggaraList || [])
                        .filter((p) => p.kategori === 'panwas')
                        .map((person, idx) => (
                          <div key={person.id || idx} className="neu-card-elevated p-3 sm:p-4 rounded-2xl border border-sky-400/30 space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Badge variant="outline" className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 bg-sky-500/15 text-sky-200 border-sky-400/35">
                                  PANWAS PILKADES
                                </Badge>
                                {(person.jenisKelamin || person.agama) && (
                                  <Badge variant="secondary" className="text-[9px] font-mono px-1.5 py-0.5 bg-white/10 text-[#E5EAE6] border-white/15">
                                    {person.jenisKelamin || '-'}{person.agama ? ` • ${person.agama}` : ''}
                                  </Badge>
                                )}
                              </div>
                              <span className="w-2 h-2 rounded-full bg-sky-400" />
                            </div>
                            <div>
                              <h4 className="font-bold text-[#F6EFE4] text-xs sm:text-sm leading-snug">{person.nama}</h4>
                              <p className="text-[11px] text-[#D2E4F4] font-medium mt-1 leading-relaxed">{person.jabatan}</p>
                            </div>
                            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                              <span className="text-[#D2E4F4] text-[10px]">Desa: <strong className="text-[#F6EFE4]">{person.desa || 'PANGAWAREN'}</strong></span>
                              {person.kontak ? (
                                <a
                                  href={`https://wa.me/${person.kontak.replace(/[^0-9]/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-300 font-bold hover:underline flex items-center gap-1 font-mono text-[11px]"
                                >
                                  <Phone className="h-3 w-3" />
                                  <span>{person.kontak}</span>
                                </a>
                              ) : (
                                <span className="text-stone-400 text-[10px]">-</span>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (currentData.penyelenggaraList || []).length === 0 ? (
              <div className="neu-card-elevated p-6 rounded-2xl border border-white/80 text-center text-xs text-stone-500">
                Data penyelenggara tingkat desa belum diinput oleh Administrator.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                {(currentData.penyelenggaraList || []).map((person, idx) => (
                  <div key={person.id || idx} className="neu-card-elevated p-3 sm:p-4 rounded-2xl border border-white/15 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-[10px] font-bold uppercase font-mono px-2 py-0.5',
                            person.kategori === 'pps'
                              ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35'
                              : person.kategori === 'sekretariat'
                                ? 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                                : person.kategori === 'panwas'
                                  ? 'bg-indigo-500/15 text-indigo-200 border-indigo-400/35'
                                  : 'bg-[#DFC9A8]/20 text-[#F4D89C] border-[#DFC9A8]/40'
                          )}
                        >
                          {person.kategori === 'pps'
                            ? 'KOMISIONER PPS'
                            : person.kategori === 'sekretariat'
                              ? 'SEKRETARIAT PPS'
                              : person.kategori === 'panwas'
                                ? 'PANWAS PILKADES'
                                : 'PANITIA PILKADES'}
                        </Badge>
                        {(person.jenisKelamin || person.agama) && (
                          <Badge variant="secondary" className="text-[9px] font-mono px-1.5 py-0.5 bg-white/10 text-[#E5EAE6] border-white/15">
                            {person.jenisKelamin || '-'}{person.agama ? ` • ${person.agama}` : ''}
                          </Badge>
                        )}
                      </div>
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#F6EFE4] text-xs sm:text-sm leading-snug">{person.nama}</h4>
                      <p className="text-[11px] text-[#D2E4F4] font-medium mt-1 leading-relaxed">{person.jabatan}</p>
                    </div>
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                      <span className="text-[#D2E4F4] text-[10px]">Desa: <strong className="text-[#F6EFE4]">{person.desa || 'PANGAWAREN'}</strong></span>
                      {person.kontak ? (
                        <a
                          href={`https://wa.me/${person.kontak.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-300 font-bold hover:underline flex items-center gap-1 font-mono text-[11px]"
                        >
                          <Phone className="h-3 w-3" />
                          <span>{person.kontak}</span>
                        </a>
                      ) : (
                        <span className="text-[#B4D2EA] text-[10px]">-</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Info & Help Banner */}
          <div className="neu-card-elevated p-4 sm:p-6 rounded-[20px] sm:rounded-[24px] border border-white/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
                <Info className="h-4 w-4" />
                <span>
                  {activeTab === 'pilkades'
                    ? 'Pusat Layanan Informasi Pilkades Desa Pangawaren'
                    : 'Pusat Layanan Informasi Pemilih Pangawaren'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-600 leading-relaxed max-w-2xl">
                {activeTab === 'pilkades'
                  ? 'Warga Desa Pangawaren yang ingin memeriksa status Daftar Pemilih Tetap (DPT) Pilkades, jadwal tahapan, atau menyampaikan laporan pengawasan dapat menghubungi Sekretariat Panitia Pilkades (P2KD) maupun Panwas Pilkades di Kantor Balai Desa Pangawaren.'
                  : 'Warga Desa Pangawaren yang ingin memeriksa status DPT mandiri atau mengajukan permohonan pindah memilih (Formulir A-Pindah Memilih) dapat menghubungi sekretariat PPS di Balai Desa Pangawaren atau mengakses portal resmi KPU Cek DPT Online.'}
              </p>
            </div>
            {activeTab === 'pilkades' ? (
              <Link href="/nomor-penting" className="shrink-0 w-full sm:w-auto">
                <Button className="neu-btn-dark font-bold text-xs uppercase tracking-wider px-5 h-10 sm:h-11 rounded-xl w-full sm:w-auto">
                  <span>Kontak Balai Desa</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </Link>
            ) : (
              <a
                href="https://cekdptonline.kpu.go.id"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 w-full sm:w-auto"
              >
                <Button className="neu-btn-dark font-bold text-xs uppercase tracking-wider px-5 h-10 sm:h-11 rounded-xl w-full sm:w-auto">
                  <span>Cek DPT Online KPU</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </a>
            )}
          </div>
          </>
          )}

        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}
