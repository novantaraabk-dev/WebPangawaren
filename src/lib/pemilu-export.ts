import { PemiluPilkadaCategory, PemiluPilkadaConfig } from './types';
import { stripHtmlToPlainText } from './sanitize-rich-text';

const CATEGORY_TITLES: Record<PemiluPilkadaCategory, string> = {
  pemilu: 'Pemilihan Umum (Pemilu)',
  pilkada: 'Pemilihan Kepala Daerah (Pilkada)',
  pilkades: 'Pemilihan Kepala Desa (Pilkades)',
};

function formatNumber(val?: number): string {
  return new Intl.NumberFormat('id-ID').format(val || 0);
}

function getSafeFileName(category: PemiluPilkadaCategory, year: number, ext: 'pdf' | 'xlsx'): string {
  return `Rekapitulasi_${category.toUpperCase()}_Desa_Pangawaren_${year}.${ext}`;
}

export async function exportRekapitulasiToExcel(
  data: PemiluPilkadaConfig,
  category: PemiluPilkadaCategory,
  year: number
): Promise<void> {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();

  // Sheet 1: Ringkasan Umum & Statistik
  const summaryRows = [
    ['REKAPITULASI RESMI DESA PANGAWAREN'],
    ['Kategori', CATEGORY_TITLES[category]],
    ['Tahun', year],
    ['Nama Kegiatan', data.namaKegiatan || `${CATEGORY_TITLES[category]} ${year}`],
    ['Tanggal Pelaksanaan', data.tanggalPelaksanaan || '-'],
    ...(category === 'pilkades'
      ? [
          ['Status Pelaksanaan', data.statusPelaksanaan || '-'],
          ['Periode Masa Jabatan', data.periodeJabatan || '-'],
          ['No. Berita Acara / SK', data.nomorSkPenetapan || '-'],
        ]
      : []),
    ['Deskripsi', data.deskripsi || '-'],
    [],
    ['RINGKASAN STATISTIK PEMILIH & SUARA'],
    ['Total DPT (Jiwa)', data.totalDpt || 0],
    ['DPT Laki-laki', data.dptLaki || 0],
    ['DPT Perempuan', data.dptPerempuan || 0],
    ['Jumlah Lokasi TPS', data.jumlahTps || (data.tpsList || []).length],
    ['Total Pengguna Hak Pilih / Suara Masuk', data.totalSuaraMasuk || 0],
    ['Total Suara Sah', data.totalSuaraSah || 0],
    ['Total Suara Tidak Sah', data.totalSuaraTidakSah || 0],
    ['Tingkat Partisipasi (%)', `${data.tingkatPartisipasi || 0}%`],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 36 }, { wch: 52 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  // Sheet 2: Hasil Perolehan Suara
  const sortedRekap = [...(data.rekapitulasiList || [])].sort(
    (a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0)
  );
  const rekapHeader =
    category === 'pilkades'
      ? [
          'No. Urut',
          'Nama Calon Kepala Desa',
          'Dusun / Asal Wilayah',
          'Pendidikan / Pekerjaan',
          'Visi & Misi / Program Unggulan',
          'Perolehan Suara',
          'Persentase (%)',
          'Status',
        ]
      : [
          'No. Urut',
          'Nama Kandidat / Paslon',
          'Nama Wakil',
          'Keterangan / Pengusung',
          'Perolehan Suara',
          'Persentase (%)',
          'Status',
        ];

  const rekapRows = sortedRekap.map((item, idx) =>
    category === 'pilkades'
      ? [
          String(item.nomorUrut || idx + 1).padStart(2, '0'),
          item.namaKandidat || '-',
          item.asalWilayah || '-',
          item.pendidikan || '-',
          stripHtmlToPlainText(item.keterangan || '') || '-',
          item.perolehanSuara || 0,
          `${item.persentase || 0}%`,
          item.isPemenang ? 'Calon Terpilih' : '-',
        ]
      : [
          String(item.nomorUrut || idx + 1).padStart(2, '0'),
          item.namaKandidat || '-',
          item.namaWakil || '-',
          stripHtmlToPlainText(item.keterangan || '') || '-',
          item.perolehanSuara || 0,
          `${item.persentase || 0}%`,
          item.isPemenang ? 'Suara Terbanyak' : '-',
        ]
  );
  const wsRekap = XLSX.utils.aoa_to_sheet([rekapHeader, ...rekapRows]);
  wsRekap['!cols'] =
    category === 'pilkades'
      ? [
          { wch: 10 },
          { wch: 28 },
          { wch: 22 },
          { wch: 22 },
          { wch: 44 },
          { wch: 16 },
          { wch: 15 },
          { wch: 16 },
        ]
      : [
          { wch: 10 },
          { wch: 28 },
          { wch: 24 },
          { wch: 36 },
          { wch: 16 },
          { wch: 15 },
          { wch: 16 },
        ];
  XLSX.utils.book_append_sheet(wb, wsRekap, 'Hasil Suara');

  // Sheet 3: Sebaran TPS
  const tpsHeader = [
    'Nomor TPS',
    'Lokasi / Nama Tempat TPS',
    'Cakupan Wilayah (Dusun / RT / RW)',
    'DPT (L)',
    'DPT (P)',
    'Total DPT',
  ];
  const tpsRows = (data.tpsList || []).map((t) => [
    t.nomorTps || '-',
    t.namaTempat || '-',
    t.cakupanWilayah || '-',
    t.dptLaki || 0,
    t.dptPerempuan || 0,
    t.totalDpt || 0,
  ]);
  const wsTps = XLSX.utils.aoa_to_sheet([tpsHeader, ...tpsRows]);
  wsTps['!cols'] = [
    { wch: 18 },
    { wch: 30 },
    { wch: 34 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTps, 'Sebaran TPS');

  // Sheet 3.5: Rincian Suara Per TPS (Khusus Pilkades)
  if (category === 'pilkades' && sortedRekap.length > 0 && (data.tpsList?.length || data.pilkadesTpsVotes?.length)) {
    const savedVotes = data.pilkadesTpsVotes || [];
    const baseTps = data.tpsList || [];
    const voteRows =
      baseTps.length > 0
        ? baseTps.map((t, idx) => {
            const tKey = t.id || `tps-row-${idx}`;
            const m = savedVotes.find((v) => v.tpsId === tKey || v.nomorTps === t.nomorTps);
            return {
              nomorTps: t.nomorTps,
              namaTempat: t.namaTempat || '-',
              dptTotal: t.totalDpt || 0,
              suaraCalon: m?.suaraCalon || {},
              suaraTidakSah: Number(m?.suaraTidakSah) || 0,
            };
          })
        : savedVotes.map((v) => ({
            nomorTps: v.nomorTps,
            namaTempat: v.namaTempat || '-',
            dptTotal: Number(v.dptTotal) || 0,
            suaraCalon: v.suaraCalon || {},
            suaraTidakSah: Number(v.suaraTidakSah) || 0,
          }));

    const perTpsHeader = [
      'Nomor TPS',
      'Lokasi TPS',
      'DPT',
      ...sortedRekap.map((c, idx) => `${String(c.nomorUrut || idx + 1).padStart(2, '0')} - ${c.namaKandidat}`),
      'Suara Sah',
      'Tidak Sah',
      'Total Hadir',
      'Kehadiran (%)',
    ];

    const perTpsData = voteRows.map((r) => {
      const sah = sortedRekap.reduce((a, c) => a + (Number(r.suaraCalon[c.id]) || 0), 0);
      const hadir = sah + r.suaraTidakSah;
      const pct = r.dptTotal > 0 ? `${((hadir / r.dptTotal) * 100).toFixed(1)}%` : '0.0%';
      return [
        r.nomorTps,
        r.namaTempat,
        r.dptTotal,
        ...sortedRekap.map((c) => Number(r.suaraCalon[c.id]) || 0),
        sah,
        r.suaraTidakSah,
        hadir,
        pct,
      ];
    });

    const wsPerTps = XLSX.utils.aoa_to_sheet([perTpsHeader, ...perTpsData]);
    wsPerTps['!cols'] = [
      { wch: 16 },
      { wch: 26 },
      { wch: 10 },
      ...sortedRekap.map(() => ({ wch: 22 })),
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 14 },
    ];
    XLSX.utils.book_append_sheet(wb, wsPerTps, 'Suara Per TPS');
  }

  // Sheet 4: Penyelenggara (& Panwas Pilkades)
  const penyHeader = ['Kategori', 'Nama Lengkap', 'Jabatan / Divisi', 'Desa', 'Gender', 'Agama', 'Kontak'];
  const penyRows = (data.penyelenggaraList || []).map((p) => [
    p.kategori === 'panwas'
      ? 'Panwas Pilkades'
      : p.kategori === 'panitia'
        ? 'Panitia Pilkades (P2KD)'
        : p.kategori === 'sekretariat'
          ? 'Sekretariat PPS'
          : 'Komisioner PPS',
    p.nama || '-',
    p.jabatan || '-',
    p.desa || 'PANGAWAREN',
    p.jenisKelamin || '-',
    p.agama || '-',
    p.kontak || '-',
  ]);
  const wsPeny = XLSX.utils.aoa_to_sheet([penyHeader, ...penyRows]);
  wsPeny['!cols'] = [
    { wch: 24 },
    { wch: 28 },
    { wch: 34 },
    { wch: 14 },
    { wch: 10 },
    { wch: 12 },
    { wch: 18 },
  ];
  XLSX.utils.book_append_sheet(
    wb,
    wsPeny,
    category === 'pilkades' ? 'Panitia & Panwas' : 'Penyelenggara'
  );

  XLSX.writeFile(wb, getSafeFileName(category, year, 'xlsx'));
}

export async function exportRekapitulasiToPdf(
  data: PemiluPilkadaConfig,
  category: PemiluPilkadaCategory,
  year: number
): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const autoTableModule = await import('jspdf-autotable');
  const autoTable = autoTableModule.default;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Header Kop Resmi
  doc.setFillColor(20, 30, 23);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(212, 179, 122);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('PEMERINTAH DESA PANGAWAREN • KEC. KARANGPUCUNG • KAB. CILACAP', 14, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(
    (data.namaKegiatan || `${CATEGORY_TITLES[category]} ${year}`).toUpperCase(),
    14,
    19
  );

  doc.setTextColor(210, 220, 212);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  const subMeta = [
    `Tanggal: ${data.tanggalPelaksanaan || String(year)}`,
    category === 'pilkades' && data.statusPelaksanaan ? `Status: ${data.statusPelaksanaan}` : '',
    category === 'pilkades' && data.periodeJabatan ? `Periode: ${data.periodeJabatan}` : '',
    category === 'pilkades' && data.nomorSkPenetapan ? `SK/BA: ${data.nomorSkPenetapan}` : '',
  ]
    .filter(Boolean)
    .join('  |  ');
  doc.text(subMeta, 14, 25.5);

  let y = 37;

  // 1. Ringkasan Statistik
  doc.setTextColor(20, 30, 23);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Ringkasan Statistik Pemilih & Suara', 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [20, 30, 23], textColor: [212, 179, 122], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    head: [['Total DPT', 'DPT L / P', 'Jumlah TPS', 'Suara Masuk', 'Suara Sah', 'Tidak Sah', 'Partisipasi']],
    body: [
      [
        `${formatNumber(data.totalDpt)} Jiwa`,
        `${formatNumber(data.dptLaki)} / ${formatNumber(data.dptPerempuan)}`,
        `${data.jumlahTps || (data.tpsList || []).length} TPS`,
        formatNumber(data.totalSuaraMasuk),
        formatNumber(data.totalSuaraSah),
        formatNumber(data.totalSuaraTidakSah),
        `${data.tingkatPartisipasi || 0}%`,
      ],
    ],
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 9;

  // 2. Rekapitulasi Perolehan Suara
  doc.setTextColor(20, 30, 23);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(
    category === 'pilkades'
      ? '2. Rekapitulasi Perolehan Suara Calon Kepala Desa'
      : '2. Rekapitulasi Perolehan Suara Tingkat Desa',
    14,
    y
  );
  y += 3;

  const sortedRekap = [...(data.rekapitulasiList || [])].sort(
    (a, b) => (a.nomorUrut || 0) - (b.nomorUrut || 0)
  );

  autoTable(doc, {
    startY: y,
    theme: 'striped',
    headStyles: { fillColor: [20, 30, 23], textColor: [212, 179, 122], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    head: [
      category === 'pilkades'
        ? ['No.', 'Nama Calon Kepala Desa', 'Asal / Pendidikan', 'Suara', 'Persen', 'Status']
        : ['No.', 'Nama Kandidat / Paslon', 'Wakil', 'Suara', 'Persen', 'Status'],
    ],
    body:
      sortedRekap.length > 0
        ? sortedRekap.map((item, idx) => [
            String(item.nomorUrut || idx + 1).padStart(2, '0'),
            item.namaKandidat || '-',
            category === 'pilkades'
              ? [item.asalWilayah, item.pendidikan].filter(Boolean).join(' • ') || '-'
              : item.namaWakil || '-',
            formatNumber(item.perolehanSuara),
            `${item.persentase || 0}%`,
            item.isPemenang ? (category === 'pilkades' ? 'Calon Terpilih' : 'Terbanyak') : '-',
          ])
        : [['-', 'Belum ada data kandidat diinput', '-', '-', '-', '-']],
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 9;

  // 2.5. Rincian Perolehan Suara Per TPS (Khusus Pilkades)
  if (category === 'pilkades' && sortedRekap.length > 0 && (data.tpsList?.length || data.pilkadesTpsVotes?.length)) {
    if (y > 230) {
      doc.addPage();
      y = 18;
    }
    const savedVotes = data.pilkadesTpsVotes || [];
    const baseTps = data.tpsList || [];
    const voteRows =
      baseTps.length > 0
        ? baseTps.map((t, idx) => {
            const tKey = t.id || `tps-row-${idx}`;
            const m = savedVotes.find((v) => v.tpsId === tKey || v.nomorTps === t.nomorTps);
            return {
              nomorTps: t.nomorTps,
              dptTotal: t.totalDpt || 0,
              suaraCalon: m?.suaraCalon || {},
              suaraTidakSah: Number(m?.suaraTidakSah) || 0,
            };
          })
        : savedVotes.map((v) => ({
            nomorTps: v.nomorTps,
            dptTotal: Number(v.dptTotal) || 0,
            suaraCalon: v.suaraCalon || {},
            suaraTidakSah: Number(v.suaraTidakSah) || 0,
          }));

    doc.setTextColor(20, 30, 23);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Rincian Perolehan Suara Pilkades Per TPS (${voteRows.length} TPS)`, 14, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      theme: 'grid',
      headStyles: { fillColor: [20, 30, 23], textColor: [212, 179, 122], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
      head: [
        [
          'TPS',
          'DPT',
          ...sortedRekap.map((c, idx) => `${String(c.nomorUrut || idx + 1).padStart(2, '0')}. ${c.namaKandidat}`),
          'Sah',
          'Tdk Sah',
          'Hadir (%)',
        ],
      ],
      body: voteRows.map((r) => {
        const sah = sortedRekap.reduce((a, c) => a + (Number(r.suaraCalon[c.id]) || 0), 0);
        const hadir = sah + r.suaraTidakSah;
        const pct = r.dptTotal > 0 ? `${((hadir / r.dptTotal) * 100).toFixed(1)}%` : '0.0%';
        return [
          r.nomorTps,
          formatNumber(r.dptTotal),
          ...sortedRekap.map((c) => formatNumber(Number(r.suaraCalon[c.id]) || 0)),
          formatNumber(sah),
          formatNumber(r.suaraTidakSah),
          `${formatNumber(hadir)} (${pct})`,
        ];
      }),
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 9;
  }

  // 3. Sebaran TPS
  if ((data.tpsList || []).length > 0) {
    if (y > 240) {
      doc.addPage();
      y = 18;
    }
    doc.setTextColor(20, 30, 23);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`3. Sebaran Lokasi TPS (${data.tpsList.length} Titik)`, 14, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      theme: 'grid',
      headStyles: { fillColor: [20, 30, 23], textColor: [212, 179, 122], fontSize: 8 },
      bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
      head: [['No. TPS', 'Nama Tempat', 'Cakupan Wilayah', 'L', 'P', 'Total DPT']],
      body: data.tpsList.map((t) => [
        t.nomorTps || '-',
        t.namaTempat || '-',
        t.cakupanWilayah || '-',
        formatNumber(t.dptLaki),
        formatNumber(t.dptPerempuan),
        formatNumber(t.totalDpt),
      ]),
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 9;
  }

  // 4. Penyelenggara (& Panwas Pilkades)
  if ((data.penyelenggaraList || []).length > 0) {
    if (y > 240) {
      doc.addPage();
      y = 18;
    }
    doc.setTextColor(20, 30, 23);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(
      category === 'pilkades'
        ? '4. Daftar Panitia Pilkades (P2KD) & Panwas Pilkades'
        : '4. Daftar Penyelenggara Tingkat Desa',
      14,
      y
    );
    y += 3;

    autoTable(doc, {
      startY: y,
      theme: 'striped',
      headStyles: { fillColor: [20, 30, 23], textColor: [212, 179, 122], fontSize: 8 },
      bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
      head: [['Kategori', 'Nama Lengkap', 'Jabatan / Divisi', 'Kontak']],
      body: data.penyelenggaraList.map((p) => [
        p.kategori === 'panwas'
          ? 'Panwas Pilkades'
          : p.kategori === 'panitia'
            ? 'Panitia Pilkades'
            : p.kategori === 'sekretariat'
              ? 'Sekretariat PPS'
              : 'Komisioner PPS',
        p.nama || '-',
        p.jabatan || '-',
        p.kontak || '-',
      ]),
      margin: { left: 14, right: 14 },
    });
  }

  // Footer tanggal cetak
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `Portal Resmi Pemerintah Desa Pangawaren (www.pangawaren.id) • Diunduh: ${new Date().toLocaleDateString('id-ID')} • Hal ${i}/${pageCount}`,
      14,
      290
    );
  }

  doc.save(getSafeFileName(category, year, 'pdf'));
}
