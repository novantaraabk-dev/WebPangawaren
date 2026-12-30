'use client';

import React, { useMemo, useState } from 'react';
import { doc, writeBatch, Firestore } from 'firebase/firestore';
import { format, parseISO } from 'date-fns';
import { id as localeID } from 'date-fns/locale';
import {
  FileText,
  Briefcase,
  Stethoscope,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  FolderOpen,
  Trash2,
  Maximize2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  APPROVAL_STATUS_META,
  ApprovalStatus,
  AttendanceDocumentEvidence,
  GroupedLeaveSubmission,
  LEAVE_TYPE_META,
} from '@/lib/attendance-leave';

function extractDriveFileId(docInfo?: AttendanceDocumentEvidence): string {
  if (!docInfo) return '';
  if (docInfo.fileId && docInfo.fileId.trim()) return docInfo.fileId.trim();
  const url = docInfo.fileUrl || '';
  const dMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (dMatch?.[1]) return dMatch[1];
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch?.[1]) return idMatch[1];
  return '';
}

function isImageEvidence(docInfo?: AttendanceDocumentEvidence): boolean {
  if (!docInfo) return false;
  if (docInfo.mimeType?.toLowerCase().startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif)$/i.test(docInfo.fileName || '');
}

function InlineDocumentPreview({
  docInfo,
  docLabel,
  onExpand,
}: {
  docInfo: AttendanceDocumentEvidence;
  docLabel: string;
  onExpand: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const fileId = extractDriveFileId(docInfo);
  const isImage = isImageEvidence(docInfo);
  const previewEmbedUrl = fileId
    ? `https://drive.google.com/file/d/${fileId}/preview`
    : docInfo.fileUrl;
  const thumbnailUrl = fileId
    ? `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`
    : docInfo.fileUrl;

  return (
    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0B1220] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-50 dark:bg-white/[0.04] border-b border-slate-200/80 dark:border-white/10">
        <span className="text-[10.5px] font-bold text-slate-700 dark:text-slate-200 truncate">
          {docInfo.fileName || docLabel}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onExpand}
            title="Perbesar Pratinjau"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-200/80 hover:bg-slate-300/80 dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-white text-[10px] font-bold transition-colors cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Perbesar</span>
          </button>
          <a
            href={docInfo.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-bold transition-colors"
          >
            <ExternalLink className="h-3 w-3" />
            <span>Buka</span>
          </a>
        </div>
      </div>

      <div className="relative w-full h-52 bg-slate-100 dark:bg-slate-950 flex items-center justify-center overflow-hidden">
        {isImage && !imgFailed ? (
          <img
            src={thumbnailUrl}
            alt={docInfo.fileName || docLabel}
            onError={() => setImgFailed(true)}
            onClick={onExpand}
            className="w-full h-full object-contain cursor-zoom-in"
          />
        ) : (
          <iframe
            src={previewEmbedUrl}
            title={docInfo.fileName || docLabel}
            className="w-full h-full border-0"
            allow="autoplay"
            loading="lazy"
          />
        )}
      </div>
    </div>
  );
}

interface LeaveSubmissionsPanelProps {
  db: Firestore | null;
  adminName: string;
  submissions: GroupedLeaveSubmission[];
  onUpdated?: () => void;
}

export function LeaveSubmissionsPanel({
  db,
  adminName,
  submissions,
  onUpdated,
}: LeaveSubmissionsPanelProps) {
  const { toast } = useToast();
  const [filterStatus, setFilterStatus] = useState<'semua' | ApprovalStatus>('semua');
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [previewModal, setPreviewModal] = useState<{
    title: string;
    docInfo: AttendanceDocumentEvidence;
  } | null>(null);

  const pendingCount = useMemo(
    () => submissions.filter((s) => s.approval_status === 'menunggu').length,
    [submissions]
  );

  const filtered = useMemo(() => {
    if (filterStatus === 'semua') return submissions;
    return submissions.filter((s) => s.approval_status === filterStatus);
  }, [submissions, filterStatus]);

  const handleDecision = async (
    item: GroupedLeaveSubmission,
    decision: 'disetujui' | 'ditolak'
  ) => {
    if (!db) return;
    setProcessingId(item.pengajuan_id);
    try {
      const batch = writeBatch(db);
      const nowIso = new Date().toISOString();
      const catatan = (noteById[item.pengajuan_id] || '').trim();

      for (const docId of item.docIds) {
        batch.set(
          doc(db, 'absensi', docId),
          {
            approval_status: decision,
            catatan_admin: catatan,
            approved_by: adminName,
            approved_at: nowIso,
            updated_at: nowIso,
          },
          { merge: true }
        );
      }

      await batch.commit();
      onUpdated?.();
      toast({
        title:
          decision === 'disetujui'
            ? `Pengajuan ${LEAVE_TYPE_META[item.status].label} Disetujui`
            : `Pengajuan ${LEAVE_TYPE_META[item.status].label} Ditolak`,
        description: `${item.nama} (${item.dates.length} hari) telah diperbarui.`,
      });
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Gagal Memperbarui Status',
        description: err?.message || 'Terjadi kesalahan saat menyimpan verifikasi.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (item: GroupedLeaveSubmission) => {
    if (!db) return;
    const typeLabel = LEAVE_TYPE_META[item.status].label;
    const confirmed = window.confirm(
      `Hapus pengajuan ${typeLabel} milik ${item.nama} (${item.dates.length} hari)?\n\nData ini akan dihapus permanen dari Monitoring Admin dan Riwayat Absensi Personal.`
    );
    if (!confirmed) return;

    setProcessingId(item.pengajuan_id);
    try {
      const batch = writeBatch(db);
      for (const docId of item.docIds) {
        batch.delete(doc(db, 'absensi', docId));
      }
      await batch.commit();
      onUpdated?.();
      toast({
        title: `Pengajuan ${typeLabel} Dihapus`,
        description: `Data ${item.nama} (${item.dates.length} hari) telah dihapus dari Monitoring dan Absensi Personal.`,
      });
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Gagal Menghapus Pengajuan',
        description: err?.message || 'Pastikan akun Anda memiliki izin Admin Absensi.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const formatDateRange = (start: string, end: string) => {
    try {
      const s = format(parseISO(start), 'd MMM yyyy', { locale: localeID });
      if (!end || start === end) return s;
      const e = format(parseISO(end), 'd MMM yyyy', { locale: localeID });
      return `${s} – ${e}`;
    } catch {
      return start;
    }
  };

  const getTypeIcon = (status: GroupedLeaveSubmission['status']) => {
    if (status === 'cuti') return FileText;
    if (status === 'dinas_luar') return Briefcase;
    return Stethoscope;
  };

  return (
    <section className="bg-white dark:bg-[#111927] rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-white/10 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-condensed font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              Pengajuan Cuti, Sakit &amp; Dinas Luar
            </h2>
            {pendingCount > 0 && (
              <Badge className="bg-amber-500 text-white border-0 text-[10px] font-extrabold px-2 py-0.5">
                {pendingCount} Menunggu
              </Badge>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Rincian keterangan perangkat beserta pratinjau dokumen Surat Cuti, SPPD, atau Surat Dokter yang diunggah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'semua', label: `Semua (${submissions.length})` },
              { id: 'menunggu', label: `Menunggu (${pendingCount})` },
              { id: 'disetujui', label: 'Disetujui' },
              { id: 'ditolak', label: 'Ditolak' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer border',
                filterStatus === tab.id
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-violet-600 dark:border-violet-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-300 dark:border-white/10'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02] space-y-1.5">
          <FolderOpen className="h-7 w-7 text-slate-400 mx-auto" />
          <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
            Belum ada pengajuan Cuti, Sakit, atau Dinas Luar pada periode ini
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filtered.map((item) => {
            const typeMeta = LEAVE_TYPE_META[item.status];
            const approvalMeta = APPROVAL_STATUS_META[item.approval_status];
            const Icon = getTypeIcon(item.status);
            const isBusy = processingId === item.pengajuan_id;

            return (
              <div
                key={item.pengajuan_id}
                className={cn(
                  'rounded-2xl border p-4 space-y-3 transition-all',
                  item.approval_status === 'menunggu'
                    ? 'border-amber-300 bg-amber-50/40 dark:border-amber-500/40 dark:bg-amber-950/15'
                    : 'border-slate-200 bg-slate-50/60 dark:border-white/10 dark:bg-white/[0.03]'
                )}
              >
                {/* Header Kartu */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'h-9 w-9 rounded-xl flex items-center justify-center shrink-0',
                        typeMeta.badgeClass
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold uppercase text-slate-900 dark:text-white truncate">
                        {item.nama}
                      </p>
                      <p className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 truncate">
                        {item.jabatan}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge className={cn('text-[9.5px] font-extrabold uppercase border-0', typeMeta.badgeClass)}>
                      {typeMeta.label}
                    </Badge>
                    <Badge variant="outline" className={cn('text-[9px] font-bold uppercase', approvalMeta.badgeClass)}>
                      {approvalMeta.label}
                    </Badge>
                  </div>
                </div>

                {/* Rincian Tanggal & Keterangan */}
                <div className="rounded-xl bg-white dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                      <Clock className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                      {formatDateRange(item.tanggal_mulai, item.tanggal_selesai)}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {item.dates.length} hari kerja
                    </span>
                  </div>

                  {item.tujuan_dinas && (
                    <p className="text-slate-800 dark:text-slate-100">
                      <span className="font-bold text-slate-500 dark:text-slate-400">Tujuan Dinas: </span>
                      {item.tujuan_dinas}
                    </p>
                  )}

                  {item.nomor_sppd && (
                    <p className="font-mono text-[11px] text-indigo-700 dark:text-indigo-300 font-bold">
                      No. SPPD: {item.nomor_sppd}
                    </p>
                  )}

                  {item.keterangan && (
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      <span className="font-bold text-slate-500 dark:text-slate-400">
                        {item.status === 'cuti' ? 'Keperluan: ' : 'Keterangan: '}
                      </span>
                      {item.keterangan}
                    </p>
                  )}

                  {item.catatan_admin && (
                    <p className="text-[11px] text-rose-700 dark:text-rose-300 font-semibold pt-1 border-t border-slate-100 dark:border-white/10">
                      Catatan Admin: {item.catatan_admin}
                    </p>
                  )}
                </div>

                {/* Pratinjau Langsung Bukti Dokumen (Semua Jenis File) */}
                {item.bukti_dokumen?.fileUrl ? (
                  <InlineDocumentPreview
                    docInfo={item.bukti_dokumen}
                    docLabel={typeMeta.docLabel}
                    onExpand={() =>
                      setPreviewModal({
                        title: `${typeMeta.docLabel} — ${item.nama}`,
                        docInfo: item.bukti_dokumen!,
                      })
                    }
                  />
                ) : (
                  <div className="px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/5 text-[11px] italic text-slate-400">
                    Tidak ada lampiran dokumen
                  </div>
                )}

                {/* Aksi Verifikasi Admin */}
                <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-2">
                  <Input
                    value={noteById[item.pengajuan_id] ?? item.catatan_admin ?? ''}
                    onChange={(e) =>
                      setNoteById((prev) => ({ ...prev, [item.pengajuan_id]: e.target.value }))
                    }
                    placeholder="Catatan verifikasi admin (opsional)..."
                    className="h-8 text-xs rounded-xl bg-white dark:bg-[#0B1220]"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isBusy || item.approval_status === 'disetujui'}
                      onClick={() => handleDecision(item, 'disetujui')}
                      className="flex-1 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold gap-1.5"
                    >
                      {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      <span>Setujui</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy || item.approval_status === 'ditolak'}
                      onClick={() => handleDecision(item, 'ditolak')}
                      className="flex-1 h-8 rounded-xl border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-950/30 text-[11px] font-bold gap-1.5"
                    >
                      {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
                      <span>Tolak</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleDelete(item)}
                      title="Hapus pengajuan dari Monitoring & Absensi Personal"
                      className="h-8 px-3 rounded-xl border-slate-300 text-slate-600 hover:bg-rose-600 hover:text-white hover:border-rose-600 dark:border-white/15 dark:text-slate-300 dark:hover:bg-rose-600 dark:hover:text-white text-[11px] font-bold gap-1.5 shrink-0"
                    >
                      {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      <span>Hapus</span>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Pratinjau Dokumen Layar Penuh */}
      <Dialog open={Boolean(previewModal)} onOpenChange={(v) => !v && setPreviewModal(null)}>
        <DialogContent className="sm:max-w-3xl rounded-2xl p-4 sm:p-5">
          <DialogHeader className="flex flex-row items-center justify-between gap-3 pr-8">
            <DialogTitle className="text-sm sm:text-base font-extrabold uppercase truncate">
              {previewModal?.title}
            </DialogTitle>
            {previewModal?.docInfo.fileUrl && (
              <a
                href={previewModal.docInfo.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Buka Tab Baru</span>
              </a>
            )}
          </DialogHeader>
          {previewModal && (
            <div className="w-full h-[70vh] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950 overflow-hidden">
              <iframe
                src={
                  extractDriveFileId(previewModal.docInfo)
                    ? `https://drive.google.com/file/d/${extractDriveFileId(previewModal.docInfo)}/preview`
                    : previewModal.docInfo.fileUrl
                }
                title={previewModal.title}
                className="w-full h-full border-0"
                allow="autoplay"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
