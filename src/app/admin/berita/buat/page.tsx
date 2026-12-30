'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/page-header';
import { NewsForm } from '../_components/news-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExternalLink, FilePlus2, Loader2, RotateCcw, Save, Settings2 } from 'lucide-react';
import {
  BERITA_CONFIG_DOC,
  BeritaDesaPageConfig,
  DEFAULT_BERITA_CONFIG,
  mergeBeritaConfig,
} from '@/lib/berita-desa-config';

export default function AdminBuatBeritaPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const configRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, BERITA_CONFIG_DOC.collection, BERITA_CONFIG_DOC.id);
  }, [firestore]);

  const { data: storedConfig } = useDoc<Partial<BeritaDesaPageConfig>>(configRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const [pageConfig, setPageConfig] = useState<BeritaDesaPageConfig>(DEFAULT_BERITA_CONFIG);
  const [tagsInput, setTagsInput] = useState<string>(DEFAULT_BERITA_CONFIG.popularTags.join(', '));
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  useEffect(() => {
    const merged = mergeBeritaConfig(storedConfig);
    setPageConfig(merged);
    setTagsInput(merged.popularTags.join(', '));
  }, [storedConfig]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;

    setIsSavingConfig(true);
    try {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim().toUpperCase())
        .filter(Boolean);

      const payload: BeritaDesaPageConfig = {
        ...pageConfig,
        popularTags: parsedTags.length > 0 ? parsedTags : DEFAULT_BERITA_CONFIG.popularTags,
      };

      await setDoc(
        doc(firestore, BERITA_CONFIG_DOC.collection, BERITA_CONFIG_DOC.id),
        {
          ...payload,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      toast({
        title: 'Pengaturan Tampilan Disimpan',
        description: 'Tampilan halaman publik /BeritaDesa telah diperbarui secara realtime.',
      });
    } catch (error: any) {
      toast({
        title: 'Gagal Menyimpan Pengaturan',
        description: error?.message || 'Terjadi kesalahan saat menyimpan konfigurasi.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleResetDefault = () => {
    setPageConfig(DEFAULT_BERITA_CONFIG);
    setTagsInput(DEFAULT_BERITA_CONFIG.popularTags.join(', '));
    toast({
      title: 'Diatur ke Default',
      description: 'Klik "Simpan Pengaturan" untuk menerapkan perubahan ke halaman publik.',
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <PageHeader
          title="Buat Berita & Pengaturan /BeritaDesa"
          description="Publikasikan berita desa dengan editor redaksi lengkap atau sesuaikan seluruh tampilan halaman /BeritaDesa."
        />
        <Button
          asChild
          variant="outline"
          className="w-full sm:w-auto rounded-xl border-stone-300 bg-white hover:bg-stone-50 text-slate-800 font-bold text-xs gap-2"
        >
          <Link href="/BeritaDesa/" target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Lihat Halaman Publik</span>
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="tulis" className="space-y-4">
        <TabsList className="bg-[#070b10] border border-white/10 p-1.5 rounded-2xl inline-flex flex-wrap h-auto gap-1.5">
          <TabsTrigger
            value="tulis"
            className="text-slate-400 hover:text-white data-[state=active]:bg-[#d4e157] data-[state=active]:text-slate-950 font-condensed font-extrabold uppercase tracking-wider text-xs rounded-xl px-4 py-2 gap-1.5"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Tulis Berita Baru</span>
          </TabsTrigger>
          <TabsTrigger
            value="tampilan"
            className="text-slate-400 hover:text-white data-[state=active]:bg-[#d4e157] data-[state=active]:text-slate-950 font-condensed font-extrabold uppercase tracking-wider text-xs rounded-xl px-4 py-2 gap-1.5"
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>Pengaturan Tampilan /BeritaDesa</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tulis">
          <NewsForm />
        </TabsContent>

        <TabsContent value="tampilan">
          <form onSubmit={handleSaveConfig} className="max-w-4xl mx-auto space-y-5">
            {/* Hero Header */}
            <Card className="rounded-[1.6rem] border border-stone-200/90 shadow-sm bg-white overflow-hidden">
              <CardHeader className="p-5 sm:p-6 bg-stone-50 border-b border-stone-200 flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg font-condensed font-extrabold uppercase tracking-tight text-slate-900">
                    Header &amp; Judul Halaman /BeritaDesa
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Ubah teks hero, label seksi, dan placeholder pencarian di halaman publik.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetDefault}
                  className="rounded-xl text-xs font-bold gap-1.5 shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Default</span>
                </Button>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Label Atas (Eyebrow)
                    </Label>
                    <Input
                      value={pageConfig.heroEyebrow}
                      onChange={(e) => setPageConfig((p) => ({ ...p, heroEyebrow: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Utama Hero
                    </Label>
                    <Input
                      value={pageConfig.heroTitle}
                      onChange={(e) => setPageConfig((p) => ({ ...p, heroTitle: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Subjudul / Deskripsi Hero
                  </Label>
                  <Textarea
                    value={pageConfig.heroSubtitle}
                    onChange={(e) => setPageConfig((p) => ({ ...p, heroSubtitle: e.target.value }))}
                    rows={2}
                    className="rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Seksi Feed (Kata 1)
                    </Label>
                    <Input
                      value={pageConfig.latestTitle}
                      onChange={(e) => setPageConfig((p) => ({ ...p, latestTitle: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Seksi Feed (Sorotan)
                    </Label>
                    <Input
                      value={pageConfig.latestHighlight}
                      onChange={(e) => setPageConfig((p) => ({ ...p, latestHighlight: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Placeholder Pencarian
                    </Label>
                    <Input
                      value={pageConfig.searchPlaceholder}
                      onChange={(e) => setPageConfig((p) => ({ ...p, searchPlaceholder: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Subjudul Seksi Berita Terbaru
                  </Label>
                  <Input
                    value={pageConfig.latestSubtitle}
                    onChange={(e) => setPageConfig((p) => ({ ...p, latestSubtitle: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Seksi Sorotan, Info Penting & Topik Populer */}
            <Card className="rounded-[1.6rem] border border-stone-200/90 shadow-sm bg-white overflow-hidden">
              <CardHeader className="p-5 sm:p-6 bg-stone-50 border-b border-stone-200">
                <CardTitle className="text-base sm:text-lg font-condensed font-extrabold uppercase tracking-tight text-slate-900">
                  Seksi Sorotan, Info Penting &amp; Topik Populer
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Atur judul carousel dokumentasi, kotak Info Penting, dan daftar hashtag Topik Populer.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div>
                    <p className="text-xs font-bold text-slate-800">Tampilkan Seksi Carousel / Grid Dokumentasi Atas</p>
                    <p className="text-[11px] text-slate-500">Menampilkan deretan berita terbaru di bagian atas halaman.</p>
                  </div>
                  <Switch
                    checked={pageConfig.showStoriesSection}
                    onCheckedChange={(checked) => setPageConfig((p) => ({ ...p, showStoriesSection: checked }))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Judul Seksi Dokumentasi Atas
                  </Label>
                  <Input
                    value={pageConfig.storiesSectionTitle}
                    onChange={(e) => setPageConfig((p) => ({ ...p, storiesSectionTitle: e.target.value }))}
                    className="rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Info Penting (Kata 1)
                    </Label>
                    <Input
                      value={pageConfig.infoPentingTitle}
                      onChange={(e) => setPageConfig((p) => ({ ...p, infoPentingTitle: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Info Penting (Sorotan)
                    </Label>
                    <Input
                      value={pageConfig.infoPentingHighlight}
                      onChange={(e) => setPageConfig((p) => ({ ...p, infoPentingHighlight: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Badge Info Penting
                    </Label>
                    <Input
                      value={pageConfig.infoPentingBadge}
                      onChange={(e) => setPageConfig((p) => ({ ...p, infoPentingBadge: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Topik Populer
                    </Label>
                    <Input
                      value={pageConfig.popularTagsTitle}
                      onChange={(e) => setPageConfig((p) => ({ ...p, popularTagsTitle: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Daftar Topik Populer (Pisahkan dengan koma)
                    </Label>
                    <Input
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="PERTANIAN, PEMBANGUNAN, DESA DIGITAL, KESEHATAN"
                      className="rounded-xl"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Widget Sidebar & Label Halaman Detail */}
            <Card className="rounded-[1.6rem] border border-stone-200/90 shadow-sm bg-white overflow-hidden">
              <CardHeader className="p-5 sm:p-6 bg-stone-50 border-b border-stone-200">
                <CardTitle className="text-base sm:text-lg font-condensed font-extrabold uppercase tracking-tight text-slate-900">
                  Widget Sidebar &amp; Label Halaman Detail Berita
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Pilih widget sidebar yang ditampilkan dan ubah label redaksi pada halaman detail berita.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-xs font-bold text-slate-800">Waktu Real-Time</span>
                    <Switch
                      checked={pageConfig.showRealtimeClock}
                      onCheckedChange={(checked) => setPageConfig((p) => ({ ...p, showRealtimeClock: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-xs font-bold text-slate-800">Kalender Berita</span>
                    <Switch
                      checked={pageConfig.showCalendarWidget}
                      onCheckedChange={(checked) => setPageConfig((p) => ({ ...p, showCalendarWidget: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-xs font-bold text-slate-800">Arsip Terbaru</span>
                    <Switch
                      checked={pageConfig.showArchiveWidget}
                      onCheckedChange={(checked) => setPageConfig((p) => ({ ...p, showArchiveWidget: checked }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Judul Widget Arsip
                    </Label>
                    <Input
                      value={pageConfig.archiveTitle}
                      onChange={(e) => setPageConfig((p) => ({ ...p, archiveTitle: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Subjudul Widget Arsip
                    </Label>
                    <Input
                      value={pageConfig.archiveSubtitle}
                      onChange={(e) => setPageConfig((p) => ({ ...p, archiveSubtitle: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Badge Header Detail Berita
                    </Label>
                    <Input
                      value={pageConfig.detailBadgeText}
                      onChange={(e) => setPageConfig((p) => ({ ...p, detailBadgeText: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Caption Foto Detail
                    </Label>
                    <Input
                      value={pageConfig.detailPhotoCaption}
                      onChange={(e) => setPageConfig((p) => ({ ...p, detailPhotoCaption: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Label Redaksi Footer Detail
                    </Label>
                    <Input
                      value={pageConfig.detailFooterBadge}
                      onChange={(e) => setPageConfig((p) => ({ ...p, detailFooterBadge: e.target.value }))}
                      className="rounded-xl"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              type="submit"
              size="lg"
              disabled={isSavingConfig}
              className="w-full bg-[#d4e157] text-slate-950 hover:bg-[#c2cf38] font-black uppercase tracking-wider rounded-xl h-12 shadow-sm border border-black/10"
            >
              {isSavingConfig ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Simpan Pengaturan Tampilan /BeritaDesa
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
