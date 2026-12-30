'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Landmark,
  PlusCircle,
  Trash2,
  Edit,
  Loader2,
  ImageIcon,
  Compass,
  Settings2,
  Save,
  RotateCcw,
  ExternalLink,
  Eye,
  LayoutGrid,
} from 'lucide-react';
import { PotensiDesa } from '@/lib/types';
import { PotensiForm, POTENSI_CATEGORIES } from './_components/potensi-form';
import { AdminPotensiLandingTab } from './_components/admin-potensi-landing-tab';
import { stripHtmlToPlainText } from '@/lib/sanitize-rich-text';
import {
  DEFAULT_POTENSI_CONFIG,
  POTENSI_CATEGORY_IDS,
  POTENSI_CONFIG_DOC,
  PotensiCategoryId,
  PotensiDesaPageConfig,
  mergePotensiConfig,
} from '@/lib/potensi-desa-config';
import { cn } from '@/lib/utils';

function AdminPotensiDesaContent() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const initialTabParam = searchParams?.get('tab');
  const validTabs = ['daftar', 'pengaturan', 'landing'] as const;
  const [activeTab, setActiveTab] = useState<string>(
    initialTabParam && validTabs.includes(initialTabParam as any) ? initialTabParam : 'daftar'
  );

  useEffect(() => {
    if (initialTabParam && validTabs.includes(initialTabParam as any)) {
      setActiveTab(initialTabParam);
    }
  }, [initialTabParam]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPotensi, setEditingPotensi] = useState<PotensiDesa | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Fetch potentials ordered by newest (real-time)
  const potentialsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'potensiDesa'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: potentials, isLoading } = useCollection<PotensiDesa>(potentialsQuery, { realtime: true });

  // Fetch page settings (hero, tab labels & visibility, empty state)
  const configRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, POTENSI_CONFIG_DOC.collection, POTENSI_CONFIG_DOC.id);
  }, [firestore]);
  const { data: storedConfig } = useDoc<Partial<PotensiDesaPageConfig>>(configRef, { realtime: true });

  const [pageConfig, setPageConfig] = useState<PotensiDesaPageConfig>(DEFAULT_POTENSI_CONFIG);

  useEffect(() => {
    if (storedConfig) {
      setPageConfig(mergePotensiConfig(storedConfig));
    }
  }, [storedConfig]);

  const filteredPotentials = useMemo(() => {
    if (!potentials) return [];
    if (selectedCategoryFilter === 'all') return potentials;
    return potentials.filter((item) => item.category === selectedCategoryFilter);
  }, [potentials, selectedCategoryFilter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: potentials?.length || 0 };
    POTENSI_CATEGORIES.forEach((c) => {
      counts[c.id] = (potentials || []).filter((item) => item.category === c.id).length;
    });
    return counts;
  }, [potentials]);

  const handleEdit = (item: PotensiDesa) => {
    setEditingPotensi(item);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditingPotensi(null);
    setFormOpen(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!firestore) return;
    if (!window.confirm(`Apakah Anda yakin ingin menghapus data Potensi Desa "${title}"?`)) return;

    try {
      await deleteDoc(doc(firestore, 'potensiDesa', id));
      toast({
        title: 'Berhasil Dihapus',
        description: `Potensi Desa "${title}" berhasil dihapus dari sistem.`,
      });
    } catch (error: any) {
      toast({
        title: 'Gagal Menghapus',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !configRef) return;
    setIsSavingConfig(true);
    try {
      await setDoc(
        configRef,
        {
          ...pageConfig,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      toast({
        title: 'Pengaturan Tampilan Tersimpan',
        description: 'Header, nama tab kategori, dan pesan kosong di /potensi-desa telah diperbarui.',
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Menyimpan Pengaturan',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const getCategoryLabel = (catId: string) => {
    const customLabel = pageConfig.tabs[catId as PotensiCategoryId]?.label;
    if (customLabel) return customLabel;
    const found = POTENSI_CATEGORIES.find((c) => c.id === catId);
    return found ? found.label : catId;
  };

  const publicPreviewHref =
    activeTab === 'landing'
      ? '/#potensi-desa'
      : selectedCategoryFilter !== 'all'
        ? `/potensi-desa/?tab=${selectedCategoryFilter}`
        : '/potensi-desa/';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-stone-200 pb-4 sm:pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#070b10] text-[#d4e157] text-[10px] font-extrabold uppercase tracking-wider mb-1">
            <Landmark className="h-3.5 w-3.5 text-[#d4e157]" />
            Potensi &amp; Komoditas
          </div>
          <h1 className="text-xl sm:text-2xl font-condensed font-extrabold text-slate-900 uppercase tracking-tight">
            Kelola Potensi Desa
          </h1>
          <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
            Manajemen informasi potensi unggulan, industri kreatif, pariwisata, BUMDes, dan tampilan halaman /potensi-desa
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button asChild variant="outline" size="sm" className="rounded-xl h-10 text-xs font-bold gap-1.5 border-slate-300 text-slate-700">
            <a href={publicPreviewHref} target="_blank" rel="noopener noreferrer">
              <Eye className="h-4 w-4" />
              <span>Lihat Halaman Publik</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          </Button>
          <Button
            onClick={handleCreate}
            className="rounded-xl h-10 bg-[#d4e157] hover:bg-[#c2cf38] text-slate-950 font-black text-xs uppercase tracking-wider px-5 shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Tambah Potensi</span>
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(nextTab) => {
          setActiveTab(nextTab);
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('tab', nextTab);
            window.history.replaceState({}, '', url.toString());
          }
        }}
        className="w-full space-y-5"
      >
        <TabsList className="h-auto bg-white border border-slate-200 p-1 rounded-xl gap-1 flex-wrap">
          <TabsTrigger
            value="daftar"
            className="text-xs font-bold uppercase tracking-wider rounded-lg px-4 py-2 data-[state=active]:bg-[#061E2B] data-[state=active]:text-white gap-1.5"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Daftar Konten Potensi ({potentials?.length || 0})
          </TabsTrigger>
          <TabsTrigger
            value="pengaturan"
            className="text-xs font-bold uppercase tracking-wider rounded-lg px-4 py-2 data-[state=active]:bg-[#061E2B] data-[state=active]:text-white gap-1.5"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Pengaturan Tampilan &amp; Tab
          </TabsTrigger>
          <TabsTrigger
            value="landing"
            className="text-xs font-bold uppercase tracking-wider rounded-lg px-4 py-2 data-[state=active]:bg-emerald-700 data-[state=active]:text-white gap-1.5"
          >
            <Compass className="h-3.5 w-3.5" />
            Sorotan Landing Page &amp; Hero
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: DAFTAR KONTEN POTENSI */}
        <TabsContent value="daftar" className="space-y-4">
          {/* Filter Kategori */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategoryFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-bold transition-all border',
                selectedCategoryFilter === 'all'
                  ? 'bg-[#070b10] text-[#d4e157] border-[#070b10]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              )}
            >
              Semua ({categoryCounts.all || 0})
            </button>
            {POTENSI_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(cat.id)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-bold transition-all border',
                  selectedCategoryFilter === cat.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                )}
              >
                {getCategoryLabel(cat.id)} ({categoryCounts[cat.id] || 0})
              </button>
            ))}
          </div>

          {/* Main List */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 sm:py-20 bg-white border border-slate-100 rounded-2xl sm:rounded-[3rem] shadow-xs">
              <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-emerald-600 mb-2 sm:mb-3" />
              <p className="text-[11px] sm:text-xs text-slate-400 uppercase font-black tracking-widest">Memuat data potensi desa...</p>
            </div>
          ) : filteredPotentials.length === 0 ? (
            <Card className="border border-dashed border-slate-300 rounded-2xl sm:rounded-[3rem] bg-slate-50/50 p-6 sm:p-12 text-center">
              <div className="flex flex-col items-center justify-center space-y-3 sm:space-y-4">
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl sm:rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center">
                  <Compass className="h-6 w-6 sm:h-7 sm:w-7" />
                </div>
                <h3 className="text-slate-700 font-extrabold text-xs sm:text-sm uppercase tracking-wider">Belum Ada Data Potensi</h3>
                <p className="text-[11px] sm:text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  Belum ada data potensi pada kategori terpilih. Klik tombol &ldquo;Tambah Potensi&rdquo; di atas untuk menambahkan konten baru.
                </p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredPotentials.map((item) => (
                <Card key={item.id} className="border border-slate-200/80 rounded-2xl bg-white overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group flex flex-col justify-between">
                  {/* Thumbnail Image Container */}
                  <div className="relative aspect-[16/10] w-full bg-slate-50 border-b overflow-hidden">
                    {item.imageUrls && item.imageUrls.length > 0 ? (
                      <img
                        src={item.imageUrls[0]}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100">
                        <ImageIcon className="h-7 w-7 sm:h-8 sm:w-8 text-slate-300" />
                      </div>
                    )}

                    {/* Photo counter badge */}
                    {item.imageUrls && item.imageUrls.length > 1 && (
                      <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-sm text-white px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider shadow-sm">
                        📸 {item.imageUrls.length}
                      </div>
                    )}

                    {/* Category badge */}
                    <div className="absolute bottom-2 left-2">
                      <Badge className="bg-emerald-700/95 text-white border-none rounded-md sm:rounded-lg font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 shadow-sm">
                        {getCategoryLabel(item.category)}
                      </Badge>
                    </div>
                  </div>

                  {/* Card Content */}
                  <CardContent className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3">
                    <div className="space-y-1 sm:space-y-1.5">
                      <h2 className="text-xs sm:text-sm font-black text-slate-800 uppercase italic tracking-tight font-display line-clamp-1 leading-snug group-hover:text-emerald-700 transition-colors">
                        {item.title}
                      </h2>
                      {item.subtitle && (
                        <p className="text-[9px] sm:text-[10px] font-bold text-emerald-700 uppercase tracking-wide line-clamp-1 border-l-2 border-secondary pl-1.5 py-0.5">
                          {item.subtitle}
                        </p>
                      )}
                      <p className="text-slate-500 font-medium text-[10px] sm:text-[11px] leading-relaxed line-clamp-2 pt-0.5 text-justify">
                        {stripHtmlToPlainText(item.narrative)}
                      </p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-end gap-1.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-slate-100 mt-2 shrink-0">
                      <Button
                        onClick={() => handleEdit(item)}
                        variant="outline"
                        size="sm"
                        className="h-7 sm:h-8 px-2.5 rounded-lg border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1"
                      >
                        <Edit className="h-3 w-3" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        onClick={() => handleDelete(item.id, item.title)}
                        variant="destructive"
                        size="sm"
                        className="h-7 sm:h-8 px-2.5 rounded-lg font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs hover:bg-rose-700"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: PENGATURAN TAMPILAN & TAB KATEGORI */}
        <TabsContent value="pengaturan">
          <form onSubmit={handleSaveConfig} className="space-y-5">
            <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
              <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900">
                    Header &amp; Pesan Halaman /potensi-desa
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Atur label atas, judul utama, subjudul, serta teks saat kategori belum memiliki konten.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPageConfig(DEFAULT_POTENSI_CONFIG)}
                  className="h-8 text-xs font-bold gap-1.5 rounded-lg"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Default
                </Button>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700">Label Atas (Eyebrow)</Label>
                    <Input
                      value={pageConfig.heroEyebrow}
                      onChange={(e) => setPageConfig({ ...pageConfig, heroEyebrow: e.target.value })}
                      className="rounded-xl h-10 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700">Judul Utama Halaman</Label>
                    <Input
                      value={pageConfig.heroTitle}
                      onChange={(e) => setPageConfig({ ...pageConfig, heroTitle: e.target.value })}
                      className="rounded-xl h-10 text-xs sm:text-sm font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">Subjudul / Deskripsi Halaman</Label>
                  <Textarea
                    value={pageConfig.heroSubtitle}
                    onChange={(e) => setPageConfig({ ...pageConfig, heroSubtitle: e.target.value })}
                    rows={2}
                    className="rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700">Judul Saat Kategori Kosong</Label>
                    <Input
                      value={pageConfig.emptyTitle}
                      onChange={(e) => setPageConfig({ ...pageConfig, emptyTitle: e.target.value })}
                      className="rounded-xl h-10 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700">Pesan Saat Kategori Kosong</Label>
                    <Input
                      value={pageConfig.emptyDescription}
                      onChange={(e) => setPageConfig({ ...pageConfig, emptyDescription: e.target.value })}
                      className="rounded-xl h-10 text-xs sm:text-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
              <CardHeader className="p-5 pb-3 border-b border-slate-100">
                <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900">
                  Nama &amp; Visibilitas 5 Tab Kategori
                </CardTitle>
                <CardDescription className="text-xs">
                  Ubah label tombol tab atau sembunyikan sementara kategori tertentu di halaman publik /potensi-desa.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 space-y-3">
                {POTENSI_CATEGORY_IDS.map((catId) => {
                  const tab = pageConfig.tabs[catId];
                  return (
                    <div
                      key={catId}
                      className={cn(
                        'p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-3 justify-between',
                        tab.visible ? 'bg-slate-50/70 border-slate-200' : 'bg-white border-dashed border-slate-300 opacity-70'
                      )}
                    >
                      <div className="flex-1 space-y-1">
                        <Label className="text-[10px] font-mono uppercase text-slate-400">ID Tab: {catId}</Label>
                        <Input
                          value={tab.label}
                          onChange={(e) =>
                            setPageConfig({
                              ...pageConfig,
                              tabs: {
                                ...pageConfig.tabs,
                                [catId]: { ...tab, label: e.target.value },
                              },
                            })
                          }
                          className="h-9 rounded-lg text-xs font-bold bg-white"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-[11px] font-bold uppercase text-slate-600 shrink-0">
                        <span>{tab.visible ? 'Ditampilkan' : 'Disembunyikan'}</span>
                        <Switch
                          checked={tab.visible}
                          onCheckedChange={(checked) =>
                            setPageConfig({
                              ...pageConfig,
                              tabs: {
                                ...pageConfig.tabs,
                                [catId]: { ...tab, visible: checked },
                              },
                            })
                          }
                        />
                      </label>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isSavingConfig}
                className="h-10 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider gap-2 shadow-sm"
              >
                {isSavingConfig ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>{isSavingConfig ? 'Menyimpan...' : 'Simpan Pengaturan Tampilan'}</span>
              </Button>
            </div>
          </form>
        </TabsContent>
        {/* TAB 3: SOROTAN LANDING PAGE & HERO */}
        <TabsContent value="landing">
          <AdminPotensiLandingTab />
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <PotensiForm
        open={formOpen}
        onOpenChange={setFormOpen}
        potensi={editingPotensi}
      />
    </div>
  );
}

export default function AdminPotensiDesa() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20 text-slate-500 text-xs font-bold uppercase tracking-wider">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Memuat Kelola Potensi Desa...
        </div>
      }
    >
      <AdminPotensiDesaContent />
    </Suspense>
  );
}
