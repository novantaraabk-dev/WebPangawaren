'use client';

import React, { useEffect, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading3,
  Quote,
  RemoveFormatting,
  Pilcrow,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { containsHtmlTags, plainTextToHtml, sanitizeRichTextHtml } from '@/lib/sanitize-rich-text';

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  minHeightClass?: string;
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = 'Tulis narasi lengkap di sini...',
  className,
  minHeightClass = 'min-h-[180px]',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastEmittedRef = useRef<string>('');

  // Sinkronkan perubahan prop `value` (misal saat membuka item edit berbeda atau reset form)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;

    const normalized = value ? (containsHtmlTags(value) ? value : plainTextToHtml(value)) : '';
    if (normalized !== lastEmittedRef.current && el.innerHTML !== normalized) {
      el.innerHTML = normalized;
      lastEmittedRef.current = normalized;
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const rawHtml = el.innerHTML;
    // Jika kosong hanya berisi <br> atau <p><br></p>
    const textOnly = (el.textContent || '').trim();
    const cleaned = textOnly.length === 0 ? '' : sanitizeRichTextHtml(rawHtml);
    lastEmittedRef.current = cleaned;
    onChange(cleaned);
  };

  const runCommand = (command: string, commandValue?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand(command, false, commandValue);
    } catch {
      // Abaikan jika browser tidak mendukung perintah tertentu
    }
    emitChange();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const htmlData = e.clipboardData.getData('text/html');
    const textData = e.clipboardData.getData('text/plain');
    const safeHtml = htmlData ? sanitizeRichTextHtml(htmlData) : plainTextToHtml(textData);
    try {
      document.execCommand('insertHTML', false, safeHtml);
    } catch {
      document.execCommand('insertText', false, textData);
    }
    emitChange();
  };

  const ToolbarButton = ({
    onClick,
    title,
    children,
  }: {
    onClick: () => void;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      onMouseDown={(e) => {
        // Cegah hilangnya seleksi teks di editor saat tombol toolbar diklik
        e.preventDefault();
        onClick();
      }}
      className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-slate-950 hover:bg-slate-200/80 active:bg-emerald-100 active:text-emerald-800 transition-colors"
    >
      {children}
    </button>
  );

  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-emerald-600/25 focus-within:border-emerald-500 transition-all',
        className
      )}
    >
      {/* Toolbar Redaksi */}
      <div className="flex flex-wrap items-center gap-0.5 p-1.5 sm:p-2 bg-slate-50 border-b border-slate-200">
        <ToolbarButton onClick={() => runCommand('bold')} title="Tebal (Bold)">
          <Bold className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('italic')} title="Miring (Italic)">
          <Italic className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('underline')} title="Garis Bawah (Underline)">
          <Underline className="h-3.5 w-3.5" />
        </ToolbarButton>

        <span className="h-5 w-px bg-slate-200 mx-1" aria-hidden="true" />

        <ToolbarButton onClick={() => runCommand('formatBlock', '<h3>')} title="Subjudul">
          <Heading3 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('formatBlock', '<p>')} title="Paragraf Normal">
          <Pilcrow className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('formatBlock', '<blockquote>')} title="Kutipan">
          <Quote className="h-3.5 w-3.5" />
        </ToolbarButton>

        <span className="h-5 w-px bg-slate-200 mx-1" aria-hidden="true" />

        <ToolbarButton onClick={() => runCommand('insertUnorderedList')} title="Daftar Poin (Dot / Bullet)">
          <List className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('insertOrderedList')} title="Daftar Bernomor (1, 2, 3)">
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolbarButton>

        <span className="h-5 w-px bg-slate-200 mx-1" aria-hidden="true" />

        <ToolbarButton onClick={() => runCommand('justifyLeft')} title="Rata Kiri">
          <AlignLeft className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('justifyCenter')} title="Rata Tengah">
          <AlignCenter className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('justifyRight')} title="Rata Kanan">
          <AlignRight className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => runCommand('justifyFull')} title="Rata Kiri-Kanan (Justify)">
          <AlignJustify className="h-3.5 w-3.5" />
        </ToolbarButton>

        <span className="h-5 w-px bg-slate-200 mx-1" aria-hidden="true" />

        <ToolbarButton onClick={() => runCommand('removeFormat')} title="Hapus Format Teks">
          <RemoveFormatting className="h-3.5 w-3.5" />
        </ToolbarButton>
      </div>

      {/* Area Ketik WYSIWYG */}
      <div className="relative">
        <div
          id={id}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          onPaste={handlePaste}
          data-placeholder={placeholder}
          className={cn(
            minHeightClass,
            'w-full p-3 sm:p-4 text-xs sm:text-sm text-slate-800 leading-relaxed text-justify focus:outline-none',
            'empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:pointer-events-none',
            '[&_p]:mb-2.5 [&_p:last-child]:mb-0',
            '[&_h3]:text-sm sm:[&_h3]:text-base [&_h3]:font-extrabold [&_h3]:text-slate-900 [&_h3]:mt-3 [&_h3]:mb-1.5',
            '[&_h4]:text-xs sm:[&_h4]:text-sm [&_h4]:font-bold [&_h4]:text-slate-900 [&_h4]:mt-2.5 [&_h4]:mb-1',
            '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ul]:space-y-1',
            '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_ol]:space-y-1',
            '[&_li]:leading-relaxed',
            '[&_blockquote]:border-l-4 [&_blockquote]:border-emerald-600 [&_blockquote]:pl-3 [&_blockquote]:py-1 [&_blockquote]:my-2 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:bg-slate-50 [&_blockquote]:rounded-r-lg',
            '[&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic [&_u]:underline'
          )}
        />
      </div>

      <div className="px-3 py-1.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
        <span>Mendukung Bold, Miring, Garis Bawah, Subjudul, Poin Dot/Angka, Kutipan &amp; Perataan</span>
        <span className="hidden sm:inline">Default: Rata Kiri-Kanan</span>
      </div>
    </div>
  );
}
