'use client';
import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  ShieldCheck,
  MapPinned,
  Store,
  Baby,
  Skull,
  Heart,
  Home,
  Music,
  Users,
  Flower2,
  UserCheck,
  Activity,
  HandHelping,
  ArrowLeft,
  HeartHandshake,
  FileSpreadsheet,
  Coins,
  ShieldAlert,
  FileSignature,
  Landmark,
  ShoppingBag,
  Building2,
  Briefcase,
  Navigation,
  Search,
  CreditCard,
  IdCard,
  Car,
  FilePlus,
  Scale,
  Send,
  User,
  Church,
  Scroll,
  FileCheck2,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { SktmForm } from './forms/sktm-form';
import { SkckForm } from './forms/skck-form';
import { PindahForm } from './forms/pindah-form';
import { SkuForm } from './forms/sku-form';
import { KelahiranForm } from './forms/kelahiran-form';
import { KematianForm } from './forms/kematian-form';
import { BelumMenikahForm } from './forms/belum-menikah-form';
import { DomisiliForm } from './forms/domisili-form';
import { IjinKeramaianForm } from './forms/ijin-keramaian-form';
import { MoyangForm } from './forms/moyang-form';
import { PemakamanForm } from './forms/pemakaman-form';
import { WaliForm } from './forms/wali-form';
import { WaliHakimForm } from './forms/wali-hakim-form';
import { DuplikatNikahForm } from './forms/duplikat-nikah-form';
import { ReaktivasiBpjsForm } from './forms/reaktivasi-bpjs-form';
import { PengantarUmumForm } from './forms/pengantar-umum-form';
import { KeteranganUmumForm } from './forms/keterangan-umum-form';
import { NikahForm } from './forms/nikah-form';
import { BedaNamaForm } from './forms/beda-nama-form';
import { PenghasilanForm } from './forms/penghasilan-form';
import { KehilanganForm } from './forms/kehilangan-form';
import { SporadikForm } from './forms/sporadik-form';
import { KepemilikanTanahForm } from './forms/kepemilikan-tanah-form';
import { JualBeliForm } from './forms/jual-beli-form';
import { DomisiliUsahaForm } from './forms/domisili-usaha-form';
import { IzinKeluargaForm } from './forms/izin-keluarga-form';
import { SuratJalanForm } from './forms/surat-jalan-form';
import { SuratKuasaForm } from './forms/surat-kuasa-form';
import { SuratLanjutanForm } from './forms/surat-lanjutan-form';
import { OpenSidDynamicForm } from './forms/opensid-dynamic-form';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { SEED_PERMOHONAN_SURAT, type PermohonanSuratItem } from '@/lib/permohonan-surat-data';
import { enrichPermohonanSuratWithOpenSid, matchMasterSuratItem } from '@/lib/opensid-surat-engine';

interface LetterServiceProps {
  isAdmin?: boolean;
}

export type LetterCategory =
  | 'Semua'
  | 'Kependudukan'
  | 'Pernikahan'
  | 'Pertanahan'
  | 'Ekonomi & Usaha'
  | 'Sosial & Bantuan'
  | 'Umum';

export interface LetterOptionItem {
  type: string;
  icon: any;
  color: string;
  category: Exclude<LetterCategory, 'Semua'>;
  description: string;
  lampiranSummary?: string;
}

const letterOptions: LetterOptionItem[] = [
  // --- KEPENDUDUKAN (10 Surat) ---
  {
    type: 'Surat Pengantar Pindah',
    icon: MapPinned,
    color: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
    category: 'Kependudukan',
    description: 'Keterangan pindah domisili & formulir F-1.03 SKPWNI.',
    lampiranSummary: 'Formulir F-1.03 SKPWNI',
  },
  {
    type: 'Surat Keterangan Kelahiran',
    icon: Baby,
    color: 'bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-300',
    category: 'Kependudukan',
    description: 'Data kelahiran baru & lampiran F-2.01 / SPTJM Kelahiran.',
    lampiranSummary: 'Formulir F-2.01 & SPTJM F-2.03',
  },
  {
    type: 'Surat Keterangan Kematian',
    icon: Skull,
    color: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    category: 'Kependudukan',
    description: 'Keterangan duka cita & lampiran F-2.01 Pelaporan Kematian.',
    lampiranSummary: 'Formulir F-2.01 Kematian Dukcapil',
  },
  {
    type: 'Surat Keterangan Domisili',
    icon: Home,
    color: 'bg-[#d4e157]/20 text-[#384405] dark:bg-[#d4e157]/10 dark:text-[#d4e157]',
    category: 'Kependudukan',
    description: 'Keterangan tempat tinggal sementara penduduk.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Keterangan Penduduk',
    icon: User,
    color: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
    category: 'Kependudukan',
    description: 'Keterangan status penduduk definitif aktif Desa Pangawaren.',
    lampiranSummary: 'Register Kependudukan Desa',
  },
  {
    type: 'Surat Keterangan KTP dalam Proses',
    icon: IdCard,
    color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    category: 'Kependudukan',
    description: 'Pengganti KTP-el sementara selama blangko dalam proses rekam.',
    lampiranSummary: 'Formulir F-1.21 + Foto 3x4 (6 Bulan)',
  },
  {
    type: 'Surat Permohonan Kartu Keluarga Baru',
    icon: Users,
    color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    category: 'Kependudukan',
    description: 'Permohonan KK baru pengantin baru / pemisahan KK.',
    lampiranSummary: 'Formulir F-1.15 Dukcapil',
  },
  {
    type: 'Surat Permohonan Perubahan Kartu Keluarga',
    icon: FileSpreadsheet,
    color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
    category: 'Kependudukan',
    description: 'Revisi susunan anggota keluarga / elemen data kependudukan.',
    lampiranSummary: 'Formulir F-1.16 & F-1.06',
  },
  {
    type: 'Surat Permohonan Akta Kelahiran',
    icon: Baby,
    color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    category: 'Kependudukan',
    description: 'Pengantar penerbitan kutipan akta lahir ke Disdukcapil.',
    lampiranSummary: 'Formulir F-2.01 Pelaporan Lahir',
  },
  {
    type: 'Surat Pernyataan Belum Memiliki Akta Lahir (SPTJM)',
    icon: FileCheck2,
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    category: 'Kependudukan',
    description: 'SPTJM kebenaran kelahiran bagi warga belum berakta.',
    lampiranSummary: 'Formulir F-2.03 Bermeterai + Saksi',
  },
  {
    type: 'Surat Permohonan Duplikat Akta Kelahiran',
    icon: FilePlus,
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
    category: 'Kependudukan',
    description: 'Rekomendasi penerbitan duplikat akta lahir hilang/rusak.',
    lampiranSummary: 'Pernyataan Kehilangan Bermeterai',
  },
  {
    type: 'Surat Keterangan Lahir Mati',
    icon: Skull,
    color: 'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
    category: 'Kependudukan',
    description: 'Keterangan bayi lahir mati (kandungan >= 28 minggu).',
    lampiranSummary: 'Formulir F-2.09 Lahir Mati',
  },
  {
    type: 'Surat Biodata Penduduk (F-1.01)',
    icon: FileText,
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    category: 'Kependudukan',
    description: 'Formulir biodata lengkap WNI format SIAK Ditjen Dukcapil.',
    lampiranSummary: 'Formulir F-1.01 Lengkap 2 Lembar',
  },
  {
    type: 'Surat Keterangan Beda Nama',
    icon: FileSpreadsheet,
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    category: 'Kependudukan',
    description: 'Pernyataan perbedaan identitas dokumen kependudukan.',
    lampiranSummary: 'Tabel Pembanding & SPTJM',
  },
  {
    type: 'Surat Keterangan Moyang',
    icon: Users,
    color: 'bg-teal-100 text-teal-600 dark:bg-teal-950/60 dark:text-teal-300',
    category: 'Kependudukan',
    description: 'Keterangan silsilah keluarga / garis keturunan leluhur.',
    lampiranSummary: 'Silsilah Asal-Usul Warga',
  },
  {
    type: 'Surat Keterangan Wali',
    icon: UserCheck,
    color: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
    category: 'Pernikahan',
    description: 'Surat keterangan wali nikah calon mempelai wanita untuk pencatatan KUA.',
    lampiranSummary: 'Format Surat Keterangan Wali Nikah',
  },

  // --- PERNIKAHAN (7 Surat) ---
  {
    type: 'Surat Pengantar Nikah (N-1 - N-4)',
    icon: HeartHandshake,
    color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    category: 'Pernikahan',
    description: 'Pengantar nikah KUA resmi paket lengkap N-1, N-2, N-4, N-5, N-6, SPS, dan SWN.',
    lampiranSummary: 'Model N-1, N-2, N-4, N-5, N-6, SPS & SWN',
  },
  {
    type: 'Surat Keterangan Belum Menikah',
    icon: Heart,
    color: 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300',
    category: 'Pernikahan',
    description: 'Pernyataan status lajang / belum pernah menikah.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Keterangan Pergi Kawin (Numpang Nikah)',
    icon: Navigation,
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    category: 'Pernikahan',
    description: 'Rekomendasi nikah di KUA luar kecamatan/daerah tujuan lengkap dengan lampiran N-1, N-2, N-4, N-5, N-6, SPS & SWN.',
    lampiranSummary: 'Model N-1, N-2, N-4, N-5, N-6, SPS & SWN',
  },
  {
    type: 'Surat Keterangan Wali Hakim',
    icon: Scale,
    color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    category: 'Pernikahan',
    description: 'Permohonan wali hakim KUA jika wali nasab adhal/mafqud.',
    lampiranSummary: 'Surat Pernyataan Wali Bermeterai',
  },
  {
    type: 'Surat Permohonan Duplikat Surat Nikah',
    icon: FilePlus,
    color: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300',
    category: 'Pernikahan',
    description: 'Rekomendasi duplikat buku nikah yang hilang atau rusak.',
    lampiranSummary: 'Lampiran SP-HILANG + Saksi-Saksi',
  },
  {
    type: 'Surat Keterangan Nikah Non-Muslim',
    icon: Church,
    color: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
    category: 'Pernikahan',
    description: 'Pengantar pencatatan perkawinan agama ke Catatan Sipil.',
    lampiranSummary: 'Formulir F-2.01 Pencatatan Sipil',
  },
  {
    type: 'Surat Pengantar Cerai / Rujuk',
    icon: Scale,
    color: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
    category: 'Pernikahan',
    description: 'Pengantar pendaftaran perkara ke Pengadilan Agama.',
    lampiranSummary: 'Pernyataan Duduk Perkara Rumah Tangga',
  },

  // --- PERTANAHAN (3 Surat) ---
  {
    type: 'Surat Pernyataan Penguasaan Fisik Bidang Tanah (SPORADIK)',
    icon: FileSignature,
    color: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300',
    category: 'Pertanahan',
    description: 'Pernyataan fisik tanah & Berita Acara Kesaksian Batas BPN.',
    lampiranSummary: 'Berita Acara Kesaksian Batas BPN',
  },
  {
    type: 'Surat Keterangan Kepemilikan Tanah',
    icon: Landmark,
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    category: 'Pertanahan',
    description: 'Keterangan hak milik tanah & kutipan Letter C Desa.',
    lampiranSummary: 'Kutipan Buku C Desa',
  },
  {
    type: 'Surat Keterangan Jual Beli',
    icon: ShoppingBag,
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    category: 'Pertanahan',
    description: 'Pengesahan transaksi jual beli tanah / hewan / barang.',
    lampiranSummary: 'Surat Perjanjian & Saksi Batas',
  },

  // --- EKONOMI & USAHA (3 Surat) ---
  {
    type: 'Surat Keterangan Usaha',
    icon: Store,
    color: 'bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300',
    category: 'Ekonomi & Usaha',
    description: 'Untuk pengajuan pinjaman KUR / legalitas UMKM.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Keterangan Domisili Usaha',
    icon: Building2,
    color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    category: 'Ekonomi & Usaha',
    description: 'Domisili badan usaha, toko, CV, PT & perizinan OSS.',
    lampiranSummary: 'Keterangan Operasional Perusahaan',
  },
  {
    type: 'Surat Keterangan Kepemilikan Kendaraan',
    icon: Car,
    color: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300',
    category: 'Ekonomi & Usaha',
    description: 'Bukti fisik motor/mobil untuk lapor hilang BPKB/leasing.',
    lampiranSummary: 'Pernyataan Fisik Bermeterai + 2 Saksi',
  },

  // --- SOSIAL & BANTUAN (6 Surat) ---
  {
    type: 'Surat Keterangan Tidak Mampu',
    icon: HandHelping,
    color: 'bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300',
    category: 'Sosial & Bantuan',
    description: 'Untuk bantuan sosial, biaya berobat, & sekolah.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Keterangan Penghasilan Orang Tua',
    icon: Coins,
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    category: 'Sosial & Bantuan',
    description: 'Rincian penghasilan gabungan ortu untuk beasiswa & KIP-K.',
    lampiranSummary: 'Slip / Rincian Beban Keluarga',
  },
  {
    type: 'Surat Keterangan Penghasilan Ayah',
    icon: Briefcase,
    color: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
    category: 'Sosial & Bantuan',
    description: 'Rincian penghasilan mandiri pihak ayah / kepala keluarga.',
    lampiranSummary: 'Rincian Tanggungan Bulanan',
  },
  {
    type: 'Surat Keterangan Penghasilan Ibu',
    icon: Coins,
    color: 'bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300',
    category: 'Sosial & Bantuan',
    description: 'Rincian penghasilan mandiri atau status IRT pihak ibu.',
    lampiranSummary: 'Pernyataan Beban Tanggungan',
  },
  {
    type: 'Surat Keterangan Beda Identitas KIS',
    icon: CreditCard,
    color: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    category: 'Sosial & Bantuan',
    description: 'Sinkronisasi data e-KTP/KK vs Kartu BPJS Kesehatan.',
    lampiranSummary: 'SPTJM Satu Orang Sama BPJS',
  },
  {
    type: 'Surat Keterangan Reaktivasi BPJS Kesehatan',
    icon: Activity,
    color: 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300',
    category: 'Sosial & Bantuan',
    description: 'Rekomendasi pengaktifan kembali BPJS PBI yang terblokir.',
    lampiranSummary: 'Rekomendasi Faskes Puskesmas',
  },
  {
    type: 'Surat Keterangan Pemakaman',
    icon: Flower2,
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    category: 'Sosial & Bantuan',
    description: 'Izin dan penetapan lokasi pemakaman di TPU Desa Pangawaren.',
    lampiranSummary: 'Format Standar Berkop',
  },

  // --- UMUM & KEDINASAN (6 Surat) ---
  {
    type: 'Surat Keterangan Umum',
    icon: FileText,
    color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    category: 'Umum',
    description: 'Keperluan administratif desa secara umum.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Pengantar Umum',
    icon: FileText,
    color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    category: 'Umum',
    description: 'Pengantar administrasi umum ke instansi luar desa.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Pengantar SKCK',
    icon: ShieldCheck,
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    category: 'Umum',
    description: 'Persyaratan melamar pekerjaan / pengantar kepolisian.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Pengantar Kehilangan',
    icon: ShieldAlert,
    color: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
    category: 'Umum',
    description: 'Pengantar laporan kehilangan ke Polsek Karangpucung.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Ijin Keramaian',
    icon: Music,
    color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300',
    category: 'Umum',
    description: 'Penyelenggaraan acara hajatan, hiburan, & keramaian.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Izin Keluarga (Bekerja / Merantau)',
    icon: Briefcase,
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
    category: 'Umum',
    description: 'Izin orang tua / suami / istri untuk bekerja merantau.',
    lampiranSummary: 'Persetujuan Keluarga Bekerja',
  },
  {
    type: 'Surat Keterangan Jalan',
    icon: Navigation,
    color: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
    category: 'Umum',
    description: 'Surat jalan resmi bepergian dinas atau luar daerah.',
    lampiranSummary: 'Format Standar Berkop',
  },
  {
    type: 'Surat Kuasa Administrasi Desa',
    icon: FileSignature,
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    category: 'Umum',
    description: 'Pelimpahan hak kuasa pengurusan administrasi warga.',
    lampiranSummary: 'Surat Kuasa Bermeterai + Legalisir Kades',
  },
  {
    type: 'Surat Perintah Perjalanan Dinas (SPPD)',
    icon: Send,
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
    category: 'Umum',
    description: 'Surat Perintah Tugas (SPT) & Lembar Visum Perjalanan Dinas.',
    lampiranSummary: 'SPT + Lembar Visum Pejabat Tujuan',
  },
];

export interface CategoryConfig {
  label: LetterCategory;
  icon: any;
}

const CATEGORY_ROWS: CategoryConfig[][] = [
  // Baris 1: 4 Kategori
  [
    { label: 'Semua', icon: Sparkles },
    { label: 'Kependudukan', icon: Users },
    { label: 'Pernikahan', icon: HeartHandshake },
    { label: 'Pertanahan', icon: Landmark },
  ],
  // Baris 2: 3 Kategori
  [
    { label: 'Ekonomi & Usaha', icon: Store },
    { label: 'Sosial & Bantuan', icon: HandHelping },
    { label: 'Umum', icon: FileText },
  ],
];

const ALL_CATEGORIES = CATEGORY_ROWS.flat();

export function LetterService({ isAdmin = false }: LetterServiceProps) {
  const firestore = useFirestore();
  const masterSuratRef = useMemoFirebase(
    () => (firestore ? collection(firestore, 'pengaturan_permohonan_surat') : null),
    [firestore],
  );
  // HEMAT KUOTA: Cache daftar master surat selama 60 menit (0 Read saat pindah halaman Umum / Admin)
  const { data: dbMasterItems } = useCollection<PermohonanSuratItem>(masterSuratRef, {
    cacheTtl: 60 * 60 * 1000,
  });

  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<LetterCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  const enrichedMasterList = useMemo(() => {
    let raw: PermohonanSuratItem[];
    if (dbMasterItems && dbMasterItems.length > 0) {
      const existingIds = new Set(dbMasterItems.map((d) => d.id));
      const existingUrls = new Set(dbMasterItems.map((d) => (d.urlSurat || '').toLowerCase()).filter(Boolean));
      const missingSeeds = SEED_PERMOHONAN_SURAT.filter(
        (seed) =>
          !existingIds.has(seed.id) &&
          (!seed.urlSurat || !existingUrls.has(seed.urlSurat.toLowerCase())),
      );
      raw = [...dbMasterItems, ...missingSeeds];
    } else {
      raw = SEED_PERMOHONAN_SURAT;
    }
    return raw.map((item) => enrichPermohonanSuratWithOpenSid(item));
  }, [dbMasterItems]);

  // Gabungkan letterOptions dengan daftar surat aktif (ON) dari Master Surat OpenSID (/admin/surat/master)
  const mergedLetterOptions: LetterOptionItem[] = useMemo(() => {
    const baseMap = new Map<string, LetterOptionItem>();
    for (const opt of letterOptions) {
      baseMap.set(opt.type.toLowerCase(), opt);
    }

    // Saring letterOptions: sembunyikan surat yang statusnya OFF (isActive === false) di /admin/surat/master
    const result: LetterOptionItem[] = letterOptions.filter((opt) => {
      const matched = matchMasterSuratItem(enrichedMasterList, opt.type);
      if (matched && matched.isActive === false) {
        return false;
      }
      return true;
    });

    for (const master of enrichedMasterList) {
      if (master.isActive === false) continue;
      const key = master.jenisSurat.toLowerCase();
      const alreadyInOptions =
        baseMap.has(key) ||
        letterOptions.some((opt) => matchMasterSuratItem([master], opt.type) !== undefined);
      if (!alreadyInOptions) {
        result.push({
          type: master.jenisSurat,
          icon: FileText,
          color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
          category: (master.kategori as Exclude<LetterCategory, 'Semua'>) || 'Umum',
          description: master.uraian || `Layanan penerbitan ${master.jenisSurat} standar OpenSID.`,
          lampiranSummary: (master.lampiran || []).join(', ') || `Kode: ${master.kodeSurat}`,
        });
      }
    }
    return result;
  }, [enrichedMasterList]);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qSurat = params.get('surat');
      if (qSurat) {
        const matched = matchMasterSuratItem(enrichedMasterList, qSurat);
        if (matched) {
          setSelectedLetter(matched.jenisSurat);
        }
      }
    }
  }, [enrichedMasterList]);

  // Filter letters by category and search query
  const filteredLetters = useMemo(() => {
    return mergedLetterOptions.filter((opt) => {
      const matchCategory = activeCategory === 'Semua' || opt.category === activeCategory;
      const matchSearch =
        searchQuery.trim() === '' ||
        opt.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [mergedLetterOptions, activeCategory, searchQuery]);

  // Counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: mergedLetterOptions.length };
    for (const cat of ALL_CATEGORIES) {
      if (cat.label !== 'Semua') {
        counts[cat.label] = mergedLetterOptions.filter((opt) => opt.category === cat.label).length;
      }
    }
    return counts;
  }, [mergedLetterOptions]);

  const currentMasterItem = useMemo(() => {
    if (!selectedLetter) return undefined;
    return matchMasterSuratItem(enrichedMasterList, selectedLetter);
  }, [selectedLetter, enrichedMasterList]);

  const renderForm = () => {
    const props = { isAdmin };

    switch (selectedLetter) {
      // 25 Existing Specialized Forms
      case 'Surat Keterangan Umum': return <KeteranganUmumForm {...props} />;
      case 'Surat Pengantar Nikah (N-1 - N-4)':
      case 'Surat Keterangan Nikah':
      case 'Surat Keterangan Pergi Kawin (Numpang Nikah)':
      case 'Surat Keterangan Pergi Kawin':
        return <NikahForm {...props} letterType={selectedLetter} />;
      case 'Surat Keterangan Beda Nama': return <BedaNamaForm {...props} />;
      case 'Surat Keterangan Penghasilan Orang Tua': return <PenghasilanForm {...props} />;
      case 'Surat Pengantar Kehilangan': return <KehilanganForm {...props} />;
      case 'Surat Pernyataan Penguasaan Fisik Bidang Tanah (SPORADIK)': return <SporadikForm {...props} />;
      case 'Surat Keterangan Kepemilikan Tanah': return <KepemilikanTanahForm {...props} />;
      case 'Surat Keterangan Jual Beli': return <JualBeliForm {...props} />;
      case 'Surat Keterangan Domisili Usaha': return <DomisiliUsahaForm {...props} />;
      case 'Surat Izin Keluarga (Bekerja / Merantau)': return <IzinKeluargaForm {...props} />;
      case 'Surat Kuasa Administrasi Desa':
      case 'Surat Kuasa':
        return <SuratKuasaForm {...props} />;
      case 'Surat Keterangan Jalan':
      case 'Surat Keterangan Bepergian / Jalan':
      case 'Surat Keterangan Bepergian':
      case 'Surat Keterangan Jalan/Berpergian':
        return <SuratJalanForm {...props} />;
      case 'Surat Keterangan Tidak Mampu': return <SktmForm {...props} />;
      case 'Surat Pengantar SKCK': return <SkckForm {...props} />;
      case 'Surat Pengantar Pindah': return <PindahForm {...props} />;
      case 'Surat Keterangan Usaha': return <SkuForm {...props} />;
      case 'Surat Keterangan Kelahiran': return <KelahiranForm {...props} />;
      case 'Surat Keterangan Kematian': return <KematianForm {...props} />;
      case 'Surat Keterangan Belum Menikah': return <BelumMenikahForm {...props} />;
      case 'Surat Keterangan Domisili': return <DomisiliForm {...props} />;
      case 'Surat Ijin Keramaian': return <IjinKeramaianForm {...props} />;
      case 'Surat Keterangan Moyang': return <MoyangForm {...props} />;
      case 'Surat Keterangan Pemakaman': return <PemakamanForm {...props} />;
      case 'Surat Keterangan Wali':
      case 'Surat Keterangan Wali Nikah':
        return <WaliForm {...props} />;
      case 'Surat Keterangan Wali Hakim': return <WaliHakimForm {...props} />;
      case 'Surat Permohonan Duplikat Surat Nikah':
      case 'Surat Keterangan Duplikat Buku Nikah':
      case 'Surat Permohonan Duplikat Buku Nikah':
        return <DuplikatNikahForm {...props} />;
      case 'Surat Keterangan Reaktivasi BPJS Kesehatan':
      case 'Surat Keterangan JAMKESOS / Reaktivasi BPJS':
      case 'Surat Keterangan JAMKESOS':
        return <ReaktivasiBpjsForm {...props} />;
      case 'Surat Pengantar Umum': return <PengantarUmumForm {...props} />;

      default:
        if (currentMasterItem) {
          return <OpenSidDynamicForm masterItem={currentMasterItem} isAdmin={isAdmin} />;
        }
        return <SuratLanjutanForm letterType={selectedLetter} isAdmin={isAdmin} />;
    }
  };

  if (!mounted) return null;

  const POPULAR_QUICK_FILTERS = [
    { label: 'Domisili', query: 'Domisili' },
    { label: 'SKTM / Tidak Mampu', query: 'Tidak Mampu' },
    { label: 'Usaha (SKU)', query: 'Usaha' },
    { label: 'Kelahiran', query: 'Kelahiran' },
    { label: 'Numpang Nikah', query: 'Nikah' },
    { label: 'Pindah', query: 'Pindah' },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {!selectedLetter ? (
        <div className="space-y-4 sm:space-y-6">
          {/* ── Unified Command Toolbar: Alur Ringkas + Pencarian + Surat Populer + Kategori ── */}
          <div
            className={cn(
              'rounded-2xl sm:rounded-[26px] p-3.5 sm:p-5 space-y-3.5 sm:space-y-4',
              isAdmin
                ? 'bg-white border border-slate-200 shadow-xs'
                : 'neu-card-elevated border border-[#0F2147]/12'
            )}
          >
            {/* Baris 1: Judul Ringkas + Counter + Search Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center justify-between lg:justify-start gap-2.5 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2
                      className={cn(
                        'text-base sm:text-xl font-condensed font-black uppercase tracking-tight leading-tight',
                        isAdmin ? 'text-slate-900' : 'text-[#0F2147]'
                      )}
                    >
                      Pilih{' '}
                      <span className={isAdmin ? 'text-sky-600' : 'text-[#1E40AF]'}>
                        Layanan Surat
                      </span>
                    </h2>
                    <span
                      className={cn(
                        'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full',
                        isAdmin
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'bg-[#E4EFF8] text-[#1E40AF] border border-[#1E40AF]/20'
                      )}
                    >
                      {filteredLetters.length} / {mergedLetterOptions.length} Surat
                    </span>
                  </div>
                  <p
                    className={cn(
                      'text-[11px] sm:text-xs mt-0.5 hidden sm:block',
                      isAdmin ? 'text-slate-500' : 'text-[#3B5075]'
                    )}
                  >
                    1. Pilih jenis surat &rarr; 2. Lengkapi formulir &rarr; 3. Simpan kode tiket untuk pelacakan.
                  </p>
                </div>
              </div>

              {/* Search Input */}
              <div className="relative w-full lg:w-[380px] xl:w-[420px] shrink-0">
                <Search
                  className={cn(
                    'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none',
                    isAdmin ? 'text-slate-400' : 'text-[#1E40AF]'
                  )}
                />
                <Input
                  type="text"
                  placeholder="Cari surat (Domisili, SKTM, Nikah, Kelahiran)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={cn(
                    'pl-10 pr-9 h-10 sm:h-11 text-xs sm:text-sm rounded-xl transition-all',
                    isAdmin
                      ? 'bg-slate-50 border-slate-200 text-slate-900'
                      : 'bg-[#F5EFE6] border-[#0F2147]/15 text-[#0F2147] placeholder:text-[#3B5075]/75 focus-visible:ring-[#1E40AF]/60'
                  )}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className={cn(
                      'absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors cursor-pointer',
                      isAdmin
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-600'
                        : 'bg-[#0F2147]/10 hover:bg-[#0F2147]/20 text-[#0F2147]'
                    )}
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>

            {/* Baris 2: Pintasan Surat Populer (1 Klik Cepat) */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span
                className={cn(
                  'text-[10px] font-mono font-bold uppercase tracking-wider mr-1',
                  isAdmin ? 'text-slate-400' : 'text-[#3B5075]'
                )}
              >
                Populer:
              </span>
              {POPULAR_QUICK_FILTERS.map((pf) => {
                const isSelected = searchQuery.toLowerCase() === pf.query.toLowerCase();
                return (
                  <button
                    key={pf.label}
                    type="button"
                    onClick={() => {
                      setActiveCategory('Semua');
                      setSearchQuery(isSelected ? '' : pf.query);
                    }}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-all cursor-pointer',
                      isSelected
                        ? isAdmin
                          ? 'bg-sky-600 text-white'
                          : 'bg-[#1E40AF] text-[#F6EFE4] font-bold'
                        : isAdmin
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-[#E4EFF8] hover:bg-[#B4D2EA]/70 border border-[#0F2147]/12 text-[#0F2147]'
                    )}
                  >
                    {pf.label}
                  </button>
                );
              })}
            </div>

            {/* Baris 3: Category Tabs (Compact 2-Col Grid di Mobile + Flex Pills di Desktop) */}
            <div
              className={cn(
                'pt-3 border-t',
                isAdmin ? 'border-slate-200/80' : 'border-[#0F2147]/10'
              )}
            >
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-2 w-full">
                {ALL_CATEGORIES.map((cat, idx) => {
                  const isActive = activeCategory === cat.label;
                  const count = categoryCounts[cat.label] || 0;
                  const Icon = cat.icon;
                  const isOddLast = ALL_CATEGORIES.length % 2 === 1 && idx === ALL_CATEGORIES.length - 1;
                  return (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => setActiveCategory(cat.label)}
                      className={cn(
                        'min-w-0 h-9 px-2.5 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-sans transition-all flex items-center justify-between sm:justify-center gap-1.5 cursor-pointer select-none active:scale-[0.98]',
                        isOddLast && 'col-span-2 sm:col-auto',
                        isActive
                          ? isAdmin
                            ? 'bg-sky-600 text-white font-bold shadow-xs'
                            : 'bg-[#1E40AF] text-[#F6EFE4] font-bold shadow-sm'
                          : isAdmin
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium'
                            : 'bg-[#E4EFF8] border border-[#0F2147]/12 text-[#0F2147] hover:bg-[#B4D2EA]/70 font-medium'
                      )}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <Icon
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            isActive
                              ? 'text-white'
                              : isAdmin
                                ? 'text-sky-600'
                                : 'text-[#1E40AF]'
                          )}
                        />
                        <span className="truncate">{cat.label}</span>
                      </span>
                      <span
                        className={cn(
                          'text-[9.5px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full leading-none shrink-0',
                          isActive
                            ? 'bg-white/20 text-white'
                            : isAdmin
                              ? 'bg-white text-slate-600'
                              : 'bg-white text-[#1E40AF]'
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Empty State when no match ── */}
          {filteredLetters.length === 0 && (
            <div
              className={cn(
                'text-center py-10 px-4 rounded-2xl border border-dashed max-w-md mx-auto space-y-3',
                isAdmin
                  ? 'bg-slate-50 border-slate-300'
                  : 'neu-card-elevated border-[#0F2147]/20'
              )}
            >
              <Search className="h-8 w-8 text-[#1E40AF] mx-auto" />
              <p className={cn('text-sm font-bold', isAdmin ? 'text-slate-800' : 'text-[#0F2147]')}>
                Tidak ada surat yang sesuai dengan pencarian &ldquo;{searchQuery}&rdquo;
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('Semua');
                }}
                className="text-xs rounded-xl"
              >
                Reset Pencarian &amp; Kategori
              </Button>
            </div>
          )}

          {/* ── Structured Editorial Card Grid (2 Kolom Ringkas di Mobile, 3-4 Kolom Rapi di Desktop) ── */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3.5">
            {filteredLetters.map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => {
                  setSelectedLetter(opt.type);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={cn(
                  'group relative rounded-2xl p-3 sm:p-4 flex flex-col justify-between text-left gap-2.5 sm:gap-3 transition-all duration-200 cursor-pointer h-full',
                  isAdmin
                    ? 'bg-white border border-slate-200 hover:border-sky-400 hover:shadow-md'
                    : 'neu-card-elevated border border-[#0F2147]/12 hover:border-[#1E40AF]/45 hover:-translate-y-0.5'
                )}
              >
                <div className="space-y-2.5 w-full">
                  {/* Top Row: Ikon + Badge Kategori */}
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={cn(
                        'w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105',
                        isAdmin
                          ? opt.color
                          : 'bg-[#E4EFF8] border border-[#1E40AF]/20 text-[#1E40AF]'
                      )}
                    >
                      <opt.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <span
                      className={cn(
                        'text-[8.5px] sm:text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full truncate max-w-[68%]',
                        isAdmin
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-[#EFE7DA] text-[#0F2147] border border-[#DFC9A8]'
                      )}
                    >
                      {opt.category}
                    </span>
                  </div>

                  {/* Body: Judul & Deskripsi Ringkas */}
                  <div className="space-y-1">
                    <h3
                      className={cn(
                        'text-[11.5px] sm:text-[13px] font-condensed font-bold uppercase leading-snug line-clamp-2 transition-colors',
                        isAdmin
                          ? 'text-slate-900 group-hover:text-sky-700'
                          : 'text-[#0F2147] group-hover:text-[#1E40AF]'
                      )}
                    >
                      {opt.type}
                    </h3>
                    <p
                      className={cn(
                        'text-[11px] leading-relaxed line-clamp-2 hidden sm:block',
                        isAdmin ? 'text-slate-500' : 'text-[#3B5075]'
                      )}
                    >
                      {opt.description}
                    </p>
                  </div>
                </div>

                {/* Footer Kartu: Lampiran (Desktop) + CTA Ajukan */}
                <div
                  className={cn(
                    'pt-2 border-t flex items-center justify-between gap-2 w-full',
                    isAdmin ? 'border-slate-100' : 'border-[#0F2147]/10'
                  )}
                >
                  <span
                    className={cn(
                      'text-[9.5px] truncate hidden sm:inline',
                      isAdmin ? 'text-slate-400' : 'text-[#3B5075]'
                    )}
                    title={opt.lampiranSummary || 'Format Resmi Desa'}
                  >
                    {opt.lampiranSummary || 'Format Standar'}
                  </span>
                  <span
                    className={cn(
                      'text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider shrink-0 inline-flex items-center gap-1 ml-auto transition-transform group-hover:translate-x-0.5',
                      isAdmin ? 'text-sky-600' : 'text-[#1E40AF]'
                    )}
                  >
                    <span>Ajukan</span>
                    <span>&rarr;</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

      ) : (
        /* ── Form Card (Fokus & Rapi) ── */
        <div
          className={cn(
            'rounded-2xl sm:rounded-[28px] overflow-hidden animate-in fade-in zoom-in-95 duration-300',
            isAdmin
              ? 'bg-white border border-slate-200 shadow-sm'
              : 'neu-card-elevated border border-[#0F2147]/12'
          )}
        >
          <div data-valen-dark="true" className="bg-gradient-to-r from-[#0F2147] via-[#162C5B] to-[#1E40AF] p-4 sm:p-6 md:p-7 text-[#F6EFE4] relative overflow-hidden border-b border-[#B4D2EA]/25">
            <div className="absolute top-0 right-0 p-4 sm:p-6 opacity-[0.06] pointer-events-none text-white">
              <FileText className="w-20 h-20 sm:w-28 sm:h-28" />
            </div>
            <div className="space-y-2.5 sm:space-y-3 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLetter('')}
                  className="px-3.5 py-1.5 rounded-full font-bold uppercase text-[10px] tracking-wider bg-white/10 hover:bg-[#DFC9A8] text-[#F6EFE4] hover:text-[#0F2147] border border-white/15 inline-flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali ke Pilihan Surat</span>
                </button>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#DFC9A8] bg-[#DFC9A8]/15 border border-[#DFC9A8]/35 px-2.5 py-1 rounded-full">
                  Langkah 2 dari 3 • Isi Data
                </span>
              </div>
              <div className="space-y-0.5">
                <h3 className="text-lg sm:text-2xl md:text-3xl font-condensed font-black uppercase tracking-tight leading-tight text-[#F6EFE4]">
                  {selectedLetter}
                </h3>
                <p className="text-[#D2E4F4] text-[11px] sm:text-sm">
                  Lengkapi formulir pengajuan {isAdmin ? 'oleh Admin Desa ' : ''}secara akurat agar surat dapat segera diproses.
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 sm:p-6 md:p-7 neu-form-container">
            {renderForm()}
          </div>
        </div>
      )}
    </div>
  );
}
