'use client';

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

function SectionWrapper({
  children,
  altBg = false,
}: {
  children: React.ReactNode;
  altBg?: boolean;
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat bagian halaman"
      className={`${
        altBg ? 'bg-[#EFE7DA] dark:bg-[#162C5B]' : 'bg-[#F5EFE6] dark:bg-[#0F2147]'
      } border-t border-[#0F2147]/10 dark:border-white/[0.08] py-10 sm:py-20`}
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8 lg:px-12">{children}</div>
    </div>
  );
}

export function SambutanSkeleton() {
  return (
    <SectionWrapper>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        <div className="lg:col-span-5">
          <Skeleton className="h-24 lg:h-[420px] w-full rounded-[22px] bg-[#0F2147]/10 dark:bg-white/[0.08]" />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <Skeleton className="h-6 w-48 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
          <Skeleton className="h-10 w-4/5 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
          <Skeleton className="h-4 w-full rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
          <Skeleton className="h-4 w-11/12 rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
          <Skeleton className="h-4 w-3/4 rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-11 w-40 rounded-full bg-[#0F2147]/15 dark:bg-white/[0.09]" />
            <Skeleton className="h-11 w-36 rounded-full bg-[#0F2147]/10 dark:bg-white/[0.06]" />
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export function KenaliKamiSkeleton() {
  return (
    <SectionWrapper>
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2.5">
            <Skeleton className="h-6 w-52 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
            <Skeleton className="h-10 w-56 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
          </div>
          <Skeleton className="h-9 w-40 rounded-full bg-[#0F2147]/10 dark:bg-white/[0.06]" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="rounded-[22px] bg-[#FCF9F4] dark:bg-[#162C5B]/80 border border-[#0F2147]/10 dark:border-white/10 p-2.5 space-y-2.5"
            >
              <Skeleton className="aspect-[3/4] w-full rounded-2xl bg-[#0F2147]/10 dark:bg-white/[0.07]" />
              <Skeleton className="h-3.5 w-3/4 rounded bg-[#0F2147]/10 dark:bg-white/[0.08]" />
              <Skeleton className="h-3 w-1/2 rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function DesaWisataSkeleton() {
  return (
    <SectionWrapper altBg>
      <div className="space-y-6">
        <div className="space-y-2.5">
          <Skeleton className="h-6 w-48 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
          <Skeleton className="h-10 w-72 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Skeleton className="lg:col-span-5 h-[280px] sm:h-[340px] rounded-[24px] bg-[#0F2147]/10 dark:bg-white/[0.07]" />
          <Skeleton className="lg:col-span-7 h-[280px] sm:h-[340px] rounded-[24px] bg-[#0F2147]/10 dark:bg-white/[0.07]" />
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[16/10] rounded-2xl bg-[#0F2147]/10 dark:bg-white/[0.06]" />
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function PbbSearchSkeleton() {
  return (
    <SectionWrapper>
      <div className="rounded-[24px] bg-[#FCF9F4] dark:bg-[#162C5B]/80 border border-[#0F2147]/10 dark:border-white/10 p-6 sm:p-10 space-y-5">
        <Skeleton className="h-6 w-44 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
        <Skeleton className="h-9 w-80 max-w-full rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Skeleton className="h-12 flex-1 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.07]" />
          <Skeleton className="h-12 w-full sm:w-44 rounded-xl bg-[#1E40AF]/20 dark:bg-[#B4D2EA]/25" />
        </div>
      </div>
    </SectionWrapper>
  );
}

export function NewsBentoSkeleton() {
  return (
    <SectionWrapper altBg>
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2.5">
            <Skeleton className="h-6 w-44 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
            <Skeleton className="h-10 w-64 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
          </div>
          <Skeleton className="h-5 w-36 rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Skeleton className="lg:col-span-7 h-[300px] sm:h-[380px] rounded-[24px] bg-[#0F2147]/10 dark:bg-white/[0.07]" />
          <div className="lg:col-span-5 space-y-3.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex gap-3.5 p-3 rounded-2xl bg-[#FCF9F4] dark:bg-white/[0.04] border border-[#0F2147]/10 dark:border-white/10"
              >
                <Skeleton className="h-20 w-24 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.07] shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <Skeleton className="h-3 w-24 rounded bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
                  <Skeleton className="h-4 w-full rounded bg-[#0F2147]/10 dark:bg-white/[0.08]" />
                  <Skeleton className="h-3 w-2/3 rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}

export function UmkmGridSkeleton() {
  return (
    <SectionWrapper>
      <div className="space-y-6">
        <div className="space-y-2.5">
          <Skeleton className="h-6 w-44 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
          <Skeleton className="h-10 w-64 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-[22px] bg-[#FCF9F4] dark:bg-[#162C5B]/80 border border-[#0F2147]/10 dark:border-white/10 overflow-hidden"
            >
              <Skeleton className="aspect-[4/3] w-full bg-[#0F2147]/10 dark:bg-white/[0.07]" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded bg-[#0F2147]/10 dark:bg-white/[0.08]" />
                <Skeleton className="h-3 w-1/2 rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
                <Skeleton className="h-5 w-24 rounded bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20 mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function StatisticsSkeleton() {
  return (
    <SectionWrapper altBg>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <Skeleton className="h-6 w-48 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
            <Skeleton className="h-10 w-64 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
          </div>
          <Skeleton className="h-11 w-48 rounded-full bg-[#0F2147]/10 dark:bg-white/[0.06]" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-[22px] bg-[#FCF9F4] dark:bg-[#0F2147]/75 border border-[#0F2147]/10 dark:border-white/10 p-5 min-h-[150px] sm:min-h-[190px] flex flex-col justify-between"
            >
              <Skeleton className="h-3 w-24 rounded bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-28 rounded bg-[#0F2147]/10 dark:bg-white/[0.09]" />
                <Skeleton className="h-3.5 w-32 rounded bg-[#0F2147]/10 dark:bg-white/[0.07]" />
                <Skeleton className="h-3 w-36 rounded bg-[#0F2147]/10 dark:bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function AgendaSkeleton() {
  return (
    <SectionWrapper>
      <div className="space-y-6">
        <div className="space-y-2.5">
          <Skeleton className="h-6 w-44 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
          <Skeleton className="h-10 w-60 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-[22px] bg-[#FCF9F4] dark:bg-[#162C5B]/80 border border-[#0F2147]/10 dark:border-white/10 p-5 space-y-3"
            >
              <Skeleton className="h-5 w-28 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
              <Skeleton className="h-5 w-5/6 rounded bg-[#0F2147]/10 dark:bg-white/[0.08]" />
              <Skeleton className="h-3.5 w-full rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
              <Skeleton className="h-3.5 w-2/3 rounded bg-[#0F2147]/10 dark:bg-white/[0.05]" />
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function AnnouncementSkeleton() {
  return (
    <SectionWrapper>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-3">
          <Skeleton className="h-6 w-44 rounded-full bg-[#1E40AF]/15 dark:bg-[#B4D2EA]/20" />
          <Skeleton className="h-10 w-64 rounded-xl bg-[#0F2147]/10 dark:bg-white/[0.08]" />
          <Skeleton className="h-4 w-full rounded bg-[#0F2147]/10 dark:bg-white/[0.06]" />
        </div>
        <div className="lg:col-span-8 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-[20px] bg-[#0F2147]/10 dark:bg-white/[0.06]" />
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export function CitizenHubSkeleton() {
  return (
    <SectionWrapper altBg>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Skeleton className="h-56 rounded-[24px] bg-[#0F2147]/10 dark:bg-white/[0.07]" />
        <Skeleton className="h-56 rounded-[24px] bg-[#0F2147]/10 dark:bg-white/[0.07]" />
      </div>
    </SectionWrapper>
  );
}

export function FooterSkeleton() {
  return (
    <div className="bg-[#0F2147] pt-8 pb-10 px-3.5 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1360px] space-y-5">
        <Skeleton className="h-16 w-full rounded-[22px] bg-[#162C5B]/80" />
        <Skeleton className="h-[340px] w-full rounded-[28px] bg-[#1B3468]/80" />
      </div>
    </div>
  );
}
