'use client';

import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Accessibility, Loader2, Save } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import {
  A11Y_CONFIG_DOC_ID,
  A11yWidgetConfig,
  DEFAULT_A11Y_CONFIG,
  PORTAL_SETTINGS_COLLECTION,
} from '@/lib/portal-modules-config';

export function A11yWidgetSettingsForm() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [enabled, setEnabled] = useState(DEFAULT_A11Y_CONFIG.enabled);
  const [saving, setSaving] = useState(false);

  const docRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, PORTAL_SETTINGS_COLLECTION, A11Y_CONFIG_DOC_ID);
  }, [firestore]);

  const { data } = useDoc<A11yWidgetConfig>(docRef, { suppressGlobalError: true });

  useEffect(() => {
    if (data && typeof data.enabled === 'boolean') {
      setEnabled(data.enabled);
    }
  }, [data]);

  const handleSave = async () => {
    if (!firestore) return;
    setSaving(true);
    try {
      await setDoc(
        doc(firestore, PORTAL_SETTINGS_COLLECTION, A11Y_CONFIG_DOC_ID),
        { enabled, updatedAt: serverTimestamp() },
        { merge: true }
      );
      toast({
        title: 'Pengaturan Aksesibilitas Tersimpan',
        description: enabled
          ? 'Widget Aksesibilitas (Ukuran Teks & Kontras) aktif di seluruh halaman publik.'
          : 'Widget Aksesibilitas disembunyikan dari halaman publik.',
      });
    } catch (err: any) {
      toast({
        title: 'Gagal Menyimpan',
        description: err?.message || 'Terjadi kesalahan saat menyimpan ke Firestore.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-slate-200/80 dark:border-white/10 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <Accessibility className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Widget Aksesibilitas Publik
        </CardTitle>
        <CardDescription className="text-xs">
          Tampilkan tombol melayang ukuran teks (A- / A / A+) dan kontras tinggi bagi warga lansia atau pengguna dengan keterbatasan penglihatan.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Switch id="a11y-widget-toggle" checked={enabled} onCheckedChange={setEnabled} />
          <Label htmlFor="a11y-widget-toggle" className="text-xs sm:text-sm font-medium cursor-pointer">
            {enabled ? 'Aktif — Ditampilkan di halaman publik' : 'Nonaktif — Disembunyikan'}
          </Label>
        </div>
        <Button type="button" size="sm" onClick={handleSave} disabled={saving} className="gap-1.5 rounded-xl">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Simpan
        </Button>
      </CardContent>
    </Card>
  );
}
