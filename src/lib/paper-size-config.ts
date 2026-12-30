export type PaperSizeMode = 'A4' | 'F4';
export type PaperOrientation = 'Potrait' | 'Landscape';

export interface PaperDimensions {
  mode: PaperSizeMode;
  label: string;
  shortLabel: string;
  widthMm: number;
  heightMm: number;
  maxPrintHeightPortraitMm: number;
  maxPrintHeightLandscapeMm: number;
  defaultMarginCm: {
    atas: number;
    bawah: number;
    kiri: number;
    kanan: number;
  };
}

export const PAPER_SIZE_CONFIGS: Record<PaperSizeMode, PaperDimensions> = {
  A4: {
    mode: 'A4',
    label: 'A4 (210 × 297 mm)',
    shortLabel: 'A4',
    widthMm: 210,
    heightMm: 297,
    maxPrintHeightPortraitMm: 287,
    maxPrintHeightLandscapeMm: 200,
    defaultMarginCm: {
      atas: 1.2,
      bawah: 1.2,
      kiri: 1.8,
      kanan: 1.8,
    },
  },
  F4: {
    mode: 'F4',
    label: 'F4 / Folio (215 × 330 mm)',
    shortLabel: 'F4',
    widthMm: 215,
    heightMm: 330,
    maxPrintHeightPortraitMm: 320,
    maxPrintHeightLandscapeMm: 205,
    defaultMarginCm: {
      atas: 1.5,
      bawah: 1.5,
      kiri: 2.0,
      kanan: 2.0,
    },
  },
};

export const PREFERRED_PAPER_STORAGE_KEY = 'opensid_preferred_paper_size_v1';

export function normalizePaperSize(raw?: string | null): PaperSizeMode {
  const s = (raw || '').toUpperCase().trim();
  if (s === 'F4' || s === 'FOLIO' || s === 'LEGAL') return 'F4';
  return 'A4';
}

export function getStoredPaperSizePreference(): PaperSizeMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(PREFERRED_PAPER_STORAGE_KEY);
    if (val === 'A4' || val === 'F4') return val;
  } catch {
    // ignore
  }
  return null;
}

export function setStoredPaperSizePreference(mode: PaperSizeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERRED_PAPER_STORAGE_KEY, mode);
  } catch {
    // ignore
  }
}

export function getSheetDimensionsCss(
  paperSize: PaperSizeMode,
  orientasi: PaperOrientation = 'Potrait',
): { width: string; minHeight: string } {
  const cfg = PAPER_SIZE_CONFIGS[paperSize];
  if (orientasi === 'Landscape') {
    return {
      width: `${cfg.heightMm}mm`,
      minHeight: `${cfg.widthMm}mm`,
    };
  }
  return {
    width: `${cfg.widthMm}mm`,
    minHeight: `${cfg.heightMm}mm`,
  };
}

export function buildOpenSidPrintCss(options: {
  paperSize: PaperSizeMode;
  orientasi: PaperOrientation;
}): string {
  const cfg = PAPER_SIZE_CONFIGS[options.paperSize];
  const isLandscape = options.orientasi === 'Landscape';
  const pageSizeRule = isLandscape
    ? `${cfg.heightMm}mm ${cfg.widthMm}mm`
    : `${cfg.widthMm}mm ${cfg.heightMm}mm`;
  const maxHeightMm = isLandscape
    ? cfg.maxPrintHeightLandscapeMm
    : cfg.maxPrintHeightPortraitMm;

  return `
    .opensid-sheet-page,
    .opensid-sheet-page *,
    .opensid-sheet-page p,
    .opensid-sheet-page table,
    .opensid-sheet-page td,
    .opensid-sheet-page th,
    .opensid-sheet-page div,
    .opensid-sheet-page span,
    .opensid-sheet-page h1,
    .opensid-sheet-page h2,
    .opensid-sheet-page h3,
    .opensid-sheet-page h4 {
      font-family: Arial, Helvetica, sans-serif !important;
    }

    /* Penyesuaian proporsi elegan untuk mode F4 (215 x 330 mm) agar isi seimbang tanpa ruang kosong berlebih */
    .opensid-sheet-page.sheet-folio[data-sheet-kind="pengantar"] {
      line-height: 1.48;
    }
    .opensid-sheet-page.sheet-folio[data-sheet-kind="pengantar"] p {
      margin-bottom: 10px;
    }
    .opensid-sheet-page.sheet-folio[data-sheet-kind="lampiran"] {
      line-height: 1.24;
    }

    @media print {
      html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        overflow: visible !important;
      }

      @page {
        size: ${pageSizeRule};
        margin: 0 !important;
      }

      .opensid-sheet-page {
        box-sizing: border-box !important;
        width: 100% !important;
        max-width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: ${maxHeightMm}mm !important;
        margin: 0 !important;
        margin-bottom: 0 !important;
        box-shadow: none !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
        page-break-after: page !important;
        break-after: page !important;
        overflow: hidden !important;
      }

      .opensid-sheet-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }
    }
  `;
}
