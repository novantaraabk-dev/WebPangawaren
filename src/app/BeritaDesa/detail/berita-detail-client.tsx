'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import {
  SubpageAtmosphericBackdrop,
  SUBPAGE_GLASS_CARD_CLASS,
} from '@/components/shared/SubpageAtmosphericBackdrop';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Share2, Play } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { News } from '@/lib/types';
import { getVideoEmbedUrl, getVideoPlatform } from '@/lib/video-utils';
import { Skeleton } from '@/components/ui/skeleton';
import { NewsImageGrid } from '@/components/news-image-grid';
import { cn } from '@/lib/utils';
import { sanitizeRichTextHtml, stripHtmlToPlainText } from '@/lib/sanitize-rich-text';
import {
  BERITA_CONFIG_DOC,
  BeritaDesaPageConfig,
  mergeBeritaConfig,
} from '@/lib/berita-desa-config';

export function BeritaDetailClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const rawId = params?.id as string;
  const queryId = searchParams?.get('id');

  let id = '';
  if (queryId) {
    id = decodeURIComponent(queryId).trim();
  } else if (rawId && rawId !== 'preview') {
    id = decodeURIComponent(rawId).trim();
  } else if (typeof window !== 'undefined') {
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const lastPart = pathParts[pathParts.length - 1];
    if (lastPart && lastPart !== 'BeritaDesa' && lastPart !== 'detail' && lastPart !== 'preview') {
      id = decodeURIComponent(lastPart).trim();
    }
  }

  const router = useRouter();
  const firestore = useFirestore();

  const newsRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'news', id);
  }, [firestore, id]);

  const { data: news, isLoading } = useDoc<News>(newsRef, {
    realtime: true,
    suppressGlobalError: true,
  });

  const configRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, BERITA_CONFIG_DOC.collection, BERITA_CONFIG_DOC.id);
  }, [firestore]);
  const { data: storedConfig } = useDoc<Partial<BeritaDesaPageConfig>>(configRef, {
    realtime: true,
    suppressGlobalError: true,
  });
  const pageConfig = useMemo(() => mergeBeritaConfig(storedConfig), [storedConfig]);
  const sanitizedContentHtml = useMemo(
    () => (news?.content ? sanitizeRichTextHtml(news.content) : ''),
    [news?.content]
  );
  const hasNarrativeContent = useMemo(
    () => Boolean(stripHtmlToPlainText(news?.content || '')),
    [news?.content]
  );

  const isVideoNews = news?.mediaType === 'video' || Boolean(news?.videoUrl);
  const videoEmbedUrl = getVideoEmbedUrl(news?.videoUrl || undefined);
  const videoPlatform = getVideoPlatform(news?.videoUrl || undefined);

  if (isLoading) {
    return (
      <div className="valen-subpage min-h-screen bg-[#F5EFE6] flex items-center justify-center p-6">
        <div className="rounded-[28px] bg-[#FCF9F4] border border-[#0F2147]/12 p-8 max-w-3xl w-full space-y-6 shadow-lg">
          <Skeleton className="h-8 w-1/3 rounded-full bg-[#EFE7DA]" />
          <Skeleton className="h-16 w-full rounded-2xl bg-[#EFE7DA]" />
          <Skeleton className="h-72 w-full rounded-3xl bg-[#EFE7DA]" />
          <Skeleton className="h-32 w-full rounded-2xl bg-[#EFE7DA]" />
        </div>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="valen-subpage min-h-screen bg-[#F5EFE6] flex items-center justify-center p-6">
        <div className="rounded-[28px] bg-[#FCF9F4] border border-[#0F2147]/12 p-10 text-center max-w-md w-full space-y-4 shadow-lg">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#E4EFF8] border border-[#1E40AF]/25 flex items-center justify-center text-[#1E40AF] font-bold text-xl">
            !
          </div>
          <h2 className="text-xl font-bold text-[#0F2147]">Berita Tidak Ditemukan</h2>
          <p className="text-xs font-medium text-[#3B5075]">Artikel yang Anda cari mungkin telah dipindahkan atau dihapus.</p>
          <Button
            onClick={() => router.push('/BeritaDesa')}
            className="bg-[#1E40AF] hover:bg-[#0F2147] text-[#F6EFE4] px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full"
          >
            Kembali ke Kabar Desa
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="valen-subpage landing-valen relative flex flex-col min-h-screen bg-[#F5EFE6] dark:bg-[#0F2147] text-[#0F2147] dark:text-[#F5EFE6] overflow-x-clip font-sans">
      <SubpageAtmosphericBackdrop image="/images/layanan/card_kabar_desa.webp" />
      <Header />

      <main className="relative z-10 flex-1 pt-28 sm:pt-32 pb-20">
        <div className="container mx-auto px-3 sm:px-6 lg:px-8 max-w-4xl py-4 sm:py-8">

          {/* Navigation Back */}
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => router.push('/BeritaDesa')}
              className="neu-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-stone-700 hover:text-emerald-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-emerald-700" />
              <span>Kembali ke Kabar Desa</span>
            </button>
            <span className="neu-pill text-[10px] uppercase tracking-wider font-extrabold text-stone-600">
              Arsip Digital
            </span>
          </div>

          <article className="neu-card-elevated rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 md:p-12 border border-white/60">

            {/* HEADER BERITA */}
            <div className="text-center space-y-4 mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 neu-pill text-[11px] font-bold tracking-wider text-emerald-800 uppercase px-4 py-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>{pageConfig.detailBadgeText}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 leading-tight sm:leading-[1.1] tracking-tight uppercase break-words font-condensed">
                {news.title}
              </h1>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <div className="neu-inset px-4 py-1.5 rounded-full inline-flex items-center gap-2 text-xs font-bold">
                  <span className="text-slate-800">{news.author || 'Pemerintah Desa'}</span>
                  <span className="text-stone-400">•</span>
                  <span className="text-emerald-800 font-extrabold">Tim Redaksi</span>
                </div>
                <div className="neu-inset px-3 py-1.5 rounded-full text-stone-600 text-[11px] font-semibold tracking-wider">
                  {news.date}
                </div>
              </div>

              {news.subtitle && (
                <div className="neu-inset rounded-2xl p-4 sm:p-5 max-w-2xl mx-auto">
                  <p className="text-sm sm:text-base text-stone-700 italic leading-relaxed">
                    "{news.subtitle}"
                  </p>
                </div>
              )}
            </div>

            {/* MEDIA BERITA */}
            {isVideoNews ? (
              <div className="mb-8 sm:mb-10 space-y-4">
                <div className="neu-inset p-2.5 sm:p-3 rounded-[24px] overflow-hidden bg-[#070b10]">
                  {videoEmbedUrl ? (
                    <div className="relative overflow-hidden rounded-[18px] bg-black">
                      <iframe
                        src={videoEmbedUrl}
                        title={news.title}
                        className="aspect-[16/9] w-full min-h-[190px] sm:min-h-[340px] border-none"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="flex h-full min-h-[220px] sm:min-h-[360px] items-center justify-center bg-[#070b10] text-white rounded-[18px]">
                      <div className="text-center p-4">
                        <Play className="mx-auto h-8 w-8 sm:h-10 sm:w-10 text-emerald-400" />
                        <p className="mt-3 text-sm sm:text-base font-semibold">Tautan video belum valid atau tidak dikenali.</p>
                      </div>
                    </div>
                  )}
                </div>
                {videoPlatform && (
                  <div className="neu-pill inline-flex items-center gap-2 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <span className="inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                    Platform: {videoPlatform === 'youtube' ? 'YouTube' : videoPlatform === 'tiktok' ? 'TikTok' : videoPlatform === 'instagram' ? 'Instagram' : 'Video'}
                  </div>
                )}
              </div>
            ) : (
              <figure className="mb-8 sm:mb-10 space-y-3">
                <div className="neu-inset p-2 sm:p-3 rounded-[24px] overflow-hidden">
                  <div className="rounded-[18px] overflow-hidden">
                    <NewsImageGrid
                      imageUrls={news.imageUrls}
                      imageUrl={news.imageUrl}
                      title={news.title}
                      interactive={true}
                    />
                  </div>
                </div>
                <figcaption className="text-center text-[11px] text-stone-500 font-bold uppercase tracking-wider px-4">
                  {pageConfig.detailPhotoCaption}
                </figcaption>
              </figure>
            )}

            {hasNarrativeContent && (
              <div className="max-w-none space-y-4">
                <div className="inline-flex items-center gap-2">
                  <span className="neu-pill text-xs font-black text-emerald-800 uppercase px-3 py-1">
                    Pangawaren —
                  </span>
                </div>
                <div
                  className={cn(
                    'text-sm sm:text-base md:text-lg leading-relaxed text-justify font-sans break-words text-stone-800',
                    '[&_p]:mb-4 [&_p:last-child]:mb-0',
                    '[&_h3]:text-base sm:[&_h3]:text-xl [&_h3]:font-condensed [&_h3]:font-black [&_h3]:uppercase [&_h3]:tracking-tight [&_h3]:text-slate-900 [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-left',
                    '[&_h4]:text-sm sm:[&_h4]:text-lg [&_h4]:font-bold [&_h4]:text-slate-900 [&_h4]:mt-4 [&_h4]:mb-1.5 [&_h4]:text-left',
                    '[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ul]:space-y-1.5',
                    '[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_ol]:space-y-1.5',
                    '[&_li]:leading-relaxed [&_li]:text-justify',
                    '[&_blockquote]:border-l-4 [&_blockquote]:border-emerald-700 [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:my-4 [&_blockquote]:italic [&_blockquote]:text-stone-700 [&_blockquote]:bg-black/[0.03] [&_blockquote]:rounded-r-xl',
                    '[&_strong]:font-bold [&_strong]:text-slate-950 [&_b]:font-bold [&_b]:text-slate-950',
                    '[&_em]:italic [&_i]:italic [&_u]:underline'
                  )}
                  dangerouslySetInnerHTML={{ __html: sanitizedContentHtml }}
                />
              </div>
            )}

            {/* FOOTER ARTIKEL */}
            <footer className="mt-10 sm:mt-14 pt-6 border-t border-stone-300/80 flex flex-wrap gap-4 items-center justify-between">
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: news.title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Tautan berita berhasil disalin!');
                  }
                }}
                className="neu-btn px-5 py-2.5 rounded-full inline-flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-slate-800 hover:text-emerald-800 transition-colors"
              >
                <Share2 className="h-4 w-4 text-emerald-700" />
                <span>Bagikan Berita</span>
              </button>
              <div className="neu-pill px-4 py-1.5 text-xs font-bold text-stone-600 uppercase tracking-widest">
                {pageConfig.detailFooterBadge}
              </div>
            </footer>

          </article>
        </div>
      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
