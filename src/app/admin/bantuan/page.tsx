'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ExternalLink,
  Eye,
  HelpCircle,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import {
  DEFAULT_FAQ_BANTUAN_CONFIG,
  FAQ_CONFIG_DOC_ID,
  FaqBantuanConfig,
  FaqCategory,
  FaqItem,
  PORTAL_SETTINGS_COLLECTION,
} from '@/lib/portal-modules-config';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AdminBantuanPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [config, setConfig] = useState<FaqBantuanConfig>(DEFAULT_FAQ_BANTUAN_CONFIG);
  const [isSaving, setIsSaving] = useState(false);

  const faqRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, FAQ_CONFIG_DOC_ID);
  }, [firestore]);

  const { data: remoteData } = useDoc<FaqBantuanConfig>(faqRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  useEffect(() => {
    if (remoteData) {
      setConfig({
        ...DEFAULT_FAQ_BANTUAN_CONFIG,
        ...remoteData,
        items: Array.isArray(remoteData.items) && remoteData.items.length > 0 ? remoteData.items : DEFAULT_FAQ_BANTUAN_CONFIG.items,
      });
    }
  }, [remoteData]);

  const handleAddFaq = () => {
    const item: FaqItem = {
      id: `faq-${Date.now()}`,
      kategori: 'umum',
      pertanyaan: '',
      jawaban: '',
    };
    setConfig((p) => ({ ...p, items: [item, ...p.items] }));
  };

  const handleUpdateFaq = (id: string, field: keyof FaqItem, value: string) => {
    setConfig((p) => ({
      ...p,
      items: p.items.map((it) => (it.id === id ? { ...it, [field]: value } : it)),
    }));
  };

  const handleRemoveFaq = (id: string) => {
    setConfig((p) => ({ ...p, items: p.items.filter((it) => it.id !== id) }));
  };

  const handleSave = async () => {
    if (!firestore) return;
    setIsSaving(true);
    try {
      const cleaned = config.items.filter((it) => it.pertanyaan.trim() !== '' && it.jawaban.trim() !== '');
      await setDoc(
        doc(firestore, PORTAL_SETTINGS_COLLECTION, FAQ_CONFIG_DOC_ID),
        {
          ...config,
          items: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      toast({
        title: 'FAQ & Bantuan Disimpan',
        description: `${cleaned.length} pertanyaan FAQ berhasil disimpan dan aktif di /bantuan.`,
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Menyimpan',
        description: err?.message || 'Terjadi kesalahan saat menyimpan FAQ.',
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
            <HelpCircle className="h-5 w-5 text-sky-600" />
            <span>Kelola FAQ &amp; Pusat Bantuan Warga</span>
          </h1>
          <p className="text-xs text-slate-500">
            Atur daftar pertanyaan umum (FAQ), jam pelayanan, dan kontak WhatsApp bantuan warga.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/bantuan" target="_blank">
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
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold uppercase tracking-wider">Info Layanan &amp; Kontak Bantuan</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Jam Pelayanan Balai Desa</Label>
            <Input
              value={config.jamPelayanan}
              onChange={(e) => setConfig((p) => ({ ...p, jamPelayanan: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">No. WhatsApp Bantuan</Label>
            <Input
              value={config.kontakWaBantuan}
              onChange={(e) => setConfig((p) => ({ ...p, kontakWaBantuan: e.target.value }))}
              className="h-9 rounded-xl text-xs font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold">Alamat Kantor Desa</Label>
            <Input
              value={config.alamatKantor}
              onChange={(e) => setConfig((p) => ({ ...p, alamatKantor: e.target.value }))}
              className="h-9 rounded-xl text-xs"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div>
            <CardTitle className="text-sm font-bold uppercase tracking-wider">
              Daftar Pertanyaan FAQ ({config.items.length})
            </CardTitle>
            <CardDescription className="text-xs">Pertanyaan yang sering ditanyakan oleh warga desa.</CardDescription>
          </div>
          <Button size="sm" onClick={handleAddFaq} className="h-9 rounded-xl gap-1.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah FAQ</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {config.items.map((item, idx) => (
            <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    #{idx + 1}
                  </Badge>
                  <select
                    value={item.kategori}
                    onChange={(e) => handleUpdateFaq(item.id, 'kategori', e.target.value as FaqCategory)}
                    className="h-7 rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-semibold"
                  >
                    <option value="surat">Layanan Surat</option>
                    <option value="kependudukan">Kependudukan &amp; Capil</option>
                    <option value="pbb">PBB-P2</option>
                    <option value="umkm">UMKM Desa</option>
                    <option value="umum">Layanan Umum</option>
                  </select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveFaq(item.id)}
                  className="h-7 px-2 text-rose-600 hover:bg-rose-50 text-xs gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </Button>
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Pertanyaan *</Label>
                <Input
                  value={item.pertanyaan}
                  onChange={(e) => handleUpdateFaq(item.id, 'pertanyaan', e.target.value)}
                  placeholder="Tuliskan pertanyaan warga..."
                  className="h-9 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Jawaban *</Label>
                <Textarea
                  rows={2}
                  value={item.jawaban}
                  onChange={(e) => handleUpdateFaq(item.id, 'jawaban', e.target.value)}
                  placeholder="Tuliskan jawaban resmi dan jelas..."
                  className="rounded-lg text-xs"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
