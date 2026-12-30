import { VillageStatisticsData } from './types';
import { OFFICIAL_RW_BREAKDOWN } from './layansari-wilayah-data';
import { OFFICIAL_INDEKS_DESA_2026 } from './indeks-desa-pangawaren';

export const DEFAULT_VILLAGE_STATISTICS: VillageStatisticsData = {
  // 1. Kependudukan (Demografi — BPS Kecamatan Karangpucung Dalam Angka 2025, Vol. 36, Data 2024 — Desa Pangawaren)
  total: 5867,
  totalKK: 1850,
  maleCount: 2956,
  femaleCount: 2911,
  density: 663,
  malePercent: 50.38,
  femalePercent: 49.62,
  sexRatio: 101.55,
  rwBreakdown: OFFICIAL_RW_BREAKDOWN.map(({ rw, rt, label }) => ({ rw, rt, label })),
  ageData: [
    { name: 'Anak (0-14 Th)', value: 1157 },
    { name: 'Produktif (15-64 Th)', value: 3986 },
    { name: 'Lansia (65+ Th)', value: 724 },
  ],
  jobData: [
    { name: 'Petani / Tanaman Pangan', value: 1855 },
    { name: 'Buruh Tani / Perkebunan', value: 780 },
    { name: 'Pedagang / Usaha Mikro', value: 350 },
    { name: 'Karyawan Swasta / Industri', value: 325 },
    { name: 'Tukang / Jasa Bangunan', value: 150 },
    { name: 'PNS / TNI / Polri / Guru', value: 80 },
    { name: 'Lainnya / Sektor Informal', value: 446 },
  ],
  eduData: [
    { name: 'SD / Sederajat', value: 2229 },
    { name: 'SMP / MTs', value: 1525 },
    { name: 'SMA / SMK / MA', value: 1408 },
    { name: 'Diploma / Sarjana (S1-S3)', value: 469 },
    { name: 'Belum / Tidak Sekolah', value: 236 },
  ],
  mutationData: [
    { month: 'Jan', lahir: 5, mati: 3, datang: 4, pindah: 3 },
    { month: 'Feb', lahir: 6, mati: 2, datang: 3, pindah: 2 },
    { month: 'Mar', lahir: 7, mati: 3, datang: 5, pindah: 4 },
    { month: 'Apr', lahir: 4, mati: 3, datang: 3, pindah: 2 },
    { month: 'Mei', lahir: 6, mati: 2, datang: 4, pindah: 3 },
    { month: 'Jun', lahir: 5, mati: 2, datang: 5, pindah: 3 },
  ],

  // Sidebar Pokok (BPS Kecamatan Karangpucung Dalam Angka 2025 — Desa Pangawaren)
  sidebarInfo: {
    luasWilayah: '8,85 km² (7,09%)',
    luasKecPercent: '7,09%',
    totalPenduduk: '5.867 Jiwa (6,95%)',
    pendudukKecPercent: '6,95%',
    kepadatan: '663 jiwa/km²',
    rasioJenisKelamin: '101,55',
    rwRt: '10 RW / 30 RT',
    jarakKecamatan: '5 km',
    jarakKabupaten: '69 km',
  },

  // 2. Pendidikan (Bab 4.1 BPS Kecamatan Karangpucung Dalam Angka 2025)
  pendidikan: {
    melekHuruf: '99.4%',
    wajibBelajar: '97.2%',
    satuanDasar: '5 Satuan',
    satuanPaud: '2+ Unit',
    eduStats: [
      { label: 'SD / Sederajat', percent: 38, count: 2229, color: '#059669' },
      { label: 'SMP / MTs', percent: 26, count: 1525, color: '#0284c7' },
      { label: 'SMA / SMK / MA', percent: 24, count: 1408, color: '#f59e0b' },
      { label: 'Diploma / Sarjana (S1-S3)', percent: 8, count: 469, color: '#8b5cf6' },
      { label: 'Belum / Tidak Sekolah', percent: 4, count: 236, color: '#94a3b8' },
    ],
    localSchools: [
      { name: 'SD Negeri Desa Pangawaren', jenjang: 'Sekolah Dasar (SD)', status: 'Negeri (Desa Pangawaren)', kategori: 'Pendidikan Dasar' },
      { name: 'Madrasah Ibtidaiyah (MI) Desa Pangawaren', jenjang: 'Madrasah Ibtidaiyah (MI)', status: 'Swasta (Desa Pangawaren)', kategori: 'Pendidikan Dasar' },
      { name: 'TK / RA Desa Pangawaren', jenjang: 'Taman Kanak-Kanak / RA', status: 'Swasta (Desa Pangawaren)', kategori: 'PAUD & TK' },
      { name: 'PAUD / KB & TPQ Desa Pangawaren', jenjang: 'PAUD & Pendidikan Keagamaan', status: 'Swasta (Tersebar di 10 RW)', kategori: 'PAUD & TK' },
    ],
    kecamatanSchools: [
      { jenjang: 'Taman Kanak-Kanak (TK)', jumlah: 13, keterangan: 'Swasta di 9 desa • 33 guru, 460 murid (BPS 2024/2025)' },
      { jenjang: 'Raudatul Athfal (RA)', jumlah: 19, keterangan: 'Swasta di 12 desa • 67 guru, 510 murid (BPS 2023/2024)' },
      { jenjang: 'Sekolah Dasar (SD)', jumlah: 49, keterangan: '47 Negeri, 2 Swasta di 14 desa • 392 guru, 5.974 murid' },
      { jenjang: 'Madrasah Ibtidaiyah (MI)', jumlah: 5, keterangan: 'Swasta di 4 desa • 55 guru, 617 murid (BPS 2023/2024)' },
      { jenjang: 'Sekolah Menengah Pertama (SMP)', jumlah: 10, keterangan: '4 Negeri, 6 Swasta di 8 desa • 151 guru, 2.417 murid' },
      { jenjang: 'Madrasah Tsanawiyah (MTs)', jumlah: 4, keterangan: '1 Negeri, 3 Swasta di 4 desa • 102 guru, 1.149 murid' },
      { jenjang: 'Sekolah Menengah Atas (SMA)', jumlah: 1, keterangan: 'Swasta di 1 desa • 17 guru, 431 murid (BPS 2024/2025)' },
      { jenjang: 'Sekolah Menengah Kejuruan (SMK)', jumlah: 5, keterangan: '1 Negeri, 4 Swasta di 2 desa • 195 guru, 3.819 murid' },
      { jenjang: 'Madrasah Aliyah (MA)', jumlah: 2, keterangan: 'Swasta di 1 desa • 31 guru, 183 murid (BPS 2023/2024)' },
    ],
    educationalPillars: [
      {
        title: 'Peningkatan Akses Lembaga Pendidikan',
        desc: 'Pemerintah Desa bersama masyarakat terus mendorong terciptanya akses pendidikan yang lebih baik bagi seluruh warga, mulai dari PAUD, pendidikan dasar, hingga jenjang pendidikan yang lebih tinggi.',
        tag: 'Akses Merata',
      },
      {
        title: 'Investasi Jangka Panjang Keluarga & Desa',
        desc: 'Pengembangan kesadaran masyarakat bahwa pendidikan merupakan investasi masa depan yang fundamental untuk membentuk generasi berpengetahuan, terampil, dan berkarakter unggul.',
        tag: 'Investasi SDM',
      },
      {
        title: 'Literasi & Pemanfaatan Teknologi Informasi',
        desc: 'Dukungan terhadap kegiatan pembinaan generasi muda, peningkatan minat baca melalui pojok baca/perpustakaan desa, serta adopsi TIK agar mampu beradaptasi dengan perkembangan zaman.',
        tag: 'Literasi Digital',
      },
      {
        title: 'Lingkungan Belajar yang Aman & Sehat',
        desc: 'Keterlibatan aktif keluarga, lembaga pendidikan, kader desa, dan unsur kemasyarakatan dalam mewujudkan ruang belajar yang aman, sehat, dan ramah tumbuh kembang anak.',
        tag: 'Kolaborasi Komunitas',
      },
    ],
    bannerTitle: 'Pendidikan Desa Pangawaren',
    bannerDesc: 'Pendidikan merupakan unsur penting dalam pembangunan sumber daya manusia di Desa Pangawaren. Data jenjang pendidikan tingkat kecamatan mengacu pada BPS Kabupaten Cilacap — Kecamatan Karangpucung Dalam Angka 2025 (Katalog 1102001.3301050).',
  },

  // 3. Kesehatan (Bab 4.2 BPS Kecamatan Karangpucung Dalam Angka 2025, Podes 2024)
  kesehatan: {
    bpjsPercent: '95.4%',
    stuntingStatus: 'Terkendali',
    posyanduCount: 'Jaringan 10 RW',
    aksesFaskes: '± 5 Km (Puskesmas Kec.)',
    kecamatanFacilities: [
      { jenis: 'Rumah Sakit', desaMemiliki: 0, keterangan: 'Tidak tersedia di Kec. Karangpucung (rujukan RS ± 69 km ke Cilacap)' },
      { jenis: 'Puskesmas Rawat Inap', desaMemiliki: 1, keterangan: 'BPS Tabel 4.2.1 — Kec. Karangpucung (Podes 2024)' },
      { jenis: 'Puskesmas Tanpa Rawat Inap', desaMemiliki: 4, keterangan: 'BPS Tabel 4.2.1 — Kec. Karangpucung (Podes 2024)' },
      { jenis: 'Apotek', desaMemiliki: 2, keterangan: 'BPS Tabel 4.2.1 — Kec. Karangpucung (Podes 2024)' },
    ],
    healthServices: [
      {
        title: 'Pos Pelayanan Terpadu (Posyandu Balita & Lansia)',
        desc: 'Pemeriksaan rutin tumbuh kembang balita, penimbangan berat badan, imunisasi dasar, penyuluhan gizi seimbang, pemberian makanan tambahan (PMT), serta posyandu lansia di jaringan 10 RW.',
        tag: 'Posyandu Terpadu',
      },
      {
        title: 'Bidan Desa & Tenaga Kesehatan Komunitas',
        desc: 'Pendampingan ibu hamil, pemeriksaan nifas, persalinan aman, rujukan persalinan faskes terdekat, dan konsultasi kesehatan keluarga berencana (KB).',
        tag: 'Kesehatan Ibu & Anak',
      },
      {
        title: 'Kader Kesehatan Desa & Rembuk Stunting',
        desc: 'Kader kesehatan desa aktif berkoordinasi dalam Forum Rumah Desa Sehat (RDS) guna memastikan pencegahan dan penurunan stunting terpadu.',
        tag: 'Pencegahan Stunting',
      },
      {
        title: 'Akses Sanitasi & Jamban Sehat Mandiri',
        desc: 'Peningkatan akses terhadap sanitasi layak, pengawasan sarana air bersih terlindung, dan pembinaan Gerakan Masyarakat Hidup Sehat (GERMAS).',
        tag: 'Sanitasi Total Berbasis Masyarakat',
      },
      {
        title: 'Pencegahan Penyakit Menular & Demam Berdarah',
        desc: 'Pemeriksaan jentik berkala oleh juru pemantau jentik (jumantik) lingkungan 30 RT, gotong royong kebersihan saluran air, dan edukasi 3M Plus.',
        tag: 'Kesehatan Lingkungan',
      },
      {
        title: 'Koordinasi Rujukan ke Puskesmas Karangpucung',
        desc: 'Jalur komunikasi cepat rujukan medis darurat warga ke Puskesmas Karangpucung (berjarak ±5 km) dan rumah sakit rujukan di Kabupaten Cilacap (±69 km).',
        tag: 'Fasilitas Rujukan',
      },
    ],
    healthInitiatives: [
      {
        title: 'Konvergensi Penanganan Stunting Terpadu',
        desc: 'Pemberian Makanan Tambahan (PMT) bergizi tinggi lokal bagi baduta/balita, pendampingan calon pengantin (catin), serta audit stunting desa.',
        badge: 'Prioritas SDGs 2 & 3',
        color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      },
      {
        title: 'Pos Binaan Terpadu Penyakit Tidak Menular (Posbindu PTM)',
        desc: 'Skrining berkala tekanan darah, gula darah, dan kolesterol bagi usia produktif dan lansia demi deteksi dini hipertensi serta diabetes.',
        badge: 'Skrining Rutin',
        color: 'bg-blue-50 text-blue-800 border-blue-200',
      },
      {
        title: 'Pemberdayaan Jamban Sehat & Air Bersih Terlindung',
        desc: 'Program penyediaan air bersih terlindung, pemeliharaan jamban sehat mandiri, pengelolaan limbah cair RT (SPAL), serta edukasi PHBS.',
        badge: 'Air Bersih & PHBS',
        color: 'bg-teal-50 text-teal-800 border-teal-200',
      },
    ],
    bannerTitle: 'Kesehatan Masyarakat Desa Pangawaren',
    bannerDesc: 'Pelayanan kesehatan berperan dalam menjaga kualitas hidup 5.867 jiwa warga Desa Pangawaren. Data ketersediaan faskes tingkat kecamatan mengacu pada BPS Podes 2024 (1 Puskesmas Rawat Inap, 4 Puskesmas Non-RI, 2 Apotek, 0 RS).',
  },

  // 4. Ekonomi (Bab 5 Hortikultura/Biofarmaka & Bab 7 Keuangan/Perdagangan BPS 2025)
  ekonomi: {
    pertanianPercent: '65%',
    padiTahunanTon: '1.680 Ton',
    umkmCount: '160+',
    bumdesName: 'BUMDes Mitra Sari Nusantara',
    bumdesSubtitle: 'Pertanian, Peternakan & Ketahanan Pangan',
    bumdesUnits: [
      {
        title: 'Unit Usaha Pertanian & Peternakan',
        desc: 'BUMDes mengembangkan unit usaha produktif pertanian, hortikultura, biofarmaka, serta peternakan rakyat guna memasok kebutuhan pangan lokal, membuka lapangan kerja baru, dan menyumbang Pendapatan Asli Desa (PADes).',
      },
      {
        title: 'Pemberdayaan Usaha Mikro, Koperasi & Akses Perbankan',
        desc: 'Pendampingan pelaku UMKM di 10 RW / 30 RT melalui pelatihan, standardisasi kemasan, dan pemasaran digital. Akses perbankan & perdagangan terdekat berada di pusat Kec. Karangpucung (±5 km: 2 Bank Umum Pemerintah, 1 Bank Swasta, 1 BPR, 7 Minimarket, 2 Pasar Permanen, 2 Semi Permanen, 3 Pasar Tanpa Bangunan).',
      },
    ],
    komoditas: [
      { name: 'Pisang (Buah Tahunan — Kec. Karangpucung)', yield: '9.588 Kuintal', area: 'BPS Tabel 5.6 (2024)' },
      { name: 'Kapulaga (Biofarmaka — Kec. Karangpucung)', yield: '141.801 Kg', area: '72.890 m² (BPS 2024)' },
      { name: 'Kunyit (Biofarmaka — Kec. Karangpucung)', yield: '103.163 Kg', area: '15.750 m² (BPS 2024)' },
      { name: 'Terung (Sayuran Semusim — Kec. Karangpucung)', yield: '2.562 Kuintal', area: '9 Ha (BPS 2024)' },
      { name: 'Kacang Panjang (Sayuran — Kec. Karangpucung)', yield: '2.301 Kuintal', area: '9 Ha (BPS 2024)' },
      { name: 'Cabai Rawit (Sayuran — Kec. Karangpucung)', yield: '1.856 Kuintal', area: '17 Ha (BPS 2024)' },
      { name: 'Laos & Jahe (Biofarmaka — Kec. Karangpucung)', yield: '39.301 Kg', area: '19.250 m² (BPS 2024)' },
      { name: 'Durian & Mangga (Buah — Kec. Karangpucung)', yield: '724 Kuintal', area: 'BPS Tabel 5.6 (2024)' },
    ],
    ternak: {
      sapi: 260,
      kambing: 940,
      unggas: '14K+',
    },
    peluangDesc: 'Didukung basis produksi hortikultura, biofarmaka (kapulaga 141,8 ton, kunyit 103,2 ton, jahe 19,3 ton), dan buah tahunan (pisang 9.588 kuintal) tingkat Kecamatan Karangpucung serta konektivitas pasar 5 km ke ibu kota kecamatan (7 minimarket, 2 pasar permanen, 2 semi permanen, KUD/Kospin aktif), Desa Pangawaren memiliki peluang besar mengembangkan hilirisasi UMKM dan agribisnis.',
    bannerTitle: 'Perekonomian Desa Pangawaren',
    bannerDesc: 'Perekonomian desa bertumpu pada sektor pertanian pangan, hortikultura, biofarmaka, peternakan, dan UMKM warga. Konteks komoditas dan sarana perdagangan/perbankan mengacu pada BPS Kecamatan Karangpucung Dalam Angka 2025 (Bab 5 & Bab 7, dapat diedit Admin).',
  },

  // 5. Pembangunan (Bab 1, 2, 4.3–4.4 & Bab 6 BPS Kecamatan Karangpucung Dalam Angka 2025)
  pembangunan: {
    jalanDesaPanjang: '23,8 Km (39 Ruas SOLID)',
    aksesKabupaten: '69 Km',
    transportasiDarat: '100% (14/14 Desa Aspal/Beton)',
    pjuTitik: '360 Titik',
    catatanAksesibilitas: 'Berdasarkan publikasi BPS Kabupaten Cilacap (Kecamatan Karangpucung Dalam Angka 2025, Katalog 1102001.3301050), Desa Pangawaren memiliki luas 8,85 km² (7,09% luas kecamatan 124,74 km²), berjarak 5 km dari ibu kota Kecamatan Karangpucung dan 69 km dari ibu kota Kabupaten Cilacap. Seluruh 14 desa (100%) memiliki sarana transportasi darat aspal/beton layak kendaraan roda 4+, penerangan jalan utama PLN, dan bahan bakar memasak Elpiji 3 kg. Mitigasi bencana (Podes 2024): 6 desa memiliki Sistem Peringatan Dini (EWS), 8 desa rambu & jalur evakuasi, 4 desa perlengkapan keselamatan, dan 3 desa normalisasi sungai/drainase; 1 kejadian tanah longsor Jan–Apr 2024 dengan 0 korban jiwa.',
    tenDirections: [
      { no: 1, title: 'Tata Kelola Pemerintahan & Pelayanan Publik', desc: 'Meningkatkan tata kelola pemerintahan desa yang akuntabel, transparan, partisipatif, serta pelayanan publik prima berbasis teknologi informasi dan digitalisasi desa.' },
      { no: 2, title: 'Infrastruktur Dasar & Konektivitas Wilayah', desc: 'Meningkatkan pembangunan dan pemeliharaan infrastruktur jalan desa, jalan lingkungan, saluran drainase, jembatan, serta penerangan jalan umum di 10 RW dan 30 RT.' },
      { no: 3, title: 'Ketahanan Pangan & Pertanian Berkelanjutan', desc: 'Memperkuat sektor pertanian, hortikultura, dan biofarmaka sebagai penggerak utama ekonomi desa melalui perbaikan irigasi, bantuan saprodi, dan pembinaan kelompok tani.' },
      { no: 4, title: 'Pemberdayaan Ekonomi & Penguatan BUMDes', desc: 'Mengembangkan kapasitas usaha mikro warga, memperluas kemitraan pemasaran produk lokal, dan memperkuat kelembagaan BUMDes.' },
      { no: 5, title: 'Kualitas Kesehatan & Sanitasi Masyarakat', desc: 'Meningkatkan derajat kesehatan warga melalui Posyandu 10 RW, pencegahan stunting, pemenuhan air bersih layak, sanitasi jamban sehat mandiri, dan PHBS.' },
      { no: 6, title: 'Akses & Kualitas Pendidikan Masyarakat', desc: 'Mendukung perluasan akses PAUD, pendidikan dasar, pendidikan keagamaan (TPQ/Madrasah), pojok baca desa, serta pencegahan angka anak putus sekolah.' },
      { no: 7, title: 'Kesejahteraan Sosial & Perlindungan Kelompok Rentan', desc: 'Memastikan ketepatan sasaran jaring pengaman sosial, perlindungan perempuan, anak, lansia, penyandang disabilitas, dan keluarga prasejahtera.' },
      { no: 8, title: 'Pelestarian Seni, Budaya & Kearifan Lokal', desc: 'Menjaga tradisi gotong royong, kegiatan keagamaan, pembinaan seni tradisional, kerukunan warga, dan keteladanan nilai-nilai luhur leluhur desa.' },
      { no: 9, title: 'Kelestarian Lingkungan & Kesiapsiagaan Bencana', desc: 'Melindungi kelestarian sumber daya alam, penghijauan, normalisasi drainase, serta penguatan EWS, rambu evakuasi, dan tanggap darurat bencana (termasuk mitigasi longsor).' },
      { no: 10, title: 'Ketenteraman, Ketertiban & Partisipasi Pemuda', desc: 'Menciptakan lingkungan desa yang aman melalui Pos Satkamling 30 RT, pembinaan Karang Taruna, dan pemberdayaan generasi muda dalam pembangunan.' },
    ],
    prioritasInfrastruktur: [
      {
        title: 'Peningkatan Jalan Lingkungan & Usaha Tani',
        desc: 'Pembangunan rabat beton dan pemeliharaan jalan lingkungan menghubungkan poros permukiman dan sentra pertanian 10 RW Desa Pangawaren.',
        status: 'Selesai 100%',
        tag: 'Infrastruktur Jalan',
      },
      {
        title: 'Jaringan Air Bersih PAMSIMAS',
        desc: 'Penyediaan dan pemeliharaan sarana air bersih warga berbasis masyarakat menjangkau sambungan rumah tangga di seluruh lingkungan.',
        status: 'Aktif Beroperasi',
        tag: 'Sanitasi & Air',
      },
      {
        title: 'Rehabilitasi Rumah Tidak Layak Huni (RTLH)',
        desc: 'Program stimulan bedah rumah swadaya untuk keluarga prasejahtera desa secara bertahap dan tepat sasaran.',
        status: 'Tuntas Berkelanjutan',
        tag: 'Perumahan Warga',
      },
      {
        title: 'Normalisasi Saluran Irigasi Pertanian',
        desc: 'Perbaikan pintu air dan pengurasan sedimen irigasi tersier penopang ketahanan pangan sawah warga.',
        status: 'Fasilitas Tani',
        tag: 'Ketahanan Pangan',
      },
    ],
    bannerTitle: 'Arah Pembangunan & Infrastruktur Desa Pangawaren',
    bannerDesc: 'Pembangunan infrastruktur dan kebijakan tata kelola di Desa Pangawaren (8,85 km², 10 RW / 30 RT) diarahkan untuk mendukung konektivitas jalan aspal/beton, sarana pertanian, mitigasi bencana, dan layanan publik berkualitas.',
  },

  // 6. SDGs Desa
  sdgs: {
    skorTotal: 74.20,
    goals: [
      { no: 1, title: 'Desa Tanpa Kemiskinan', score: 84.5, color: '#e5243b', status: 'Sangat Baik' },
      { no: 2, title: 'Desa Tanpa Kelaparan', score: 88.0, color: '#dda63a', status: 'Sangat Baik' },
      { no: 3, title: 'Desa Sehat dan Sejahtera', score: 91.2, color: '#4c9f38', status: 'Unggul' },
      { no: 4, title: 'Pendidikan Desa Berkualitas', score: 86.8, color: '#c5192d', status: 'Sangat Baik' },
      { no: 5, title: 'Keterlibatan Perempuan Desa', score: 78.5, color: '#ff3a21', status: 'Baik' },
      { no: 6, title: 'Desa Layak Air Bersih & Sanitasi', score: 92.0, color: '#26bde2', status: 'Unggul' },
      { no: 7, title: 'Desa Berenergi Bersih & Terbarukan', score: 74.0, color: '#fcc30b', status: 'Baik' },
      { no: 8, title: 'Pertumbuhan Ekonomi Desa Merata', score: 76.5, color: '#a21942', status: 'Baik' },
      { no: 9, title: 'Infrastruktur & Inovasi Desa', score: 85.0, color: '#fd6925', status: 'Sangat Baik' },
      { no: 10, title: 'Desa Tanpa Kesenjangan', score: 79.0, color: '#dd1367', status: 'Baik' },
      { no: 11, title: 'Kawasan Permukiman Aman & Nyaman', score: 88.4, color: '#fd9d24', status: 'Sangat Baik' },
      { no: 12, title: 'Konsumsi & Produksi Sadar Lingkungan', score: 70.2, color: '#bf8b2e', status: 'Baik' },
      { no: 13, title: 'Desa Tanggap Perubahan Iklim', score: 72.5, color: '#3f7e44', status: 'Baik' },
      { no: 14, title: 'Desa Peduli Lingkungan Laut/Perairan', score: 68.0, color: '#0a97d9', status: 'Cukup' },
      { no: 15, title: 'Desa Peduli Lingkungan Darat', score: 82.0, color: '#56c02b', status: 'Sangat Baik' },
      { no: 16, title: 'Desa Damai Berkeadilan', score: 94.0, color: '#00689d', status: 'Unggul' },
      { no: 17, title: 'Kemitraan untuk Pembangunan Desa', score: 80.5, color: '#19486a', status: 'Sangat Baik' },
      { no: 18, title: 'Kelembagaan Desa Dinamis & Budaya Adaptif', score: 85.2, color: '#00457c', status: 'Sangat Baik' },
    ],
    bannerTitle: 'Skor SDGs Desa: 74.20',
    bannerDesc: 'Pencapaian 18 tujuan pembangunan berkelanjutan desa untuk mewujudkan Desa Pangawaren yang mandiri, sejahtera, dan berdaya saing global.',
  },

  // 7. Indeks Desa 2026 (Data Resmi Kemendesa PDT — id.kemendesa.go.id, Kode 33.01.12.2002)
  indeks: OFFICIAL_INDEKS_DESA_2026,
};
