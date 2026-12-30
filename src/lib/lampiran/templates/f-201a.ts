import { getCachedVillageLogoUrl } from '@/lib/opensid-qr-signature';
import { type OpenSidRenderContext } from '../../opensid-surat-engine';

/**
 * Formulir F-2.01 A (1 Lembar A4 Portrait)
 * PEMERINTAH KABUPATEN CILACAP - DINAS KEPENDUDUKAN DAN PENCATATAN SIPIL
 * Formulir Pelaporan Pencatatan Sipil di Dalam Wilayah NKRI
 * (Kelahiran / Lahir Mati / Kematian)
 */
export function buildF201APortraitHtml(ctx?: OpenSidRenderContext, subType?: string): string {
  const vIndividu = ctx?.individu;
  const fValues = ctx?.formValues || {};

  const namaProv = (ctx?.namaProvinsi || 'Jawa Tengah').toUpperCase();
  const namaKab = (ctx?.namaKabupaten || 'Cilacap').toUpperCase();
  const namaKec = (ctx?.namaKecamatan || 'Karangpucung').toUpperCase();
  const namaDesa = (ctx?.namaDesa || 'Pangawaren').toUpperCase();
  const namaDesaTitle = ctx?.namaDesa || 'Pangawaren';
  const kodeWilayah = '3301102011';

  const logoUrl = ctx?.villageLogoUrl || getCachedVillageLogoUrl() || '';

  // Deteksi jenis pelaporan (Kelahiran / Lahir Mati / Kematian)
  const detectSource = `${subType || ''} ${ctx?.judulSurat || ''} ${ctx?.kodeSurat || ''}`.toUpperCase();
  const isLahirMati = detectSource.includes('LAHIR MATI') || detectSource.includes('S-22');
  const isKematian = !isLahirMati && (detectSource.includes('KEMATIAN') || detectSource.includes('MATI') || detectSource.includes('S-21'));
  const isKelahiran = !isLahirMati && !isKematian;

  // Helpers kotak karakter (dioptimalkan untuk 1 lembar A4 Portrait 210mm x 297mm)
  const renderBoxes = (val: string, totalCount: number, isNumeric = false) => {
    const raw = isNumeric
      ? (val || '').toString().replace(/[^0-9]/g, '')
      : (val || '').toString().toUpperCase();
    const chars = raw.padEnd(totalCount, ' ').slice(0, totalCount).split('');
    return `<table style="border-collapse: collapse; display: inline-table; vertical-align: middle; margin: 0;"><tr>${chars
      .map(
        (c) =>
          `<td style="border: 0.75px solid #000; width: 12.8px; height: 10.5px; text-align: center; font-family: monospace; font-size: 5.8pt; font-weight: bold; padding: 0; line-height: 10px; background: #fff;">${c === ' ' ? '&nbsp;' : c}</td>`,
      )
      .join('')}</tr></table>`;
  };

  const renderCheck = (checked: boolean, label: string, gapRight = '6px') =>
    `<span style="display: inline-block; margin-right: ${gapRight}; white-space: nowrap;"><span style="display: inline-block; width: 10px; height: 9.5px; border: 0.75px solid #000; text-align: center; line-height: 9px; font-size: 6.5pt; font-weight: bold; margin-right: 2.5px; vertical-align: middle; background: #fff;">${checked ? '&#10003;' : '&nbsp;'}</span><span style="vertical-align: middle;">${label}</span></span>`;

  const parseDateParts = (dateStr: string): { day: string; month: string; year: string } => {
    if (!dateStr) return { day: '', month: '', year: '' };
    const str = String(dateStr).trim();
    const dmy = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmy) return { day: dmy[1].padStart(2, '0'), month: dmy[2].padStart(2, '0'), year: dmy[3] };
    const ymd = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (ymd) return { day: ymd[3].padStart(2, '0'), month: ymd[2].padStart(2, '0'), year: ymd[1] };
    const indoMonths: Record<string, string> = {
      januari: '01', februari: '02', pebruari: '02', maret: '03', april: '04',
      mei: '05', juni: '06', juli: '07', agustus: '08', september: '09',
      oktober: '10', november: '11', nopember: '11', desember: '12',
    };
    const indo = str.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
    if (indo && indoMonths[indo[2]]) {
      return { day: indo[1].padStart(2, '0'), month: indoMonths[indo[2]], year: indo[3] };
    }
    return { day: '', month: '', year: '' };
  };

  const parseTimeParts = (timeStr: string): { hour: string; minute: string } => {
    if (!timeStr) return { hour: '', minute: '' };
    const m = String(timeStr).match(/(\d{1,2})[:.](\d{2})/);
    if (m) return { hour: m[1].padStart(2, '0'), minute: m[2].padStart(2, '0') };
    return { hour: '', minute: '' };
  };

  const getNamaHariFromDateStr = (dateStr: string): string => {
    const p = parseDateParts(dateStr);
    if (!p.year || !p.month || !p.day) return '';
    try {
      const d = new Date(parseInt(p.year, 10), parseInt(p.month, 10) - 1, parseInt(p.day, 10));
      const days = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
      return days[d.getDay()] || '';
    } catch {
      return '';
    }
  };

  // === 1. DATA PELAPOR ===
  const namaPelapor = (fValues['reporterName'] || fValues['form_nama_pelapor'] || fValues['nama_pelapor'] || (!isKematian ? vIndividu?.nama : '') || '').toString().trim();
  const nikPelapor = (fValues['reporterNik'] || fValues['form_nik_pelapor'] || fValues['nik_pelapor'] || (!isKematian ? vIndividu?.nik : '') || '').toString().trim();
  const validNoKk = [fValues['kkNumber'], fValues['noKk'], fValues['no_kk'], fValues['form_no_kk'], vIndividu?.no_kk].find(
    (v) => v && String(v).replace(/[^0-9]/g, '').length >= 10,
  );
  const noKk = validNoKk ? String(validNoKk).replace(/[^0-9]/g, '') : '';

  // === 2. DATA SUBJEK AKTA ===
  const namaBayi = (fValues['childName'] || fValues['form_nama_bayi'] || fValues['nama_bayi'] || fValues['nama_anak'] || '').toString().trim();
  const nikBayi = (fValues['childNik'] || fValues['form_nik_bayi'] || fValues['nik_bayi'] || '').toString().trim();
  const namaJenazah = (fValues['nama_jenazah'] || fValues['form_nama_jenazah'] || (isKematian ? (fValues['name'] || vIndividu?.nama || '') : '')).toString().trim();
  const nikJenazah = (fValues['nik_jenazah'] || fValues['form_nik_jenazah'] || (isKematian ? (fValues['nik'] || vIndividu?.nik || '') : '')).toString().trim();

  const subjekNama = isKematian ? namaJenazah : namaBayi;
  const subjekNik = isKematian ? nikJenazah : nikBayi;

  // === 3. DATA ORANG TUA ===
  const namaAyah = (fValues['fatherName'] || fValues['form_nama_ayah'] || fValues['nama_ayah'] || '').toString().trim();
  const nikAyah = (fValues['fatherNik'] || fValues['form_nik_ayah'] || fValues['nik_ayah'] || '').toString().trim();
  const tempatLahirAyah = (fValues['fatherBirthPlace'] || fValues['fatherPlaceOfBirth'] || fValues['form_tempat_lahir_ayah'] || fValues['tempat_lahir_ayah'] || '').toString().trim();
  const tglLahirAyah = (fValues['fatherBirthDate'] || fValues['form_tgl_lahir_ayah'] || fValues['tgl_lahir_ayah'] || '').toString().trim();
  const ayahDate = parseDateParts(tglLahirAyah);

  const namaIbu = (fValues['motherName'] || fValues['form_nama_ibu'] || fValues['nama_ibu'] || '').toString().trim();
  const nikIbu = (fValues['motherNik'] || fValues['form_nik_ibu'] || fValues['nik_ibu'] || '').toString().trim();
  const tempatLahirIbu = (fValues['motherBirthPlace'] || fValues['motherPlaceOfBirth'] || fValues['form_tempat_lahir_ibu'] || fValues['tempat_lahir_ibu'] || '').toString().trim();
  const tglLahirIbu = (fValues['motherBirthDate'] || fValues['form_tgl_lahir_ibu'] || fValues['tgl_lahir_ibu'] || '').toString().trim();
  const ibuDate = parseDateParts(tglLahirIbu);

  // === 4. DATA SAKSI I & II ===
  const namaSaksi1 = (fValues['witness1Name'] || fValues['form_nama_saksi_i'] || fValues['form_nama_saksi_1'] || fValues['nama_saksi_1'] || ctx?.pelakuBagian?.saksi_1?.nama || '').toString().trim();
  const nikSaksi1 = (fValues['witness1Nik'] || fValues['form_nik_saksi_i'] || fValues['form_nik_saksi_1'] || fValues['nik_saksi_1'] || ctx?.pelakuBagian?.saksi_1?.nik || '').toString().trim();
  const noKkSaksi1 = (fValues['no_kk_saksi_1'] || fValues['form_no_kk_saksi_i'] || ctx?.pelakuBagian?.saksi_1?.no_kk || '').toString().trim();

  const namaSaksi2 = (fValues['witness2Name'] || fValues['form_nama_saksi_ii'] || fValues['form_nama_saksi_2'] || fValues['nama_saksi_2'] || ctx?.pelakuBagian?.saksi_2?.nama || '').toString().trim();
  const nikSaksi2 = (fValues['witness2Nik'] || fValues['form_nik_saksi_ii'] || fValues['form_nik_saksi_2'] || fValues['nik_saksi_2'] || ctx?.pelakuBagian?.saksi_2?.nik || '').toString().trim();
  const noKkSaksi2 = (fValues['no_kk_saksi_2'] || fValues['form_no_kk_saksi_ii'] || ctx?.pelakuBagian?.saksi_2?.no_kk || '').toString().trim();

  // === 5. BAGIAN KELAHIRAN (Hanya terisi saat isKelahiran) ===
  const jkBayiRaw = (fValues['childGender'] || fValues['form_jk_bayi'] || fValues['jk_bayi'] || '').toString().toLowerCase().trim();
  const lahirLaki = isKelahiran && (jkBayiRaw === 'l' || jkBayiRaw.includes('laki'));
  const lahirPerempuan = isKelahiran && (jkBayiRaw === 'p' || jkBayiRaw.includes('perempuan'));

  const locRaw = (fValues['childBirthLocation'] || fValues['form_tempat_dilahirkan'] || '').toString().toLowerCase();
  const lahirLocRs = isKelahiran && (locRaw.includes('rs') || locRaw.includes('rumah sakit') || locRaw.includes('rb'));
  const lahirLocPkm = isKelahiran && (locRaw.includes('puskesmas') || locRaw.includes('pkm'));
  const lahirLocPolindes = isKelahiran && (locRaw.includes('polindes') || locRaw.includes('poskesdes') || locRaw.includes('klinik'));
  const lahirLocRumah = isKelahiran && locRaw.includes('rumah') && !locRaw.includes('sakit');
  const lahirLocLain = isKelahiran && locRaw.length > 0 && !lahirLocRs && !lahirLocPkm && !lahirLocPolindes && !lahirLocRumah;

  const tempatLahirBayi = isKelahiran ? (fValues['childBirthPlace'] || fValues['form_tempat_kelahiran'] || namaKab).toString().trim() : '';
  const tglLahirBayiRaw = isKelahiran ? (fValues['childBirthDate'] || fValues['form_tgl_lahir_anak'] || '').toString().trim() : '';
  const bayiDate = isKelahiran ? parseDateParts(tglLahirBayiRaw) : { day: '', month: '', year: '' };
  const hariLahirBayi = isKelahiran ? (fValues['hari_lahir'] || fValues['hari_kelahiran'] || getNamaHariFromDateStr(tglLahirBayiRaw)).toString().toUpperCase() : '';
  const bayiTime = isKelahiran ? parseTimeParts(String(fValues['childBirthTime'] || fValues['form_waktu_lahir'] || fValues['form_pukul'] || '')) : { hour: '', minute: '' };

  const birthTypeRaw = (fValues['birthType'] || fValues['form_jenis_kelahiran'] || '').toString().toLowerCase();
  const lahirKembar2 = isKelahiran && (birthTypeRaw.includes('kembar 2') || birthTypeRaw.includes('kembar dua'));
  const lahirKembar3 = isKelahiran && (birthTypeRaw.includes('kembar 3') || birthTypeRaw.includes('kembar tiga'));
  const lahirKembar4 = isKelahiran && (birthTypeRaw.includes('kembar 4') || birthTypeRaw.includes('kembar empat'));
  const lahirJenisLain = isKelahiran && birthTypeRaw.includes('lain');
  const lahirTunggal = isKelahiran && !lahirKembar2 && !lahirKembar3 && !lahirKembar4 && !lahirJenisLain;

  const kelahiranKe = isKelahiran ? String(fValues['childOrder'] || fValues['form_kelahiran_ke'] || '1').replace(/[^0-9]/g, '') : '';

  const assistRaw = (fValues['birthAssistant'] || fValues['form_penolong_kelahiran'] || '').toString().toLowerCase();
  let penolongCode = '';
  if (isKelahiran) {
    if (assistRaw.includes('dokter') || assistRaw.includes('dr')) penolongCode = '1';
    else if (assistRaw.includes('dukun')) penolongCode = '3';
    else if (assistRaw.includes('lain')) penolongCode = '4';
    else penolongCode = '2'; // Bidan/Perawat
  }

  const beratBayi = isKelahiran ? String(fValues['birthWeight'] || fValues['form_berat_bayi'] || '').replace(/kg/gi, '').trim() : '';
  const panjangBayi = isKelahiran ? String(fValues['birthLength'] || fValues['form_panjang_bayi'] || '').replace(/cm/gi, '').trim() : '';

  // === 6. BAGIAN KEMATIAN (Hanya terisi saat isKematian) ===
  const tglKematianRaw = isKematian ? (fValues['form_tanggal_kematian'] || fValues['tanggal_kematian'] || fValues['deathDate'] || '').toString().trim() : '';
  const matiDate = isKematian ? parseDateParts(tglKematianRaw) : { day: '', month: '', year: '' };
  const matiTime = isKematian ? parseTimeParts(String(fValues['form_jam_kematian'] || fValues['jam_kematian'] || fValues['deathTime'] || '')) : { hour: '', minute: '' };

  const sebabRaw = (fValues['form_sebab_kematian'] || fValues['sebab_kematian'] || fValues['deathCause'] || '').toString().toLowerCase();
  const matiWabah = isKematian && (sebabRaw.includes('wabah') || sebabRaw.includes('pandemi') || sebabRaw.includes('covid'));
  const matiKecelakaan = isKematian && (sebabRaw.includes('kecelakaan') || sebabRaw.includes('laka'));
  const matiKriminal = isKematian && (sebabRaw.includes('kriminal') || sebabRaw.includes('pembunuhan'));
  const matiBunuhDiri = isKematian && sebabRaw.includes('bunuh diri');
  const matiSebabLain = isKematian && sebabRaw.includes('lain');
  const matiSakit = isKematian && !matiWabah && !matiKecelakaan && !matiKriminal && !matiBunuhDiri && !matiSebabLain;

  const tempatKematian = isKematian ? (fValues['form_tempat_kematian'] || fValues['tempat_kematian'] || fValues['deathLocation'] || '').toString().trim() : '';

  const whoRaw = (fValues['form_yang_menerangkan'] || fValues['yang_menerangkan'] || fValues['whoExplains'] || '').toString().toLowerCase();
  const terDokter = isKematian && (whoRaw.includes('dokter') || whoRaw.includes('dr'));
  const terNakes = isKematian && (whoRaw.includes('tenaga kesehatan') || whoRaw.includes('bidan') || whoRaw.includes('perawat') || whoRaw.includes('medis') || whoRaw.includes('puskesmas'));
  const terPolisi = isKematian && (whoRaw.includes('polisi') || whoRaw.includes('kepolisian') || whoRaw.includes('polsek'));
  const terLainnya = isKematian && !terDokter && !terNakes && !terPolisi;

  const tanggalSurat = ctx?.tanggalSurat || '.............................. 20......';

  const labelStyle = 'width: 112px; padding: 0.7px 2px; vertical-align: middle; white-space: nowrap;';
  const colonStyle = 'width: 6px; padding: 0.7px 1px; text-align: center; vertical-align: middle;';
  const valStyle = 'padding: 0.7px 2px; vertical-align: middle;';

  return `<div style="font-family: Arial, Helvetica, sans-serif; font-size: 5.7pt; line-height: 1.08; color: #000; width: 100%; box-sizing: border-box;">
  <!-- KOP DISDUKCAPIL KABUPATEN CILACAP -->
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 2px;">
    <tr>
      <td style="width: 52px; vertical-align: middle; text-align: center;">
        ${logoUrl ? `<img src="${logoUrl}" alt="Logo" style="width: 40px; height: 46px; object-fit: contain;" />` : `<div style="width: 38px; height: 44px; border: 1px solid #000; display: inline-flex; align-items: center; justify-content: center; font-size: 5pt; font-weight: bold; text-align: center;">KAB.<br/>CILACAP</div>`}
      </td>
      <td style="text-align: center; vertical-align: middle; padding: 0 4px;">
        <div style="font-size: 8pt; font-weight: bold; letter-spacing: 0.2px;">PEMERINTAH KABUPATEN CILACAP</div>
        <div style="font-size: 8.5pt; font-weight: bold; letter-spacing: 0.2px;">DINAS KEPENDUDUKAN DAN PENCATATAN SIPIL</div>
        <div style="font-size: 6pt;">Jalan Kalimantan Nomor 72 Gunungsimping, Cilacap Tengah, Cilacap, Jawa Tengah 53224</div>
        <div style="font-size: 6pt;">Telepon (0282) 542683, Faksimile (0282) 543065</div>
        <div style="font-size: 6pt;">Laman disdukcapil.cilacapkab.go.id, Pos-el cilacapdisdukcapil@gmail.com</div>
      </td>
      <td style="width: 82px; vertical-align: middle; text-align: right;">
        <div style="border: 1.5px solid #000; padding: 2px 10px; font-weight: bold; font-size: 7.5pt; text-align: center; display: inline-block;">F-2.01 A</div>
      </td>
    </tr>
  </table>

  <!-- IDENTITAS WILAYAH -->
  <table style="width: 60%; border-collapse: collapse; font-size: 5.8pt; margin-bottom: 2px;">
    <tr><td style="width: 82px; padding: 0.3px 0;">Provinsi</td><td style="width: 8px;">:</td><td style="font-weight: bold;">${namaProv}</td></tr>
    <tr><td style="padding: 0.3px 0;">Kabupaten/Kota</td><td>:</td><td style="font-weight: bold;">${namaKab}</td></tr>
    <tr><td style="padding: 0.3px 0;">Kecamatan</td><td>:</td><td style="font-weight: bold;">${namaKec}</td></tr>
    <tr><td style="padding: 0.3px 0;">Desa/Kelurahan</td><td>:</td><td style="font-weight: bold;">${namaDesa}</td></tr>
    <tr><td style="padding: 0.3px 0;">Kode Wilayah</td><td>:</td><td style="font-weight: bold;">${kodeWilayah}</td></tr>
  </table>

  <div style="text-align: center; font-weight: bold; font-size: 7.2pt; margin: 1px 0 2px 0; letter-spacing: 0.2px;">
    FORMULIR PELAPORAN PENCATATAN SIPIL DI DALAM WILAYAH NKRI
  </div>

  <!-- JENIS PELAPORAN -->
  <div style="font-weight: bold; font-size: 6pt; text-decoration: underline; margin-bottom: 2px;">Jenis Pelaporan Pencatatan Sipil</div>
  <table style="width: 78%; border-collapse: collapse; font-size: 6pt; margin-bottom: 3px;">
    <tr>
      <td style="width: 33%;">${renderCheck(isKelahiran, 'Kelahiran')}</td>
      <td style="width: 33%;">${renderCheck(isLahirMati, 'Lahir Mati')}</td>
      <td style="width: 34%;">${renderCheck(isKematian, 'Kematian')}</td>
    </tr>
  </table>

  <!-- 1. DATA PELAPOR -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 2px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">DATA PELAPOR</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">Nama</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaPelapor, 25)}</td></tr>
      <tr><td style="${labelStyle}">NIK</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(nikPelapor, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Nomor Dokumen Perjalanan RI*</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes('', 16)}</td></tr>
      <tr><td style="${labelStyle}">Nomor Kartu Keluarga</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(noKk, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Kewarganegaraan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaPelapor ? 'INDONESIA' : '', 25)}</td></tr>
    </table>
  </div>

  <!-- 2. DATA SUBJEK AKTA -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 2px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">DATA SUBJEK AKTA</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">Nama</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(subjekNama, 25)}</td></tr>
      <tr><td style="${labelStyle}">NIK</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(subjekNik, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Nomor Dokumen Perjalanan RI*</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes('', 16)}</td></tr>
      <tr><td style="${labelStyle}">Nomor Kartu Keluarga</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(noKk, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Kewarganegaraan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(subjekNama ? 'INDONESIA' : '', 25)}</td></tr>
    </table>
  </div>

  <!-- 3. DATA ORANG TUA -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 2px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">DATA ORANG TUA</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">Nama Ayah</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaAyah, 25)}</td></tr>
      <tr><td style="${labelStyle}">NIK Ayah</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(nikAyah, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Tempat Lahir Ayah</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(tempatLahirAyah, 25)}</td></tr>
      <tr><td style="${labelStyle}">Tanggal Lahir Ayah</td><td style="${colonStyle}">:</td><td style="${valStyle}">Tgl : ${renderBoxes(ayahDate.day, 2, true)} &nbsp; Bln : ${renderBoxes(ayahDate.month, 2, true)} &nbsp; Thn : ${renderBoxes(ayahDate.year, 4, true)}</td></tr>
      <tr><td style="${labelStyle}">Kewarganegaraan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaAyah ? 'INDONESIA' : '', 25)}</td></tr>
      <tr><td style="${labelStyle}">Nama Ibu</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaIbu, 25)}</td></tr>
      <tr><td style="${labelStyle}">NIK Ibu</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(nikIbu, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Tempat Lahir Ibu</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(tempatLahirIbu, 25)}</td></tr>
      <tr><td style="${labelStyle}">Tanggal Lahir Ibu</td><td style="${colonStyle}">:</td><td style="${valStyle}">Tgl : ${renderBoxes(ibuDate.day, 2, true)} &nbsp; Bln : ${renderBoxes(ibuDate.month, 2, true)} &nbsp; Thn : ${renderBoxes(ibuDate.year, 4, true)}</td></tr>
      <tr><td style="${labelStyle}">Kewarganegaraan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaIbu ? 'INDONESIA' : '', 25)}</td></tr>
    </table>
  </div>

  <!-- 4. DATA SAKSI I & DATA SAKSI II -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 2px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">DATA SAKSI I</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt; margin-bottom: 1px;">
      <tr><td style="${labelStyle}">Nama</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaSaksi1, 25)}</td></tr>
      <tr><td style="${labelStyle}">NIK</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(nikSaksi1, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Nomor Kartu Keluarga</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(noKkSaksi1, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Kewarganegaraan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaSaksi1 ? 'INDONESIA' : '', 25)}</td></tr>
    </table>
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">DATA SAKSI II</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">Nama</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaSaksi2, 25)}</td></tr>
      <tr><td style="${labelStyle}">NIK</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(nikSaksi2, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Nomor Kartu Keluarga</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(noKkSaksi2, 16, true)}</td></tr>
      <tr><td style="${labelStyle}">Kewarganegaraan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(namaSaksi2 ? 'INDONESIA' : '', 25)}</td></tr>
    </table>
  </div>

  <!-- 5. KELAHIRAN -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 2px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">KELAHIRAN</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">1. Nama</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(isKelahiran ? namaBayi : '', 25)}</td></tr>
      <tr><td style="${labelStyle}">2. Jenis kelamin</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(lahirLaki, '1. Laki-Laki', '14px')} ${renderCheck(lahirPerempuan, '2. Perempuan')}</td></tr>
      <tr><td style="${labelStyle}">3. Tempat dilahirkan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(lahirLocRs, '1. RS/RB')} ${renderCheck(lahirLocPkm, '2. Puskesmas')} ${renderCheck(lahirLocPolindes, '3. Polindes')} ${renderCheck(lahirLocRumah, '4. Rumah')} ${renderCheck(lahirLocLain, '5. Lainnya')}</td></tr>
      <tr><td style="${labelStyle}">4. Tempat kelahiran</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(tempatLahirBayi, 25)}</td></tr>
      <tr><td style="${labelStyle}">5. Hari dan tanggal lahir</td><td style="${colonStyle}">:</td><td style="${valStyle}">Hari : ${renderBoxes(hariLahirBayi, 6)} &nbsp; Tgl : ${renderBoxes(bayiDate.day, 2, true)} &nbsp; Bln : ${renderBoxes(bayiDate.month, 2, true)} &nbsp; Thn : ${renderBoxes(bayiDate.year, 4, true)}</td></tr>
      <tr><td style="${labelStyle}">6. Pukul</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(bayiTime.hour, 2, true)} : ${renderBoxes(bayiTime.minute, 2, true)}</td></tr>
      <tr><td style="${labelStyle}">7. Jenis kelahiran</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(lahirTunggal, '1. Tunggal')} ${renderCheck(lahirKembar2, '2. Kembar 2')} ${renderCheck(lahirKembar3, '3. Kembar 3')} ${renderCheck(lahirKembar4, '4. Kembar 4')} ${renderCheck(lahirJenisLain, '5. Lainnya')}</td></tr>
      <tr><td style="${labelStyle}">8. Kelahiran ke</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(kelahiranKe, 1, true)} &nbsp; 1. 2. 3. 4. .........</td></tr>
      <tr><td style="${labelStyle}">9. Penolong kelahiran</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(penolongCode, 1, true)} &nbsp; 1. Dokter &nbsp;&nbsp; 2. Bidan/Perawat &nbsp;&nbsp; 3. Dukun &nbsp;&nbsp; 4. Lainnya</td></tr>
      <tr><td style="${labelStyle}">10. Berat bayi</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(beratBayi, 3)} &nbsp; Kg</td></tr>
      <tr><td style="${labelStyle}">11. Panjang bayi</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(panjangBayi, 2, true)} &nbsp; cm</td></tr>
    </table>
  </div>

  <!-- 6. YANG LAHIR MATI -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 2px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">YANG LAHIR MATI</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">1. Lamanya dalam kandungan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes('', 2, true)} &nbsp; Bulan</td></tr>
      <tr><td style="${labelStyle}">2. Jenis Kelamin</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(false, '1. Laki-laki', '14px')} ${renderCheck(false, '2. Perempuan')}</td></tr>
      <tr><td style="${labelStyle}">3. Tanggal lahir mati</td><td style="${colonStyle}">:</td><td style="${valStyle}">Tgl : ${renderBoxes('', 2, true)} &nbsp; Bln : ${renderBoxes('', 2, true)} &nbsp; Thn : ${renderBoxes('', 4, true)}</td></tr>
      <tr><td style="${labelStyle}">4. Jenis Kelahiran</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(false, '1. Tunggal')} ${renderCheck(false, '2. Kembar 2')} ${renderCheck(false, '3. Kembar 3')} ${renderCheck(false, '4. Kembar 4')} ${renderCheck(false, '5. Lainnya')}</td></tr>
      <tr><td style="${labelStyle}">5. Anak Ke-</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes('', 1, true)}</td></tr>
      <tr><td style="${labelStyle}">6. Tempat dilahirkan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(false, '1. RS/RB')} ${renderCheck(false, '2. Puskesmas')} ${renderCheck(false, '3. Polindes')} ${renderCheck(false, '4. Rumah')} ${renderCheck(false, '5. Lainnya')}</td></tr>
      <tr><td style="${labelStyle}">7. Penolong Kelahiran</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(false, '1. Dokter')} ${renderCheck(false, '2. Bidan/Perawat')} ${renderCheck(false, '3. Dukun')} ${renderCheck(false, '4. Lainnya')}</td></tr>
      <tr><td style="${labelStyle}">8. Sebab Lahir Mati</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes('', 25)}</td></tr>
      <tr><td style="${labelStyle}">9. Yang Menentukan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(false, '1. Dokter')} ${renderCheck(false, '2. Bidan/Perawat')} ${renderCheck(false, '3. Tenaga Kesehatan')} ${renderCheck(false, '4. Kepolisian')} ${renderCheck(false, '5. Lainnya')}</td></tr>
      <tr><td style="${labelStyle}">10. Tempat Kelahiran</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes('', 25)}</td></tr>
    </table>
  </div>

  <!-- 7. KEMATIAN -->
  <div style="border: 1.2px solid #000; padding: 1.5px 3px; margin-bottom: 4px;">
    <div style="font-weight: bold; font-size: 5.9pt; text-decoration: underline; margin-bottom: 1px;">KEMATIAN</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 5.6pt;">
      <tr><td style="${labelStyle}">1. NIK</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(isKematian ? nikJenazah : '', 16, true)}</td></tr>
      <tr><td style="${labelStyle}">2. Nama lengkap</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(isKematian ? namaJenazah : '', 25)}</td></tr>
      <tr><td style="${labelStyle}">3. Tanggal kematian</td><td style="${colonStyle}">:</td><td style="${valStyle}">Tgl : ${renderBoxes(matiDate.day, 2, true)} &nbsp; Bln : ${renderBoxes(matiDate.month, 2, true)} &nbsp; Thn : ${renderBoxes(matiDate.year, 4, true)}</td></tr>
      <tr><td style="${labelStyle}">4. Pukul</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(matiTime.hour, 2, true)} : ${renderBoxes(matiTime.minute, 2, true)}</td></tr>
      <tr>
        <td style="${labelStyle} vertical-align: top;">5. Sebab Kematian</td>
        <td style="${colonStyle} vertical-align: top;">:</td>
        <td style="${valStyle}">
          <div>${renderCheck(matiSakit, '1. Sakit biasa / tua', '12px')} ${renderCheck(matiWabah, '2. Wabah Penyakit', '12px')} ${renderCheck(matiKecelakaan, '3. Kecelakaan')}</div>
          <div style="margin-top: 1px;">${renderCheck(matiKriminal, '4. Kriminalitas', '23px')} ${renderCheck(matiBunuhDiri, '5. Bunuh Diri', '24px')} ${renderCheck(matiSebabLain, '6. Lainnya')}</div>
        </td>
      </tr>
      <tr><td style="${labelStyle}">6. Tempat kematian</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderBoxes(tempatKematian, 25)}</td></tr>
      <tr><td style="${labelStyle}">7. Yang menerangkan</td><td style="${colonStyle}">:</td><td style="${valStyle}">${renderCheck(terDokter, '1. Dokter', '10px')} ${renderCheck(terNakes, '2. Tenaga Kesehatan', '10px')} ${renderCheck(terPolisi, '3. Kepolisian', '10px')} ${renderCheck(terLainnya, '4. Lainnya')}</td></tr>
    </table>
  </div>

  <!-- TANDA TANGAN -->
  <table style="width: 100%; border-collapse: collapse; font-size: 6pt; text-align: center; margin-top: 2px;">
    <tr>
      <td style="width: 50%;">&nbsp;</td>
      <td style="width: 50%;">${namaDesaTitle}, ${tanggalSurat}</td>
    </tr>
    <tr>
      <td style="vertical-align: top; padding-top: 2px;">
        Mengetahui :<br/>
        Pejabat Dukcapil yang Membidangi
        <div style="height: 28px;"></div>
        ( ........................................... )
      </td>
      <td style="vertical-align: top; padding-top: 2px;">
        <br/>
        Pelapor
        <div style="height: 28px;"></div>
        ( <strong>${namaPelapor ? namaPelapor.toUpperCase() : '...........................................'}</strong> )
      </td>
    </tr>
  </table>
  <div style="font-size: 5.5pt; margin-top: 1px;">* Jika Ada</div>
</div>`;
}
