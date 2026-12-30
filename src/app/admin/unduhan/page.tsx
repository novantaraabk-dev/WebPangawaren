'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ExternalLink,
  Eye,
  FolderDown,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import {
  DEFAULT_UNDUHAN_CONFIG,
  PORTAL_SETTINGS_COLLECTION,
  UNDUHAN_CONFIG_DOC_ID,
  UnduhanCategory,
  UnduhanConfig,
  UnduhanItem,
} from '@/lib/portal-modules-config';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AdminUnduhanPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [items, setItems] = useState<UnduhanItem[]>(DEFAULT_UNDUHAN_CONFIG.items);
  const [isSaving, setIsSaving] = useState(false);

  const unduhanRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, UNDUHAN_CONFIG_DOC_ID);
  }, [firestore]);

  const { data: remoteData } = useDoc<UnduhanConfig>(unduhanRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  useEffect(() => {
    if (remoteData?.items && Array.isArray(remoteData.items)) {
      setItems(remoteData.items);
    }
  }, [remoteData]);

  const handleAdd = () => {
    setItems((prev) => [
      {
        id: `und-${Date.now()}`,
        judul: '',
        kategori: 'regulasi',
        format: 'PDF',
        tahun: String(new Date().getFullYear()),
        deskripsi: '',
        fileUrl: '',
      },
      ...prev,
    ]);
  };

  const handleUpdate = (id: string, field: keyof UnduhanItem, value: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSave = async () => {
    if (!firestore) return;
    setIsSaving(true);
    try {
      const cleaned = items.filter((it) => it.judul.trim() !== '' && it.fileUrl.trim() !== '');
      await setDoc(
        doc(firestore, PORTAL_SETTINGS_COLLECTION, UNDUHAN_CONFIG_DOC_ID),
        {
          items: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      toast({
        title: 'Pusat Unduhan Disimpan',
        description: `${cleaned.length} dokumen publik berhasil disimpan dan tampil di /unduhan.`,
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Menyimpan',
        description: err?.message || 'Terjadi kesalahan saat menyimpan dokumen unduhan.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-condensed font-extrabold uppercase tracking-tight text-slate-900 flex items-center gap-2">
            <FolderDown className="h-5 w-5 text-sky-600" />
            <span>Kelola Pusat Unduhan Dokumen</span>
          </h1>
          <p className="text-xs text-slate-500">
            Tambah tautan Google Drive / PDF untuk Perdes, Formulir Blanko, APBDes, dan Brosur Layanan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/unduhan" target="_blank">
            <Button variant="outline" size="sm" className="h-9 rounded-xl gap-1.5 text-xs font-bold">
              <Eye className="h-3.5 w-3.5" />
              <span>Lihat Publik</span>
              <ExternalLink className="h-3 w-3" />
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="h-9 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold gap-1.5 px-4"
          >
            {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Simpan Perubahan</span>
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div>
            <CardTitle className="text-sm font-bold uppercase tracking-wider">
              Daftar Dokumen Unduhan ({items.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Dokumen dari Data Pelayanan juga otomatis tergabung di halaman publik /unduhan.
            </CardDescription>
          </div>
          <Button size="sm" onClick={handleAdd} className="h-9 rounded-xl gap-1.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Dokumen</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="font-mono text-[10px]">
                  #{idx + 1} • {item.kategori.toUpperCase()}
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(item.id)}
                  className="h-7 px-2 text-rose-600 hover:bg-rose-50 text-xs gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="md:col-span-6 space-y-1">
                  <Label className="text-[11px] font-bold">Judul Dokumen *</Label>
                  <Input
                    value={item.judul}
                    onChange={(e) => handleUpdate(item.id, 'judul', e.target.value)}
                    placeholder="Contoh: Perdes APBDes Tahun 2026"
                    className="h-9 rounded-lg text-xs"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-[11px] font-bold">Kategori</Label>
                  <select
                    value={item.kategori}
                    onChange={(e) => handleUpdate(item.id, 'kategori', e.target.value as UnduhanCategory)}
                    className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    <option value="regulasi">Regulasi</option>
                    <option value="formulir">Formulir</option>
                    <option value="keuangan">Keuangan</option>
                    <option value="brosur">Brosur</option>
                  </select>
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-[11px] font-bold">Format</Label>
                  <Input
                    value={item.format}
                    onChange={(e) => handleUpdate(item.id, 'format', e.target.value)}
                    placeholder="PDF / DOCX"
                    className="h-9 rounded-lg text-xs"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-[11px] font-bold">Tahun</Label>
                  <Input
                    value={item.tahun}
                    onChange={(e) => handleUpdate(item.id, 'tahun', e.target.value)}
                    className="h-9 rounded-lg text-xs font-mono"
                  />
                </div>
                <div className="md:col-span-12 space-y-1">
                  <Label className="text-[11px] font-bold">URL File / Link Unduhan *</Label>
                  <Input
                    value={item.fileUrl}
                    onChange={(e) => handleUpdate(item.id, 'fileUrl', e.target.value)}
                    placeholder="https://drive.google.com/... atau /layanan-surat"
                    className="h-9 rounded-lg text-xs"
                  />
                </div>
                <div className="md:col-span-12 space-y-1">
                  <Label className="text-[11px] font-bold">Deskripsi Singkat</Label>
                  <Textarea
                    rows={2}
                    value={item.deskripsi}
                    onChange={(e) => handleUpdate(item.id, 'deskripsi', e.target.value)}
                    className="rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
