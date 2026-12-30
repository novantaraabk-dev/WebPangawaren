// Konfigurasi & Default Data untuk Modul Baru Portal Desa Pangawaren:
// 1. PPID & KIP (settings/ppid_config)
// 2. Pusat Unduhan (settings/unduhan_config)
// 3. FAQ / Pusat Bantuan (settings/faq_bantuan_config)
// 4. Widget Aksesibilitas (settings/a11y_widget_config)

export const PORTAL_SETTINGS_COLLECTION = 'settings';
export const PPID_CONFIG_DOC_ID = 'ppid_config';
export const UNDUHAN_CONFIG_DOC_ID = 'unduhan_config';
export const FAQ_CONFIG_DOC_ID = 'faq_bantuan_config';
export const A11Y_CONFIG_DOC_ID = 'a11y_widget_config';

export type PpidCategory = 'berkala' | 'serta-merta' | 'setiap-saat';

export interface PpidInfoItem {
  id: string;
  judul: string;
  kategori: PpidCategory;
  tahun: string;
  ringkasan: string;
  fileUrl?: string;
  penanggungJawab?: string;
}

export interface PpidConfig {
  namaPejabatPpid: string;
  jabatanPpid: string;
  kontakWaPpid: string;
  emailPpid: string;
  alamatSekretariat: string;
  jamLayanan: string;
  items: PpidInfoItem[];
  updatedAt?: any;
}

export const DEFAULT_PPID_CONFIG: PpidConfig = {
  namaPejabatPpid: 'Sekretaris Desa Pangawaren',
  jabatanPpid: 'Pejabat Pengelola Informasi dan Dokumentasi (PPID) Desa',
  kontakWaPpid: '085111318412',
  emailPpid: 'pemdespangawaren@gmail.com',
  alamatSekretariat: 'Kantor Balai Desa Pangawaren, Kec. Karangpucung, Kab. Cilacap',
  jamLayanan: 'Senin – Jumat, 07.00 – 16.00 WIB',
  items: [
    {
      id: 'ppid-1',
      judul: 'Dokumen APBDes & Realisasi Anggaran Desa Pangawaren',
      kategori: 'berkala',
      tahun: '2026',
      ringkasan: 'Rincian pendapatan, belanja, dan pembiayaan Pemerintah Desa Pangawaren yang dipublikasikan secara berkala.',
      fileUrl: '/tata-kelola-desa?tab=apbdes',
      penanggungJawab: 'Kaur Keuangan',
    },
    {
      id: 'ppid-2',
      judul: 'Profil Desa, Struktur Organisasi (SOTK) & Daftar Perangkat',
      kategori: 'berkala',
      tahun: '2026',
      ringkasan: 'Susunan organisasi pemerintahan desa, BPD, RT/RW, dan data kewilayahan Desa Pangawaren.',
      fileUrl: '/profil-desa?tab=kenali',
      penanggungJawab: 'Sekretaris Desa',
    },
    {
      id: 'ppid-3',
      judul: 'Peta Kawasan Rawan Bencana & Jalur Evakuasi Desa',
      kategori: 'serta-merta',
      tahun: '2026',
      ringkasan: 'Informasi kebencanaan, titik kumpul evakuasi, dan kontak darurat siaga 24 jam bagi masyarakat.',
      fileUrl: '/profil-desa?tab=rawan-bencana',
      penanggungJawab: 'Kasi Kesejahteraan',
    },
    {
      id: 'ppid-4',
      judul: 'Pengumuman Resmi & Maklumat Keadaan Darurat',
      kategori: 'serta-merta',
      tahun: '2026',
      ringkasan: 'Papan maklumat resmi yang menyangkut hajat hidup orang banyak dan ketertiban umum.',
      fileUrl: '/pengumuman',
      penanggungJawab: 'PPID Desa',
    },
    {
      id: 'ppid-5',
      judul: 'Daftar Peraturan Desa (Perdes) & Keputusan Kepala Desa',
      kategori: 'setiap-saat',
      tahun: '2026',
      ringkasan: 'Arsip produk hukum desa (RPJMDes, RKPDes, Perdes, Perkades) yang dapat diakses setiap saat.',
      fileUrl: '/tata-kelola-desa?tab=produk',
      penanggungJawab: 'Kasi Pemerintahan',
    },
    {
      id: 'ppid-6',
      judul: 'Standar Pelayanan Publik, SOP & Indeks Kepuasan Masyarakat',
      kategori: 'setiap-saat',
      tahun: '2026',
      ringkasan: 'Persyaratan, jangka waktu penyelesaian, dan biaya Rp 0 untuk seluruh layanan administrasi desa.',
      fileUrl: '/pelayanan-desa?tab=standar',
      penanggungJawab: 'Kasi Pelayanan',
    },
  ],
};

export type UnduhanCategory = 'regulasi' | 'formulir' | 'keuangan' | 'brosur';

export interface UnduhanItem {
  id: string;
  judul: string;
  kategori: UnduhanCategory;
  format: string;
  tahun: string;
  deskripsi: string;
  fileUrl: string;
}

export interface UnduhanConfig {
  items: UnduhanItem[];
  updatedAt?: any;
}

export const DEFAULT_UNDUHAN_CONFIG: UnduhanConfig = {
  items: [
    {
      id: 'und-1',
      judul: 'Formulir F-1.01 Biodata Penduduk WNI (Disdukcapil Cilacap)',
      kategori: 'formulir',
      format: 'PDF / Blanko',
      tahun: '2026',
      deskripsi: 'Blanko resmi pendaftaran biodata penduduk & pembuatan Kartu Keluarga baru.',
      fileUrl: '/layanan-surat',
    },
    {
      id: 'und-2',
      judul: 'Formulir F-2.01 A Pelaporan Kelahiran & Kematian (1 Lembar A4)',
      kategori: 'formulir',
      format: 'PDF / A4',
      tahun: '2026',
      deskripsi: 'Formulir pelaporan pencatatan sipil kelahiran, lahir mati, dan kematian Disdukcapil Cilacap.',
      fileUrl: '/layanan-surat',
    },
    {
      id: 'und-3',
      judul: 'Ringkasan APBDes & Transparansi Realisasi Pembangunan',
      kategori: 'keuangan',
      format: 'Web / Infografis',
      tahun: '2026',
      deskripsi: 'Ikhtisar anggaran pendapatan, belanja desa, dan kegiatan fisik desa tahun berjalan.',
      fileUrl: '/tata-kelola-desa?tab=apbdes',
    },
    {
      id: 'und-4',
      judul: 'Panduan & Standar Pelayanan Administrasi Desa (Gratis Rp 0)',
      kategori: 'brosur',
      format: 'Panduan Resmi',
      tahun: '2026',
      deskripsi: 'Daftar syarat dan alur pengurusan 48 jenis surat keterangan di Balai Desa Pangawaren.',
      fileUrl: '/pelayanan-desa?tab=standar',
    },
  ],
};

export type FaqCategory = 'surat' | 'kependudukan' | 'pbb' | 'umkm' | 'umum';

export interface FaqItem {
  id: string;
  kategori: FaqCategory;
  pertanyaan: string;
  jawaban: string;
}

export interface FaqBantuanConfig {
  jamPelayanan: string;
  alamatKantor: string;
  kontakWaBantuan: string;
  items: FaqItem[];
  updatedAt?: any;
}

export const DEFAULT_FAQ_BANTUAN_CONFIG: FaqBantuanConfig = {
  jamPelayanan: 'Senin – Jumat, pukul 07.00 – 16.00 WIB',
  alamatKantor: 'Balai Desa Pangawaren, Kec. Karangpucung, Kab. Cilacap',
  kontakWaBantuan: '085111318412',
  items: [
    {
      id: 'faq-1',
      kategori: 'surat',
      pertanyaan: 'Apakah pengurusan surat keterangan di Desa Pangawaren dipungut biaya?',
      jawaban: 'Tidak. Seluruh layanan penerbitan surat keterangan dan pengantar di Pemerintah Desa Pangawaren GRATIS (Rp 0) sesuai Maklumat Pelayanan Desa.',
    },
    {
      id: 'faq-2',
      kategori: 'surat',
      pertanyaan: 'Bagaimana cara mengajukan surat secara online dan mengecek statusnya?',
      jawaban: 'Buka menu Layanan Surat, pilih jenis surat yang dibutuhkan, isi formulir dengan benar lalu kirim. Anda akan menerima Kode Tiket yang dapat dilacak pada Tab "Cek Tiket" di halaman Layanan Surat.',
    },
    {
      id: 'faq-3',
      kategori: 'kependudukan',
      pertanyaan: 'Apa saja syarat pengurusan Surat Keterangan Kelahiran atau Kematian?',
      jawaban: 'Siapkan fotokopi/foto KTP pelapor, Kartu Keluarga (KK), Surat Keterangan Lahir/Kematian dari Bidan/RS, KTP orang tua/jenazah, serta data 2 orang saksi. Formulir F-2.01 A akan otomatis disiapkan oleh petugas desa.',
    },
    {
      id: 'faq-4',
      kategori: 'kependudukan',
      pertanyaan: 'Bagaimana prosedur pengajuan Surat Pindah Domisili (SKPWNI)?',
      jawaban: 'Ajukan melalui menu Layanan Surat → Surat Keterangan Pindah dengan melampirkan KK asli/foto, KTP-el pemohon, serta alamat tujuan pindah lengkap (Desa/Kelurahan, Kecamatan, Kabupaten/Kota).',
    },
    {
      id: 'faq-5',
      kategori: 'pbb',
      pertanyaan: 'Bagaimana cara mengecek tagihan PBB-P2 Desa Pangawaren?',
      jawaban: 'Buka menu Cek PBB-P2, masukkan 18 digit NOP sesuai SPPT atau ketik nama wajib pajak. Sistem akan menampilkan status pembayaran dan nominal pajak tahun berjalan.',
    },
    {
      id: 'faq-6',
      kategori: 'pbb',
      pertanyaan: 'Bagaimana jika ada kesalahan luas tanah atau nama di SPPT PBB?',
      jawaban: 'Silakan hubungi Koordinator PBB Desa atau datang ke Balai Desa Pangawaren membawa fotokopi SPPT terakhir, KTP, dan bukti kepemilikan tanah (Sertifikat/C-Desa) untuk pengajuan pembetulan/mutasi.',
    },
    {
      id: 'faq-7',
      kategori: 'umkm',
      pertanyaan: 'Bagaimana cara mendaftarkan produk UMKM warga ke katalog website desa?',
      jawaban: 'Buka menu UMKM Desa → Tab Katalog Produk, lalu klik tombol "Daftarkan Produk Anda" untuk terhubung langsung dengan Admin UMKM via WhatsApp. Pendaftaran dan promosi 100% gratis bagi warga Pangawaren.',
    },
    {
      id: 'faq-8',
      kategori: 'umum',
      pertanyaan: 'Kapan jam buka pelayanan tatap muka di Balai Desa Pangawaren?',
      jawaban: 'Pelayanan tatap muka di Balai Desa Pangawaren buka setiap hari kerja Senin s.d. Jumat pukul 07.00 – 16.00 WIB. Pengajuan surat online dan pengaduan dapat diakses 24 jam.',
    },
  ],
};

export interface A11yWidgetConfig {
  enabled: boolean;
  updatedAt?: any;
}

export const DEFAULT_A11Y_CONFIG: A11yWidgetConfig = {
  enabled: true,
};
