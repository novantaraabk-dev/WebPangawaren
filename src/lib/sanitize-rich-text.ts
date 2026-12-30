/**
 * Utilitas sanitasi & pemformatan narasi rich-text (HTML terbatas) yang aman dari XSS.
 * Mendukung teks polos lama (otomatis dikonversi menjadi paragraf) maupun HTML dari RichTextEditor.
 */

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'h3',
  'h4',
  'blockquote',
  'div',
  'span',
]);

const ALLOWED_ALIGN = new Set(['left', 'center', 'right', 'justify']);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Mengecek apakah string sudah berisi tag HTML yang umum dipakai editor.
 */
export function containsHtmlTags(value: string): boolean {
  return /<(p|div|br|strong|b|em|i|u|ul|ol|li|h3|h4|blockquote|span)\b[^>]*>/i.test(value);
}

/**
 * Mengonversi teks polos (plain text dengan baris baru) menjadi paragraf HTML.
 */
export function plainTextToHtml(text: string): string {
  const trimmed = (text || '').trim();
  if (!trimmed) return '';
  return trimmed
    .split(/\n{2,}/)
    .map((paragraph) => {
      const escaped = escapeHtml(paragraph.trim()).replace(/\n/g, '<br />');
      return `<p>${escaped}</p>`;
    })
    .join('');
}

/**
 * Membersihkan HTML secara ketat di sisi browser (DOMParser) maupun fallback regex di SSR.
 * Hanya mengizinkan tag format redaksi aman dan properti `text-align`.
 */
export function sanitizeRichTextHtml(raw: string): string {
  if (!raw || !raw.trim()) return '';

  const htmlInput = containsHtmlTags(raw) ? raw : plainTextToHtml(raw);

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    // Fallback aman untuk SSR: buang script/style/iframe & event handler
    return htmlInput
      .replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, '');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlInput, 'text/html');

  const cleanNode = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || '');
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    // Hapus total tag berbahaya beserta isinya
    if (['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'svg'].includes(tag)) {
      return null;
    }

    // Jika tag tidak diizinkan, unwrap anak-anaknya
    if (!ALLOWED_TAGS.has(tag)) {
      const fragment = document.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const cleanedChild = cleanNode(child);
        if (cleanedChild) fragment.appendChild(cleanedChild);
      });
      return fragment;
    }

    const cleanEl = document.createElement(tag);

    // Hanya pertahankan text-align yang valid
    const rawAlign = (el.style?.textAlign || el.getAttribute('align') || '').toLowerCase().trim();
    if (ALLOWED_ALIGN.has(rawAlign)) {
      cleanEl.style.textAlign = rawAlign;
    }

    el.childNodes.forEach((child) => {
      const cleanedChild = cleanNode(child);
      if (cleanedChild) cleanEl.appendChild(cleanedChild);
    });

    return cleanEl;
  };

  const container = document.createElement('div');
  doc.body.childNodes.forEach((child) => {
    const cleaned = cleanNode(child);
    if (cleaned) container.appendChild(cleaned);
  });

  return container.innerHTML;
}

/**
 * Mengambil teks polos bersih dari HTML untuk ringkasan kartu (excerpt) & validasi form.
 */
export function stripHtmlToPlainText(raw: string): string {
  if (!raw) return '';
  if (!containsHtmlTags(raw)) return raw.replace(/\s+/g, ' ').trim();

  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}
