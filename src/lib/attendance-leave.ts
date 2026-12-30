import { format, parseISO, eachDayOfInterval, isValid } from 'date-fns';

export type LeaveRequestType = 'cuti' | 'sakit' | 'dinas_luar';
export type ApprovalStatus = 'menunggu' | 'disetujui' | 'ditolak';

export interface AttendanceDocumentEvidence {
  fileName: string;
  fileUrl: string;
  fileId?: string;
  mimeType: string;
  jenisDokumen: 'surat_cuti' | 'sppd' | 'surat_dokter';
  uploadedAt: string;
}

export interface AttendanceRecord {
  id: string;
  personel_id: string;
  nama?: string;
  jabatan?: string;
  tanggal: string; // yyyy-MM-dd
  jam_masuk?: string;
  jam_pulang?: string;
  status: 'hadir' | 'telat' | 'sakit' | 'cuti' | 'izin' | 'dinas_luar' | 'alpha';
  lokasi_masuk?: { lat: number; lng: number };
  lokasi_pulang?: { lat: number; lng: number };
  // Field khusus pengajuan Cuti / Sakit / Dinas Luar
  pengajuan_id?: string;
  tanggal_mulai?: string;
  tanggal_selesai?: string;
  keterangan?: string;
  tujuan_dinas?: string;
  nomor_sppd?: string;
  bukti_dokumen?: AttendanceDocumentEvidence;
  approval_status?: ApprovalStatus;
  catatan_admin?: string;
  approved_by?: string;
  approved_at?: string;
  input_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface GroupedLeaveSubmission {
  pengajuan_id: string;
  personel_id: string;
  nama: string;
  jabatan: string;
  status: LeaveRequestType;
  tanggal_mulai: string;
  tanggal_selesai: string;
  dates: string[];
  docIds: string[];
  keterangan: string;
  tujuan_dinas?: string;
  nomor_sppd?: string;
  bukti_dokumen?: AttendanceDocumentEvidence;
  approval_status: ApprovalStatus;
  catatan_admin?: string;
  approved_by?: string;
  approved_at?: string;
  created_at?: string;
}

const DAYS_MAP = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];

export const LEAVE_TYPE_META: Record<
  LeaveRequestType,
  {
    label: string;
    shortCode: string;
    docLabel: string;
    jenisDokumen: AttendanceDocumentEvidence['jenisDokumen'];
    filePrefix: string;
    badgeClass: string;
    cellClass: string;
  }
> = {
  cuti: {
    label: 'Cuti',
    shortCode: 'C',
    docLabel: 'Surat Cuti',
    jenisDokumen: 'surat_cuti',
    filePrefix: 'SURAT_CUTI',
    badgeClass: 'bg-violet-600 text-white',
    cellClass: 'bg-violet-600',
  },
  sakit: {
    label: 'Sakit',
    shortCode: 'S',
    docLabel: 'Surat Keterangan Dokter',
    jenisDokumen: 'surat_dokter',
    filePrefix: 'SURAT_DOKTER',
    badgeClass: 'bg-cyan-600 text-white',
    cellClass: 'bg-cyan-600',
  },
  dinas_luar: {
    label: 'Dinas Luar',
    shortCode: 'DL',
    docLabel: 'Dokumen SPPD',
    jenisDokumen: 'sppd',
    filePrefix: 'SPPD_DL',
    badgeClass: 'bg-indigo-600 text-white',
    cellClass: 'bg-indigo-600',
  },
};

export const APPROVAL_STATUS_META: Record<
  ApprovalStatus,
  { label: string; badgeClass: string }
> = {
  menunggu: {
    label: 'Menunggu Verifikasi',
    badgeClass: 'bg-amber-500/15 text-amber-700 border-amber-400/50 dark:text-amber-300',
  },
  disetujui: {
    label: 'Disetujui',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 border-emerald-400/50 dark:text-emerald-300',
  },
  ditolak: {
    label: 'Ditolak',
    badgeClass: 'bg-rose-500/15 text-rose-700 border-rose-400/50 dark:text-rose-300',
  },
};

export function isLeaveStatus(status?: string): status is LeaveRequestType {
  return status === 'cuti' || status === 'sakit' || status === 'dinas_luar';
}

export function isExcusedAbsence(record?: Partial<AttendanceRecord> | null): boolean {
  if (!record?.status) return false;
  if (record.approval_status === 'ditolak') return false;
  return (
    record.status === 'izin' ||
    record.status === 'sakit' ||
    record.status === 'cuti' ||
    record.status === 'dinas_luar'
  );
}

/**
 * Menghasilkan daftar tanggal kerja (yyyy-MM-dd) dari rentang tanggal mulai s.d. selesai.
 * Melewati akhir pekan & hari libur nasional dari pengaturan absensi.
 * Jika rentang hanya 1 hari dan jatuh di luar hari kerja, tetap sertakan tanggal tsb (misal Dinas Luar hari libur).
 */
export function expandLeaveDateRange(
  startDateStr: string,
  endDateStr: string,
  workDays: string[] = ['senin', 'selasa', 'rabu', 'kamis', 'jumat'],
  holidays: string[] = []
): string[] {
  const start = parseISO(startDateStr);
  const end = parseISO(endDateStr || startDateStr);
  if (!isValid(start) || !isValid(end) || end < start) return [];

  const allDays = eachDayOfInterval({ start, end });
  if (allDays.length === 1) {
    return [format(allDays[0], 'yyyy-MM-dd')];
  }

  const filtered = allDays
    .filter((d) => {
      const dateStr = format(d, 'yyyy-MM-dd');
      const dayName = DAYS_MAP[d.getDay()];
      return workDays.includes(dayName) && !holidays.includes(dateStr);
    })
    .map((d) => format(d, 'yyyy-MM-dd'));

  // Jika semua hari dalam rentang adalah hari libur (misal DL akhir pekan), gunakan seluruh tanggal rentang
  return filtered.length > 0
    ? filtered
    : allDays.map((d) => format(d, 'yyyy-MM-dd'));
}

/**
 * Mengelompokkan dokumen absensi berjenis Cuti / Sakit / Dinas Luar berdasarkan pengajuan_id
 * agar tampil ringkas (1 baris per pengajuan rentang tanggal) di panel Admin.
 */
export function groupLeaveSubmissions(
  records: AttendanceRecord[],
  personnelMap?: Map<string, { nama?: string; jabatan?: string }>
): GroupedLeaveSubmission[] {
  const map = new Map<string, GroupedLeaveSubmission>();

  for (const r of records) {
    if (!isLeaveStatus(r.status)) continue;
    const key = r.pengajuan_id || `${r.personel_id}_${r.status}_${r.tanggal}`;
    const existing = map.get(key);
    const pInfo = personnelMap?.get(r.personel_id);

    if (!existing) {
      map.set(key, {
        pengajuan_id: key,
        personel_id: r.personel_id,
        nama: r.nama || pInfo?.nama || 'Perangkat Desa',
        jabatan: r.jabatan || pInfo?.jabatan || 'Perangkat Desa',
        status: r.status,
        tanggal_mulai: r.tanggal_mulai || r.tanggal,
        tanggal_selesai: r.tanggal_selesai || r.tanggal,
        dates: [r.tanggal],
        docIds: [r.id],
        keterangan: r.keterangan || '',
        tujuan_dinas: r.tujuan_dinas,
        nomor_sppd: r.nomor_sppd,
        bukti_dokumen: r.bukti_dokumen,
        approval_status: r.approval_status || (r.input_by === 'admin' ? 'disetujui' : 'menunggu'),
        catatan_admin: r.catatan_admin,
        approved_by: r.approved_by,
        approved_at: r.approved_at,
        created_at: r.created_at,
      });
    } else {
      if (!existing.dates.includes(r.tanggal)) existing.dates.push(r.tanggal);
      if (!existing.docIds.includes(r.id)) existing.docIds.push(r.id);
      if (r.tanggal < existing.tanggal_mulai) existing.tanggal_mulai = r.tanggal;
      if (r.tanggal > existing.tanggal_selesai) existing.tanggal_selesai = r.tanggal;
      if (!existing.bukti_dokumen && r.bukti_dokumen) existing.bukti_dokumen = r.bukti_dokumen;
      if (!existing.keterangan && r.keterangan) existing.keterangan = r.keterangan;
      if (!existing.tujuan_dinas && r.tujuan_dinas) existing.tujuan_dinas = r.tujuan_dinas;
    }
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      dates: [...item.dates].sort(),
    }))
    .sort((a, b) => {
      // Prioritaskan yang menunggu verifikasi, lalu terbaru
      if (a.approval_status === 'menunggu' && b.approval_status !== 'menunggu') return -1;
      if (b.approval_status === 'menunggu' && a.approval_status !== 'menunggu') return 1;
      return (b.created_at || b.tanggal_mulai).localeCompare(a.created_at || a.tanggal_mulai);
    });
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas.'));
    reader.readAsDataURL(file);
  });
}

export function getExtensionFromFile(file: File): string {
  const fromName = file.name.split('.').pop()?.toLowerCase();
  if (fromName && ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(fromName)) {
    return fromName;
  }
  if (file.type === 'application/pdf') return 'pdf';
  if (file.type === 'image/png') return 'png';
  if (file.type === 'image/webp') return 'webp';
  return 'jpg';
}
