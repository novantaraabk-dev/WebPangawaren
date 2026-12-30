/**
 * =================================================================================
 * MASTER BACKEND GOOGLE APPS SCRIPT - PEMERINTAH DESA PANGAWAREN
 * Versi: Master Unified 8.1
 * Wilayah: Desa Pangawaren, Kecamatan Karangpucung, Kabupaten Cilacap
 * Melayani:
 *  1. Website Publik: Upload lampiran surat pengajuan warga & dokumen anti korupsi.
 *  2. Manajemen Desa: Upload kegiatan, arsip SPPD/SPJ, integrasi kalender & notulensi.
 *  3. Absensi Perangkat: Upload bukti surat izin/cuti/sakit/dinas luar.
 *  4. Integrasi Spreadsheet: Pencarian PBB-P2 (BNBA PBB 26, 20 field otomatis).
 * =================================================================================
 *
 * PETUNJUK SETUP & DEPLOY:
 * 1. Di Google Apps Script Editor -> Klik tanda '+' di Services:
 *    - Tambahkan "Google Calendar API"
 *    - Tambahkan "Google Drive API"
 * 2. Ganti seluruh isi script dengan kode ini.
 * 3. (Opsional untuk fitur askAI) Tambahkan Script Property `GEMINI_API_KEY`
 *    di Project Settings -> Script Properties.
 * 4. Jalankan fungsi 'forceGrantAllPermissions' satu kali untuk otorisasi izin.
 * 5. Klik "Deploy" -> "New Deployment" -> Type: "Web App".
 *    - Execute as: Me (akun Anda)
 *    - Who has access: Anyone (Siapa saja, termasuk anonim)
 * 6. Salin URL Web App berakhiran `/exec` ke menu Pengaturan di `/admin/settings`.
 * =================================================================================
 */

// Simpan GEMINI_API_KEY di Apps Script (Project Settings -> Script Properties) — jangan commit key ke Git
const GEMINI_API_KEY = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY") || "";

function trySetPublicView(file) {
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr) {
    console.warn("Set sharing warning:", shareErr);
  }
}

// --- HANDLER GET (PENCARIAN PBB & STATUS CHECK) ---
function doGet(e) {
  try {
    const params = e ? e.parameter : {};
    const output = ContentService.createTextOutput().setMimeType(ContentService.MimeType.JSON);

    // 1. Pencarian NOP PBB-P2 (opsional &sheet=NamaSheet)
    if (params.nop) {
      return output.setContent(JSON.stringify(handleSearchPbb(params.nop, params.sheet)));
    }

    // 2. Health check endpoint
    return output.setContent(JSON.stringify({
      status: 'ready',
      success: true,
      version: '8.1',
      message: 'Master Apps Script Desa Pangawaren aktif dan siap digunakan.'
    }));
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      success: false,
      error: err.message,
      message: err.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// --- HANDLER POST (UPLOAD & MANAJEMEN OPERASIONAL) ---
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Tidak ada data post yang diterima.");
    }

    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    let result;

    // Deteksi otomatis jika request berasal dari Web Publik Pengajuan Surat / Dokumen
    if (!action && data.rootFolderId && data.files) {
      result = handleWebSubmissionUpload(data);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Switch action untuk Sistem Manajemen Desa, Absensi & Website
    switch (action) {
      case 'uploadSubmission':
        result = handleWebSubmissionUpload(data);
        break;

      case 'saveToDrive':
        result = handleSaveToDrive(data);
        break;

      case 'uploadArchiveFile':
        result = handleArchiveUpload(data);
        break;

      case 'createEventAndUpload':
        result = handleCreateEventAndUpload(data);
        break;

      case 'getCalendar':
        result = handleGetCalendar(data);
        break;

      case 'updateEventDescription':
        result = handleUpdateDescription(data);
        break;

      case 'updateEvent':
        result = handleUpdateEvent(data);
        break;

      case 'deleteEvent':
        result = handleDeleteEvent(data);
        break;

      case 'generateNumber':
        result = handleGenerateNumber(data);
        break;

      case 'askAI':
        result = handleAskAI(data);
        break;

      default:
        throw new Error("Aksi tidak dikenal: " + action);
    }

    return ContentService.createTextOutput(JSON.stringify({ success: true, ...result }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error('doPost Error: ' + error.toString() + "\n" + error.stack);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      status: 'error',
      error: error.message,
      message: "Apps Script Error: " + error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ===================================================================
// 1. HANDLER WEBSITE: UPLOAD BERKAS PENGAJUAN WARGA & ADMIN WEB
// ===================================================================
function handleWebSubmissionUpload(data) {
  const { rootFolderId, folderName, files } = data;
  if (!rootFolderId || !files || files.length === 0) {
    throw new Error("ID Folder Utama dan berkas upload diperlukan.");
  }

  let rootFolder;
  try {
    rootFolder = DriveApp.getFolderById(rootFolderId);
  } catch (err) {
    throw new Error("Folder ID Google Drive tidak ditemukan atau tidak memiliki izin akses.");
  }

  // Buat atau pakai subfolder subjek/pemohon jika ada spesifikasi folderName
  let targetFolder = rootFolder;
  if (folderName && String(folderName).trim() !== "") {
    const cleanFolderName = String(folderName).trim();
    const existingFolders = rootFolder.getFoldersByName(cleanFolderName);
    if (existingFolders.hasNext()) {
      targetFolder = existingFolders.next();
    } else {
      targetFolder = rootFolder.createFolder(cleanFolderName);
    }
  }

  const uploadedFiles = [];
  for (let i = 0; i < files.length; i++) {
    const fileItem = files[i];
    const decoded = Utilities.base64Decode(fileItem.base64Data || fileItem.base64);
    const mime = fileItem.mimeType || fileItem.type || 'application/octet-stream';
    const name = fileItem.targetFileName || fileItem.name || ('FILE_' + (i + 1));
    const blob = Utilities.newBlob(decoded, mime, name);
    const newFile = targetFolder.createFile(blob);
    trySetPublicView(newFile);

    const fileId = newFile.getId();
    const fileUrl = newFile.getUrl();
    uploadedFiles.push({
      fileId: fileId,
      id: fileId,
      fileName: name,
      fileUrl: fileUrl,
      url: fileUrl
    });
  }

  return {
    status: 'success',
    success: true,
    message: 'Berkas berhasil disimpan ke Google Drive.',
    files: uploadedFiles
  };
}

// ===================================================================
// 2. HANDLER MANAJEMEN & ABSENSI: KEGIATAN & ARSIP DOKUMEN
// ===================================================================
function handleSaveToDrive(data) {
  const { folderName, parentFolderId, files } = data;
  let parentFolder;

  try {
    parentFolder = parentFolderId ? DriveApp.getFolderById(parentFolderId) : DriveApp.getRootFolder();
  } catch (e) {
    parentFolder = DriveApp.getRootFolder();
  }

  const newFolder = parentFolder.createFolder(folderName || ('KEGIATAN_' + Date.now()));
  const fileUrls = { photos: [], materials: [] };

  const saveFile = (fileInfo, folder) => {
    if (!fileInfo || !fileInfo.base64) return null;
    const decoded = Utilities.base64Decode(fileInfo.base64);
    const blob = Utilities.newBlob(decoded, fileInfo.type || 'application/octet-stream', fileInfo.name || ('FILE_' + Date.now()));
    const file = folder.createFile(blob);
    trySetPublicView(file);
    return file.getUrl();
  };

  if (files && files.photos) {
    files.photos.forEach(photo => {
      const url = saveFile(photo, newFolder);
      if (url) fileUrls.photos.push(url);
    });
  }

  if (files && files.materials) {
    files.materials.forEach(material => {
      const url = saveFile(material, newFolder);
      if (url) fileUrls.materials.push(url);
    });
  }

  if (files) {
    fileUrls.undangan = saveFile(files.undangan, newFolder);
    fileUrls.notulen = saveFile(files.notulen, newFolder);
    fileUrls.bast = saveFile(files.bast, newFolder);
  }

  return {
    folderId: newFolder.getId(),
    fileUrls: fileUrls
  };
}

function handleArchiveUpload(data) {
  const { fileData, fileName, folderId } = data;
  if (!fileData || !fileData.base64 || !fileName) {
    throw new Error("Data arsip tidak lengkap (fileData dan fileName wajib diisi).");
  }

  let targetFolder;
  try {
    targetFolder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
  } catch (e) {
    targetFolder = DriveApp.getRootFolder();
  }

  const decoded = Utilities.base64Decode(fileData.base64);
  const blob = Utilities.newBlob(decoded, fileData.type || 'application/pdf', fileName);
  const file = targetFolder.createFile(blob);
  trySetPublicView(file);

  const fileId = file.getId();
  const fileUrl = file.getUrl();
  return {
    fileUrl: fileUrl,
    url: fileUrl,
    fileId: fileId,
    id: fileId
  };
}

// ===================================================================
// 3. HANDLER KALENDER & AGENDA KEGIATAN (ZONA WAKTU WIB / ASIA/JAKARTA)
// ===================================================================
function handleGetCalendar(data) {
  const { calendarId, date } = data;
  if (!date) throw new Error("Tanggal agenda diperlukan.");

  let timeMin;
  let timeMax;
  const dateStr = String(date).trim();

  // Jika format YYYY-MM-DD, gunakan rentang hari penuh WIB (+07:00) agar jadwal pagi tidak terpotong
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    timeMin = new Date(dateStr + 'T00:00:00+07:00').toISOString();
    timeMax = new Date(dateStr + 'T23:59:59+07:00').toISOString();
  } else {
    const targetDate = new Date(dateStr);
    if (isNaN(targetDate.getTime())) throw new Error("Format tanggal tidak valid.");
    timeMin = targetDate.toISOString();
    timeMax = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000).toISOString();
  }

  const calId = (calendarId && calendarId.includes("@")) ? calendarId : "primary";

  const response = Calendar.Events.list(calId, {
    timeMin: timeMin,
    timeMax: timeMax,
    singleEvents: true,
    orderBy: 'startTime'
  });

  return { items: response.items || [] };
}

function handleCreateEventAndUpload(data) {
  const { eventData, fileData, folderId } = data;
  let fileUrl = null;
  let fileName = (fileData && fileData.name) ? fileData.name : "Berkas Undangan.pdf";

  if (fileData && fileData.base64) {
    try {
      let targetFolder;
      try {
        targetFolder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
      } catch (e) {
        targetFolder = DriveApp.getRootFolder();
      }

      const decoded = Utilities.base64Decode(fileData.base64);
      const blob = Utilities.newBlob(decoded, fileData.type || "application/pdf", fileName);
      const createdFile = targetFolder.createFile(blob);
      trySetPublicView(createdFile);
      fileUrl = createdFile.getUrl();
    } catch (e) {
      console.warn("Gagal unggah berkas ke Drive: " + e.message);
    }
  }

  const calId = (eventData.calendarId && eventData.calendarId.includes("@")) ? eventData.calendarId : "primary";

  let attachmentSection = "";
  if (fileUrl) {
    attachmentSection = "\n\n📎 BERKAS UNDANGAN / LAMPIRAN RESMI:\n" + fileUrl;
  }

  const eventResource = {
    summary: eventData.title,
    location: eventData.location,
    description: (eventData.description || '') + attachmentSection,
    start: { dateTime: eventData.start, timeZone: 'Asia/Jakarta' },
    end: { dateTime: eventData.end, timeZone: 'Asia/Jakarta' },
    reminders: { 'useDefault': false, 'overrides': [{ 'method': 'popup', 'minutes': 60 }] }
  };

  if (fileUrl) {
    eventResource.attachments = [{
      fileUrl: fileUrl,
      title: fileName,
      mimeType: fileData.type || "application/pdf"
    }];
  }

  let createdEvent;
  try {
    createdEvent = Calendar.Events.insert(eventResource, calId, { supportsAttachments: true });
  } catch (insertErr) {
    delete eventResource.attachments;
    createdEvent = Calendar.Events.insert(eventResource, calId);
  }

  return {
    eventUrl: createdEvent.htmlLink,
    fileUrl: fileUrl
  };
}

function handleUpdateDescription(data) {
  const { calendarId, eventId, newContent } = data;
  const calId = (calendarId && calendarId.includes("@")) ? calendarId : "primary";
  const event = Calendar.Events.get(calId, eventId);
  const separator = "\n\n--- NOTULENSI ---";
  const description = (event.description || "").split(separator)[0];
  const finalDescription = description.trim() + separator + "\n" + String(newContent || "").trim();
  Calendar.Events.patch({ description: finalDescription }, calId, eventId);
  return { message: "Notulensi berhasil diperbarui di Kalender." };
}

function handleUpdateEvent(data) {
  const { calendarId, eventId, title, location, description, start, end } = data;
  if (!eventId) {
    throw new Error("ID Acara (eventId) wajib disertakan.");
  }

  const calId = (calendarId && calendarId.includes("@")) ? calendarId : "primary";
  const patchData = {};
  if (title) patchData.summary = title;
  if (location !== undefined) patchData.location = location;
  if (description !== undefined) patchData.description = description;
  if (start) patchData.start = { dateTime: start, timeZone: 'Asia/Jakarta' };
  if (end) patchData.end = { dateTime: end, timeZone: 'Asia/Jakarta' };

  const updatedEvent = Calendar.Events.patch(patchData, calId, eventId);
  return {
    success: true,
    message: "Agenda berhasil diperbarui di Google Calendar.",
    eventUrl: updatedEvent.htmlLink
  };
}

function handleDeleteEvent(data) {
  const { calendarId, eventId } = data;
  if (!eventId) {
    throw new Error("ID Acara (eventId) wajib disertakan.");
  }

  const calId = (calendarId && calendarId.includes("@")) ? calendarId : "primary";
  let deleted = false;
  let lastErr = null;

  // 1. Coba hapus dengan Google Calendar Advanced API Service
  try {
    Calendar.Events.remove(calId, eventId);
    deleted = true;
  } catch (err) {
    lastErr = err;
    console.warn("Calendar.Events.remove gagal: " + err.message);
  }

  // 2. Fallback menggunakan CalendarApp jika Calendar Advanced Service belum diaktifkan
  if (!deleted) {
    try {
      const cal = (calId === "primary") ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(calId);
      if (cal) {
        const event = cal.getEventById(eventId);
        if (event) {
          event.deleteEvent();
          deleted = true;
        } else {
          const series = cal.getEvents(new Date(Date.now() - 365 * 24 * 3600 * 1000), new Date(Date.now() + 365 * 24 * 3600 * 1000));
          const match = series.find(function(ev) {
            return ev.getId() === eventId || ev.getId().split('@')[0] === eventId.split('@')[0];
          });
          if (match) {
            match.deleteEvent();
            deleted = true;
          }
        }
      }
    } catch (calAppErr) {
      lastErr = calAppErr;
      console.warn("CalendarApp delete error: " + calAppErr.message);
    }
  }

  if (!deleted) {
    throw new Error("Gagal menghapus acara dari Google Calendar: " + (lastErr ? lastErr.message : "Acara tidak ditemukan."));
  }

  return {
    success: true,
    message: "Agenda berhasil dihapus secara permanen dari Google Calendar."
  };
}

// ===================================================================
// 4. PENOMORAN OTOMATIS & AI HELPER (GEMINI 2.5 FLASH)
// ===================================================================
function handleGenerateNumber() {
  const randomNum = Math.floor(100 + Math.random() * 900);
  const year = new Date().getFullYear();
  return { docNumber: "090/" + randomNum + "/SPPD/" + year };
}

function handleAskAI(data) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY belum diatur di Script Properties Google Apps Script.");
  }
  const { prompt } = data;
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;
  const payload = { "contents": [{ "parts": [{ "text": prompt }] }] };
  const options = { 'method': 'post', 'contentType': 'application/json', 'payload': JSON.stringify(payload) };
  const response = UrlFetchApp.fetch(url, options);
  const result = JSON.parse(response.getContentText());
  return { text: result.candidates[0].content.parts[0].text };
}

// ===================================================================
// 5. HANDLER PENCARIAN PBB-P2 (BNBA PBB 26 — PEMETAAN HEADER 20 FIELD)
// ===================================================================
function handleSearchPbb(nopQuery, sheetNameParam) {
  function cleanNop(val) {
    if (!val) return '';
    return String(val).replace(/[^0-9a-zA-Z]/g, '').trim().toUpperCase();
  }

  const cleanTarget = cleanNop(nopQuery);
  if (!cleanTarget) {
    return { status: 'error', message: 'Parameter NOP diperlukan. Contoh: ?nop=3301...' };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    return { status: 'error', message: 'Script ini tidak terikat ke Google Spreadsheet PBB aktif.' };
  }

  const preferredSheetName = (sheetNameParam && String(sheetNameParam).trim()) ? String(sheetNameParam).trim() : 'BNBA PBB 26';
  let sheet = ss.getSheetByName(preferredSheetName);
  if (!sheet) {
    const allSheets = ss.getSheets();
    for (let s = 0; s < allSheets.length; s++) {
      if (allSheets[s].getName().toUpperCase().indexOf('BNBA') !== -1) {
        sheet = allSheets[s];
        break;
      }
    }
    if (!sheet) sheet = allSheets[0];
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 6) {
    return { status: 'not_found', message: 'Data PBB kosong atau belum diisi (data dimulai baris 6).' };
  }

  const headers = sheet.getRange(5, 1, 1, lastCol).getValues()[0];
  const colMap = {
    noUrut: 0,
    namaPemilikTanah: 1,
    alamatPemilikTanah: 2,
    nop: 3,
    tahun: 4,
    namaWp: 5,
    alamatObjek: 6,
    alamatWp: 7,
    luasBumi: 8,
    luasBangunan: 9,
    njopBumi: 10,
    njopBangunan: 11,
    njopSppt: 12,
    pbbYangDibayar: 13,
    denda: 14,
    keterangan: 15,
    petugasPemungut: 16,
    tanggalBayar: 17,
    tunggakanTahunLalu: 18
  };

  for (let h = 0; h < headers.length; h++) {
    const hText = String(headers[h]).toUpperCase().trim();
    if (hText === 'NOP' || (hText.indexOf('NOP') !== -1 && hText.indexOf('NJOP') === -1)) colMap.nop = h;
    else if (hText.indexOf('NO URUT') !== -1 || hText.indexOf('DHKP') !== -1) colMap.noUrut = h;
    else if (hText.indexOf('PEMILIK TANAH') !== -1 && hText.indexOf('ALAMAT') === -1) colMap.namaPemilikTanah = h;
    else if (hText.indexOf('ALAMAT PEMILIK') !== -1) colMap.alamatPemilikTanah = h;
    else if (hText === 'TAHUN') colMap.tahun = h;
    else if (hText.indexOf('NAMA WP') !== -1) colMap.namaWp = h;
    else if (hText.indexOf('ALAMAT OBJEK') !== -1) colMap.alamatObjek = h;
    else if (hText.indexOf('ALAMAT WP') !== -1) colMap.alamatWp = h;
    else if (hText.indexOf('LUAS BUMI') !== -1) colMap.luasBumi = h;
    else if (hText.indexOf('LUAS BANG') !== -1) colMap.luasBangunan = h;
    else if (hText.indexOf('NJOP BUMI') !== -1) colMap.njopBumi = h;
    else if (hText.indexOf('NJOP BANG') !== -1) colMap.njopBangunan = h;
    else if (hText.indexOf('NJOP SPPT') !== -1) colMap.njopSppt = h;
    else if (hText.indexOf('PBB YANG DIBAYAR') !== -1 || (hText.indexOf('PBB') !== -1 && hText.indexOf('DIBAYAR') !== -1)) colMap.pbbYangDibayar = h;
    else if (hText.indexOf('DENDA') !== -1) colMap.denda = h;
    else if (hText.indexOf('KETRANGAN') !== -1 || hText.indexOf('KETERANGAN') !== -1) colMap.keterangan = h;
    else if (hText.indexOf('PETUGAS') !== -1) colMap.petugasPemungut = h;
    else if (hText.indexOf('TANGGAL') !== -1 || hText.indexOf('TGL') !== -1) colMap.tanggalBayar = h;
    else if (hText.indexOf('TUNGGAKAN') !== -1) colMap.tunggakanTahunLalu = h;
  }

  const startRow = 6;
  const numRows = lastRow - startRow + 1;
  const values = sheet.getRange(startRow, 1, numRows, lastCol).getValues();

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    if (cleanNop(row[colMap.nop]) === cleanTarget) {
      let tglBayarStr = '';
      const rawTgl = row[colMap.tanggalBayar];
      if (rawTgl) {
        if (rawTgl instanceof Date) {
          tglBayarStr = Utilities.formatDate(rawTgl, "GMT+7", "dd/MM/yyyy");
        } else {
          tglBayarStr = String(rawTgl);
        }
      }

      return {
        status: 'success',
        data: {
          noUrut: row[colMap.noUrut] != null ? row[colMap.noUrut] : (i + 1),
          dhkp: row[colMap.noUrut] != null ? String(row[colMap.noUrut]) : '',
          namaPemilikTanah: row[colMap.namaPemilikTanah] != null ? String(row[colMap.namaPemilikTanah]) : '',
          alamatPemilikTanah: row[colMap.alamatPemilikTanah] != null ? String(row[colMap.alamatPemilikTanah]) : '',
          nop: row[colMap.nop] != null ? String(row[colMap.nop]) : nopQuery,
          tahun: row[colMap.tahun] != null ? String(row[colMap.tahun]) : String(new Date().getFullYear()),
          namaWp: row[colMap.namaWp] != null ? String(row[colMap.namaWp]) : '',
          alamatObjek: row[colMap.alamatObjek] != null ? String(row[colMap.alamatObjek]) : '',
          alamatWp: row[colMap.alamatWp] != null ? String(row[colMap.alamatWp]) : '',
          luasBumi: Number(row[colMap.luasBumi]) || 0,
          luasBangunan: Number(row[colMap.luasBangunan]) || 0,
          njopBumi: Number(row[colMap.njopBumi]) || 0,
          njopBangunan: Number(row[colMap.njopBangunan]) || 0,
          njopSppt: Number(row[colMap.njopSppt]) || 0,
          pbbYangDibayar: Number(row[colMap.pbbYangDibayar]) || 0,
          denda: Number(row[colMap.denda]) || 0,
          keterangan: row[colMap.keterangan] != null ? String(row[colMap.keterangan]) : '',
          petugasPemungut: row[colMap.petugasPemungut] != null ? String(row[colMap.petugasPemungut]) : '',
          tanggalBayar: tglBayarStr,
          tunggakanTahunLalu: Number(row[colMap.tunggakanTahunLalu]) || 0
        }
      };
    }
  }

  return {
    status: 'not_found',
    message: 'Nomor Objek Pajak (NOP) ' + nopQuery + ' tidak ditemukan dalam data PBB Desa Pangawaren.'
  };
}

// ===================================================================
// 6. FUNGSI DIAGNOSTIK & OTORISASI PERTAMA
// ===================================================================
function forceGrantAllPermissions() {
  const root = DriveApp.getRootFolder();
  Logger.log("Akses Drive OK: " + root.getName());
  const cal = CalendarApp.getDefaultCalendar();
  Logger.log("Akses Kalender OK: " + cal.getName());
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) {
      Logger.log("Akses Spreadsheet OK: " + ss.getName());
    } else {
      Logger.log("Info: Script standalone (tidak terikat ke Spreadsheet aktif).");
    }
  } catch (e) {
    Logger.log("Info Spreadsheet: " + e.message);
  }
}
