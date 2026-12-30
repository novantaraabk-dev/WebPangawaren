
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { BackgroundPattern } from '@/components/landing/BackgroundPattern';
import { Header } from '@/components/landing/Header';
import { Footer } from '@/components/landing/Footer';
import { ValenPageMotion, ValenSubpageHero } from '@/components/landing/ValenPageShell';
import { UserCircle2, ShieldCheck, Landmark, ShieldAlert, HeartHandshake } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type Official = {
  id: string;
  name: string;
  position: string;
  imageUrl?: string;
  category: 'perangkat' | 'bpd' | 'rtrw' | 'linmas' | 'posyandu';
};

export default function KenaliKamiPage() {
  const firestore = useFirestore();

  const officialsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'officials'), orderBy('name', 'asc'));
  }, [firestore]);

  const { data: officials, isLoading } = useCollection<Official>(officialsQuery);

  const processedData = useMemo(() => {
    if (!officials) return { perangkat: [], bpd: [], rtrwGroups: [], linmas: [], posyandu: [] };

    const getPerangkatRank = (pos: string) => {
      const p = pos.toLowerCase();
      if (p.includes('staf') || p.includes('staff')) return 5;
      if (p.includes('kepala desa') || p.includes('kades')) return 1;
      if (p.includes('sekretaris') || p.includes('sekdes')) return 2;
      if (p.includes('kasi') || p.includes('kaur')) return 3;
      if (p.includes('kadus') || p.includes('kepala dusun')) return 4;
      return 6;
    };

    const perangkat = officials
      .filter(o => o.category === 'perangkat')
      .sort((a, b) => getPerangkatRank(a.position) - getPerangkatRank(b.position));

    const bpd = officials
      .filter(o => o.category === 'bpd')
      .sort((a, b) => {
        if (a.position.toLowerCase().includes('ketua') && !b.position.toLowerCase().includes('ketua')) return -1;
        if (!a.position.toLowerCase().includes('ketua') && b.position.toLowerCase().includes('ketua')) return 1;
        return a.name.localeCompare(b.name);
      });

    const linmas = officials
      .filter(o => o.category === 'linmas')
      .sort((a, b) => {
        const getLinmasRank = (pos: string) => {
          const p = pos.toLowerCase();
          if (p.includes('danton') || p.includes('komandan pleton') || p.includes('kepala satgas')) return 1;
          if (p.includes('danru') || p.includes('komandan regu')) return 2;
          return 3;
        };
        const rankDiff = getLinmasRank(a.position) - getLinmasRank(b.position);
        if (rankDiff !== 0) return rankDiff;
        return a.name.localeCompare(b.name);
      });

    const posyandu = officials
      .filter(o => o.category === 'posyandu')
      .sort((a, b) => {
        const getPosyanduRank = (pos: string) => {
          const p = pos.toLowerCase();
          if (p.includes('ketua') || p.includes('koordinator')) return 1;
          if (p.includes('sekretaris')) return 2;
          if (p.includes('bendahara')) return 3;
          return 4;
        };
        const rankDiff = getPosyanduRank(a.position) - getPosyanduRank(b.position);
        if (rankDiff !== 0) return rankDiff;
        return a.name.localeCompare(b.name);
      });

    const rtrwRaw = officials.filter(o => o.category === 'rtrw');
    const rwGroups: Record<string, Official[]> = {};

    rtrwRaw.forEach(item => {
      const rwMatch = item.position.match(/RW\s?(\d+)/i);
      const rwNum = rwMatch ? rwMatch[1].padStart(2, '0') : '99';
      if (!rwGroups[rwNum]) rwGroups[rwNum] = [];
      rwGroups[rwNum].push(item);
    });

    const sortedRwKeys = Object.keys(rwGroups).sort();
    const rtrwGroups = sortedRwKeys.map(key => {
      return {
        rwLabel: `Wilayah RW ${key}`,
        members: rwGroups[key].sort((a, b) => {
          if (a.position.toLowerCase().includes('ketua rw') && !b.position.toLowerCase().includes('ketua rw')) return -1;
          if (!a.position.toLowerCase().includes('ketua rw') && b.position.toLowerCase().includes('ketua rw')) return 1;
          const rtA = a.position.match(/RT\s?(\d+)/i)?.[1] || '0';
          const rtB = b.position.match(/RT\s?(\d+)/i)?.[1] || '0';
          return parseInt(rtA) - parseInt(rtB);
        })
      };
    });

    return { perangkat, bpd, rtrwGroups, linmas, posyandu };
  }, [officials]);

  const categories = [
    { id: 'perangkat', label: 'Perangkat Desa', icon: UserCircle2 },
    { id: 'bpd', label: 'BPD Desa', icon: ShieldCheck },
    { id: 'rtrw', label: 'Ketua RT / RW', icon: Landmark },
    { id: 'posyandu', label: 'Kader Posyandu', icon: HeartHandshake },
    { id: 'linmas', label: 'Satuan Linmas', icon: ShieldAlert },
  ];

  return (
    <div className="valen-subpage relative flex flex-col min-h-screen bg-[#F5EFE6] text-[#0F2147] overflow-x-clip w-full font-sans">
      <BackgroundPattern />
      <Header />

      <main className="relative z-10 container mx-auto px-4 pt-24 sm:pt-32 pb-16 sm:pb-20 max-w-[1360px]">
        <ValenPageMotion>
          <ValenSubpageHero
            eyebrow="STRUKTUR ORGANISASI PEMERINTAHAN"
            title="Pemerintahan Desa Pangawaren"
            subtitle="Mengenal Perangkat Desa, BPD, Ketua RT/RW, Kader Posyandu, dan Satuan Linmas Desa Pangawaren."
          />

        <Tabs defaultValue="perangkat" className="w-full space-y-5 sm:space-y-10">
          <div className="flex justify-start sm:justify-center mb-5 sm:mb-10 w-full overflow-x-auto no-scrollbar pb-1">
            <TabsList className="bg-[#E4EFF8] p-1.5 rounded-2xl sm:rounded-full h-auto inline-flex sm:flex sm:flex-wrap justify-center border border-[#0F2147]/12 gap-1 sm:gap-1.5 min-w-max sm:min-w-0">
              {categories.map((cat) => (
                <TabsTrigger
                  key={cat.id}
                  value={cat.id}
                  className="rounded-xl sm:rounded-full px-3 sm:px-5 py-2 sm:py-2.5 font-mono font-bold uppercase text-[10px] sm:text-xs tracking-wider text-[#3B5075] data-[state=active]:bg-[#0F2147] data-[state=active]:text-[#F6EFE4] data-[state=active]:shadow-md transition-all flex items-center justify-center gap-1.5 shrink-0"
                >
                  <cat.icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{cat.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="perangkat">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl sm:rounded-[2.5rem]" />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {processedData.perangkat.map(official => (
                  <OfficialCard key={official.id} official={official} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bpd">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl sm:rounded-[2.5rem]" />)}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-4 gap-2 min-[380px]:gap-2.5 sm:gap-6 lg:gap-8">
                {processedData.bpd.map(official => (
                  <OfficialCard key={official.id} official={official} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rtrw">
            {isLoading ? (
              <div className="space-y-6 sm:space-y-12">
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 sm:h-64 w-full rounded-2xl sm:rounded-3xl" />)}
              </div>
            ) : (
              <div className="space-y-8 sm:space-y-20">
                {processedData.rtrwGroups.map((group, i) => (
                  <div key={i} className="space-y-4 sm:space-y-8">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="h-px flex-1 bg-stone-200" />
                      <h3 className="font-bold text-[9px] min-[380px]:text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.4em] text-slate-500 bg-white px-4 sm:px-6 py-1 sm:py-2 rounded-full border border-stone-200">
                        {group.rwLabel}
                      </h3>
                      <div className="h-px flex-1 bg-stone-200" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6">
                      {group.members.map(official => (
                        <OfficialCard key={official.id} official={official} isSmall />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="posyandu">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl sm:rounded-[2.5rem]" />)}
              </div>
            ) : processedData.posyandu.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {processedData.posyandu.map(official => (
                  <OfficialCard key={official.id} official={official} />
                ))}
              </div>
            ) : (
              <div className="p-8 sm:p-12 text-center bg-white rounded-2xl sm:rounded-3xl border border-dashed border-stone-200">
                <HeartHandshake className="h-8 w-8 sm:h-12 sm:w-12 text-slate-300 mx-auto mb-2 sm:mb-3" />
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Data Kader Posyandu belum ditambahkan.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="linmas">
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-2xl sm:rounded-[2.5rem]" />)}
              </div>
            ) : processedData.linmas.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
                {processedData.linmas.map(official => (
                  <OfficialCard key={official.id} official={official} />
                ))}
              </div>
            ) : (
              <div className="p-8 sm:p-12 text-center bg-white rounded-2xl sm:rounded-3xl border border-dashed border-stone-200">
                <ShieldAlert className="h-8 w-8 sm:h-12 sm:w-12 text-slate-300 mx-auto mb-2 sm:mb-3" />
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Data Satuan Linmas belum ditambahkan.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
        </ValenPageMotion>
      </main>

      <Footer />
    </div>
  );
}

function OfficialCard({ official, isSmall = false }: { official: Official, isSmall?: boolean }) {
  return (
    <div className="group bg-[#FCF9F4] rounded-xl sm:rounded-2xl md:rounded-[2rem] border border-[#0F2147]/12 shadow-xs sm:shadow-sm hover:shadow-xl hover:border-[#1E40AF]/40 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between">
      <div className="relative aspect-[3/4] w-full bg-[#EFE7DA] overflow-hidden">
        {official.imageUrl ? (
          <img
            src={official.imageUrl}
            alt={official.name}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#0F2147]">
            <UserCircle2 className="h-8 w-8 sm:h-16 sm:w-16 text-[#DFC9A8]/60" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2147]/70 via-transparent to-transparent opacity-40 sm:opacity-60" />
      </div>
      <div className="p-2 sm:p-5 space-y-1 sm:space-y-1.5 relative">
        <div className="w-5 h-0.5 sm:w-10 sm:h-1 bg-[#1E40AF] rounded-full mb-1 sm:mb-2.5 group-hover:w-full transition-all duration-300" />
        <h3 className="text-[10px] min-[380px]:text-[10.5px] sm:text-base font-bold text-[#0F2147] uppercase leading-tight font-sans line-clamp-2">
          {official.name}
        </h3>
        <p className="text-[7.5px] min-[380px]:text-[8px] sm:text-[10px] font-bold text-[#1E40AF] uppercase tracking-tight sm:tracking-widest font-sans italic line-clamp-2">
          {official.position}
        </p>
      </div>
    </div>
  );
}
