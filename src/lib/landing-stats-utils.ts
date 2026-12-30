import { VillageStatisticsData } from './types';
import {
  OFFICIAL_DUSUN_LIST,
  OFFICIAL_WILAYAH_SUMMARY,
  resolveDusunFromRw,
} from './layansari-wilayah-data';

export interface ChartDistributionItem {
  name: string;
  count: number;
  pct: string;
}

export interface ComputedLandingDemographics {
  totalNum: number;
  kkNum: number;
  male: number;
  female: number;
  other: number;
  maleFormatted: string;
  femaleFormatted: string;
  malePct: string;
  femalePct: string;
  sexRatio: string;
  areaKmNum: number;
  areaKmLabel: string;
  areaSubLabel: string;
  densityNum: number;
  rwRtLabel: string;
  rwRtShortLabel: string;
  productiveCount: number;
  productivePct: number;
  regionLabel: string;
  regionUnitLabel: string;
  regionDistribution: ChartDistributionItem[];
  ageDistribution: ChartDistributionItem[];
  shortPopBadge: string;
  shortAreaBadge: string;
}

function parseNumericArea(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return raw;
  if (typeof raw !== 'string') return null;
  const match = raw.match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return null;
  const parsed = Number(match[1].replace(',', '.'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatPctId(value: number, total: number): string {
  if (total <= 0) return '0%';
  return `${((value / total) * 100).toFixed(1).replace('.', ',')}%`;
}

export function computeLandingDemographics(
  statsDoc?: Partial<VillageStatisticsData> & Record<string, any> | null,
  profileDoc?: Record<string, any> | null
): ComputedLandingDemographics {
  const male = Number(statsDoc?.maleCount ?? statsDoc?.male ?? 2956) || 0;
  const female = Number(statsDoc?.femaleCount ?? statsDoc?.female ?? 2911) || 0;
  const other = Number(statsDoc?.otherCount ?? 0) || 0;
  const rawTotal = Number(statsDoc?.total ?? 0);
  const totalNum = rawTotal > 0 ? rawTotal : male + female + other || 5867;
  const kkNum = Number(statsDoc?.totalKK ?? 1850) || 0;

  const maleFormatted = male.toLocaleString('id-ID');
  const femaleFormatted = female.toLocaleString('id-ID');
  const malePct = totalNum > 0 ? ((male / totalNum) * 100).toFixed(1).replace('.', ',') : '0,0';
  const femalePct = totalNum > 0 ? ((female / totalNum) * 100).toFixed(1).replace('.', ',') : '0,0';
  const sexRatioVal =
    female > 0
      ? (male / female) * 100
      : Number(statsDoc?.sexRatio ?? 101.55) || 101.55;
  const sexRatio = sexRatioVal.toFixed(2).replace('.', ',');

  // Luas Wilayah (BPS Karangpucung Dalam Angka 2025 — Desa Pangawaren)
  const rawLuasText =
    statsDoc?.sidebarInfo?.luasWilayah ||
    profileDoc?.areaKm ||
    profileDoc?.area ||
    profileDoc?.luas ||
    '8,85 km² (7,09% Kec.)';
  const areaKmNum = parseNumericArea(rawLuasText) ?? 8.85;
  const areaKmLabel = areaKmNum.toFixed(2).replace('.', ',');
  const areaSubLabel =
    typeof rawLuasText === 'string' && rawLuasText.toLowerCase().includes('km')
      ? `Luas ${rawLuasText}`
      : `Luas ${areaKmLabel} km²`;

  // Kepadatan Wilayah: selalu konsisten dengan totalNum / areaKmNum
  // kecuali admin secara eksplisit mengubah density ke angka custom di luar default lama
  const calculatedDensity = areaKmNum > 0 ? Math.round(totalNum / areaKmNum) : 0;
  const storedDensity = Number(statsDoc?.density ?? 0);
  const isStaleDefaultDensity =
    (storedDensity === 1495 || storedDensity === 663) && totalNum !== 5867;
  const densityNum =
    storedDensity > 0 && !isStaleDefaultDensity ? storedDensity : calculatedDensity;

  // RW / RT dinamis dari sistem (rwData/rtData -> rwBreakdown -> sidebarInfo.rwRt)
  const rawRwData = Array.isArray(statsDoc?.rwData)
    ? statsDoc.rwData.filter((r: any) => r?.name && r.name !== 'N/A' && Number(r.value) > 0)
    : [];
  const rawRtData = Array.isArray(statsDoc?.rtData)
    ? statsDoc.rtData.filter((r: any) => r?.rt && r.rt !== 'N/A' && Number(r.count) > 0)
    : [];
  const rawRwBreakdown = Array.isArray(statsDoc?.rwBreakdown) ? statsDoc.rwBreakdown : [];

  let rwRtShortLabel = String(
    statsDoc?.sidebarInfo?.rwRt ||
      `${OFFICIAL_WILAYAH_SUMMARY.totalRw} RW / ${OFFICIAL_WILAYAH_SUMMARY.totalRt} RT`
  );
  let rwRtLabel = `Tersebar di ${OFFICIAL_WILAYAH_SUMMARY.totalRw} RW & ${OFFICIAL_WILAYAH_SUMMARY.totalRt} RT`;

  if (rawRwData.length > 0 && rawRtData.length > 0) {
    const rwCount = rawRwData.length;
    const rtCount = Math.max(rawRtData.length, OFFICIAL_WILAYAH_SUMMARY.totalRt);
    rwRtShortLabel = `${rwCount} RW / ${rtCount} RT`;
    rwRtLabel = `Tersebar di ${rwCount} RW & ${rtCount} RT`;
  } else if (rawRwBreakdown.length > 0) {
    const rwCount = rawRwBreakdown.length;
    const rtCount = rawRwBreakdown.reduce((acc: number, item: any) => acc + (Number(item?.rt) || 0), 0);
    if (rtCount > 0) {
      rwRtShortLabel = `${rwCount} RW / ${rtCount} RT`;
      rwRtLabel = `Tersebar di ${rwCount} RW & ${rtCount} RT`;
    }
  }

  // Kelompok Usia & Usia Produktif (15-64 tahun) dari statsDoc.ageData
  const rawAgeData = Array.isArray(statsDoc?.ageData)
    ? statsDoc.ageData.filter((a: any) => a?.name && Number(a.value) >= 0)
    : [];

  const ageTotalFromData = rawAgeData.reduce(
    (sum: number, item: any) => sum + (Number(item.value) || 0),
    0
  );

  let ageDistribution: ChartDistributionItem[];
  let productiveCount = 0;
  let productivePct = 0;

  if (rawAgeData.length > 0 && ageTotalFromData > 0) {
    ageDistribution = rawAgeData.map((item: any) => {
      const val = Number(item.value) || 0;
      return {
        name: String(item.name),
        count: val,
        pct: formatPctId(val, ageTotalFromData),
      };
    });

    const prodEntry = rawAgeData.find((a: any) =>
      /produktif|15.?64/i.test(String(a.name || ''))
    );
    productiveCount = prodEntry ? Number(prodEntry.value) || 0 : Math.round(totalNum * 0.6794);
    productivePct = Number(((productiveCount / ageTotalFromData) * 100).toFixed(2));
  } else {
    // Fallback proporsional BPS Tabel 3.6 Karangpucung 2025 (Anak 19,72% / Produktif 67,94% / Lansia 12,34%)
    const anak = Math.round(totalNum * 0.1972);
    const produktif = Math.round(totalNum * 0.6794);
    const lansia = Math.max(0, totalNum - anak - produktif);
    productiveCount = produktif;
    productivePct = totalNum > 0 ? Number(((produktif / totalNum) * 100).toFixed(2)) : 67.94;
    ageDistribution = [
      { name: 'Anak (0–14 Th)', count: anak, pct: formatPctId(anak, totalNum) },
      { name: 'Produktif (15–64 Th)', count: produktif, pct: formatPctId(produktif, totalNum) },
      { name: 'Lansia (65+ Th)', count: lansia, pct: formatPctId(lansia, totalNum) },
    ];
  }

  // Distribusi Wilayah Administratif Desa Pangawaren (10 RW / 30 RT — BPS MFD 2024)
  const regionLabel = 'Sebaran Wilayah RW';
  const regionUnitLabel = 'Kelompok Wilayah';
  let regionDistribution: ChartDistributionItem[] = [];

  const rawDusunData = statsDoc?.dusunData;
  if (rawDusunData && typeof rawDusunData === 'object') {
    const officialMatches = OFFICIAL_DUSUN_LIST.map((d) => {
      const entry =
        rawDusunData[d.name] ||
        rawDusunData[d.shortName] ||
        rawDusunData[d.shortName.toUpperCase()];
      return {
        name: d.name,
        count: Number(entry?.total ?? entry?.count ?? 0) || 0,
      };
    });
    const sumOfficial = officialMatches.reduce((s, d) => s + d.count, 0);
    if (sumOfficial > 0) {
      regionDistribution = officialMatches.map((d) => ({
        name: d.name,
        count: d.count,
        pct: formatPctId(d.count, sumOfficial),
      }));
    }
  }

  if (regionDistribution.length === 0 && rawRwData.length > 0) {
    const dusunBuckets = OFFICIAL_DUSUN_LIST.map((d) => ({
      id: d.id,
      name: d.name,
      count: 0,
    }));
    rawRwData.forEach((rwItem: any) => {
      const matched = resolveDusunFromRw(rwItem?.name);
      if (matched) {
        const bucket = dusunBuckets.find((b) => b.id === matched.id);
        if (bucket) bucket.count += Number(rwItem.value) || 0;
      }
    });
    const sumBuckets = dusunBuckets.reduce((s, b) => s + b.count, 0);
    if (sumBuckets > 0) {
      regionDistribution = dusunBuckets.map((b) => ({
        name: b.name,
        count: b.count,
        pct: formatPctId(b.count, sumBuckets),
      }));
    }
  }

  if (
    regionDistribution.length === 0 &&
    Array.isArray(statsDoc?.dusunBreakdown) &&
    statsDoc.dusunBreakdown.length > 0
  ) {
    const sumDusun = statsDoc.dusunBreakdown.reduce(
      (s: number, d: any) => s + (Number(d.count ?? d.value ?? d.total) || 0),
      0
    );
    regionDistribution = statsDoc.dusunBreakdown.map((d: any) => {
      const count = Number(d.count ?? d.value ?? d.total) || 0;
      return {
        name: String(d.name || '-'),
        count,
        pct: d.pct || formatPctId(count, sumDusun || totalNum),
      };
    });
  }

  if (regionDistribution.length === 0) {
    // Proporsional berdasarkan jumlah RT resmi per kelompok wilayah (total 30 RT — BPS MFD 2024)
    const totalRtOfficial = OFFICIAL_WILAYAH_SUMMARY.totalRt;
    let allocated = 0;
    regionDistribution = OFFICIAL_DUSUN_LIST.map((d, idx) => {
      const isLast = idx === OFFICIAL_DUSUN_LIST.length - 1;
      const count = isLast
        ? Math.max(0, totalNum - allocated)
        : Math.round((totalNum * d.totalRt) / totalRtOfficial);
      allocated += count;
      return {
        name: d.name,
        count,
        pct: formatPctId(count, totalNum),
      };
    });
  }

  const shortPopBadge =
    totalNum >= 1000 ? `${(totalNum / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(totalNum);
  const shortAreaBadge = areaKmNum.toFixed(1);

  return {
    totalNum,
    kkNum,
    male,
    female,
    other,
    maleFormatted,
    femaleFormatted,
    malePct,
    femalePct,
    sexRatio,
    areaKmNum,
    areaKmLabel,
    areaSubLabel,
    densityNum,
    rwRtLabel,
    rwRtShortLabel,
    productiveCount,
    productivePct,
    regionLabel,
    regionUnitLabel,
    regionDistribution,
    ageDistribution,
    shortPopBadge,
    shortAreaBadge,
  };
}
