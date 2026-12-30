'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useDoc, useMemoFirebase, updateDocCache, invalidateDocCache } from '@/firebase';
import { doc, setDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  PemiluPilkadaCategory,
  PemiluPilkadaConfig,
  PemiluPilkadaMeta,
  PilkadesTpsVoteItem,
  TpsWilayahItem,
  RekapitulasiSuaraItem,
  PenyelenggaraItem,
} from '@/lib/types';
import {
  PENYELENGGARA_PPS_PANGAWAREN
} from '@/lib/pemilu-pilkada-data';
import {
  PEMILU_META_COLLECTION,
  PEMILU_META_DOC_ID,
  PEMILU_PUBLIC_DATA_COLLECTION,
  getPublicElectionDocId,
  createDefaultDemografiGenerasi,
  createDefaultDemografiDisabilitas,
  getYearsForCategory,
  getDefaultYearForCategory,
  sanitizeYearsList,
  formatVisiMisiHtml,
} from '@/lib/pemilu-pilkada-years';
import { CustomYearPicker } from '@/components/pemilu/CustomYearPicker';
import { ImageUploader } from '@/components/ui/image-uploader';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { stripHtmlToPlainText } from '@/lib/sanitize-rich-text';
import {
  Vote,
  Users,
  MapPin,
  BarChart3,
  Award,
  HeartHandshake,
  ArrowLeft,
  Eye,
  ExternalLink,
  Plus,
  Trash2,
  Edit,
  Save,
  Loader2,
  Sparkles,
  Calendar,
  Layers,
  Phone,
  CheckCircle2,
  Table as TableIcon,
  Landmark,
  ShieldCheck,
  Calculator
} from 'lucide-react';
import { cn } from '@/lib/utils';

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const cleaned: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefinedDeep(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

function createEmptyElectionConfig(
  kategori: PemiluPilkadaCategory,
  tahun: number
): PemiluPilkadaConfig {
  const judulMap: Record<PemiluPilkadaCategory, string> = {
    pemilu: `Pemilihan Umum (Pemilu) ${tahun}`,
    pilkada: `Pemilihan Kepala Daerah (Pilkada) ${tahun}`,
    pilkades: `Pemilihan Kepala Desa (Pilkades) ${tahun}`,
  };
  return {
    tahun,
    kategori,
    namaKegiatan: judulMap[kategori],
    tanggalPelaksanaan: '',
    statusPelaksanaan: kategori === 'pilkades' ? 'Selesai / Ditetapkan' : '',
    periodeJabatan: kategori === 'pilkades' ? `${tahun} - ${tahun + 8}` : '',
    nomorSkPenetapan: '',
    deskripsi: '',
    totalDpt: 0,
    dptLaki: 0,
    dptPerempuan: 0,
    jumlahTps: 0,
    totalSuaraMasuk: 0,
    totalSuaraSah: 0,
    totalSuaraTidakSah: 0,
    tingkatPartisipasi: 0,
    tpsList: [],
    demografiGenerasi: createDefaultDemografiGenerasi(),
    demografiDisabilitas: createDefaultDemografiDisabilitas(),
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
}

export default function AdminPemiluPilkadaPage() {
  const { toast } = useToast();
  const firestore = useFirestore();

  // State Pilihan Kategori, Tahun & Bagian Aktif (agar tidak perlu scroll panjang di mobile)
  const [activeTab, setActiveTab] = useState<PemiluPilkadaCategory>('pemilu');
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [activeSection, setActiveSection] = useState<'info' | 'demografi' | 'tps' | 'suara' | 'penyelenggara'>('info');
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingYears, setIsUpdatingYears] = useState(false);

  // Metadata daftar tahun tersinkronisasi antara Admin & Publik (/pemilu-pilkada)
  // Disimpan di koleksi `settings/pemilu_pilkada_meta` agar selalu terbaca publik secara realtime
  const metaDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PEMILU_META_COLLECTION, PEMILU_META_DOC_ID);
  }, [firestore]);

  const { data: metaData } = useDoc<PemiluPilkadaMeta>(metaDocRef, { realtime: true });
  const hasInitializedYearRef = useRef(false);

  const availableYears = useMemo(
    () => getYearsForCategory(metaData, activeTab),
    [metaData, activeTab]
  );

  // Saat pertama kali metadata dimuat, sinkronkan tahun terpilih admin dengan tahun aktif terakhir
  useEffect(() => {
    if (!metaData || hasInitializedYearRef.current) return;
    hasInitializedYearRef.current = true;
    setSelectedYear(getDefaultYearForCategory(metaData, activeTab));
  }, [metaData, activeTab]);

  // Persist daftar tahun & tahun aktif default per kategori ke Firestore (settings/pemilu_pilkada_meta)
  const persistCategoryYears = async (
    category: PemiluPilkadaCategory,
    nextYears: number[],
    nextDefaultYear?: number
  ) => {
    if (!firestore) return;
    const sanitized = sanitizeYearsList(nextYears);
    if (sanitized.length === 0) return;

    const nextYearsByCategory = {
      ...(metaData?.yearsByCategory || {}),
      [category]: sanitized,
    };
    const nextDefaultByCategory = {
      ...(metaData?.defaultYearByCategory || {}),
      ...(nextDefaultYear ? { [category]: nextDefaultYear } : {}),
    };

    const metaPayload: PemiluPilkadaMeta = {
      yearsByCategory: nextYearsByCategory,
      defaultYearByCategory: nextDefaultByCategory,
    };

    await setDoc(
      doc(firestore, PEMILU_META_COLLECTION, PEMILU_META_DOC_ID),
      { ...metaPayload, updatedAt: serverTimestamp() },
      { merge: true }
    );
    updateDocCache(`${PEMILU_META_COLLECTION}/${PEMILU_META_DOC_ID}`, metaPayload, true);
  };

  const handleTabChange = (tab: PemiluPilkadaCategory) => {
    setActiveTab(tab);
    setSelectedYear(getDefaultYearForCategory(metaData, tab));
  };

  const handleSelectYear = async (year: number) => {
    setSelectedYear(year);
    if (!firestore) return;
    try {
      setIsUpdatingYears(true);
      const nextYears = availableYears.includes(year)
        ? availableYears
        : sanitizeYearsList([...availableYears, year]);
      await persistCategoryYears(activeTab, nextYears, year);
      toast({
        title: `Tahun Aktif Diubah ke ${year}`,
        description: `Tampilan publik /pemilu-pilkada (${activeTab.toUpperCase()}) otomatis mengikuti tahun ${year}.`,
      });
    } catch (err: any) {
      console.error(err);
      toast({
        title: 'Gagal Menyinkronkan Tahun',
        description: err.message || 'Terjadi kesalahan saat memperbarui tahun aktif publik.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingYears(false);
    }
  };

  const handleAddYear = async (year: number) => {
    if (!firestore) return;
    try {
      setIsUpdatingYears(true);
      const nextYears = sanitizeYearsList([...availableYears, year]);
      await persistCategoryYears(activeTab, nextYears, year);
      setSelectedYear(year);
      toast({
        title: `Tahun ${year} Ditambahkan`,
        description: `Pilihan tahun ${activeTab.toUpperCase()} telah diperbarui dan tersinkronisasi ke halaman publik.`,
      });
    } catch (err: any) {
      console.error(err);
      toast({
        title: 'Gagal Menambahkan Tahun',
        description: err.message || 'Terjadi kesalahan saat menyimpan daftar tahun.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingYears(false);
    }
  };

  const handleRemoveYear = async (year: number) => {
    if (!firestore || availableYears.length <= 1) return;
    try {
      setIsUpdatingYears(true);
      const nextYears = availableYears.filter((y) => y !== year);
      const nextActive = selectedYear === year ? nextYears[0] : selectedYear;
      await persistCategoryYears(activeTab, nextYears, nextActive);
      if (selectedYear === year) {
        setSelectedYear(nextActive);
      }
      toast({
        title: `Tahun ${year} Dihapus dari Pilihan`,
        description: `Daftar tahun ${activeTab.toUpperCase()} telah disinkronkan dengan halaman publik.`,
      });
    } catch (err: any) {
      console.error(err);
      toast({
        title: 'Gagal Menghapus Tahun',
        description: err.message || 'Terjadi kesalahan saat memperbarui daftar tahun.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingYears(false);
    }
  };

  // Firestore Document Ref (Utama di `settings/pemilu_data_*` agar selalu terbaca publik secara realtime,
  // dengan fallback ke koleksi lama `pemiluPilkada/*` bila sudah ada data sebelumnya)
  const docId = `${activeTab}_${selectedYear}`;
  const publicDocId = getPublicElectionDocId(activeTab, selectedYear);

  const publicDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PEMILU_PUBLIC_DATA_COLLECTION, publicDocId);
  }, [firestore, publicDocId]);

  const legacyDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'pemiluPilkada', docId);
  }, [firestore, docId]);

  const { data: publicFirestoreData, isLoading: isLoadingPublic } = useDoc<PemiluPilkadaConfig>(publicDocRef, {
    realtime: true,
  });
  const { data: legacyFirestoreData } = useDoc<PemiluPilkadaConfig>(legacyDocRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const firestoreData = publicFirestoreData || legacyFirestoreData;
  const autoSyncedKeysRef = useRef<Set<string>>(new Set());

  // Auto-migrasi: jika data lama sudah ada di `pemiluPilkada/{docId}` namun belum ada di
  // `settings/pemilu_data_{docId}`, salin otomatis agar halaman publik /pemilu-pilkada langsung tampil real!
  useEffect(() => {
    if (!firestore || isLoadingPublic || publicFirestoreData || !legacyFirestoreData) return;
    if (autoSyncedKeysRef.current.has(publicDocId)) return;
    autoSyncedKeysRef.current.add(publicDocId);

    const { id: _legacyId, ...rawLegacy } = legacyFirestoreData as any;
    const syncPayload = stripUndefinedDeep({
      ...rawLegacy,
      tahun: selectedYear,
      kategori: activeTab,
    });

    setDoc(
      doc(firestore, PEMILU_PUBLIC_DATA_COLLECTION, publicDocId),
      { ...syncPayload, updatedAt: serverTimestamp() },
      { merge: true }
    )
      .then(() => {
        updateDocCache(`${PEMILU_PUBLIC_DATA_COLLECTION}/${publicDocId}`, syncPayload);
      })
      .catch((err) => {
        console.error('Auto-sync pemilu data ke publik gagal:', err);
        autoSyncedKeysRef.current.delete(publicDocId);
      });
  }, [firestore, isLoadingPublic, publicFirestoreData, legacyFirestoreData, publicDocId, selectedYear, activeTab]);

  // Mulai dari struktur kosong bersih (dengan template demografi siap isi)
  const emptyConfig = useMemo(
    () => createEmptyElectionConfig(activeTab, selectedYear),
    [activeTab, selectedYear]
  );

  // Form Data State
  const [formData, setFormData] = useState<PemiluPilkadaConfig>(emptyConfig);

  // Sinkronkan data saat Firestore load atau kategori/tahun berubah
  useEffect(() => {
    if (firestoreData) {
      setFormData({
        ...emptyConfig,
        ...firestoreData,
        tahun: selectedYear,
        kategori: activeTab,
        demografiGenerasi:
          firestoreData.demografiGenerasi && firestoreData.demografiGenerasi.length > 0
            ? firestoreData.demografiGenerasi
            : emptyConfig.demografiGenerasi,
        demografiDisabilitas:
          firestoreData.demografiDisabilitas && firestoreData.demografiDisabilitas.length > 0
            ? firestoreData.demografiDisabilitas
            : emptyConfig.demografiDisabilitas,
      });
    } else {
      setFormData(emptyConfig);
    }
  }, [firestoreData, emptyConfig, activeTab, selectedYear]);

  // Modal States
  const [isTpsModalOpen, setIsTpsModalOpen] = useState(false);
  const [editingTpsIndex, setEditingTpsIndex] = useState<number | null>(null);
  const [tpsInput, setTpsInput] = useState<TpsWilayahItem>({
    id: '',
    nomorTps: '',
    namaTempat: '',
    cakupanWilayah: '',
    dptLaki: 0,
    dptPerempuan: 0,
    totalDpt: 0
  });

  const [isRekapModalOpen, setIsRekapModalOpen] = useState(false);
  const [editingRekapIndex, setEditingRekapIndex] = useState<number | null>(null);
  const [rekapInput, setRekapInput] = useState<RekapitulasiSuaraItem>({
    id: '',
    nomorUrut: 1,
    namaKandidat: '',
    namaWakil: '',
    asalWilayah: '',
    pendidikan: '',
    fotoUrl: '',
    keterangan: '',
    perolehanSuara: 0,
    persentase: 0,
    isPemenang: false
  });

  const [isPenyelenggaraModalOpen, setIsPenyelenggaraModalOpen] = useState(false);
  const [editingPenyelenggaraIndex, setEditingPenyelenggaraIndex] = useState<number | null>(null);
  const [penyelenggaraInput, setPenyelenggaraInput] = useState<PenyelenggaraItem>({
    id: '',
    nama: '',
    desa: 'PANGAWAREN',
    jenisKelamin: 'L',
    agama: 'ISLAM',
    jabatan: '',
    kategori: 'pps',
    kontak: ''
  });

  // Handler Bersihkan Seluruh Data & Cache Pemilu/Pilkada
  const handleClearAllData = async () => {
    if (!firestore) return;
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Bersihkan seluruh isian & cache data Pemilu/Pilkada (${activeTab.toUpperCase()} ${selectedYear} beserta data default tersimpan) dari database?`
      )
    ) {
      return;
    }

    try {
      setIsSeeding(true);
      const targetIds = Array.from(new Set([docId, 'pemilu_2024', 'pilkada_2024', 'pilkades_2025']));
      const batch = writeBatch(firestore);
      for (const id of targetIds) {
        batch.delete(doc(firestore, 'pemiluPilkada', id));
        batch.delete(doc(firestore, PEMILU_PUBLIC_DATA_COLLECTION, `pemilu_data_${id}`));
      }
      await batch.commit();

      // Bersihkan seluruh cache sessionStorage & in-memory untuk pemiluPilkada & settings/pemilu_data_*
      invalidateDocCache('pemiluPilkada');
      invalidateDocCache(`${PEMILU_PUBLIC_DATA_COLLECTION}/pemilu_data_`);
      if (typeof window !== 'undefined') {
        try {
          Object.keys(sessionStorage).forEach((k) => {
            if (k.includes('pemiluPilkada') || k.includes('pemilu_data_')) sessionStorage.removeItem(k);
          });
        } catch {
          // ignore storage errors
        }
      }

      setFormData(emptyConfig);
      toast({
        title: 'Data & Cache Dibersihkan',
        description: 'Seluruh isian dan cache Pemilu/Pilkada telah dikosongkan. Anda dapat mulai mengisi data resmi Desa Pangawaren.',
      });
    } catch (err: any) {
      console.error(err);
      toast({
        title: 'Gagal Membersihkan Data',
        description: err.message || 'Terjadi kesalahan sistem.',
        variant: 'destructive',
      });
    } finally {
      setIsSeeding(false);
    }
  };

  // Handler Simpan Keseluruhan Dokumen
  const handleSaveDoc = async (newData?: PemiluPilkadaConfig) => {
    if (!firestore) return;
    const dataToSave = newData || formData;
    try {
      setIsSaving(true);
      const { id: _ignoreId, ...rawToSave } = dataToSave as any;
      const cachePayload = stripUndefinedDeep({
        ...rawToSave,
        tahun: selectedYear,
        kategori: activeTab,
      });
      const savedPayload = {
        ...cachePayload,
        updatedAt: serverTimestamp(),
      };

      // Tulis utama ke `settings/pemilu_data_*` (sumber data publik realtime)
      await setDoc(doc(firestore, PEMILU_PUBLIC_DATA_COLLECTION, publicDocId), savedPayload, { merge: true });
      updateDocCache(`${PEMILU_PUBLIC_DATA_COLLECTION}/${publicDocId}`, cachePayload);

      // Tulis arsip ke `pemiluPilkada/*` (tidak memblokir sinkronisasi publik bila gagal)
      try {
        await setDoc(doc(firestore, 'pemiluPilkada', docId), savedPayload, { merge: true });
        updateDocCache(`pemiluPilkada/${docId}`, cachePayload);
      } catch (legacyErr) {
        console.warn('Arsip pemiluPilkada gagal ditulis, data publik tetap tersimpan:', legacyErr);
      }

      // Pastikan tahun yang disimpan terdaftar & diset sebagai tahun aktif publik agar selalu sinkron
      const syncedYears = availableYears.includes(selectedYear)
        ? availableYears
        : [...availableYears, selectedYear];
      await persistCategoryYears(activeTab, syncedYears, selectedYear);

      toast({
        title: 'Data Berhasil Disimpan & Disinkronkan',
        description: `Data ${activeTab.toUpperCase()} tahun ${selectedYear} tersimpan dan langsung tampil di halaman publik /pemilu-pilkada.`
      });
    } catch (err: any) {
      console.error(err);
      toast({
        title: 'Gagal Menyimpan',
        description: err.message || 'Terjadi kesalahan saat menyimpan.',
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ─── CRUD TPS ───
  const openAddTps = () => {
    setEditingTpsIndex(null);
    const nextNum = (formData.tpsList?.length || 0) + 1;
    const formattedNum = nextNum < 10 ? `TPS 00${nextNum}` : `TPS 0${nextNum}`;
    setTpsInput({
      id: `tps-${Date.now()}`,
      nomorTps: formattedNum,
      namaTempat: '',
      cakupanWilayah: '',
      dptLaki: 0,
      dptPerempuan: 0,
      totalDpt: 0
    });
    setIsTpsModalOpen(true);
  };

  const openEditTps = (index: number) => {
    setEditingTpsIndex(index);
    setTpsInput({ ...formData.tpsList[index] });
    setIsTpsModalOpen(true);
  };

  const handleSaveTpsModal = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = [...(formData.tpsList || [])];
    const itemToSave = {
      ...tpsInput,
      totalDpt: (Number(tpsInput.dptLaki) || 0) + (Number(tpsInput.dptPerempuan) || 0)
    };

    if (editingTpsIndex !== null) {
      updated[editingTpsIndex] = itemToSave;
    } else {
      updated.push(itemToSave);
    }

    const newForm = {
      ...formData,
      tpsList: updated,
      jumlahTps: updated.length,
      totalDpt: updated.reduce((acc, c) => acc + (c.totalDpt || 0), 0),
      dptLaki: updated.reduce((acc, c) => acc + (c.dptLaki || 0), 0),
      dptPerempuan: updated.reduce((acc, c) => acc + (c.dptPerempuan || 0), 0)
    };

    setFormData(newForm);
    setIsTpsModalOpen(false);
    handleSaveDoc(newForm);
  };

  const handleDeleteTps = (index: number) => {
    if (!confirm('Yakin ingin menghapus TPS ini?')) return;
    const updated = formData.tpsList.filter((_, i) => i !== index);
    const newForm = {
      ...formData,
      tpsList: updated,
      jumlahTps: updated.length,
      totalDpt: updated.reduce((acc, c) => acc + (c.totalDpt || 0), 0),
      dptLaki: updated.reduce((acc, c) => acc + (c.dptLaki || 0), 0),
      dptPerempuan: updated.reduce((acc, c) => acc + (c.dptPerempuan || 0), 0)
    };
    setFormData(newForm);
    handleSaveDoc(newForm);
  };

  // Helper Hitung Otomatis Statistik (Total DPT, Suara Masuk, Partisipasi %)
  const handleAutoCalculateStats = () => {
    const dptL = Number(formData.dptLaki) || 0;
    const dptP = Number(formData.dptPerempuan) || 0;
    const totalDpt = dptL + dptP > 0 ? dptL + dptP : Number(formData.totalDpt) || 0;

    const sah = Number(formData.totalSuaraSah) || 0;
    const tdkSah = Number(formData.totalSuaraTidakSah) || 0;
    const suaraMasuk = sah + tdkSah > 0 ? sah + tdkSah : Number(formData.totalSuaraMasuk) || 0;

    const partisipasi = totalDpt > 0 ? Number(((suaraMasuk / totalDpt) * 100).toFixed(1)) : 0;

    setFormData((prev) => ({
      ...prev,
      totalDpt,
      totalSuaraMasuk: suaraMasuk,
      tingkatPartisipasi: partisipasi,
    }));

    toast({
      title: 'Statistik Dihitung Otomatis',
      description: `Total DPT: ${totalDpt}, Suara Masuk: ${suaraMasuk}, Partisipasi: ${partisipasi}%.`,
    });
  };

  // ─── CRUD REKAPITULASI SUARA ───
  const openAddRekap = () => {
    setEditingRekapIndex(null);
    setRekapInput({
      id: `rekap-${Date.now()}`,
      nomorUrut: (formData.rekapitulasiList?.length || 0) + 1,
      namaKandidat: '',
      namaWakil: '',
      asalWilayah: '',
      pendidikan: '',
      fotoUrl: '',
      keterangan: '',
      perolehanSuara: 0,
      persentase: 0,
      isPemenang: false
    });
    setIsRekapModalOpen(true);
  };

  const openEditRekap = (index: number) => {
    setEditingRekapIndex(index);
    const existing = formData.rekapitulasiList[index];
    setRekapInput({
      asalWilayah: '',
      pendidikan: '',
      fotoUrl: '',
      ...existing,
      keterangan:
        activeTab === 'pilkades' && existing?.keterangan
          ? formatVisiMisiHtml(existing.keterangan)
          : existing?.keterangan || '',
    });
    setIsRekapModalOpen(true);
  };

  const handleSaveRekapModal = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = [...(formData.rekapitulasiList || [])];
    const cleanedItem: RekapitulasiSuaraItem = {
      ...rekapInput,
      namaWakil: activeTab === 'pilkades' ? '' : (rekapInput.namaWakil || ''),
    };
    if (editingRekapIndex !== null) {
      updated[editingRekapIndex] = cleanedItem;
    } else {
      updated.push(cleanedItem);
    }

    // Jika totalSuaraSah belum diisi manual di Pilkades, bantu hitung persentase dari jumlah suara seluruh kandidat
    const totalCandidateVotes = updated.reduce((acc, item) => acc + (Number(item.perolehanSuara) || 0), 0);
    const divisor = Number(formData.totalSuaraSah) > 0 ? Number(formData.totalSuaraSah) : totalCandidateVotes;
    const normalized = updated.map((item) => {
      if ((Number(item.persentase) || 0) === 0 && divisor > 0 && Number(item.perolehanSuara) > 0) {
        return {
          ...item,
          persentase: Number(((Number(item.perolehanSuara) / divisor) * 100).toFixed(1)),
        };
      }
      return item;
    });

    const newForm = { ...formData, rekapitulasiList: normalized };
    setFormData(newForm);
    setIsRekapModalOpen(false);
    handleSaveDoc(newForm);
  };

  const handleDeleteRekap = (index: number) => {
    if (!confirm('Yakin ingin menghapus data perolehan suara ini?')) return;
    const updated = formData.rekapitulasiList.filter((_, i) => i !== index);
    const newForm = { ...formData, rekapitulasiList: updated };
    setFormData(newForm);
    handleSaveDoc(newForm);
  };

  // ─── INPUT PEROLEHAN SUARA PILKADES PER TPS (DI LUAR MODAL, SINKRON DENGAN TABEL SEBARAN TPS) ───
  const sortedPilkadesCandidates = useMemo(() => {
    return [...(formData.rekapitulasiList || [])].sort(
      (a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0)
    );
  }, [formData.rekapitulasiList]);

  const syncedPilkadesTpsVotes: PilkadesTpsVoteItem[] = useMemo(() => {
    const existing = formData.pilkadesTpsVotes || [];
    return (formData.tpsList || []).map((tps, idx) => {
      const tpsKey = tps.id || `tps-row-${idx}`;
      const matched = existing.find(
        (v) => v.tpsId === tpsKey || (v.nomorTps && v.nomorTps === tps.nomorTps)
      );
      return {
        tpsId: tpsKey,
        nomorTps: tps.nomorTps,
        namaTempat: tps.namaTempat,
        dptTotal: tps.totalDpt || (tps.dptLaki || 0) + (tps.dptPerempuan || 0),
        suaraCalon: matched?.suaraCalon ? { ...matched.suaraCalon } : {},
        suaraTidakSah: Number(matched?.suaraTidakSah) || 0,
      };
    });
  }, [formData.tpsList, formData.pilkadesTpsVotes]);

  const handleUpdatePilkadesTpsVote = (
    tpsId: string,
    target: { type: 'calon'; calonId: string } | { type: 'tidakSah' },
    rawValue: string
  ) => {
    const val = Math.max(0, parseInt(rawValue, 10) || 0);
    const nextVotes: PilkadesTpsVoteItem[] = syncedPilkadesTpsVotes.map((row) => {
      if (row.tpsId !== tpsId) return row;
      if (target.type === 'tidakSah') {
        return { ...row, suaraTidakSah: val };
      }
      return {
        ...row,
        suaraCalon: {
          ...row.suaraCalon,
          [target.calonId]: val,
        },
      };
    });

    // Hitung ulang total suara sah, tidak sah, suara masuk, partisipasi, & perolehan tiap calon
    let totalSah = 0;
    let totalTidakSah = 0;
    const perCalonTotals: Record<string, number> = {};

    for (const row of nextVotes) {
      totalTidakSah += Number(row.suaraTidakSah) || 0;
      for (const calon of formData.rekapitulasiList || []) {
        const cid = calon.id;
        const v = Number(row.suaraCalon[cid]) || 0;
        perCalonTotals[cid] = (perCalonTotals[cid] || 0) + v;
        totalSah += v;
      }
    }

    const totalSuaraMasuk = totalSah + totalTidakSah;
    const totalDpt =
      Number(formData.totalDpt) > 0
        ? Number(formData.totalDpt)
        : (formData.tpsList || []).reduce((acc, t) => acc + (t.totalDpt || 0), 0);
    const tingkatPartisipasi =
      totalDpt > 0 ? Number(((totalSuaraMasuk / totalDpt) * 100).toFixed(1)) : 0;

    // Cari pemenang otomatis jika ada suara sah > 0 dan ada pemimpin tunggal
    const voteValues = Object.values(perCalonTotals);
    const maxVote = voteValues.length > 0 ? Math.max(...voteValues) : 0;
    const leadersCount = maxVote > 0 ? voteValues.filter((v) => v === maxVote).length : 0;

    const nextRekap = (formData.rekapitulasiList || []).map((calon) => {
      const votes = perCalonTotals[calon.id] || 0;
      const pct = totalSah > 0 ? Number(((votes / totalSah) * 100).toFixed(1)) : 0;
      return {
        ...calon,
        perolehanSuara: votes,
        persentase: pct,
        isPemenang: leadersCount === 1 ? votes === maxVote : calon.isPemenang,
      };
    });

    setFormData((prev) => ({
      ...prev,
      pilkadesTpsVotes: nextVotes,
      rekapitulasiList: nextRekap,
      totalSuaraSah: totalSah,
      totalSuaraTidakSah: totalTidakSah,
      totalSuaraMasuk,
      tingkatPartisipasi,
    }));
  };

  const handleSavePilkadesTpsVotes = async () => {
    const nextForm: PemiluPilkadaConfig = {
      ...formData,
      pilkadesTpsVotes: syncedPilkadesTpsVotes,
    };
    setFormData(nextForm);
    await handleSaveDoc(nextForm);
  };

  // ─── CRUD PENYELENGGARA ───
  const openAddPenyelenggara = (defaultKategori?: PenyelenggaraItem['kategori']) => {
    setEditingPenyelenggaraIndex(null);
    setPenyelenggaraInput({
      id: `penyelenggara-${Date.now()}`,
      nama: '',
      desa: 'PANGAWAREN',
      jenisKelamin: 'L',
      agama: 'ISLAM',
      jabatan: '',
      kategori: defaultKategori || (activeTab === 'pilkades' ? 'panitia' : 'pps'),
      kontak: ''
    });
    setIsPenyelenggaraModalOpen(true);
  };

  const handleLoadOfficialPps = async () => {
    const newForm = { ...formData, penyelenggaraList: PENYELENGGARA_PPS_PANGAWAREN };
    setFormData(newForm);
    await handleSaveDoc(newForm);
    toast({
      title: 'Susunan PPS Resmi Berhasil Dimuat',
      description: '6 personel PPS dan Sekretariat Desa Pangawaren telah diperbarui dan disimpan.'
    });
  };

  const openEditPenyelenggara = (index: number) => {
    setEditingPenyelenggaraIndex(index);
    setPenyelenggaraInput({ ...formData.penyelenggaraList[index] });
    setIsPenyelenggaraModalOpen(true);
  };

  const handleSavePenyelenggaraModal = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = [...(formData.penyelenggaraList || [])];
    if (editingPenyelenggaraIndex !== null) {
      updated[editingPenyelenggaraIndex] = penyelenggaraInput;
    } else {
      updated.push(penyelenggaraInput);
    }
    const newForm = { ...formData, penyelenggaraList: updated };
    setFormData(newForm);
    setIsPenyelenggaraModalOpen(false);
    handleSaveDoc(newForm);
  };

  const handleDeletePenyelenggara = (index: number) => {
    if (!confirm('Yakin ingin menghapus personel ini?')) return;
    const updated = formData.penyelenggaraList.filter((_, i) => i !== index);
    const newForm = { ...formData, penyelenggaraList: updated };
    setFormData(newForm);
    handleSaveDoc(newForm);
  };

  return (
    <div className="w-full max-w-full space-y-3.5 sm:space-y-5 min-w-0 pb-14">
      {/* ─── HEADER HALAMAN ADMIN (RINGKAS & MOBILE-FRIENDLY) ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-3.5 sm:pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Link href="/admin/pelayanan">
              <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-[11px] text-slate-600 hover:text-slate-900">
                <ArrowLeft className="h-3 w-3" />
                Kembali
              </Button>
            </Link>
            <span className="text-slate-300 text-xs">/</span>
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded">
              Data &amp; Informasi Web
            </span>
          </div>
          <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Vote className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-700 shrink-0" />
            <span className="truncate">Manajemen Pemilu &amp; Pilkades</span>
          </h1>
          <p className="hidden sm:block text-xs text-slate-500">
            Kelola DPT, sebaran TPS, demografi, perolehan suara per TPS, dan penyelenggara desa.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearAllData}
            disabled={isSeeding}
            className="h-8 sm:h-9 gap-1 text-[11px] sm:text-xs font-bold border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5"
          >
            {isSeeding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5 text-rose-600 shrink-0" />}
            <span className="truncate">Bersihkan</span>
          </Button>

          <Link
            href={`/pemilu-pilkada?tab=${activeTab}&tahun=${selectedYear}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto"
          >
            <Button variant="outline" size="sm" className="w-full h-8 sm:h-9 gap-1 text-[11px] sm:text-xs font-bold border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs px-2.5">
              <Eye className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Lihat Publik</span>
              <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" />
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── KONTROL TAB, TAHUN & NAVIGASI BAGIAN (SATU LAYAR TANPA GESER & TANPA SCROLL PANJANG) ─── */}
      <div className="bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3">
          {/* Tab Buttons — 3 Kolom Seimbang di Mobile (Tanpa Geser Kanan) */}
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 w-full md:w-auto">
            <Button
              type="button"
              onClick={() => handleTabChange('pemilu')}
              className={cn(
                'h-8 sm:h-9 px-2 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wide transition-all gap-1 sm:gap-1.5 min-w-0',
                activeTab === 'pemilu'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              )}
            >
              <Vote className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">1. Pemilu</span>
            </Button>
            <Button
              type="button"
              onClick={() => handleTabChange('pilkada')}
              className={cn(
                'h-8 sm:h-9 px-2 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wide transition-all gap-1 sm:gap-1.5 min-w-0',
                activeTab === 'pilkada'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              )}
            >
              <Landmark className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">2. Pilkada</span>
            </Button>
            <Button
              type="button"
              onClick={() => handleTabChange('pilkades')}
              className={cn(
                'h-8 sm:h-9 px-2 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wide transition-all gap-1 sm:gap-1.5 min-w-0',
                activeTab === 'pilkades'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              )}
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">3. Pilkades</span>
            </Button>
          </div>

          {/* Year Selector (Custom Popover dengan Tambah/Hapus Tahun Tersinkronisasi) */}
          <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full md:w-auto">
            <Label className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-emerald-700" />
              <span>Pilih Tahun:</span>
            </Label>
            <CustomYearPicker
              mode="admin"
              category={activeTab}
              selectedYear={selectedYear}
              years={availableYears}
              onSelectYear={handleSelectYear}
              onAddYear={handleAddYear}
              onRemoveYear={handleRemoveYear}
              isUpdating={isUpdatingYears}
            />
          </div>
        </div>

        {/* Sub-Menu 5 Bagian Ringkas (Tampil 1 Bagian Per Layar — Nol Scroll Panjang) */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-white/10 grid grid-cols-5 gap-1 sm:gap-2">
          {[
            { id: 'info' as const, label: 'Info', icon: BarChart3, count: null },
            { id: 'demografi' as const, label: 'Demografi', icon: Users, count: null },
            { id: 'tps' as const, label: 'TPS', icon: MapPin, count: formData.tpsList?.length || 0 },
            { id: 'suara' as const, label: 'Suara', icon: Award, count: formData.rekapitulasiList?.length || 0 },
            {
              id: 'penyelenggara' as const,
              label: activeTab === 'pilkades' ? 'Panitia' : 'PPS',
              icon: HeartHandshake,
              count: formData.penyelenggaraList?.length || 0,
            },
          ].map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={cn(
                  'flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-1.5 sm:py-2 px-1 sm:px-3 rounded-xl text-[10px] sm:text-xs font-bold transition-all border min-w-0',
                  isActive
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-500 shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-100'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{sec.label}</span>
                {sec.count !== null && (
                  <span
                    className={cn(
                      'hidden sm:inline-flex items-center justify-center px-1.5 py-0.2 rounded-full text-[10px] font-mono',
                      isActive ? 'bg-emerald-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    )}
                  >
                    {sec.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── FORM 1: INFORMASI UMUM & STATISTIK PEMILIH ─── */}
      {activeSection === 'info' && (
      <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
        <CardHeader className="p-3.5 sm:p-5 pb-2.5 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-700 shrink-0" />
            <span className="leading-snug">
              {activeTab === 'pilkades'
                ? `Info & Statistik Pilkades (${selectedYear})`
                : `Info & Statistik (${activeTab.toUpperCase()} ${selectedYear})`}
            </span>
          </CardTitle>
          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={handleAutoCalculateStats}
              className="border-slate-300 text-slate-700 dark:text-slate-200 rounded-xl h-8 sm:h-9 px-2.5 sm:px-3 gap-1 text-[11px] sm:text-xs font-bold"
            >
              <Calculator className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">Hitung Auto</span>
            </Button>
            <Button
              type="button"
              onClick={() => handleSaveDoc()}
              disabled={isSaving}
              className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-8 sm:h-9 px-3 sm:px-4 gap-1 text-[11px] sm:text-xs font-bold"
            >
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">Simpan</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {activeTab === 'pilkades' ? 'Nama Agenda Pilkades' : 'Nama Kegiatan / Agenda'}
              </Label>
              <Input
                value={formData.namaKegiatan || ''}
                onChange={e => setFormData({ ...formData, namaKegiatan: e.target.value })}
                placeholder={
                  activeTab === 'pilkades'
                    ? `Contoh: Pemilihan Kepala Desa (Pilkades) Pangawaren ${selectedYear}`
                    : 'Contoh: Pemilihan Umum (Pemilu) Presiden & Legislatif 2024'
                }
                className="rounded-xl text-xs h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Tanggal Pemungutan Suara</Label>
              <Input
                value={formData.tanggalPelaksanaan || ''}
                onChange={e => setFormData({ ...formData, tanggalPelaksanaan: e.target.value })}
                placeholder={activeTab === 'pilkades' ? `Contoh: 12 Oktober ${selectedYear}` : 'Contoh: 14 Februari 2024'}
                className="rounded-xl text-xs h-10"
              />
            </div>
          </div>

          {activeTab === 'pilkades' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Status Pelaksanaan Pilkades</Label>
                <Select
                  value={formData.statusPelaksanaan || 'Selesai / Ditetapkan'}
                  onValueChange={(val) => setFormData({ ...formData, statusPelaksanaan: val })}
                >
                  <SelectTrigger className="rounded-xl text-xs h-10">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Akan Datang" className="text-xs font-bold">Akan Datang</SelectItem>
                    <SelectItem value="Tahap Pelaksanaan" className="text-xs font-bold">Tahap Pelaksanaan</SelectItem>
                    <SelectItem value="Selesai / Ditetapkan" className="text-xs font-bold">Selesai / Ditetapkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Periode Masa Jabatan Kades</Label>
                <Input
                  value={formData.periodeJabatan || ''}
                  onChange={e => setFormData({ ...formData, periodeJabatan: e.target.value })}
                  placeholder={`Contoh: ${selectedYear} - ${selectedYear + 8}`}
                  className="rounded-xl text-xs h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">No. Berita Acara / SK Penetapan (Opsional)</Label>
                <Input
                  value={formData.nomorSkPenetapan || ''}
                  onChange={e => setFormData({ ...formData, nomorSkPenetapan: e.target.value })}
                  placeholder="Contoh: BA No. 141/05/P2KD/2025"
                  className="rounded-xl text-xs h-10"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-200">Deskripsi / Catatan Resmi</Label>
            <Textarea
              rows={2}
              value={formData.deskripsi || ''}
              onChange={e => setFormData({ ...formData, deskripsi: e.target.value })}
              placeholder={
                activeTab === 'pilkades'
                  ? 'Deskripsi ringkas penyelenggaraan Pilkades Desa Pangawaren, penetapan DPT, dan hasil pleno...'
                  : 'Deskripsi ringkas mengenai penyelenggaraan...'
              }
              className="rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Total DPT (Jiwa)</Label>
              <Input
                type="number"
                value={formData.totalDpt || 0}
                onChange={e => setFormData({ ...formData, totalDpt: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-sky-800">DPT Laki-laki</Label>
              <Input
                type="number"
                value={formData.dptLaki || 0}
                onChange={e => setFormData({ ...formData, dptLaki: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-rose-800">DPT Perempuan</Label>
              <Input
                type="number"
                value={formData.dptPerempuan || 0}
                onChange={e => setFormData({ ...formData, dptPerempuan: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-amber-800">Jumlah Lokasi TPS</Label>
              <Input
                type="number"
                value={formData.jumlahTps || 0}
                onChange={e => setFormData({ ...formData, jumlahTps: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="space-y-1.5 p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <Label className="text-[11px] font-bold text-emerald-900">Partisipasi Pemilih (%)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.tingkatPartisipasi || 0}
                onChange={e => setFormData({ ...formData, tingkatPartisipasi: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white"
              />
            </div>
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Total Suara Masuk</Label>
              <Input
                type="number"
                value={formData.totalSuaraMasuk || 0}
                onChange={e => setFormData({ ...formData, totalSuaraMasuk: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-emerald-800">Suara Sah</Label>
              <Input
                type="number"
                value={formData.totalSuaraSah || 0}
                onChange={e => setFormData({ ...formData, totalSuaraSah: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10">
              <Label className="text-[11px] font-bold text-rose-800">Suara Tidak Sah</Label>
              <Input
                type="number"
                value={formData.totalSuaraTidakSah || 0}
                onChange={e => setFormData({ ...formData, totalSuaraTidakSah: Number(e.target.value) })}
                className="font-mono font-bold text-xs h-9 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* ─── FORM 2: DEMOGRAFI PEMILIH (GENERASI & DISABILITAS) ─── */}
      {activeSection === 'demografi' && (
      <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
        <CardHeader className="p-3.5 sm:p-5 pb-2.5 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-700 shrink-0" />
            <span>Demografi Pemilih (Usia &amp; Disabilitas)</span>
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            {((formData.demografiGenerasi || []).length === 0 || (formData.demografiDisabilitas || []).length === 0) && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    demografiGenerasi:
                      prev.demografiGenerasi && prev.demografiGenerasi.length > 0
                        ? prev.demografiGenerasi
                        : createDefaultDemografiGenerasi(),
                    demografiDisabilitas:
                      prev.demografiDisabilitas && prev.demografiDisabilitas.length > 0
                        ? prev.demografiDisabilitas
                        : createDefaultDemografiDisabilitas(),
                  }))
                }
                className="border-emerald-600 text-emerald-700 rounded-xl h-8 sm:h-9 px-2.5 sm:px-3 gap-1 text-[11px] sm:text-xs font-bold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Muat Template</span>
              </Button>
            )}
            <Button
              type="button"
              onClick={() => handleSaveDoc()}
              disabled={isSaving}
              className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-8 sm:h-9 px-3 gap-1 text-[11px] sm:text-xs font-bold"
            >
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>Simpan Demografi</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-5 space-y-4">
          {/* Sub 1: Generasi Usia */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              A. Klasifikasi Usia / Generasi:
            </h4>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {(formData.demografiGenerasi || []).map((gen, idx) => (
                <div key={idx} className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: gen.color || '#059669' }} />
                    <span className="font-bold text-[11px] sm:text-xs text-slate-900 dark:text-white truncate">{gen.nama}</span>
                  </div>
                  <div className="text-[9.5px] text-slate-500 font-mono truncate">{gen.rentangUsia}</div>
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                    <div>
                      <Label className="text-[9.5px] text-slate-500">Jiwa</Label>
                      <Input
                        type="number"
                        value={gen.jumlah || 0}
                        onChange={e => {
                          const updated = [...formData.demografiGenerasi];
                          updated[idx] = { ...updated[idx], jumlah: Number(e.target.value) };
                          setFormData({ ...formData, demografiGenerasi: updated });
                        }}
                        className="font-mono text-xs h-7 sm:h-8 px-2 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <Label className="text-[9.5px] text-slate-500">%</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={gen.persen || 0}
                        onChange={e => {
                          const updated = [...formData.demografiGenerasi];
                          updated[idx] = { ...updated[idx], persen: Number(e.target.value) };
                          setFormData({ ...formData, demografiGenerasi: updated });
                        }}
                        className="font-mono text-xs h-7 sm:h-8 px-2 bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sub 2: Pemilih Disabilitas */}
          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/10">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              B. Pemilih Disabilitas:
            </h4>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {(formData.demografiDisabilitas || []).map((dis, idx) => (
                <div key={idx} className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dis.color || '#0284c7' }} />
                    <span className="font-bold text-[11px] sm:text-xs text-slate-900 dark:text-white line-clamp-1">{dis.jenis}</span>
                  </div>
                  <div>
                    <Label className="text-[9.5px] text-slate-500">Pemilih</Label>
                    <Input
                      type="number"
                      value={dis.jumlah || 0}
                      onChange={e => {
                        const updated = [...formData.demografiDisabilitas];
                        updated[idx] = { ...updated[idx], jumlah: Number(e.target.value) };
                        setFormData({ ...formData, demografiDisabilitas: updated });
                      }}
                      className="font-mono text-xs h-7 sm:h-8 px-2 bg-white dark:bg-slate-900 mt-0.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* ─── FORM 3: KELOLA SEBARAN TPS & WILAYAH CAKUPAN ─── */}
      {activeSection === 'tps' && (
      <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
        <CardHeader className="p-3.5 sm:p-5 pb-2.5 border-b border-slate-100 dark:border-white/5 flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
            <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
            <span className="truncate">Sebaran TPS ({formData.tpsList?.length || 0} Titik)</span>
          </CardTitle>
          <Button
            type="button"
            onClick={openAddTps}
            className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-8 sm:h-9 px-2.5 sm:px-3 gap-1 text-[11px] sm:text-xs font-bold shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah TPS</span>
          </Button>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-5">
          {/* Tampilan Mobile: Kartu Ringkas Tanpa Geser Kanan */}
          <div className="md:hidden space-y-2">
            {(formData.tpsList || []).length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                Belum ada titik TPS terdaftar. Klik <strong>Tambah TPS</strong>.
              </div>
            ) : (
              (formData.tpsList || []).map((tps, idx) => (
                <div
                  key={tps.id || idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-mono font-bold text-[11px] shrink-0">
                        {tps.nomorTps}
                      </span>
                      <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {tps.namaTempat}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEditTps(idx)} className="h-7 w-7 text-slate-600">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteTps(idx)} className="h-7 w-7 text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{tps.cakupanWilayah}</p>
                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80 dark:border-white/10 text-[11px] font-mono">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sky-800 font-bold">L: {tps.dptLaki}</span>
                      <span className="text-rose-800 font-bold">P: {tps.dptPerempuan}</span>
                    </div>
                    <span className="font-black text-slate-900 dark:text-white">Total: {tps.totalDpt}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Tampilan Desktop: Tabel Rapi */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 font-bold uppercase text-[11px] text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="py-2.5 px-3 text-center w-24">Nomor TPS</th>
                  <th className="py-2.5 px-3">Nama Tempat TPS</th>
                  <th className="py-2.5 px-3">Cakupan Wilayah (Dusun / RT / RW)</th>
                  <th className="py-2.5 px-3 text-right">DPT (L)</th>
                  <th className="py-2.5 px-3 text-right">DPT (P)</th>
                  <th className="py-2.5 px-3 text-right">Total DPT</th>
                  <th className="py-2.5 px-3 text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {(formData.tpsList || []).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                      Belum ada titik TPS terdaftar. Klik <strong>Tambah TPS</strong> untuk menambahkan lokasi pemungutan suara.
                    </td>
                  </tr>
                ) : (formData.tpsList || []).map((tps, idx) => (
                  <tr key={tps.id || idx} className="hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="py-2 px-3 text-center font-mono font-bold text-emerald-800">{tps.nomorTps}</td>
                    <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{tps.namaTempat}</td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{tps.cakupanWilayah}</td>
                    <td className="py-2 px-3 text-right font-mono text-sky-800">{tps.dptLaki}</td>
                    <td className="py-2 px-3 text-right font-mono text-rose-800">{tps.dptPerempuan}</td>
                    <td className="py-2 px-3 text-right font-mono font-black text-slate-900 dark:text-white">{tps.totalDpt}</td>
                    <td className="py-2 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditTps(idx)}
                          className="h-7 w-7 text-slate-600 hover:text-emerald-700"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTps(idx)}
                          className="h-7 w-7 text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      )}

      {/* ─── FORM 4: REKAPITULASI SUARA TINGKAT DESA ─── */}
      {activeSection === 'suara' && (
      <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
        <CardHeader className="p-3.5 sm:p-5 pb-2.5 border-b border-slate-100 dark:border-white/5 flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
            <Award className="h-4 w-4 text-emerald-700 shrink-0" />
            <span className="truncate">
              {activeTab === 'pilkades'
                ? 'Calon Kades & Suara Per TPS'
                : 'Rekapitulasi Hasil Suara'}
            </span>
          </CardTitle>
          <Button
            type="button"
            onClick={openAddRekap}
            className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-8 sm:h-9 px-2.5 sm:px-3 gap-1 text-[11px] sm:text-xs font-bold shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{activeTab === 'pilkades' ? 'Tambah Calon' : 'Tambah Paslon'}</span>
          </Button>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-5">
          {(formData.rekapitulasiList || []).length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-white/15 text-center text-xs text-slate-500">
              {activeTab === 'pilkades'
                ? 'Belum ada data Calon Kepala Desa. Klik "Tambah Calon Kepala Desa" untuk menginput nomor urut, nama calon, visi misi, dan perolehan suara.'
                : 'Belum ada data perolehan suara paslon/kandidat.'}
            </div>
          ) : (
            <div className={cn('grid grid-cols-1 gap-3.5', activeTab === 'pilkades' ? 'md:grid-cols-2' : 'md:grid-cols-3')}>
              {(formData.rekapitulasiList || []).map((rekap, idx) => (
                <div
                  key={rekap.id || idx}
                  className={cn(
                    'p-4 rounded-xl border relative space-y-2.5',
                    rekap.isPemenang ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-white/10'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-black text-xs">
                        0{rekap.nomorUrut}
                      </span>
                      {rekap.isPemenang && (
                        <Badge className="bg-amber-400 text-slate-950 hover:bg-amber-400 text-[10px] font-bold uppercase">
                          {activeTab === 'pilkades' ? 'Calon Terpilih' : 'Suara Terbanyak'}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditRekap(idx)} className="h-7 w-7 text-slate-600">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteRekap(idx)} className="h-7 w-7 text-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    {activeTab === 'pilkades' && (
                      <div className="w-14 h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-slate-200/70 dark:bg-slate-700/60 shrink-0 flex items-center justify-center">
                        {rekap.fotoUrl ? (
                          <img
                            src={rekap.fotoUrl}
                            alt={rekap.namaKandidat}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <Users className="h-6 w-6 text-slate-400" />
                        )}
                      </div>
                    )}
                    <div className="space-y-1 min-w-0 flex-1">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{rekap.namaKandidat}</h4>
                      {activeTab !== 'pilkades' && rekap.namaWakil && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">Wakil: {rekap.namaWakil}</p>
                      )}
                      {activeTab === 'pilkades' && (rekap.asalWilayah || rekap.pendidikan) && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          {[rekap.asalWilayah, rekap.pendidikan].filter(Boolean).join(' • ')}
                        </p>
                      )}
                      {rekap.keterangan && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic line-clamp-2">
                          {stripHtmlToPlainText(rekap.keterangan)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex justify-between items-baseline text-xs font-mono">
                    <span className="font-bold text-slate-900 dark:text-white">{rekap.perolehanSuara} Suara</span>
                    <span className="font-bold text-emerald-800 dark:text-emerald-400">{rekap.persentase}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ─── PANEL INPUT PEROLEHAN SUARA PER TPS KHUSUS PILKADES (DI LUAR MODAL) ─── */}
          {activeTab === 'pilkades' && (
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TableIcon className="h-4 w-4 text-emerald-700" />
                    <span>Input Perolehan Suara Per TPS (Sinkron Tabel Sebaran TPS)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Masukkan jumlah suara tiap calon &amp; suara tidak sah pada masing-masing TPS. Total suara desa, persentase, dan statistik otomatis dihitung.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={handleSavePilkadesTpsVotes}
                  disabled={isSaving || syncedPilkadesTpsVotes.length === 0 || sortedPilkadesCandidates.length === 0}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-9 px-4 gap-1.5 text-xs font-bold shrink-0"
                >
                  {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  <span>Simpan Perolehan Suara Per TPS</span>
                </Button>
              </div>

              {syncedPilkadesTpsVotes.length === 0 || sortedPilkadesCandidates.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 dark:bg-amber-950/20 text-center text-xs text-amber-900 dark:text-amber-200">
                  {syncedPilkadesTpsVotes.length === 0
                    ? 'Silakan tambahkan TPS terlebih dahulu pada Form 3 (Tabel Sebaran TPS) agar baris input per TPS muncul otomatis di sini.'
                    : 'Silakan tambahkan minimal 1 Calon Kepala Desa di atas agar kolom input suara per TPS muncul.'}
                </div>
              ) : (
                <>
                  {/* Tampilan Mobile: Kartu Input Per TPS — Pas 1 Layar Tanpa Geser Kanan */}
                  <div className="md:hidden space-y-2.5">
                    {/* Ringkasan Total Desa Ringkas */}
                    <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-amber-300 uppercase">Total Desa ({syncedPilkadesTpsVotes.length} TPS)</span>
                        <span className="font-mono text-emerald-300">
                          Hadir: {formData.totalSuaraMasuk || 0} ({formData.tingkatPartisipasi || 0}%)
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                        {sortedPilkadesCandidates.map((calon, cIdx) => {
                          const sumCalon = syncedPilkadesTpsVotes.reduce(
                            (acc, r) => acc + (Number(r.suaraCalon[calon.id]) || 0),
                            0
                          );
                          return (
                            <div key={calon.id} className="px-2 py-1 rounded-lg bg-white/10 flex items-center justify-between gap-1">
                              <span className="truncate text-[10px]">
                                {String(calon.nomorUrut || cIdx + 1).padStart(2, '0')}. {calon.namaKandidat}
                              </span>
                              <span className="font-bold text-emerald-300 shrink-0">{sumCalon}</span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 pt-1 border-t border-white/10">
                        <span>Sah: <strong className="text-white">{formData.totalSuaraSah || 0}</strong></span>
                        <span>Tidak Sah: <strong className="text-rose-300">{formData.totalSuaraTidakSah || 0}</strong></span>
                      </div>
                    </div>

                    {/* Daftar Kartu Input Per TPS */}
                    {syncedPilkadesTpsVotes.map((row) => {
                      const rowSah = sortedPilkadesCandidates.reduce(
                        (acc, c) => acc + (Number(row.suaraCalon[c.id]) || 0),
                        0
                      );
                      const rowHadir = rowSah + (Number(row.suaraTidakSah) || 0);
                      const rowPct =
                        (row.dptTotal || 0) > 0
                          ? ((rowHadir / (row.dptTotal || 1)) * 100).toFixed(1)
                          : '0.0';
                      return (
                        <div
                          key={row.tpsId}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono font-bold text-xs text-emerald-800 dark:text-emerald-400">
                                {row.nomorTps}
                              </span>
                              {row.namaTempat && (
                                <span className="text-[10.5px] text-slate-500 ml-1.5 truncate">
                                  • {row.namaTempat}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 shrink-0">
                              DPT {row.dptTotal || 0}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            {sortedPilkadesCandidates.map((calon, cIdx) => (
                              <div key={calon.id} className="space-y-0.5">
                                <Label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block truncate">
                                  {String(calon.nomorUrut || cIdx + 1).padStart(2, '0')}. {calon.namaKandidat}
                                </Label>
                                <Input
                                  type="number"
                                  inputMode="numeric"
                                  min={0}
                                  value={row.suaraCalon[calon.id] ?? 0}
                                  onChange={(e) =>
                                    handleUpdatePilkadesTpsVote(
                                      row.tpsId,
                                      { type: 'calon', calonId: calon.id },
                                      e.target.value
                                    )
                                  }
                                  className="h-8 text-center font-mono font-bold text-xs rounded-lg bg-white dark:bg-slate-900"
                                />
                              </div>
                            ))}
                            <div className="space-y-0.5">
                              <Label className="text-[10px] font-bold text-rose-800 block">Tidak Sah</Label>
                              <Input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                value={row.suaraTidakSah ?? 0}
                                onChange={(e) =>
                                  handleUpdatePilkadesTpsVote(
                                    row.tpsId,
                                    { type: 'tidakSah' },
                                    e.target.value
                                  )
                                }
                                className="h-8 text-center font-mono font-bold text-xs rounded-lg bg-rose-50/50 border-rose-200"
                              />
                            </div>
                            <div className="flex flex-col justify-end">
                              <div className="h-8 px-2 rounded-lg bg-slate-200/70 dark:bg-slate-700/60 flex items-center justify-between text-[10px] font-mono">
                                <span className="text-slate-600 dark:text-slate-300">Sah: <strong>{rowSah}</strong></span>
                                <span className="font-bold text-emerald-800 dark:text-emerald-300">{rowPct}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Tampilan Desktop: Tabel Matriks Lengkap */}
                  <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-100 dark:bg-slate-800 font-bold uppercase text-[10.5px] text-slate-700 dark:text-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 min-w-[115px] border-r border-slate-200 dark:border-white/10">TPS</th>
                        <th className="py-2.5 px-3 text-right w-20 border-r border-slate-200 dark:border-white/10">DPT</th>
                        {sortedPilkadesCandidates.map((calon, cIdx) => (
                          <th
                            key={calon.id}
                            className="py-2.5 px-3 text-center min-w-[130px] border-r border-slate-200 dark:border-white/10 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300"
                          >
                            <div className="font-mono text-[10px] opacity-80">
                              No. {String(calon.nomorUrut || cIdx + 1).padStart(2, '0')}
                            </div>
                            <div className="truncate max-w-[140px] mx-auto">{calon.namaKandidat}</div>
                          </th>
                        ))}
                        <th className="py-2.5 px-3 text-center min-w-[105px] border-r border-slate-200 dark:border-white/10 bg-rose-50/70 dark:bg-rose-950/30 text-rose-900 dark:text-rose-300">
                          Tidak Sah
                        </th>
                        <th className="py-2.5 px-3 text-right min-w-[90px] border-r border-slate-200 dark:border-white/10">
                          Suara Sah
                        </th>
                        <th className="py-2.5 px-3 text-right min-w-[100px]">
                          Hadir (%)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                      {syncedPilkadesTpsVotes.map((row) => {
                        const rowSah = sortedPilkadesCandidates.reduce(
                          (acc, c) => acc + (Number(row.suaraCalon[c.id]) || 0),
                          0
                        );
                        const rowHadir = rowSah + (Number(row.suaraTidakSah) || 0);
                        const rowPct =
                          (row.dptTotal || 0) > 0
                            ? ((rowHadir / (row.dptTotal || 1)) * 100).toFixed(1)
                            : '0.0';
                        return (
                          <tr key={row.tpsId} className="hover:bg-slate-50/80 dark:hover:bg-white/5">
                            <td className="py-2 px-3 border-r border-slate-200 dark:border-white/10">
                              <div className="font-mono font-bold text-emerald-800 dark:text-emerald-400">
                                {row.nomorTps}
                              </div>
                              {row.namaTempat && (
                                <div className="text-[10px] text-slate-500 truncate max-w-[160px]">
                                  {row.namaTempat}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-semibold text-slate-600 dark:text-slate-300 border-r border-slate-200 dark:border-white/10">
                              {row.dptTotal || 0}
                            </td>
                            {sortedPilkadesCandidates.map((calon) => (
                              <td
                                key={calon.id}
                                className="py-1.5 px-2 border-r border-slate-200 dark:border-white/10"
                              >
                                <Input
                                  type="number"
                                  min={0}
                                  value={row.suaraCalon[calon.id] ?? 0}
                                  onChange={(e) =>
                                    handleUpdatePilkadesTpsVote(
                                      row.tpsId,
                                      { type: 'calon', calonId: calon.id },
                                      e.target.value
                                    )
                                  }
                                  className="h-8 text-center font-mono font-bold text-xs rounded-lg bg-white dark:bg-slate-900"
                                />
                              </td>
                            ))}
                            <td className="py-1.5 px-2 border-r border-slate-200 dark:border-white/10">
                              <Input
                                type="number"
                                min={0}
                                value={row.suaraTidakSah ?? 0}
                                onChange={(e) =>
                                  handleUpdatePilkadesTpsVote(
                                    row.tpsId,
                                    { type: 'tidakSah' },
                                    e.target.value
                                  )
                                }
                                className="h-8 text-center font-mono font-bold text-xs rounded-lg bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50"
                              />
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white border-r border-slate-200 dark:border-white/10">
                              {rowSah}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-[11px]">
                              <span className="font-bold text-emerald-800 dark:text-emerald-400">{rowHadir}</span>
                              <span className="text-slate-500 ml-1">({rowPct}%)</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-900 text-white font-mono font-bold text-xs">
                      <tr>
                        <td className="py-2.5 px-3 uppercase font-sans text-amber-300 border-r border-slate-700">
                          Total Desa ({syncedPilkadesTpsVotes.length} TPS)
                        </td>
                        <td className="py-2.5 px-3 text-right border-r border-slate-700">
                          {syncedPilkadesTpsVotes.reduce((acc, r) => acc + (r.dptTotal || 0), 0)}
                        </td>
                        {sortedPilkadesCandidates.map((calon) => {
                          const sumCalon = syncedPilkadesTpsVotes.reduce(
                            (acc, r) => acc + (Number(r.suaraCalon[calon.id]) || 0),
                            0
                          );
                          return (
                            <td key={calon.id} className="py-2.5 px-3 text-center text-emerald-300 border-r border-slate-700">
                              {sumCalon} ({calon.persentase || 0}%)
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-center text-rose-300 border-r border-slate-700">
                          {syncedPilkadesTpsVotes.reduce((acc, r) => acc + (Number(r.suaraTidakSah) || 0), 0)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-amber-300 border-r border-slate-700">
                          {formData.totalSuaraSah || 0}
                        </td>
                        <td className="py-2.5 px-3 text-right text-emerald-300">
                          {formData.totalSuaraMasuk || 0} ({formData.tingkatPartisipasi || 0}%)
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* ─── FORM 5: PENYELENGGARA TINGKAT DESA (TERMASUK PANITIA & PANWAS PILKADES) ─── */}
      {activeSection === 'penyelenggara' && (
      <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
        <CardHeader className="p-3.5 sm:p-5 pb-2.5 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HeartHandshake className="h-4 w-4 text-emerald-700 shrink-0" />
            <span>
              {activeTab === 'pilkades'
                ? 'Panitia Pilkades (P2KD) & Panwas'
                : 'Penyelenggara Tingkat Desa (PPS)'}
            </span>
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            {(activeTab === 'pemilu' || activeTab === 'pilkada') && (
              <Button
                type="button"
                variant="outline"
                onClick={handleLoadOfficialPps}
                className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl h-9 px-3 gap-1.5 text-xs font-bold"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                <span>Muat PPS Resmi (6 Orang)</span>
              </Button>
            )}
            {activeTab === 'pilkades' ? (
              <>
                <Button
                  type="button"
                  onClick={() => openAddPenyelenggara('panitia')}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-9 px-3 gap-1.5 text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Panitia Pilkades</span>
                </Button>
                <Button
                  type="button"
                  onClick={() => openAddPenyelenggara('panwas')}
                  className="bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl h-9 px-3 gap-1.5 text-xs font-bold"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Tambah Panwas Pilkades</span>
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={() => openAddPenyelenggara()}
                className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl h-9 px-3 gap-1.5 text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Personel</span>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 space-y-6">
          {activeTab === 'pilkades' ? (
            <>
              {/* Sub A: Daftar Panitia Pilkades (P2KD) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    <span>A. Daftar Panitia Pemilihan Kepala Desa (P2KD)</span>
                  </h4>
                  <Badge variant="outline" className="text-[10px] font-mono">
                    {(formData.penyelenggaraList || []).filter((p) => p.kategori !== 'panwas').length} Personel
                  </Badge>
                </div>
                {(formData.penyelenggaraList || []).filter((p) => p.kategori !== 'panwas').length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-white/15 text-center text-xs text-slate-500">
                    Belum ada personel Panitia Pilkades. Klik <strong>Tambah Panitia Pilkades</strong> untuk menambahkan.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    {(formData.penyelenggaraList || []).map((person, idx) => {
                      if (person.kategori === 'panwas') return null;
                      return (
                        <div key={person.id || idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="outline" className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300">
                                PANITIA PILKADES
                              </Badge>
                              {(person.jenisKelamin || person.agama) && (
                                <Badge variant="secondary" className="text-[9px] font-mono px-1.5 py-0.5">
                                  {person.jenisKelamin || '-'}{person.agama ? ` • ${person.agama}` : ''}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openEditPenyelenggara(idx)} className="h-7 w-7 text-slate-600">
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeletePenyelenggara(idx)} className="h-7 w-7 text-rose-600">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{person.nama}</h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">{person.jabatan}</p>
                          </div>
                          <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Desa: <strong className="text-slate-700 dark:text-slate-200">{person.desa || 'PANGAWAREN'}</strong></span>
                            {person.kontak && (
                              <a
                                href={`https://wa.me/${person.kontak.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1 font-mono"
                              >
                                <Phone className="h-3 w-3" />
                                <span>{person.kontak}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sub B: Daftar Panwas Pilkades (Panitia Pengawas) */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-400 flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>B. Daftar Panitia Pengawas Pilkades (Panwas Pilkades)</span>
                  </h4>
                  <Badge variant="outline" className="text-[10px] font-mono">
                    {(formData.penyelenggaraList || []).filter((p) => p.kategori === 'panwas').length} Personel
                  </Badge>
                </div>
                {(formData.penyelenggaraList || []).filter((p) => p.kategori === 'panwas').length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-950/10 text-center text-xs text-slate-500">
                    Belum ada personel Panwas Pilkades. Klik <strong>Tambah Panwas Pilkades</strong> untuk menambahkan daftar pengawas.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    {(formData.penyelenggaraList || []).map((person, idx) => {
                      if (person.kategori !== 'panwas') return null;
                      return (
                        <div key={person.id || idx} className="p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/40 space-y-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="outline" className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300">
                                PANWAS PILKADES
                              </Badge>
                              {(person.jenisKelamin || person.agama) && (
                                <Badge variant="secondary" className="text-[9px] font-mono px-1.5 py-0.5">
                                  {person.jenisKelamin || '-'}{person.agama ? ` • ${person.agama}` : ''}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openEditPenyelenggara(idx)} className="h-7 w-7 text-slate-600">
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeletePenyelenggara(idx)} className="h-7 w-7 text-rose-600">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{person.nama}</h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">{person.jabatan}</p>
                          </div>
                          <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800/40 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Desa: <strong className="text-slate-700 dark:text-slate-200">{person.desa || 'PANGAWAREN'}</strong></span>
                            {person.kontak && (
                              <a
                                href={`https://wa.me/${person.kontak.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-700 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 font-mono"
                              >
                                <Phone className="h-3 w-3" />
                                <span>{person.kontak}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {(formData.penyelenggaraList || []).map((person, idx) => (
                <div key={person.id || idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="outline" className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300">
                        {person.kategori === 'pps'
                          ? 'KOMISIONER PPS'
                          : person.kategori === 'sekretariat'
                            ? 'SEKRETARIAT PPS'
                            : person.kategori === 'panwas'
                              ? 'PANWAS PILKADES'
                              : 'PANITIA PILKADES'}
                      </Badge>
                      {(person.jenisKelamin || person.agama) && (
                        <Badge variant="secondary" className="text-[9px] font-mono px-1.5 py-0.5">
                          {person.jenisKelamin || '-'}{person.agama ? ` • ${person.agama}` : ''}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEditPenyelenggara(idx)} className="h-7 w-7 text-slate-600">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeletePenyelenggara(idx)} className="h-7 w-7 text-rose-600">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">{person.nama}</h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">{person.jabatan}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Desa: <strong className="text-slate-700 dark:text-slate-200">{person.desa || 'PANGAWAREN'}</strong></span>
                    {person.kontak && (
                      <a
                        href={`https://wa.me/${person.kontak.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1 font-mono"
                      >
                        <Phone className="h-3 w-3" />
                        <span>{person.kontak}</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* ─── MODAL ADD/EDIT TPS ─── */}
      <Dialog open={isTpsModalOpen} onOpenChange={setIsTpsModalOpen}>
        <DialogContent className="max-w-md rounded-2xl p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingTpsIndex !== null ? 'Edit Data TPS' : 'Tambah Titik TPS Baru'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Lengkapi nomor TPS, lokasi penempatan, dan cakupan wilayah DPT.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTpsModal} className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Nomor TPS</Label>
              <Input
                required
                placeholder="Contoh: TPS 001"
                value={tpsInput.nomorTps}
                onChange={e => setTpsInput({ ...tpsInput, nomorTps: e.target.value })}
                className="rounded-xl text-xs h-9"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Lokasi / Nama Tempat TPS</Label>
              <Input
                required
                placeholder="Contoh: Balai Dusun Pangawaren"
                value={tpsInput.namaTempat}
                onChange={e => setTpsInput({ ...tpsInput, namaTempat: e.target.value })}
                className="rounded-xl text-xs h-9"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Cakupan Wilayah (Dusun / RT / RW)</Label>
              <Input
                required
                placeholder={activeTab === 'pilkades' ? 'Contoh: Dusun Pangawaren (RW 01 & RW 02)' : 'Contoh: Dusun Pangawaren (RT 01, 02 / RW 01)'}
                value={tpsInput.cakupanWilayah}
                onChange={e => setTpsInput({ ...tpsInput, cakupanWilayah: e.target.value })}
                className="rounded-xl text-xs h-9"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-sky-800">Jumlah DPT (L)</Label>
                <Input
                  type="number"
                  required
                  value={tpsInput.dptLaki}
                  onChange={e => setTpsInput({ ...tpsInput, dptLaki: Number(e.target.value) })}
                  className="rounded-xl text-xs h-9 font-mono"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-rose-800">Jumlah DPT (P)</Label>
                <Input
                  type="number"
                  required
                  value={tpsInput.dptPerempuan}
                  onChange={e => setTpsInput({ ...tpsInput, dptPerempuan: Number(e.target.value) })}
                  className="rounded-xl text-xs h-9 font-mono"
                />
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 flex justify-between items-center text-xs font-bold">
              <span className="text-slate-600">Total DPT Otomatis:</span>
              <span className="font-mono text-emerald-900 text-sm">
                {(Number(tpsInput.dptLaki) || 0) + (Number(tpsInput.dptPerempuan) || 0)} Jiwa
              </span>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsTpsModalOpen(false)} className="rounded-xl h-9 text-xs">
                Batal
              </Button>
              <Button type="submit" className="bg-emerald-700 text-white rounded-xl h-9 text-xs font-bold">
                Simpan TPS
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── MODAL ADD/EDIT REKAPITULASI SUARA ─── */}
      <Dialog open={isRekapModalOpen} onOpenChange={setIsRekapModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {activeTab === 'pilkades'
                ? editingRekapIndex !== null ? 'Edit Data Calon Kepala Desa' : 'Tambah Calon Kepala Desa'
                : editingRekapIndex !== null ? 'Edit Paslon / Hasil Suara' : 'Tambah Paslon / Kontestan'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {activeTab === 'pilkades'
                ? 'Lengkapi nomor urut, nama calon kepala desa, dusun/pendidikan, visi misi, dan perolehan suara.'
                : 'Lengkapi nama kandidat, perolehan suara sah, dan persentase.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveRekapModal} className="space-y-3.5 pt-2">
            <div className="grid grid-cols-4 gap-3">
              <div className="space-y-1 col-span-1">
                <Label className="text-xs font-bold text-slate-700">No. Urut</Label>
                <Input
                  type="number"
                  required
                  value={rekapInput.nomorUrut}
                  onChange={e => setRekapInput({ ...rekapInput, nomorUrut: Number(e.target.value) })}
                  className="rounded-xl text-xs h-9 font-mono"
                />
              </div>
              <div className="space-y-1 col-span-3">
                <Label className="text-xs font-bold text-slate-700">
                  {activeTab === 'pilkades' ? 'Nama Calon Kepala Desa' : 'Nama Kandidat / Paslon'}
                </Label>
                <Input
                  required
                  placeholder={activeTab === 'pilkades' ? 'Contoh: H. Suwarno, S.Sos.' : 'Nama calon...'}
                  value={rekapInput.namaKandidat}
                  onChange={e => setRekapInput({ ...rekapInput, namaKandidat: e.target.value })}
                  className="rounded-xl text-xs h-9"
                />
              </div>
            </div>

            {activeTab === 'pilkades' ? (
              <>
                <div className="space-y-1.5">
                  <ImageUploader
                    label="Foto Calon Kepala Desa (Opsional)"
                    folder="pilkades-calon"
                    maxFiles={1}
                    initialUrls={rekapInput.fotoUrl ? [rekapInput.fotoUrl] : []}
                    onUrlsChange={(urls) =>
                      setRekapInput((prev) => ({ ...prev, fotoUrl: urls[0] || '' }))
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-slate-700">Dusun / Alamat Asal (Opsional)</Label>
                    <Input
                      placeholder="Contoh: Dusun Pangawaren"
                      value={rekapInput.asalWilayah || ''}
                      onChange={e => setRekapInput({ ...rekapInput, asalWilayah: e.target.value })}
                      className="rounded-xl text-xs h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-slate-700">Pendidikan / Pekerjaan</Label>
                    <Input
                      placeholder="Contoh: S1 / Wiraswasta"
                      value={rekapInput.pendidikan || ''}
                      onChange={e => setRekapInput({ ...rekapInput, pendidikan: e.target.value })}
                      className="rounded-xl text-xs h-9"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-700">Nama Wakil (Opsional)</Label>
                <Input
                  placeholder="Nama wakil jika ada..."
                  value={rekapInput.namaWakil || ''}
                  onChange={e => setRekapInput({ ...rekapInput, namaWakil: e.target.value })}
                  className="rounded-xl text-xs h-9"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">
                {activeTab === 'pilkades' ? 'Visi & Misi / Program Unggulan (Bold, Italic, Poin / Numbering)' : 'Keterangan / Koalisi / Visi'}
              </Label>
              {activeTab === 'pilkades' ? (
                <RichTextEditor
                  id="pilkades-visi-misi-editor"
                  value={rekapInput.keterangan || ''}
                  onChange={(html) => setRekapInput((prev) => ({ ...prev, keterangan: html }))}
                  placeholder="Tulis Visi dan Misi calon kepala desa... Gunakan toolbar di atas untuk Bold, Miring, Poin (Bullet), atau Daftar Bernomor (1, 2, 3)."
                  minHeightClass="min-h-[150px]"
                />
              ) : (
                <Textarea
                  rows={2}
                  placeholder="Contoh: Koalisi Indonesia Maju"
                  value={rekapInput.keterangan || ''}
                  onChange={e => setRekapInput({ ...rekapInput, keterangan: e.target.value })}
                  className="rounded-xl text-xs"
                />
              )}
            </div>

            {activeTab !== 'pilkades' ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-slate-700">Perolehan Suara</Label>
                  <Input
                    type="number"
                    required
                    value={rekapInput.perolehanSuara}
                    onChange={e => {
                      const votes = Number(e.target.value) || 0;
                      const sah = Number(formData.totalSuaraSah) || 0;
                      const autoPct = sah > 0 ? Number(((votes / sah) * 100).toFixed(1)) : rekapInput.persentase;
                      setRekapInput({ ...rekapInput, perolehanSuara: votes, persentase: autoPct });
                    }}
                    className="rounded-xl text-xs h-9 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-slate-700">Persentase (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    required
                    value={rekapInput.persentase}
                    onChange={e => setRekapInput({ ...rekapInput, persentase: Number(e.target.value) })}
                    className="rounded-xl text-xs h-9 font-mono"
                  />
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900">
                Perolehan suara &amp; persentase Calon Kepala Desa diinput langsung pada tabel <strong>Input Perolehan Suara Per TPS</strong> di luar modal ini.
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isPemenangCheck"
                checked={rekapInput.isPemenang || false}
                onChange={e => setRekapInput({ ...rekapInput, isPemenang: e.target.checked })}
                className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
              />
              <Label htmlFor="isPemenangCheck" className="text-xs font-bold text-slate-800 cursor-pointer">
                {activeTab === 'pilkades'
                  ? 'Tandai sebagai Calon Kepala Desa Terpilih (Suara Terbanyak)'
                  : 'Tandai sebagai Perolehan Suara Terbanyak (Pemenang)'}
              </Label>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsRekapModalOpen(false)} className="rounded-xl h-9 text-xs">
                Batal
              </Button>
              <Button type="submit" className="bg-emerald-700 text-white rounded-xl h-9 text-xs font-bold">
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── MODAL ADD/EDIT PENYELENGGARA ─── */}
      <Dialog open={isPenyelenggaraModalOpen} onOpenChange={setIsPenyelenggaraModalOpen}>
        <DialogContent className="max-w-md rounded-2xl p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingPenyelenggaraIndex !== null
                ? 'Edit Personel Penyelenggara / Pengawas'
                : activeTab === 'pilkades'
                  ? penyelenggaraInput.kategori === 'panwas'
                    ? 'Tambah Personel Panwas Pilkades'
                    : 'Tambah Personel Panitia Pilkades'
                  : 'Tambah Personel Penyelenggara'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {activeTab === 'pilkades'
                ? 'Kelola daftar personel Panitia Pemilihan Kepala Desa (P2KD) dan Panitia Pengawas (Panwas) Pilkades.'
                : 'Kelola daftar nama komisioner PPS, sekretariat, atau panitia pemilihan.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSavePenyelenggaraModal} className="space-y-3.5 pt-2">
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Nama Lengkap</Label>
              <Input
                required
                placeholder="Contoh: Ahmad Fauzi, S.Pd."
                value={penyelenggaraInput.nama}
                onChange={e => setPenyelenggaraInput({ ...penyelenggaraInput, nama: e.target.value })}
                className="rounded-xl text-xs h-9"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Jabatan / Divisi</Label>
              <Input
                required
                placeholder={
                  activeTab === 'pilkades'
                    ? penyelenggaraInput.kategori === 'panwas'
                      ? 'Contoh: Ketua Panwas Pilkades / Anggota Pengawas'
                      : 'Contoh: Ketua Panitia Pilkades / Sekretaris / Bendahara'
                    : 'Contoh: Ketua PPS / Divisi Teknis'
                }
                value={penyelenggaraInput.jabatan}
                onChange={e => setPenyelenggaraInput({ ...penyelenggaraInput, jabatan: e.target.value })}
                className="rounded-xl text-xs h-9"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Kategori Personel</Label>
              <Select
                value={penyelenggaraInput.kategori}
                onValueChange={(val: any) => setPenyelenggaraInput({ ...penyelenggaraInput, kategori: val })}
              >
                <SelectTrigger className="rounded-xl text-xs h-9">
                  <SelectValue placeholder="Pilih Kategori" />
                </SelectTrigger>
                <SelectContent>
                  {activeTab === 'pilkades' ? (
                    <>
                      <SelectItem value="panitia" className="text-xs font-bold">Panitia Pilkades (P2KD)</SelectItem>
                      <SelectItem value="panwas" className="text-xs font-bold">Panwas Pilkades (Pengawas)</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="pps" className="text-xs font-bold">Komisioner PPS</SelectItem>
                      <SelectItem value="sekretariat" className="text-xs font-bold">Sekretariat PPS</SelectItem>
                      <SelectItem value="panitia" className="text-xs font-bold">Panitia Pilkades (P2KD)</SelectItem>
                      <SelectItem value="panwas" className="text-xs font-bold">Panwas Pilkades (Pengawas)</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-700">Desa</Label>
                <Input
                  placeholder="PANGAWAREN"
                  value={penyelenggaraInput.desa || ''}
                  onChange={e => setPenyelenggaraInput({ ...penyelenggaraInput, desa: e.target.value })}
                  className="rounded-xl text-xs h-9 uppercase"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-700">Gender</Label>
                <Select
                  value={penyelenggaraInput.jenisKelamin || 'L'}
                  onValueChange={(val: any) => setPenyelenggaraInput({ ...penyelenggaraInput, jenisKelamin: val })}
                >
                  <SelectTrigger className="rounded-xl text-xs h-9">
                    <SelectValue placeholder="L/P" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L" className="text-xs font-bold">Laki-laki (L)</SelectItem>
                    <SelectItem value="P" className="text-xs font-bold">Perempuan (P)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-700">Agama</Label>
                <Input
                  placeholder="ISLAM"
                  value={penyelenggaraInput.agama || ''}
                  onChange={e => setPenyelenggaraInput({ ...penyelenggaraInput, agama: e.target.value })}
                  className="rounded-xl text-xs h-9 uppercase"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-700">Kontak / No. WhatsApp (Opsional)</Label>
              <Input
                placeholder="Contoh: 08xx-xxxx-xxxx"
                value={penyelenggaraInput.kontak || ''}
                onChange={e => setPenyelenggaraInput({ ...penyelenggaraInput, kontak: e.target.value })}
                className="rounded-xl text-xs h-9"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsPenyelenggaraModalOpen(false)} className="rounded-xl h-9 text-xs">
                Batal
              </Button>
              <Button type="submit" className="bg-emerald-700 text-white rounded-xl h-9 text-xs font-bold">
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
