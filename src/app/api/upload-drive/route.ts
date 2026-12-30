/**
 * @fileOverview API Route: /api/upload-drive
 * Mengunggah berkas lampiran (pengajuan surat, surat cuti, SPPD, surat dokter) ke Google Drive secara server-side.
 * Server-to-server request tidak terkena batasan CORS browser.
 */

import { NextRequest, NextResponse } from 'next/server';
import { getGoogleConfig } from '@/lib/google-config';

function resolveFileName(fileItem: {
  targetFileName?: string;
  fieldName?: string;
  nik?: string;
  mimeType?: string;
  extension?: string;
}): string {
  const inferExt = () => {
    if (fileItem.extension) return fileItem.extension.replace(/^\./, '').toLowerCase();
    const mime = (fileItem.mimeType || '').toLowerCase();
    if (mime.includes('png')) return 'png';
    if (mime.includes('webp')) return 'webp';
    if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
    return 'pdf';
  };

  if (fileItem.targetFileName) {
    const trimmed = fileItem.targetFileName.trim();
    // Jika sudah memiliki ekstensi yang valid, pertahankan ekstensi aslinya
    if (/\.(pdf|jpe?g|png|webp)$/i.test(trimmed)) {
      return trimmed;
    }
    return `${trimmed}.${inferExt()}`;
  }

  return `LAMPIRAN_${(fileItem.fieldName || 'BERKAS').toUpperCase()}_${fileItem.nik || Date.now()}.${inferExt()}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { files, folderId, strict } = body;

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json({ success: false, error: 'Tidak ada berkas untuk diunggah' }, { status: 400 });
    }

    const config = await getGoogleConfig();
    if (!config.appsScriptUrl) {
      return NextResponse.json(
        { success: false, error: 'URL Google Apps Script belum diatur di Pengaturan (/admin/settings).' },
        { status: 400 }
      );
    }

    const targetFolderId = (typeof folderId === 'string' && folderId.trim()) ? folderId.trim() : config.parentFolderId;
    const results: any[] = [];
    const failedFiles: string[] = [];

    for (const fileItem of files) {
      if (!fileItem.base64Data) continue;

      const cleanFileName = resolveFileName(fileItem);

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 25000); // 25s timeout server-side

        const resp = await fetch(config.appsScriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'uploadArchiveFile',
            folderId: targetFolderId,
            fileName: cleanFileName,
            fileData: {
              type: fileItem.mimeType || 'application/pdf',
              base64: fileItem.base64Data,
            },
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!resp.ok) {
          throw new Error(`Apps Script HTTP ${resp.status}`);
        }

        const uploadResult = await resp.json();

        if (uploadResult?.success) {
          results.push({
            fieldName: fileItem.fieldName || 'lampiran',
            fileName: cleanFileName,
            fileUrl: uploadResult.fileUrl || uploadResult.url || `https://drive.google.com/drive/folders/${targetFolderId}`,
            fileId: uploadResult.fileId || uploadResult.id,
            mimeType: fileItem.mimeType || 'application/pdf',
            uploaded: true,
          });
        } else {
          failedFiles.push(uploadResult?.error || `Gagal mengunggah ${cleanFileName}`);
          results.push({
            fieldName: fileItem.fieldName || 'lampiran',
            fileName: cleanFileName,
            fileUrl: `https://drive.google.com/drive/folders/${targetFolderId}`,
            mimeType: fileItem.mimeType || 'application/pdf',
            uploaded: false,
            error: uploadResult?.error || 'Apps Script menolak unggahan',
          });
        }
      } catch (uploadErr: any) {
        console.warn(`[upload-drive] Gagal unggah ${cleanFileName}:`, uploadErr?.message);
        failedFiles.push(uploadErr?.message || `Gagal mengunggah ${cleanFileName}`);
        results.push({
          fieldName: fileItem.fieldName || 'lampiran',
          fileName: cleanFileName,
          fileUrl: `https://drive.google.com/drive/folders/${targetFolderId}`,
          mimeType: fileItem.mimeType || 'application/pdf',
          uploaded: false,
          error: uploadErr?.message || 'Koneksi ke Google Drive gagal',
        });
      }
    }

    if (strict && failedFiles.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: failedFiles[0] || 'Gagal mengunggah berkas ke Google Drive.',
          driveFiles: results,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, driveFiles: results });
  } catch (err: any) {
    console.error('[upload-drive] Error:', err);
    return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}
