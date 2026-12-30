'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Award,
  RefreshCw,
  Save,
  Loader2,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { StatistikIndeksData, StatistikIndeksStrategicStep } from '@/lib/types';
import {
  OFFICIAL_INDEKS_DESA_2026,
  OFFICIAL_INDEKS_INDICATORS_2026,
  OFFICIAL_INDEKS_SUBDIMENSIONS_2026,
  OFFICIAL_STRATEGIC_STEPS_2026,
} from '@/lib/indeks-desa-pangawaren';

interface AdminIndeksEditorProps {
  initialData?: Partial<StatistikIndeksData>;
  onSave: (data: Partial<StatistikIndeksData>, summary: string) => Promise<void>;
  isSaving: boolean;
}

export function AdminIndeksEditor({
  initialData,
  onSave,
  isSaving,
}: AdminIndeksEditorProps) {
  const [form, setForm] = useState<Partial<StatistikIndeksData>>(() => ({
    ...OFFICIAL_INDEKS_DESA_2026,
    ...(initialData || {}),
    dimensions:
      Array.isArray(initialData?.dimensions) && initialData.dimensions.length > 0
        ? initialData.dimensions
        : OFFICIAL_INDEKS_DESA_2026.dimensions,
    strategicSteps:
      Array.isArray(initialData?.strategicSteps) && initialData.strategicSteps.length > 0
        ? initialData.strategicSteps
        : OFFICIAL_STRATEGIC_STEPS_2026,
  }));
  const [loadedOfficialFlag, setLoadedOfficialFlag] = useState(false);

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setForm((prev) => ({
        ...prev,
        ...initialData,
        dimensions:
          Array.isArray(initialData.dimensions) && initialData.dimensions.length > 0
            ? initialData.dimensions
            : prev.dimensions || OFFICIAL_INDEKS_DESA_2026.dimensions,
        strategicSteps:
          Array.isArray(initialData.strategicSteps) && initialData.strategicSteps.length > 0
            ? initialData.strategicSteps
            : prev.strategicSteps || OFFICIAL_STRATEGIC_STEPS_2026,
      }));
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dimCount = (form.dimensions || []).length;
    const indCount = (form.indicators || OFFICIAL_INDEKS_INDICATORS_2026).length;
    const summary = `Pembaruan Indeks Desa ${form.tahun || 2026}: Skor ${form.skorTotal} (${form.skorMentah ?? 507}/${form.skorMaks ?? 635}), Status ${form.status}, ${dimCount} Dimensi & ${indCount} Indikator Kemendesa`;
    onSave(
      {
        ...form,
        subDimensions: form.subDimensions || OFFICIAL_INDEKS_SUBDIMENSIONS_2026,
        indicators: form.indicators || OFFICIAL_INDEKS_INDICATORS_2026,
      },
      summary
    );
    setLoadedOfficialFlag(false);
  };

  const handleLoadKemendesa2026 = () => {
    setForm({
      ...OFFICIAL_INDEKS_DESA_2026,
      dimensions: OFFICIAL_INDEKS_DESA_2026.dimensions.map((d) => ({ ...d })),
      subDimensions: OFFICIAL_INDEKS_SUBDIMENSIONS_2026.map((s) => ({ ...s })),
      strategicSteps: OFFICIAL_STRATEGIC_STEPS_2026.map((s) => ({ ...s })),
      indicators: OFFICIAL_INDEKS_INDICATORS_2026.map((i) => ({ ...i })),
    });
    setLoadedOfficialFlag(true);
  };

  const isStale =
    typeof initialData?.skorTotal === 'number' &&
    initialData.skorTotal !== OFFICIAL_INDEKS_DESA_2026.skorTotal;

  const steps: StatistikIndeksStrategicStep[] =
    Array.isArray(form.strategicSteps) && form.strategicSteps.length > 0
      ? form.strategicSteps
      : OFFICIAL_STRATEGIC_STEPS_2026;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 neu-card-elevated rounded-[28px] border border-white/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Modul 8 • Indeks Desa 2026 (Kemendesa PDT • 33.01.12.2002)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-condensed font-bold uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-sky-600 dark:text-sky-400" />
            Kelola Status &amp; Indeks Desa (ID {form.tahun || 2026})
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Data resmi id.kemendesa.go.id (Kepmen Desa PDT No. 728 Tahun 2026): Skor <strong>79,84</strong> (507/635 • <strong>Desa Mandiri</strong>), naik +2,20 poin dari 2025 (77,64 • Desa Maju), 6 Dimensi, 13 Sub-Dimensi &amp; 127 Indikator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={handleLoadKemendesa2026}
            className="h-11 px-4 rounded-xl text-xs font-bold gap-2 border-emerald-600/40 text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Muat Data Resmi Kemendesa 2026 (79,84)</span>
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="neu-btn-dark text-[#d4e157] font-bold text-xs rounded-xl h-11 px-6 gap-2 border border-white/10 shrink-0"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Simpan Data Indeks Desa</span>
          </Button>
        </div>
      </div>

      {/* Info sinkronisasi Firestore */}
      {(isStale || loadedOfficialFlag) && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
            loadedOfficialFlag
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/50 text-amber-900 dark:text-amber-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            {loadedOfficialFlag ? (
              <>
                <p className="font-bold">Data resmi Kemendesa 2026 Desa Pangawaren (Skor 79,84 • 507/635 • Desa Mandiri • 127 indikator) telah dimuat ke form.</p>
                <p>Klik <strong>&quot;Simpan Data Indeks Desa&quot;</strong> di kanan atas untuk menyimpan langsung ke Firestore (<code>villageProfile/statistics</code>).</p>
              </>
            ) : (
              <>
                <p className="font-bold">Data tersimpan di database saat ini masih skor {initialData?.skorTotal} ({initialData?.status || 'lama'}).</p>
                <p>Klik <strong>&quot;Muat Data Resmi Kemendesa 2026 (79,84)&quot;</strong> lalu <strong>&quot;Simpan Data Indeks Desa&quot;</strong> untuk memperbarui Firestore ke data resmi 2026 (79,84 • Desa Mandiri • 507/635).</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Grid 1: Skor Indeks Desa & Status */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <h3 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-sm sm:text-base border-b border-stone-200/60 dark:border-white/10 pb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          1. Skor Agregat &amp; Status Kemajuan Desa ({form.tahun || 2026})
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tahun</Label>
            <Input
              type="number"
              value={form.tahun ?? 2026}
              onChange={(e) => setForm({ ...form, tahun: Number(e.target.value) || 2026 })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Skor Total (0–100)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.skorTotal ?? 79.84}
              onChange={(e) => setForm({ ...form, skorTotal: Number(e.target.value) || 0 })}
              className="neu-inset h-10 text-xs font-bold text-emerald-700 dark:text-emerald-300"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Skor Mentah</Label>
            <Input
              type="number"
              value={form.skorMentah ?? 507}
              onChange={(e) => setForm({ ...form, skorMentah: Number(e.target.value) || 0 })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Skor Maksimal</Label>
            <Input
              type="number"
              value={form.skorMaks ?? 635}
              onChange={(e) => setForm({ ...form, skorMaks: Number(e.target.value) || 635 })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Status Definitif Desa</Label>
            <Input
              type="text"
              value={form.status || 'Desa Mandiri'}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Status Tahun Sebelumnya</Label>
            <Input
              type="text"
              value={form.statusSebelumnya || 'Desa Maju'}
              onChange={(e) => setForm({ ...form, statusSebelumnya: e.target.value })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Skor Sebelumnya (2025)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.skorSebelumnya ?? 77.64}
              onChange={(e) => setForm({ ...form, skorSebelumnya: Number(e.target.value) || 0 })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Kode Wilayah Kemendesa</Label>
            <Input
              type="text"
              value={form.kodeDesa || '33.01.12.2002'}
              onChange={(e) => setForm({ ...form, kodeDesa: e.target.value })}
              className="neu-inset h-10 text-xs font-mono font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Dasar Hukum</Label>
            <Input
              type="text"
              value={form.dasarHukum || 'Kepmen Desa PDT No. 728 Tahun 2026'}
              onChange={(e) => setForm({ ...form, dasarHukum: e.target.value })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Judul Banner Indeks Desa</Label>
            <Input
              type="text"
              value={form.bannerTitle || 'Status Desa: DESA MANDIRI (Skor Indeks Desa 2026: 79.84)'}
              onChange={(e) => setForm({ ...form, bannerTitle: e.target.value })}
              className="neu-inset h-10 text-xs font-bold"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Uraian / Deskripsi Banner Indeks Desa</Label>
          <Textarea
            value={form.bannerDesc || ''}
            onChange={(e) => setForm({ ...form, bannerDesc: e.target.value })}
            rows={2}
            className="neu-inset text-xs rounded-xl"
          />
        </div>
      </Card>

      {/* Grid 2: 6 Dimensi Resmi Indeks Desa 2026 */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div className="border-b border-stone-200/60 dark:border-white/10 pb-3">
          <h3 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-sm sm:text-base">
            2. Nilai 6 Dimensi Resmi Indeks Desa {form.tahun || 2026}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Rincian 6 dimensi Kemendesa (127 indikator total • 507/635 • 25 Super Prioritas &amp; 10 Prioritas).
          </p>
        </div>

        <div className="space-y-3.5">
          {(form.dimensions || []).map((dim, idx) => (
            <div key={dim.id || idx} className="p-4 neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 space-y-3">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 flex-1">
                  <span className="h-6 w-6 rounded-lg bg-[#070b10] text-[#d4e157] font-condensed font-bold text-xs flex items-center justify-center shrink-0">
                    {dim.no || idx + 1}
                  </span>
                  <Input
                    type="text"
                    value={dim.fullName || dim.name}
                    onChange={(e) => {
                      const copy = [...(form.dimensions || [])];
                      copy[idx] = { ...copy[idx], fullName: e.target.value, name: e.target.value.replace(/^Dimensi\s+/i, '') };
                      setForm({ ...form, dimensions: copy });
                    }}
                    className="h-8 neu-inset text-xs font-bold max-w-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Label className="text-[10.5px] font-bold">Mentah:</Label>
                    <Input
                      type="number"
                      value={dim.scoreRaw ?? ''}
                      onChange={(e) => {
                        const raw = Number(e.target.value) || 0;
                        const copy = [...(form.dimensions || [])];
                        const max = copy[idx].scoreMax || (copy[idx].totalIndicators || 1) * 5;
                        copy[idx] = {
                          ...copy[idx],
                          scoreRaw: raw,
                          percent: Number(((raw / max) * 100).toFixed(2)),
                          scoreAvg: Number((raw / (copy[idx].totalIndicators || 1)).toFixed(2)),
                        };
                        setForm({ ...form, dimensions: copy });
                      }}
                      className="h-8 w-16 neu-inset text-xs font-bold"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Label className="text-[10.5px] font-bold">Maks:</Label>
                    <Input
                      type="number"
                      value={dim.scoreMax ?? (dim.totalIndicators || 0) * 5}
                      onChange={(e) => {
                        const max = Number(e.target.value) || 1;
                        const copy = [...(form.dimensions || [])];
                        const raw = copy[idx].scoreRaw ?? 0;
                        copy[idx] = {
                          ...copy[idx],
                          scoreMax: max,
                          percent: Number(((raw / max) * 100).toFixed(2)),
                        };
                        setForm({ ...form, dimensions: copy });
                      }}
                      className="h-8 w-16 neu-inset text-xs font-bold"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Label className="text-[10.5px] font-bold">%:</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={dim.percent ?? ''}
                      onChange={(e) => {
                        const copy = [...(form.dimensions || [])];
                        copy[idx] = { ...copy[idx], percent: Number(e.target.value) || 0 };
                        setForm({ ...form, dimensions: copy });
                      }}
                      className="h-8 w-16 neu-inset text-xs font-bold text-sky-700 dark:text-sky-300"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Label className="text-[10.5px] font-bold">Avg:</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={dim.scoreAvg}
                      onChange={(e) => {
                        const copy = [...(form.dimensions || [])];
                        copy[idx] = { ...copy[idx], scoreAvg: Number(e.target.value) || 0 };
                        setForm({ ...form, dimensions: copy });
                      }}
                      className="h-8 w-16 neu-inset text-xs font-bold text-emerald-700 dark:text-emerald-300"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Label className="text-[10.5px] font-bold">Status:</Label>
                    <Input
                      type="text"
                      value={dim.status}
                      onChange={(e) => {
                        const copy = [...(form.dimensions || [])];
                        copy[idx] = { ...copy[idx], status: e.target.value };
                        setForm({ ...form, dimensions: copy });
                      }}
                      className="h-8 w-24 neu-inset text-xs font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] font-bold">Deskripsi Capaian Dimensi</Label>
                <Textarea
                  value={dim.desc}
                  onChange={(e) => {
                    const copy = [...(form.dimensions || [])];
                    copy[idx] = { ...copy[idx], desc: e.target.value };
                    setForm({ ...form, dimensions: copy });
                  }}
                  rows={2}
                  className="neu-inset text-xs rounded-xl"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Grid 3: 5 Langkah Strategis Indeks Desa */}
      <Card className="rounded-[28px] p-5 sm:p-6 neu-card-elevated border border-white/80 space-y-4">
        <div className="border-b border-stone-200/60 dark:border-white/10 pb-3">
          <h3 className="font-condensed font-bold uppercase text-slate-900 dark:text-white text-sm sm:text-base">
            3. 5 Langkah Strategis Penguatan Status Desa Mandiri
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tampil pada sub-tab &quot;5 Langkah Strategis&quot; di halaman publik /statistik?tab=indeks (disusun dari 25 Super Prioritas &amp; 10 Prioritas Kemendesa 2026).
          </p>
        </div>

        <div className="space-y-3">
          {steps.map((step, idx) => (
            <div key={idx} className="p-4 neu-inset rounded-2xl border border-stone-300/40 dark:border-white/10 space-y-2.5">
              <div className="grid sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <Label className="text-[11px] font-bold">Judul Langkah #{idx + 1}</Label>
                  <Input
                    value={step.title}
                    onChange={(e) => {
                      const copy = [...steps];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      setForm({ ...form, strategicSteps: copy });
                    }}
                    className="h-9 neu-inset text-xs font-bold mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-bold">Target / Output</Label>
                  <Input
                    value={step.target}
                    onChange={(e) => {
                      const copy = [...steps];
                      copy[idx] = { ...copy[idx], target: e.target.value };
                      setForm({ ...form, strategicSteps: copy });
                    }}
                    className="h-9 neu-inset text-xs mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-[11px] font-bold">Uraian Strategi</Label>
                <Textarea
                  value={step.desc}
                  onChange={(e) => {
                    const copy = [...steps];
                    copy[idx] = { ...copy[idx], desc: e.target.value };
                    setForm({ ...form, strategicSteps: copy });
                  }}
                  rows={2}
                  className="neu-inset text-xs rounded-xl mt-1"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </form>
  );
}
