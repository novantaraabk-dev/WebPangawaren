/**
 * Master Data Resmi Kewilayahan Desa Pangawaren
 * Kecamatan Karangpucung, Kabupaten Cilacap
 * Sumber: BPS Kabupaten Cilacap — Kecamatan Karangpucung Dalam Angka 2025
 * (Katalog 1102001.3301050, No. Publikasi 33010.25013, Tabel 2.1.1 MFD 2024)
 * Total: 10 RW, 30 RT (tercatat sebagai "Pengawaren" pada publikasi BPS 2025)
 * Nama dusun/ketua RW & RT dapat disesuaikan melalui Admin Website.
 */

export interface OfficialRtEntry {
  rt: string; // e.g. 'RT 01'
  rw: string; // e.g. 'RW 01'
  jabatan: string;
  nama: string;
}

export interface OfficialRwEntry {
  rw: string; // e.g. 'RW 01'
  rwNumber: number;
  dusun: string; // e.g. 'Wilayah I (RW 01–03)'
  dusunShort: string; // e.g. 'Wilayah I'
  ketuaRw: string;
  rtCount: number;
  rtList: OfficialRtEntry[];
}

export interface OfficialDusunEntry {
  id: string;
  name: string;
  shortName: string;
  rwNumbers: number[];
  rwList: OfficialRwEntry[];
  totalRw: number;
  totalRt: number;
}

function buildDefaultRtList(rwNumber: number, count: number): OfficialRtEntry[] {
  const rwLabel = `RW ${String(rwNumber).padStart(2, '0')}`;
  return Array.from({ length: count }, (_, i) => {
    const rtLabel = `RT ${String(i + 1).padStart(2, '0')}`;
    return {
      rt: rtLabel,
      rw: rwLabel,
      jabatan: `KETUA ${rtLabel} / ${rwLabel}`,
      nama: '-',
    };
  });
}

function buildRwEntry(rwNumber: number, dusun: string, dusunShort: string, rtCount = 3): OfficialRwEntry {
  const rwLabel = `RW ${String(rwNumber).padStart(2, '0')}`;
  return {
    rw: rwLabel,
    rwNumber,
    dusun,
    dusunShort,
    ketuaRw: `Wilayah ${rwLabel}`,
    rtCount,
    rtList: buildDefaultRtList(rwNumber, rtCount),
  };
}

export const OFFICIAL_DUSUN_LIST: OfficialDusunEntry[] = [
  {
    id: 'wilayah-1',
    name: 'Wilayah I (RW 01–03)',
    shortName: 'Wilayah I',
    rwNumbers: [1, 2, 3],
    totalRw: 3,
    totalRt: 9,
    rwList: [
      buildRwEntry(1, 'Wilayah I (RW 01–03)', 'Wilayah I', 3),
      buildRwEntry(2, 'Wilayah I (RW 01–03)', 'Wilayah I', 3),
      buildRwEntry(3, 'Wilayah I (RW 01–03)', 'Wilayah I', 3),
    ],
  },
  {
    id: 'wilayah-2',
    name: 'Wilayah II (RW 04–05)',
    shortName: 'Wilayah II',
    rwNumbers: [4, 5],
    totalRw: 2,
    totalRt: 6,
    rwList: [
      buildRwEntry(4, 'Wilayah II (RW 04–05)', 'Wilayah II', 3),
      buildRwEntry(5, 'Wilayah II (RW 04–05)', 'Wilayah II', 3),
    ],
  },
  {
    id: 'wilayah-3',
    name: 'Wilayah III (RW 06–08)',
    shortName: 'Wilayah III',
    rwNumbers: [6, 7, 8],
    totalRw: 3,
    totalRt: 9,
    rwList: [
      buildRwEntry(6, 'Wilayah III (RW 06–08)', 'Wilayah III', 3),
      buildRwEntry(7, 'Wilayah III (RW 06–08)', 'Wilayah III', 3),
      buildRwEntry(8, 'Wilayah III (RW 06–08)', 'Wilayah III', 3),
    ],
  },
  {
    id: 'wilayah-4',
    name: 'Wilayah IV (RW 09–10)',
    shortName: 'Wilayah IV',
    rwNumbers: [9, 10],
    totalRw: 2,
    totalRt: 6,
    rwList: [
      buildRwEntry(9, 'Wilayah IV (RW 09–10)', 'Wilayah IV', 3),
      buildRwEntry(10, 'Wilayah IV (RW 09–10)', 'Wilayah IV', 3),
    ],
  },
];

export const OFFICIAL_WILAYAH_SUMMARY = {
  totalDusun: OFFICIAL_DUSUN_LIST.length, // 4 zona pengelompokan administratif (dapat diubah di Admin)
  totalRw: OFFICIAL_DUSUN_LIST.reduce((s, d) => s + d.totalRw, 0), // 10 RW (BPS MFD 2024)
  totalRt: OFFICIAL_DUSUN_LIST.reduce((s, d) => s + d.totalRt, 0), // 30 RT (BPS MFD 2024)
  luasKm2: 8.85,
  persenLuasKecamatan: '7,09%',
  pendudukTotal: 5867,
  kepadatanJiwaPerKm2: 663,
  jarakKecamatanKm: 5,
  jarakKabupatenKm: 69,
  kodePos: '53255',
  sumber:
    'BPS Kabupaten Cilacap — Kecamatan Karangpucung Dalam Angka 2025 (Katalog 1102001.3301050, Data Tahun 2024)',
};

export const OFFICIAL_RW_BREAKDOWN = OFFICIAL_DUSUN_LIST.flatMap((dusun) =>
  dusun.rwList.map((rw) => ({
    rw: rw.rw,
    rt: rw.rtCount,
    label: `Wilayah ${rw.rw}`,
    dusun: dusun.name,
    ketuaRw: rw.ketuaRw,
  }))
);

/**
 * Memetakan nomor RW (misal 'RW 01', '01', '1', 10) ke zona wilayah Desa Pangawaren.
 */
export function resolveDusunFromRw(rwInput?: string | number | null): OfficialDusunEntry | null {
  if (rwInput === null || rwInput === undefined) return null;
  const match = String(rwInput).match(/(\d+)/);
  if (!match) return null;
  const num = parseInt(match[1], 10);
  return OFFICIAL_DUSUN_LIST.find((d) => d.rwNumbers.includes(num)) || null;
}

/**
 * Mencocokkan string alamat atau nama wilayah ke salah satu kelompok wilayah resmi.
 */
export function resolveDusunFromText(text?: string | null): OfficialDusunEntry | null {
  if (!text) return null;
  const upper = text.toUpperCase();
  for (const d of OFFICIAL_DUSUN_LIST) {
    if (upper.includes(d.shortName.toUpperCase())) {
      return d;
    }
  }
  return null;
}
