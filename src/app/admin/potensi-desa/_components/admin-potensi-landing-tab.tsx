'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Save,
  Loader2,
  Plus,
  Trash2,
  Upload,
  ArrowUp,
  ArrowDown,
  Youtube,
  Image as ImageIcon,
  Sprout,
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { invalidateDocCache, updateDocCache } from '@/firebase/firestore/use-doc';
import {
  PotensiLandingHighlight,
  PotensiLandingHighlightIcon,
  PotensiLandingInfo,
  PotensiLandingPhoto,
} from '@/lib/types';
import {
  DEFAULT_POTENSI_LANDING,
  POTENSI_LANDING_DOC,
  mergePotensiLandingData,
} from '@/lib/potensi-desa-config';
import { getVideoEmbedUrl } from '@/lib/video-utils';
import { uploadToCloudinary } from '@/lib/upload-cloudinary';

const ICON_OPTIONS: Array<{ value: PotensiLandingHighlightIcon; label: string }> = [
  { value: 'sprout', label: 'Pertanian / Biofarmaka' },
  { value: 'store', label: 'UMKM / Perdagangan' },
  { value: 'landmark', label: 'BUMDes / Kelembagaan' },
  { value: 'compass', label: 'Pariwisata / Alam' },
  { value: 'leaf', label: 'Lingkungan / SDA' },
  { value: 'fish', label: 'Perikanan / Pemancingan' },
  { value: 'waves', label: 'Air / Wisata Air' },
  { value: 'tent', label: 'Gazebo / Saung' },
  { value: 'utensils', label: 'Kuliner Lokal' },
  { value: 'sparkles', label: 'Unggulan / Lainnya' },
];

export function AdminPotensiLandingTab() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [form, setForm] = useState<PotensiLandingInfo>(DEFAULT_POTENSI_LANDING);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingPhotoIdx, setUploadingPhotoIdx] = useState<number | null>(null);
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);

  const landingRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, POTENSI_LANDING_DOC.collection, POTENSI_LANDING_DOC.id);
  }, [firestore]);

  const { data: remoteData, isLoading } = useDoc<PotensiLandingInfo>(landingRef, {
    suppressGlobalError: true,
  });

  useEffect(() => {
    if (remoteData) {
      setForm(mergePotensiLandingData(remoteData));
    }
  }, [remoteData]);

  const embedPreviewUrl = getVideoEmbedUrl(form.youtubeUrl);

  const handleFieldChange = <K extends keyof PotensiLandingInfo>(
    key: K,
    value: PotensiLandingInfo[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleHighlightChange = (
    idx: number,
    field: keyof PotensiLandingHighlight,
    value: string
  ) => {
    setForm((prev) => {
      const next = [...prev.highlights];
      next[idx] = { ...next[idx], [field]: value } as PotensiLandingHighlight;
      return { ...prev, highlights: next };
    });
  };

  const handleAddHighlight = () => {
    setForm((prev) => ({
      ...prev,
      highlights: [
        ...prev.highlights,
        {
          id: `hl-${Date.now()}`,
          title: 'Pilar Potensi Baru',
          subtitle: 'Deskripsi singkat potensi unggulan Desa Pangawaren.',
          icon: 'sparkles',
        },
      ],
    }));
  };

  const handleRemoveHighlight = (idx: number) => {
    if (form.highlights.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== idx),
    }));
  };

  const handlePhotoChange = (idx: number, field: keyof PotensiLandingPhoto, value: string) => {
    setForm((prev) => {
      const next = [...prev.photos];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, photos: next };
    });
  };

  const handleAddPhoto = () => {
    setForm((prev) => ({
      ...prev,
      photos: [
        ...prev.photos,
        {
          id: `photo-${Date.now()}`,
          url: '',
          title: `Dokumentasi Potensi Desa #${prev.photos.length + 1}`,
          tag: 'POTENSI DESA',
          caption: '',
        },
      ],
    }));
  };

  const handleRemovePhoto = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== idx),
    }));
  };

  const handleMovePhoto = (idx: number, dir: 'up' | 'down') => {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= form.photos.length) return;
    setForm((prev) => {
      const next = [...prev.photos];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return { ...prev, photos: next };
    });
  };

  const handleUploadPhoto = async (idx: number, file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'Ukuran Foto Terlalu Besar',
        description: 'Maksimal ukuran file adalah 5MB.',
        variant: 'destructive',
      });
      return;
    }
    setUploadingPhotoIdx(idx);
    try {
      const url = await uploadToCloudinary(file, 'potensi-desa');
      handlePhotoChange(idx, 'url', url);
      toast({
        title: 'Foto Berhasil Diunggah',
        description: 'Klik "Simpan Sorotan Landing Page" untuk menerapkan ke beranda.',
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Mengunggah Foto',
        description: err?.message || 'Periksa konfigurasi Cloudinary Anda.',
        variant: 'destructive',
      });
    } finally {
      setUploadingPhotoIdx(null);
    }
  };

  const handleUploadPoster = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'Ukuran Poster Terlalu Besar',
        description: 'Maksimal ukuran file adalah 5MB.',
        variant: 'destructive',
      });
      return;
    }
    setIsUploadingPoster(true);
    try {
      const url = await uploadToCloudinary(file, 'potensi-desa');
      handleFieldChange('videoPosterUrl', url);
      toast({
        title: 'Poster Video Diunggah',
        description: 'Poster sampul video berhasil diperbarui.',
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Mengunggah Poster',
        description: err?.message || 'Terjadi kesalahan saat upload.',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingPoster(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;

    setIsSaving(true);
    try {
      const cleanedPhotos = form.photos.filter((p) => p.url && p.url.trim() !== '');
      const payload: PotensiLandingInfo = {
        ...form,
        photos: cleanedPhotos.length > 0 ? cleanedPhotos : DEFAULT_POTENSI_LANDING.photos,
        updatedAt: serverTimestamp(),
      };

      const cacheKey = `${POTENSI_LANDING_DOC.collection}/${POTENSI_LANDING_DOC.id}`;
      await setDoc(doc(firestore, POTENSI_LANDING_DOC.collection, POTENSI_LANDING_DOC.id), payload, {
        merge: true,
      });
      updateDocCache(cacheKey, payload);
      invalidateDocCache(cacheKey);

      toast({
        title: 'Sorotan Landing Page Tersimpan',
        description: 'Tampilan Bento Grid & Hero Potensi Desa Pangawaren telah diperbarui.',
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Menyimpan Pengaturan',
        description: err?.message || 'Terjadi kesalahan saat menyimpan ke Firestore.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Status & Toggle Controls */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900 flex items-center gap-2">
              <Sprout className="h-4 w-4 text-emerald-700" />
              Pengaturan Bento Grid &amp; Hero Potensi Desa
            </CardTitle>
            <CardDescription className="text-xs">
              Kontrol penuh section #potensi-desa pada landing page dan slide Potensi Desa di HeroSection.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setForm(DEFAULT_POTENSI_LANDING)}
              className="h-8 text-xs font-bold gap-1.5 rounded-lg"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Default
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="h-8 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-1.5"
            >
              {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Sorotan'}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-5 grid sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 gap-3">
            <div>
              <p className="text-xs font-bold text-slate-900">Tampilkan di Landing Page</p>
              <p className="text-[11px] text-slate-500">Aktifkan atau sembunyikan section #potensi-desa di beranda.</p>
            </div>
            <Switch
              checked={form.isActive}
              onCheckedChange={(checked) => handleFieldChange('isActive', checked)}
            />
          </div>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 gap-3">
            <div>
              <p className="text-xs font-bold text-slate-900">Sinkron Otomatis Foto dari Tab 1</p>
              <p className="text-[11px] text-slate-500">Ambil otomatis foto terbaru dari Daftar Konten Potensi jika tersedia.</p>
            </div>
            <Switch
              checked={form.autoSyncFromPotensiList !== false}
              onCheckedChange={(checked) => handleFieldChange('autoSyncFromPotensiList', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Identitas & Narasi */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-700" />
            1. Identitas &amp; Narasi Utama
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Label Atas (Eyebrow)</Label>
              <Input
                value={form.eyebrow}
                onChange={(e) => handleFieldChange('eyebrow', e.target.value)}
                className="rounded-xl h-10 text-xs sm:text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Judul Utama</Label>
              <Input
                value={form.title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                className="rounded-xl h-10 text-xs sm:text-sm font-bold"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Subjudul</Label>
              <Input
                value={form.subtitle}
                onChange={(e) => handleFieldChange('subtitle', e.target.value)}
                className="rounded-xl h-10 text-xs sm:text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Tag Ringkas Kanan Atas</Label>
              <Input
                value={form.ticketInfo}
                onChange={(e) => handleFieldChange('ticketInfo', e.target.value)}
                placeholder="8,85 KM² • 10 RW / 30 RT • KEC. KARANGPUCUNG"
                className="rounded-xl h-10 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">Deskripsi Lengkap (Pisahkan paragraf dengan Enter)</Label>
            <Textarea
              value={form.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              rows={5}
              className="rounded-xl text-xs sm:text-sm leading-relaxed"
            />
          </div>
        </CardContent>
      </Card>

      {/* 3+ Pilar Potensi */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900">
              2. Pilar Potensi Unggulan (Tampil 3 Pertama di Kartu Kiri)
            </CardTitle>
            <CardDescription className="text-xs">
              Kelola poin keunggulan beserta ikon yang tampil di kartu profil kiri.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddHighlight}
            className="h-8 text-xs font-bold gap-1.5 rounded-lg"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Pilar
          </Button>
        </CardHeader>
        <CardContent className="p-5 space-y-3">
          {form.highlights.map((hl, idx) => (
            <div
              key={hl.id || idx}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
            >
              <div className="md:col-span-3 space-y-1">
                <Label className="text-[11px] font-bold text-slate-600">Ikon</Label>
                <select
                  value={hl.icon}
                  onChange={(e) => handleHighlightChange(idx, 'icon', e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4 space-y-1">
                <Label className="text-[11px] font-bold text-slate-600">Judul Pilar</Label>
                <Input
                  value={hl.title}
                  onChange={(e) => handleHighlightChange(idx, 'title', e.target.value)}
                  className="h-9 rounded-lg text-xs font-bold bg-white"
                />
              </div>
              <div className="md:col-span-4 space-y-1">
                <Label className="text-[11px] font-bold text-slate-600">Keterangan Singkat</Label>
                <Input
                  value={hl.subtitle}
                  onChange={(e) => handleHighlightChange(idx, 'subtitle', e.target.value)}
                  className="h-9 rounded-lg text-xs bg-white"
                />
              </div>
              <div className="md:col-span-1 flex md:justify-end md:pt-5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveHighlight(idx)}
                  disabled={form.highlights.length <= 1}
                  className="h-9 w-9 p-0 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Video YouTube & Poster */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900 flex items-center gap-2">
            <Youtube className="h-4 w-4 text-rose-600" />
            3. Video YouTube &amp; Poster Utama (Kartu Kanan)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">URL Video YouTube (Opsional)</Label>
              <Input
                value={form.youtubeUrl}
                onChange={(e) => handleFieldChange('youtubeUrl', e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="rounded-xl h-10 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Judul Video / Sorotan</Label>
              <Input
                value={form.videoTitle}
                onChange={(e) => handleFieldChange('videoTitle', e.target.value)}
                className="rounded-xl h-10 text-xs font-bold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">Caption Video / Sorotan</Label>
            <Input
              value={form.videoCaption}
              onChange={(e) => handleFieldChange('videoCaption', e.target.value)}
              className="rounded-xl h-10 text-xs"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 items-start">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-700">URL Poster Sampul Video</Label>
              <Input
                value={form.videoPosterUrl || ''}
                onChange={(e) => handleFieldChange('videoPosterUrl', e.target.value)}
                placeholder="/images/hero-sawah-layansari.webp"
                className="rounded-xl h-10 text-xs"
              />
              <label className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer">
                {isUploadingPoster ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                <span>{isUploadingPoster ? 'Mengunggah...' : 'Unggah Poster ke Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadPoster(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              {embedPreviewUrl ? (
                <iframe
                  src={embedPreviewUrl}
                  title="Preview Video Potensi"
                  className="w-full h-full border-0"
                  allowFullScreen
                />
              ) : form.videoPosterUrl ? (
                <Image
                  src={form.videoPosterUrl}
                  alt="Preview Poster"
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                  Belum ada poster / video
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Kunjungan & Kemitraan */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900">
            4. Informasi Kunjungan, Lokasi &amp; Kemitraan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-700" /> Jam Layanan / Informasi
            </Label>
            <Input
              value={form.operatingHours}
              onChange={(e) => handleFieldChange('operatingHours', e.target.value)}
              className="rounded-xl h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" /> Teks Lokasi
            </Label>
            <Input
              value={form.locationText}
              onChange={(e) => handleFieldChange('locationText', e.target.value)}
              className="rounded-xl h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <ExternalLink className="h-3.5 w-3.5 text-emerald-700" /> Link Google Maps
            </Label>
            <Input
              value={form.mapsUrl}
              onChange={(e) => handleFieldChange('mapsUrl', e.target.value)}
              className="rounded-xl h-10 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MessageCircle className="h-3.5 w-3.5 text-emerald-700" /> Nomor WhatsApp Info/Kemitraan
            </Label>
            <Input
              value={form.whatsappContact}
              onChange={(e) => handleFieldChange('whatsappContact', e.target.value)}
              placeholder="Kosongkan untuk pakai WA Siaga Desa"
              className="rounded-xl h-10 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Galeri Foto Bento */}
      <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <CardHeader className="p-5 pb-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm sm:text-base font-black uppercase text-slate-900 flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-emerald-700" />
              5. Galeri Foto Cadangan / Manual (Baris Bawah Bento)
            </CardTitle>
            <CardDescription className="text-xs">
              Digunakan saat toggle sinkron otomatis dimatikan atau saat Tab 1 belum memiliki foto.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddPhoto}
            className="h-8 text-xs font-bold gap-1.5 rounded-lg"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Foto
          </Button>
        </CardHeader>
        <CardContent className="p-5 space-y-3">
          {form.photos.map((photo, idx) => (
            <div
              key={photo.id || idx}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
            >
              <div className="md:col-span-3 space-y-2">
                <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden bg-slate-200 border border-slate-300">
                  {photo.url ? (
                    <Image src={photo.url} alt={photo.title || 'Foto'} fill sizes="240px" className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-[11px]">
                      Kosong
                    </div>
                  )}
                </div>
                <label className="inline-flex items-center justify-center gap-1.5 h-8 w-full rounded-lg border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-[11px] font-bold cursor-pointer">
                  {uploadingPhotoIdx === idx ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3" />
                  )}
                  <span>{uploadingPhotoIdx === idx ? 'Mengunggah...' : 'Unggah Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadPhoto(idx, file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              <div className="md:col-span-8 space-y-2">
                <Input
                  value={photo.url}
                  onChange={(e) => handlePhotoChange(idx, 'url', e.target.value)}
                  placeholder="URL Foto (/images/... atau Cloudinary)"
                  className="h-8 rounded-lg text-xs bg-white"
                />
                <div className="grid sm:grid-cols-2 gap-2">
                  <Input
                    value={photo.title}
                    onChange={(e) => handlePhotoChange(idx, 'title', e.target.value)}
                    placeholder="Judul Foto"
                    className="h-8 rounded-lg text-xs font-bold bg-white"
                  />
                  <Input
                    value={photo.tag}
                    onChange={(e) => handlePhotoChange(idx, 'tag', e.target.value)}
                    placeholder="Label Tag (mis. PERTANIAN)"
                    className="h-8 rounded-lg text-xs uppercase bg-white"
                  />
                </div>
                <Input
                  value={photo.caption || ''}
                  onChange={(e) => handlePhotoChange(idx, 'caption', e.target.value)}
                  placeholder="Caption singkat foto..."
                  className="h-8 rounded-lg text-xs bg-white"
                />
              </div>

              <div className="md:col-span-1 flex md:flex-col items-center justify-end gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleMovePhoto(idx, 'up')}
                  disabled={idx === 0}
                  className="h-7 w-7 p-0 text-slate-500"
                  title="Naikkan"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleMovePhoto(idx, 'down')}
                  disabled={idx === form.photos.length - 1}
                  className="h-7 w-7 p-0 text-slate-500"
                  title="Turunkan"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemovePhoto(idx)}
                  className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600"
                  title="Hapus"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={isSaving}
          className="h-10 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wider gap-2 shadow-sm"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{isSaving ? 'Menyimpan...' : 'Simpan Sorotan Landing Page'}</span>
        </Button>
      </div>
    </form>
  );
}
