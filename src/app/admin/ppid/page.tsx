'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ExternalLink,
  Eye,
  FileSearch,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import {
  DEFAULT_PPID_CONFIG,
  PORTAL_SETTINGS_COLLECTION,
  PPID_CONFIG_DOC_ID,
  PpidCategory,
  PpidConfig,
  PpidInfoItem,
} from '@/lib/portal-modules-config';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AdminPpidPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [config, setConfig] = useState<PpidConfig>(DEFAULT_PPID_CONFIG);
  const [isSaving, setIsSaving] = useState(false);

  const ppidRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, PPID_CONFIG_DOC_ID);
  }, [firestore]);

  const { data: remoteData } = useDoc<PpidConfig>(ppidRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  useEffect(() => {
    if (remoteData) {
      setConfig({
        ...DEFAULT_PPID_CONFIG,
        ...remoteData,
        items: Array.isArray(remoteData.items) && remoteData.items.length > 0 ? remoteData.items : DEFAULT_PPID_CONFIG.items,
      });
    }
  }, [remoteData]);

  const handleAddItem = () => {
    const newItem: PpidInfoItem = {
      id: `ppid-${Date.now()}`,
      judul: '',
      kategori: 'berkala',
      tahun: String(new Date().getFullYear()),
      ringkasan: '',
      fileUrl: '',
      penanggungJawab: 'PPID Desa',
    };
    setConfig((prev) => ({ ...prev, items: [newItem, ...prev.items] }));
  };

  const handleUpdateItem = (id: string, field: keyof PpidInfoItem, value: string) => {
    setConfig((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
    }));
  };

  const handleRemoveItem = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const handleSave = async () => {
    if (!firestore) return;
    setIsSaving(true);
    try {
      const cleanedItems = config.items.filter((it) => it.judul.trim() !== '');
      await setDoc(
        doc(firestore, PORTAL_SETTINGS_COLLECTION, PPID_CONFIG_DOC_ID),
        {
          ...config,
          items: cleanedItems,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      toast({
        title: 'Pengaturan PPID Disimpan',
        description: `${cleanedItems.length} item Daftar Informasi Publik berhasil diperbarui ke halaman publik /ppid.`,
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Menyimpan',
        description: err?.message || 'Terjadi kesalahan saat menyimpan PPID.',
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
            <FileSearch className="h-5 w-5 text-sky-600" />
            <span>Kelola PPID &amp; Keterbukaan Informasi</span>
          </h1>
          <p className="text-xs text-slate-500">
            Atur profil pejabat PPID dan Daftar Informasi Publik (Berkala, Serta-Merta, Setiap Saat).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/ppid" target="_blank">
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

      {/* Profil PPID */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold uppercase tracking-wider">Profil &amp; Kontak Pejabat PPID</CardTitle>
          <CardDescription className="text-xs">Tampil di bagian atas halaman publik /ppid.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Nama Pejabat PPID</Label>
            <Input
              value={config.namaPejabatPpid}
              onChange={(e) => setConfig((p) => ({ ...p, namaPejabatPpid: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Jabatan PPID</Label>
            <Input
              value={config.jabatanPpid}
              onChange={(e) => setConfig((p) => ({ ...p, jabatanPpid: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Kontak WhatsApp PPID</Label>
            <Input
              value={config.kontakWaPpid}
              onChange={(e) => setConfig((p) => ({ ...p, kontakWaPpid: e.target.value }))}
              className="h-9 rounded-xl text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Email Resmi PPID</Label>
            <Input
              value={config.emailPpid}
              onChange={(e) => setConfig((p) => ({ ...p, emailPpid: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Jam Layanan PPID</Label>
            <Input
              value={config.jamLayanan}
              onChange={(e) => setConfig((p) => ({ ...p, jamLayanan: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Alamat Sekretariat</Label>
            <Input
              value={config.alamatSekretariat}
              onChange={(e) => setConfig((p) => ({ ...p, alamatSekretariat: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Daftar Informasi Publik */}
      <Card className="rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div>
            <CardTitle className="text-sm font-bold uppercase tracking-wider">
              Daftar Informasi Publik ({config.items.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Kelola dokumen Informasi Berkala, Serta-Merta, dan Setiap Saat.
            </CardDescription>
          </div>
          <Button size="sm" onClick={handleAddItem} className="h-9 rounded-xl gap-1.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Dokumen</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {config.items.map((item, idx) => (
            <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="font-mono text-[10px]">
                  #{idx + 1} • {item.kategori.toUpperCase()}
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveItem(item.id)}
                  className="h-7 px-2 text-rose-600 hover:bg-rose-50 text-xs gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="md:col-span-6 space-y-1">
                  <Label className="text-[11px] font-bold">Judul Informasi *</Label>
                  <Input
                    value={item.judul}
                    onChange={(e) => handleUpdateItem(item.id, 'judul', e.target.value)}
                    placeholder="Contoh: Dokumen APBDes 2026"
                    className="h-9 rounded-lg text-xs"
                  />
                </div>
                <div className="md:col-span-3 space-y-1">
                  <Label className="text-[11px] font-bold">Kategori</Label>
                  <select
                    value={item.kategori}
                    onChange={(e) => handleUpdateItem(item.id, 'kategori', e.target.value as PpidCategory)}
                    className="w-full h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    <option value="berkala">Berkala</option>
                    <option value="serta-merta">Serta-Merta</option>
                    <option value="setiap-saat">Setiap Saat</option>
                  </select>
                </div>
                <div className="md:col-span-3 space-y-1">
                  <Label className="text-[11px] font-bold">Tahun</Label>
                  <Input
                    value={item.tahun}
                    onChange={(e) => handleUpdateItem(item.id, 'tahun', e.target.value)}
                    className="h-9 rounded-lg text-xs font-mono"
                  />
                </div>
                <div className="md:col-span-6 space-y-1">
                  <Label className="text-[11px] font-bold">Link Dokumen / Halaman</Label>
                  <Input
                    value={item.fileUrl || ''}
                    onChange={(e) => handleUpdateItem(item.id, 'fileUrl', e.target.value)}
                    placeholder="https://drive.google.com/... atau /tata-kelola-desa"
                    className="h-9 rounded-lg text-xs"
                  />
                </div>
                <div className="md:col-span-6 space-y-1">
                  <Label className="text-[11px] font-bold">Penanggung Jawab</Label>
                  <Input
                    value={item.penanggungJawab || ''}
                    onChange={(e) => handleUpdateItem(item.id, 'penanggungJawab', e.target.value)}
                    placeholder="Contoh: Kaur Keuangan"
                    className="h-9 rounded-lg text-xs"
                  />
                </div>
                <div className="md:col-span-12 space-y-1">
                  <Label className="text-[11px] font-bold">Ringkasan</Label>
                  <Textarea
                    rows={2}
                    value={item.ringkasan}
                    onChange={(e) => handleUpdateItem(item.id, 'ringkasan', e.target.value)}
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
