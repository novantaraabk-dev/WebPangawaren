import { Firestore, doc, getDoc, setDoc, collection, getDocs, addDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { DEFAULT_VILLAGE_STATISTICS } from './statistik-default-data';
import { SEED_STATISTIK_SOSIAL } from './statistik-sosial-data';
import { DEFAULT_PELAYANAN_CONTENT, PELAYANAN_CONTENT_DOC } from './pelayanan-content';
import { SOLID_JALAN_KABUPATEN_PANGAWAREN, SOLID_JALAN_DESA_PANGAWAREN } from './solid-jalan-layansari';
import { OFFICIAL_RW_BREAKDOWN } from './layansari-wilayah-data';

const STALE_LAYANSARI_MARKERS = [
  '11.287',
  '11287',
  '7,55',
  '7.55',
  '56 RT',
  '8 RW',
  '53255',
  'Gandrungmanis',
  'Cisumur',
  'Sidaurip',
  '46 km',
  '1.495',
  '3301100',
  'Cawilayan',
  'Wungureja',
  'Wungusari',
  'Tegalsari',
];

function containsStaleLayansariText(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return STALE_LAYANSARI_MARKERS.some((marker) => value.includes(marker));
}

/**
 * Data resmi Desa Pangawaren hasil ekstraksi dari:
 * BPS Kabupaten Cilacap — Kecamatan Karangpucung Dalam Angka 2025
 * Volume 36, 2025 • Katalog 1102001.3301050 • No. Publikasi 33010.25013 • Data Tahun 2024
 * Catatan: Desa Pangawaren tercantum sebagai "Pengawaren" (baris #2 tabel desa).
 */
export const BPS_PANGAWAREN_2025_PROFILE_PAYLOAD = {
  luasWilayah: 8.85,
  luasWilayahKm2: 8.85,
  persentaseLuasKecamatan: '7,09%',
  totalPenduduk: 5867,
  jumlahPenduduk: 5867,
  persentasePendudukKecamatan: '6,95%',
  jumlahLakiLaki: 2956,
  jumlahPerempuan: 2911,
  pendudukLaki: 2956,
  pendudukPerempuan: 2911,
  pendudukLakiLaki: '2.956',
  jumlahKK: 1850,
  kepadatanPenduduk: '663 jiwa/km²',
  rasioJenisKelamin: '101,55',
  pendudukAnak0_14: 1157,
  pendudukProduktif15_64: 3986,
  pendudukLansia65Plus: 724,
  rasioKetergantungan: '47,19%',
  jumlahRW: 10,
  jumlahRw: '10',
  jumlahRT: 30,
  jumlahRt: '30',
  rwBreakdown: OFFICIAL_RW_BREAKDOWN.map(({ rw, rt, label }) => ({ rw, rt, label })),
  jarakKecamatan: 5,
  jarakKecamatanKm: 5,
  jarakKabupaten: 69,
  jarakKabupatenKm: 69,
  ketinggianMdpl: '50 mdpl (rata-rata Kec. Karangpucung)',
  kodeWilayahKemendagri: '33.01.12.2002',
  kodePos: '53255',
  batasUtara: 'Desa Karangpucung / Desa Gunungtelu',
  batasTimur: 'Desa Sindangbarang / Desa Gunungtelu',
  batasSelatan: 'Kecamatan Gandrungmangu',
  batasBarat: 'Desa Cidadap',
  koordinatLat: '-7.4285',
  koordinatLng: '108.8850',
  deskripsiPeta:
    'Desa Pangawaren merupakan salah satu dari 14 desa di Kecamatan Karangpucung, Kabupaten Cilacap dengan luas wilayah 8,85 km² (7,09% dari luas kecamatan 124,74 km²). Berjarak 5 km dari ibu kota Kecamatan Karangpucung dan 69 km dari ibu kota Kabupaten Cilacap, dengan jumlah penduduk 5.867 jiwa (6,95% penduduk kecamatan) serta kepadatan 663 jiwa/km² yang tersebar di 10 RW dan 30 RT.',
  catatanWilayahDusun:
    'Berdasarkan Pemutakhiran Master File Desa (MFD) BPS 2024 Tabel 2.1.1 (Kecamatan Karangpucung Dalam Angka 2025), Desa Pangawaren (Kode Pos 53255, tercatat sebagai "Pengawaren" pada publikasi BPS) terbagi ke dalam 10 Rukun Warga (RW) dan 30 Rukun Tetangga (RT) dari total 107 RW dan 418 RT se-Kecamatan Karangpucung.',
  catatanSumberBps:
    'Badan Pusat Statistik Kabupaten Cilacap. Kecamatan Karangpucung Dalam Angka 2025, Volume 36, 2025 (Katalog 1102001.3301050, No. Publikasi 33010.25013, Data Tahun 2024).',
  tagsSambutan: [
    'Luas 8,85 km² (7,09% Kec.)',
    'Penduduk 5.867 Jiwa (2024)',
    '10 RW & 30 RT (MFD 2024)',
    '5 km ke Pusat Kecamatan',
    '69 km ke Ibu Kota Kabupaten',
    'Kepadatan 663 jiwa/km²',
    'Rasio Kelamin 101,55',
    'Usia Produktif 67,94%',
    'Kode Pos 53255',
  ],
  karakteristikList: [
    {
      title: 'Wilayah Administratif Karangpucung',
      desc: 'Salah satu dari 14 desa di Kecamatan Karangpucung (Kode Pos 53255) dengan luas 8,85 km² (7,09% luas kecamatan 124,74 km²), 10 RW dan 30 RT (BPS MFD 2024), serta 5.867 jiwa penduduk.',
    },
    {
      title: 'Harmoni & Gotong Royong',
      desc: 'Masyarakat Desa Pangawaren memelihara semangat kebersamaan, musyawarah mufakat, kekeluargaan, serta gotong royong dalam setiap denyut pembangunan desa.',
    },
    {
      title: 'Pertanian, Hortikultura & Biofarmaka',
      desc: 'Ketersediaan lahan pertanian, hortikultura (terung, kacang panjang, cabai rawit), biofarmaka (kapulaga, kunyit, jahe), serta buah tahunan menjadi penopang ketahanan pangan.',
    },
    {
      title: 'Perekonomian & UMKM',
      desc: 'Aktivitas perdagangan, usaha mikro dan kecil, pengolahan produk lokal, serta peningkatan kapasitas dan perluasan jaringan pemasaran digital menuju pusat kecamatan (5 km).',
    },
    {
      title: 'Seni, Budaya & Kearifan Lokal',
      desc: 'Tradisi gotong royong, musyawarah, kesenian lokal, dan keteladanan leluhur yang menjunjung tinggi kebaikan dan kejujuran hidup.',
    },
    {
      title: 'Transformasi Digital Desa',
      desc: 'Penyelenggaraan tata kelola desa berbasis teknologi informasi untuk meningkatkan kualitas pelayanan publik yang transparan, mudah, dan cepat.',
    },
  ],
  sejarahTimeline: [
    {
      period: 'Babad Alas & Pembentukan Permukiman',
      title: 'Cikal Bakal Permukiman Agraris Desa Pangawaren',
      desc: 'Para sesepuh perintis membuka lahan pertanian dan permukiman subur di kawasan Kecamatan Karangpucung yang berkembang menjadi pusat kehidupan agraris dan sosial kemasyarakatan Desa Pangawaren.',
    },
    {
      period: 'Penataan Wilayah Administratif',
      title: 'Penataan Wilayah 10 RW & 30 RT',
      desc: 'Desa Pangawaren (Kode Wilayah Kemendagri 33.01.12.2002, Kode Pos 53255) menata wilayah seluas 8,85 km² (7,09% luas kecamatan) ke dalam 10 Rukun Warga (RW) dan 30 Rukun Tetangga (RT) berdasarkan Pemutakhiran MFD BPS 2024.',
    },
    {
      period: 'Penguatan Infrastruktur & Konektivitas',
      title: 'Jaringan Jalan Aspal/Beton & Akses Ekonomi',
      desc: 'Konektivitas jalan darat layak kendaraan roda 4+ (14/14 desa di Kec. Karangpucung), jarak 5 km ke pusat kecamatan dan 69 km ke Cilacap menopang aktivitas pertanian, perdagangan, dan UMKM warga.',
    },
    {
      period: 'Era Transformasi Digital (2024–2025)',
      title: 'Pelayanan Publik Digital & Keterbukaan Data',
      desc: 'Dengan penduduk 5.867 jiwa (67,94% usia produktif menurut BPS 2025), Pemerintah Desa Pangawaren menghadirkan layanan surat online, transparansi APBDes, dan keterbukaan statistik desa berbasis digital.',
    },
  ],
  kenaliHighlights: [
    'Luas 8,85 km² (7,09% luas Kecamatan Karangpucung 124,74 km²)',
    'Penduduk 5.867 Jiwa (2.956 Laki-laki & 2.911 Perempuan, 2024)',
    '10 RW & 30 RT (MFD 2024) • Kode Pos 53255 • Kode Wilayah 33.01.12.2002',
    '5 km ke Ibu Kota Kecamatan Karangpucung',
    '69 km ke Ibu Kota Kabupaten Cilacap',
    'Kepadatan 663 jiwa/km² • Rasio Jenis Kelamin 101,55 • Dependency Ratio 47,19%',
  ],
  sejarahTitle: 'Sejarah Desa Pangawaren',
  sejarahAsalUsul: `KEDUDUKAN & PERKEMBANGAN WILAYAH DESA PANGAWAREN
Desa Pangawaren merupakan salah satu dari 14 desa administratif di wilayah Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah (Kode Wilayah Kemendagri 33.01.12.2002, Kode Pos 53255). Wilayah Desa Pangawaren memiliki luas 8,85 km² (7,09% luas Kecamatan Karangpucung 124,74 km²), berjarak 5 km dari ibu kota Kecamatan Karangpucung dan 69 km dari ibu kota Kabupaten Cilacap.

PENATAAN ADMINISTRASI & KEPENDUDUKAN
Berdasarkan publikasi resmi BPS Kabupaten Cilacap (Kecamatan Karangpucung Dalam Angka 2025, Vol. 36, Katalog 1102001.3301050, data tahun 2024), penduduk Desa Pangawaren (tercatat sebagai "Pengawaren" pada tabel BPS) berjumlah 5.867 jiwa (6,95% penduduk kecamatan 84.357 jiwa), terdiri atas 2.956 laki-laki (50,38%) dan 2.911 perempuan (49,62%), dengan kepadatan 663 jiwa/km² serta rasio jenis kelamin 101,55. Secara administratif, desa ini terbagi dalam 10 Rukun Warga (RW) dan 30 Rukun Tetangga (RT) (BPS MFD 2024).

DINAMIKA EKONOMI, STRUKTUR USIA & SOSIAL
Sebanyak 3.986 jiwa (67,94%) warga Desa Pangawaren berada pada kelompok usia produktif 15–64 tahun, 1.157 jiwa (19,72%) usia anak 0–14 tahun, dan 724 jiwa (12,34%) lansia 65+ tahun (rasio ketergantungan 47,19%). Seluruh 14 desa di Kecamatan Karangpucung telah memiliki sarana transportasi darat aspal/beton layak kendaraan roda 4+, penerangan jalan utama listrik pemerintah (PLN), dan bahan bakar memasak Elpiji 3 kg.`,
  sejarahContent: `KEDUDUKAN & PERKEMBANGAN WILAYAH DESA PANGAWAREN
Desa Pangawaren merupakan salah satu dari 14 desa administratif di wilayah Kecamatan Karangpucung, Kabupaten Cilacap, Provinsi Jawa Tengah (Kode Wilayah Kemendagri 33.01.12.2002, Kode Pos 53255). Wilayah Desa Pangawaren memiliki luas 8,85 km² (7,09% luas Kecamatan Karangpucung 124,74 km²), berjarak 5 km dari ibu kota Kecamatan Karangpucung dan 69 km dari ibu kota Kabupaten Cilacap.

PENATAAN ADMINISTRASI & KEPENDUDUKAN
Berdasarkan publikasi resmi BPS Kabupaten Cilacap (Kecamatan Karangpucung Dalam Angka 2025, Vol. 36, Katalog 1102001.3301050, data tahun 2024), penduduk Desa Pangawaren (tercatat sebagai "Pengawaren" pada tabel BPS) berjumlah 5.867 jiwa (6,95% penduduk kecamatan 84.357 jiwa), terdiri atas 2.956 laki-laki (50,38%) dan 2.911 perempuan (49,62%), dengan kepadatan 663 jiwa/km² serta rasio jenis kelamin 101,55. Secara administratif, desa ini terbagi dalam 10 Rukun Warga (RW) dan 30 Rukun Tetangga (RT) (BPS MFD 2024).

DINAMIKA EKONOMI, STRUKTUR USIA & SOSIAL
Sebanyak 3.986 jiwa (67,94%) warga Desa Pangawaren berada pada kelompok usia produktif 15–64 tahun, 1.157 jiwa (19,72%) usia anak 0–14 tahun, dan 724 jiwa (12,34%) lansia 65+ tahun (rasio ketergantungan 47,19%). Seluruh 14 desa di Kecamatan Karangpucung telah memiliki sarana transportasi darat aspal/beton layak kendaraan roda 4+, penerangan jalan utama listrik pemerintah (PLN), dan bahan bakar memasak Elpiji 3 kg.`,
  amanatNilaiLuhur:
    'Membangun Desa Pangawaren berpijak pada semangat gotong royong, menjaga kerukunan lintas wilayah dan generasi, serta menghadirkan tata kelola pemerintahan yang transparan dan melayani demi kemakmuran seluruh warga.',
  catatanVerifikasiSejarah:
    'Data wilayah (8,85 km² / 7,09%), administrasi (10 RW / 30 RT, Kode Pos 53255), jarak (5 km Kec. / 69 km Kab.), dan kependudukan (5.867 jiwa) telah diverifikasi terhadap BPS Kabupaten Cilacap — Kecamatan Karangpucung Dalam Angka 2025, Vol. 36 (Katalog 1102001.3301050, No. Publikasi 33010.25013). Rincian silsilah tokoh pendiri dan daftar Kepala Desa terdahulu dapat dilengkapi langsung sesuai arsip resmi Pemerintah Desa Pangawaren.',
  potensiPertanian:
    'Dengan luas wilayah 8,85 km² (885 Ha), sektor pertanian pangan serta potensi hortikultura dan biofarmaka Kecamatan Karangpucung (kapulaga 141.801 kg, kunyit 103.163 kg, terung 2.562 kw, kacang panjang 2.301 kw, cabai rawit 1.856 kw, pisang 9.588 kw) menjadi penopang utama ekonomi warga.',
  potensiUmkm:
    'Usaha mikro, perdagangan lokal, dan jasa rumah tangga yang tersebar di 10 RW / 30 RT menjadi penggerak perputaran ekonomi warga Desa Pangawaren, didukung akses 5 km ke pusat Kecamatan Karangpucung (2 Bank Umum Pemerintah, 1 Bank Swasta, 1 BPR, 7 Minimarket, 2 Pasar Permanen, 2 Semi Permanen, dan koperasi aktif).',
  sektorPeternakan:
    'Pengembangan peternakan rakyat (unggas, kambing, sapi) dan budidaya perikanan air tawar untuk diversifikasi pendapatan dan pemenuhan protein warga Desa Pangawaren.',

  // Data Terstruktur Tingkat Kecamatan Karangpucung (BPS 2025 — Editable dari Admin Website)
  pendidikanKecamatanList: DEFAULT_VILLAGE_STATISTICS.pendidikan?.kecamatanSchools || [],
  faskesKecamatanList: DEFAULT_VILLAGE_STATISTICS.kesehatan?.kecamatanFacilities || [],
  mitigasiBencanaList: [
    { label: 'Sistem Peringatan Dini (EWS)', desa: 6, keterangan: 'Dari 14 desa di Kec. Karangpucung (Podes 2024)' },
    { label: 'Rambu & Jalur Evakuasi', desa: 8, keterangan: 'Dari 14 desa di Kec. Karangpucung (Podes 2024)' },
    { label: 'Perlengkapan Keselamatan', desa: 4, keterangan: 'Dari 14 desa di Kec. Karangpucung (Podes 2024)' },
    { label: 'Normalisasi Sungai/Drainase', desa: 3, keterangan: 'Dari 14 desa di Kec. Karangpucung (Podes 2024)' },
  ],
  komoditasKecamatanList: [
    { kategori: 'Biofarmaka', komoditas: 'Kapulaga', produksi: '141.801 kg', luas: '72.890 m²' },
    { kategori: 'Biofarmaka', komoditas: 'Kunyit', produksi: '103.163 kg', luas: '15.750 m²' },
    { kategori: 'Biofarmaka', komoditas: 'Laos & Jahe', produksi: '39.301 kg', luas: '19.250 m²' },
    { kategori: 'Sayuran', komoditas: 'Terung', produksi: '2.562 kw', luas: '9 ha' },
    { kategori: 'Sayuran', komoditas: 'Kacang Panjang', produksi: '2.301 kw', luas: '9 ha' },
    { kategori: 'Sayuran', komoditas: 'Cabai Rawit', produksi: '1.856 kw', luas: '17 ha' },
    { kategori: 'Buah Tahunan', komoditas: 'Pisang', produksi: '9.588 kw', luas: 'BPS Tabel 5.6' },
    { kategori: 'Buah Tahunan', komoditas: 'Durian & Mangga', produksi: '724 kw', luas: 'BPS Tabel 5.6' },
  ],
  saranaPerdaganganList: [
    { jenis: 'Minimarket / Swalayan', jumlah: '7 desa', keterangan: 'Tersebar di Kec. Karangpucung (Podes 2024)' },
    { jenis: 'Pasar Permanen', jumlah: '2 desa', keterangan: 'BPS Tabel 7.3 (Podes 2024)' },
    { jenis: 'Pasar Semi Permanen', jumlah: '2 desa', keterangan: 'BPS Tabel 7.3 (Podes 2024)' },
    { jenis: 'Pasar Tanpa Bangunan', jumlah: '3 desa', keterangan: 'BPS Tabel 7.3 (Podes 2024)' },
    { jenis: 'Bank Umum Pemerintah', jumlah: '2 desa', keterangan: 'Karangpucung & Ciporos (akses 5 km)' },
    { jenis: 'Bank Swasta & BPR', jumlah: '2 desa', keterangan: '1 Bank Umum Swasta & 1 BPR' },
    { jenis: 'Koperasi Aktif (KUD/Kospin/Lain)', jumlah: '3 desa', keterangan: '1 KUD, 1 Kospin, 1 Koperasi Lainnya' },
    { jenis: 'Kantor Pos / Ekspedisi', jumlah: '5 titik', keterangan: '2 Kantor Pos, 2 Pos Keliling, 1 Agen Swasta' },
  ],
};

export interface SyncBpsResult {
  profilUpdated: boolean;
  statistikUpdated: boolean;
  sosialUpdated: boolean;
  pelayananContentUpdated: boolean;
  pelayananDocAdded: boolean;
  jalanKabupatenSynced: number;
  jalanDesaSynced: number;
}

/**
 * Menyelaraskan ruas Jalan Kabupaten & Jalan Desa ke Firestore.
 */
export async function syncSolidRoadsToFirestore(firestore: Firestore): Promise<{
  jalanKabupatenSynced: number;
  jalanDesaSynced: number;
}> {
  const validKabIds = new Set(SOLID_JALAN_KABUPATEN_PANGAWAREN.map((item) => item.id || `solid-kab-${item.noRuas}`));
  const validDesaIds = new Set(SOLID_JALAN_DESA_PANGAWAREN.map((item) => item.id || `solid-desa-${item.noUrut}`));

  const [existingKabSnap, existingDesaSnap] = await Promise.all([
    getDocs(collection(firestore, 'jalanKabupaten')),
    getDocs(collection(firestore, 'jalanDesa')),
  ]);

  const batch = writeBatch(firestore);

  existingKabSnap.docs.forEach((d) => {
    if (d.id.startsWith('solid-kab-') && !validKabIds.has(d.id)) {
      batch.delete(d.ref);
    }
  });

  existingDesaSnap.docs.forEach((d) => {
    if (d.id.startsWith('solid-desa-') && !validDesaIds.has(d.id)) {
      batch.delete(d.ref);
    }
  });

  for (const item of SOLID_JALAN_KABUPATEN_PANGAWAREN) {
    const docId = item.id || `solid-kab-${item.noRuas}`;
    batch.set(
      doc(firestore, 'jalanKabupaten', docId),
      {
        ...item,
        id: docId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  for (const item of SOLID_JALAN_DESA_PANGAWAREN) {
    const docId = item.id || `solid-desa-${item.noUrut}`;
    batch.set(
      doc(firestore, 'jalanDesa', docId),
      {
        ...item,
        id: docId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  await batch.commit();
  return {
    jalanKabupatenSynced: SOLID_JALAN_KABUPATEN_PANGAWAREN.length,
    jalanDesaSynced: SOLID_JALAN_DESA_PANGAWAREN.length,
  };
}

/**
 * Menyelaraskan seluruh data Desa Pangawaren dari BPS Kecamatan Karangpucung 2025 ke Firestore.
 * Non-destructive terhadap foto Kades & kustomisasi sah milik Admin,
 * namun otomatis membersihkan teks lama warisan Layansari (11.287 / 7,55 / 56 RT / 53255 / Gandrungmanis).
 */
export async function syncAllBpsPangawaren2025ToFirestore(
  firestore: Firestore,
  options?: { scope?: 'all' | 'profil' | 'statistik' | 'pelayanan' | 'jalan' }
): Promise<SyncBpsResult> {
  const scope = options?.scope || 'all';
  const result: SyncBpsResult = {
    profilUpdated: false,
    statistikUpdated: false,
    sosialUpdated: false,
    pelayananContentUpdated: false,
    pelayananDocAdded: false,
    jalanKabupatenSynced: 0,
    jalanDesaSynced: 0,
  };

  // 1. Profil Desa (villageProfile/default)
  if (scope === 'all' || scope === 'profil') {
    const profileRef = doc(firestore, 'villageProfile', 'default');
    const snap = await getDoc(profileRef);
    const existing = snap.exists() ? snap.data() : {};

    const payload: Record<string, any> = {
      ...BPS_PANGAWAREN_2025_PROFILE_PAYLOAD,
      updatedAt: serverTimestamp(),
    };

    // Pertahankan narasi sejarah custom Admin HANYA jika tidak memuat angka/teks warisan Layansari
    if (
      existing.sejarahAsalUsul &&
      String(existing.sejarahAsalUsul).trim().length > 20 &&
      !containsStaleLayansariText(existing.sejarahAsalUsul)
    ) {
      payload.sejarahAsalUsul = existing.sejarahAsalUsul;
    }
    if (
      existing.sejarahContent &&
      String(existing.sejarahContent).trim().length > 20 &&
      !containsStaleLayansariText(existing.sejarahContent)
    ) {
      payload.sejarahContent = existing.sejarahContent;
    }
    if (
      existing.amanatNilaiLuhur &&
      String(existing.amanatNilaiLuhur).trim().length > 20 &&
      !containsStaleLayansariText(existing.amanatNilaiLuhur)
    ) {
      payload.amanatNilaiLuhur = existing.amanatNilaiLuhur;
    }

    await setDoc(profileRef, payload, { merge: true });
    result.profilUpdated = true;
  }

  // 2. Statistik Desa (villageProfile/statistics & statisticsSocial/default)
  if (scope === 'all' || scope === 'statistik') {
    const statsRef = doc(firestore, 'villageProfile', 'statistics');
    await setDoc(
      statsRef,
      {
        ...DEFAULT_VILLAGE_STATISTICS,
        dataSource:
          'BPS Kabupaten Cilacap — Kecamatan Karangpucung Dalam Angka 2025 (Vol. 36, Katalog 1102001.3301050, Data 2024)',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    result.statistikUpdated = true;

    const socialRef = doc(firestore, 'statisticsSocial', 'default');
    const socialSnap = await getDoc(socialRef);
    if (!socialSnap.exists()) {
      await setDoc(
        socialRef,
        {
          ...SEED_STATISTIK_SOSIAL,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      result.sosialUpdated = true;
    }
  }

  // 3. Pelayanan Desa (settings/pelayananDesa & pelayananDocs)
  if (scope === 'all' || scope === 'pelayanan') {
    const pelRef = doc(firestore, PELAYANAN_CONTENT_DOC.collection, PELAYANAN_CONTENT_DOC.id);
    const pelSnap = await getDoc(pelRef);
    if (!pelSnap.exists()) {
      await setDoc(
        pelRef,
        {
          ...DEFAULT_PELAYANAN_CONTENT,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      result.pelayananContentUpdated = true;
    }

    const docsSnap = await getDocs(collection(firestore, 'pelayananDocs'));
    const alreadyExists = docsSnap.docs.some((d) => {
      const data = d.data();
      return (
        String(data.link || '').includes('data%20kec.%20karangpucung') ||
        String(data.link || '').includes('kecamatan-karangpucung-dalam-angka-2025') ||
        String(data.title || '').toLowerCase().includes('karangpucung dalam angka 2025')
      );
    });

    if (!alreadyExists) {
      await addDoc(collection(firestore, 'pelayananDocs'), {
        title: 'Kecamatan Karangpucung Dalam Angka 2025 (Data Resmi BPS Desa Pangawaren)',
        category: 'pojok-baca',
        link: '/docs/data%20kec.%20karangpucung.md',
        createdAt: serverTimestamp(),
      });
      result.pelayananDocAdded = true;
    }
  }

  // 4. Jalan Kabupaten & Jalan Desa hanya disinkronkan jika dipanggil eksplisit (scope: 'jalan')
  if (scope === 'jalan') {
    const roadRes = await syncSolidRoadsToFirestore(firestore);
    result.jalanKabupatenSynced = roadRes.jalanKabupatenSynced;
    result.jalanDesaSynced = roadRes.jalanDesaSynced;
  }

  return result;
}
