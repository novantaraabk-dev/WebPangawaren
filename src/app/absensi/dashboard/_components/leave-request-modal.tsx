'use client';

import React, { useMemo, useState } from 'react';
import { doc, writeBatch, Firestore } from 'firebase/firestore';
import { format } from 'date-fns';
import {
  CalendarDays,
  FileText,
  Briefcase,
  Stethoscope,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  expandLeaveDateRange,
  fileToBase64,
  getExtensionFromFile,
  LEAVE_TYPE_META,
  LeaveRequestType,
} from '@/lib/attendance-leave';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface LeaveRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  db: Firestore | null;
  userUid: string;
  personelNama: string;
  personelJabatan: string;
  settings: any;
}

export function LeaveRequestModal({
  open,
  onOpenChange,
  db,
  userUid,
  personelNama,
  personelJabatan,
  settings,
}: LeaveRequestModalProps) {
  const { toast } = useToast();
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const [leaveType, setLeaveType] = useState<LeaveRequestType>('cuti');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [keterangan, setKeterangan] = useState('');
  const [tujuanDinas, setTujuanDinas] = useState('');
  const [nomorSppd, setNomorSppd] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const meta = LEAVE_TYPE_META[leaveType];

  const expandedDates = useMemo(() => {
    const workDays: string[] = settings?.hari_kerja || ['senin', 'selasa', 'rabu', 'kamis', 'jumat'];
    const holidays: string[] = settings?.hari_libur || [];
    return expandLeaveDateRange(startDate, endDate || startDate, workDays, holidays);
  }, [startDate, endDate, settings]);

  const resetForm = () => {
    setStartDate(todayStr);
    setEndDate(todayStr);
    setKeterangan('');
    setTujuanDinas('');
    setNomorSppd('');
    setSelectedFile(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast({
        variant: 'destructive',
        title: 'Ukuran File Terlalu Besar',
        description: 'Maksimal ukuran file bukti dokumen adalah 5 MB.',
      });
      e.target.value = '';
      return;
    }

    const allowed = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (file.type && !allowed.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Format File Tidak Didukung',
        description: 'Unggah dokumen dalam format PDF, JPG, PNG, atau WEBP.',
      });
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !userUid) return;

    if (expandedDates.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Rentang Tanggal Tidak Valid',
        description: 'Pastikan Tanggal Selesai tidak lebih awal dari Tanggal Mulai.',
      });
      return;
    }

    if (leaveType === 'cuti' && !keterangan.trim()) {
      toast({
        variant: 'destructive',
        title: 'Keperluan Cuti Wajib Diisi',
        description: 'Tuliskan keperluan atau alasan pengajuan cuti Anda.',
      });
      return;
    }

    if (leaveType === 'dinas_luar' && !tujuanDinas.trim()) {
      toast({
        variant: 'destructive',
        title: 'Tujuan Dinas Luar Wajib Diisi',
        description: 'Tuliskan lokasi/instansi dan tujuan dinas luar Anda.',
      });
      return;
    }

    if (!selectedFile) {
      toast({
        variant: 'destructive',
        title: `${meta.docLabel} Wajib Diunggah`,
        description: `Silakan lampirkan ${meta.docLabel} (PDF atau Foto) sebagai bukti pengajuan.`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Upload bukti dokumen ke Google Drive via /api/upload-drive
      const base64Data = await fileToBase64(selectedFile);
      const ext = getExtensionFromFile(selectedFile);
      const cleanName = (personelNama || 'Perangkat')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 28);
      const targetFileName = `${meta.filePrefix}_${cleanName}_${startDate}.${ext}`;

      const uploadResp = await fetch('/api/upload-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          strict: true,
          folderId: settings?.drive_folder_id || '',
          files: [
            {
              fieldName: meta.jenisDokumen,
              targetFileName,
              mimeType: selectedFile.type || (ext === 'pdf' ? 'application/pdf' : 'image/jpeg'),
              extension: ext,
              base64Data,
            },
          ],
        }),
      });

      const uploadJson = await uploadResp.json();
      if (!uploadResp.ok || !uploadJson?.success || !uploadJson?.driveFiles?.[0]?.uploaded) {
        throw new Error(
          uploadJson?.error ||
            uploadJson?.driveFiles?.[0]?.error ||
            'Gagal mengunggah dokumen ke Google Drive. Pastikan pengaturan Google Apps Script aktif.'
        );
      }

      const uploadedFile = uploadJson.driveFiles[0];

      // 2. Simpan ke Firestore koleksi absensi untuk setiap tanggal kerja dalam rentang
      const pengajuanId = `req_${userUid}_${Date.now()}`;
      const nowIso = new Date().toISOString();
      const batch = writeBatch(db);

      const finalKeterangan =
        leaveType === 'dinas_luar'
          ? keterangan.trim() || `Dinas Luar ke ${tujuanDinas.trim()}`
          : leaveType === 'sakit'
            ? keterangan.trim() || 'Sakit (Surat Keterangan Dokter terlampir)'
            : keterangan.trim();

      for (const tgl of expandedDates) {
        const docId = `${userUid}_${tgl}`;
        batch.set(
          doc(db, 'absensi', docId),
          {
            id: docId,
            personel_id: userUid,
            nama: personelNama || 'Perangkat Desa',
            jabatan: personelJabatan || 'Perangkat Desa',
            tanggal: tgl,
            status: leaveType,
            pengajuan_id: pengajuanId,
            tanggal_mulai: startDate,
            tanggal_selesai: endDate || startDate,
            keterangan: finalKeterangan,
            tujuan_dinas: leaveType === 'dinas_luar' ? tujuanDinas.trim() : '',
            nomor_sppd: leaveType === 'dinas_luar' ? nomorSppd.trim() : '',
            bukti_dokumen: {
              fileName: uploadedFile.fileName || targetFileName,
              fileUrl: uploadedFile.fileUrl,
              fileId: uploadedFile.fileId || '',
              mimeType: uploadedFile.mimeType || selectedFile.type || 'application/pdf',
              jenisDokumen: meta.jenisDokumen,
              uploadedAt: nowIso,
            },
            approval_status: 'menunggu',
            catatan_admin: '',
            input_by: 'personel',
            created_at: nowIso,
            updated_at: nowIso,
          },
          { merge: true }
        );
      }

      await batch.commit();

      toast({
        title: `Pengajuan ${meta.label} Terkirim`,
        description: `${expandedDates.length} hari tercatat dengan status Menunggu Verifikasi Admin.`,
      });

      resetForm();
      onOpenChange(false);
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Gagal Mengirim Pengajuan',
        description: err?.message || 'Terjadi kesalahan saat mengirim pengajuan.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0e1620] text-white border border-white/15 p-5 sm:p-6">
        <DialogHeader className="text-left space-y-1">
          <DialogTitle className="font-condensed font-extrabold text-lg uppercase tracking-wide text-white flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[#2DD4BF]" />
            Pengajuan Cuti, Sakit &amp; Dinas Luar
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-300">
            Lengkapi keterangan dan unggah bukti dokumen resmi untuk diverifikasi Admin Absensi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Pilihan Jenis Pengajuan */}
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Jenis Pengajuan
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'cuti', label: 'Cuti', icon: FileText },
                  { id: 'dinas_luar', label: 'Dinas Luar', icon: Briefcase },
                  { id: 'sakit', label: 'Sakit', icon: Stethoscope },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = leaveType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLeaveType(opt.id)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border text-xs font-extrabold uppercase tracking-wide transition-all cursor-pointer',
                      active
                        ? 'bg-[#2DD4BF] text-[#09181B] border-[#2DD4BF] shadow-md'
                        : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rentang Tanggal */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="leave-start" className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Tanggal Mulai
              </Label>
              <Input
                id="leave-start"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (e.target.value > endDate) setEndDate(e.target.value);
                }}
                required
                className="bg-white/10 border-white/20 text-white rounded-xl h-10 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="leave-end" className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Tanggal Selesai
              </Label>
              <Input
                id="leave-end"
                type="date"
                min={startDate}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="bg-white/10 border-white/20 text-white rounded-xl h-10 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-200">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#2DD4BF] shrink-0" />
            <span>
              Total tercakup: <strong className="text-[#2DD4BF]">{expandedDates.length} hari kerja</strong>{' '}
              (otomatis melewati hari libur).
            </span>
          </div>

          {/* Field Dinamis Berdasarkan Jenis */}
          {leaveType === 'dinas_luar' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="tujuan-dinas" className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Tujuan Dinas Luar <span className="text-rose-400">*</span>
                </Label>
                <Input
                  id="tujuan-dinas"
                  placeholder="Contoh: Rapat Koordinasi di Kecamatan Karangpucung / Dispermades Cilacap"
                  value={tujuanDinas}
                  onChange={(e) => setTujuanDinas(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 rounded-xl h-10 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nomor-sppd" className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Nomor SPPD (Opsional)
                </Label>
                <Input
                  id="nomor-sppd"
                  placeholder="Contoh: 094/12/2026"
                  value={nomorSppd}
                  onChange={(e) => setNomorSppd(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 rounded-xl h-10 text-xs"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="leave-keterangan" className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              {leaveType === 'cuti'
                ? 'Keperluan Cuti'
                : leaveType === 'dinas_luar'
                  ? 'Rincian Kegiatan Dinas (Opsional)'
                  : 'Keterangan Sakit (Opsional)'}
              {leaveType === 'cuti' && <span className="text-rose-400"> *</span>}
            </Label>
            <Textarea
              id="leave-keterangan"
              rows={3}
              required={leaveType === 'cuti'}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder={
                leaveType === 'cuti'
                  ? 'Tuliskan keperluan cuti Anda secara jelas...'
                  : leaveType === 'dinas_luar'
                    ? 'Agenda atau hasil kegiatan dinas luar...'
                    : 'Catatan singkat kondisi kesehatan (opsional)...'
              }
              className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 rounded-xl text-xs"
            />
          </div>

          {/* Upload Dokumen */}
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Upload {meta.docLabel} <span className="text-rose-400">*</span>
            </Label>
            <label
              htmlFor="leave-file-input"
              className={cn(
                'flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center',
                selectedFile
                  ? 'border-[#2DD4BF]/70 bg-[#2DD4BF]/10'
                  : 'border-white/20 bg-white/5 hover:border-[#2DD4BF]/50'
              )}
            >
              <Upload className="h-5 w-5 text-[#2DD4BF]" />
              {selectedFile ? (
                <div className="space-y-0.5 max-w-full">
                  <p className="text-xs font-bold text-white truncate max-w-[280px] sm:max-w-[360px]">
                    {selectedFile.name}
                  </p>
                  <p className="text-[10px] text-[#2DD4BF] font-mono">
                    {(selectedFile.size / 1024).toFixed(0)} KB • Siap diunggah
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-white">
                    Pilih File {meta.docLabel}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Format PDF, JPG, atau PNG (Maks. 5 MB)
                  </p>
                </div>
              )}
              <input
                id="leave-file-input"
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {selectedFile && (
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="inline-flex items-center gap-1 text-[10px] text-rose-400 hover:text-rose-300"
              >
                <X className="h-3 w-3" /> Hapus file terpilih
              </button>
            )}
          </div>

          <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Pengajuan berstatus <strong>Menunggu Verifikasi</strong> sampai Admin Absensi memeriksa dokumen dan menyetujuinya.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#2DD4BF] hover:bg-[#14b8a6] text-[#09181B] font-extrabold text-xs uppercase tracking-wider gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Mengunggah dokumen...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Kirim Pengajuan</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
