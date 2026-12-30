'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  ArrowRight,
  Compass,
  FileText,
  Newspaper,
  Megaphone,
  Store,
  HelpCircle,
  FolderDown,
  FileSearch,
  CornerDownLeft,
  Loader2,
} from 'lucide-react';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import {
  DEFAULT_FAQ_BANTUAN_CONFIG,
  DEFAULT_PPID_CONFIG,
  DEFAULT_UNDUHAN_CONFIG,
  FAQ_CONFIG_DOC_ID,
  FaqBantuanConfig,
  PORTAL_SETTINGS_COLLECTION,
  PPID_CONFIG_DOC_ID,
  PpidConfig,
  UNDUHAN_CONFIG_DOC_ID,
  UnduhanConfig,
} from '@/lib/portal-modules-config';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: 'Menu' | 'Surat' | 'Warta' | 'Pengumuman' | 'UMKM' | 'PPID' | 'Unduhan' | 'FAQ';
  href: string;
  keywords: string;
  external?: boolean;
}

const STATIC_MENU_ENTRIES: SearchEntry[] = [
  { id: 'm-home', title: 'Beranda Desa Pangawaren', subtitle: 'Halaman utama portal resmi desa', category: 'Menu', href: '/', keywords: 'beranda home utama pangawaren' },
  { id: 'm-surat', title: 'Layanan Surat Mandiri', subtitle: 'Ajukan surat online & cek status tiket', category: 'Menu', href: '/layanan-surat/', keywords: 'surat online sktm domisili sku nikah kelahiran kematian pindah cek tiket' },
  { id: 'm-pbb', title: 'Cek Pajak PBB-P2', subtitle: 'Cek tagihan SPPT berdasarkan NOP atau nama wajib pajak', category: 'Menu', href: '/cek-pbb/', keywords: 'pbb pajak bumi bangunan sppt nop tagihan' },
  { id: 'm-ppid', title: 'PPID & Keterbukaan Informasi Publik', subtitle: 'Daftar informasi berkala, serta-merta & permohonan informasi', category: 'Menu', href: '/ppid/', keywords: 'ppid kip informasi publik transparansi apbdes rkpdes perdes' },
  { id: 'm-unduhan', title: 'Pusat Unduhan Dokumen', subtitle: 'Download formulir surat, peraturan desa & dokumen resmi', category: 'Menu', href: '/unduhan/', keywords: 'unduhan download formulir pdf peraturan perdes dokumen' },
  { id: 'm-bantuan', title: 'Pusat Bantuan & FAQ', subtitle: 'Pertanyaan umum seputar layanan surat, PBB, dan jadwal kantor', category: 'Menu', href: '/bantuan/', keywords: 'faq bantuan tanya jawab syarat jam kerja layanan' },
  { id: 'm-pengaduan', title: 'Pengaduan & Aspirasi Warga', subtitle: 'Kirim laporan warga dan lacak status tindak lanjut', category: 'Menu', href: '/pengaduan/', keywords: 'pengaduan aspirasi lapor keluhan saran tiket' },
  { id: 'm-pengumuman', title: 'Pengumuman & Maklumat', subtitle: 'Informasi resmi dan edaran Pemerintah Desa Pangawaren', category: 'Menu', href: '/pengumuman/', keywords: 'pengumuman maklumat edaran jadwal posyandu bansos' },
  { id: 'm-nomor', title: 'Nomor Penting & Kontak Siaga', subtitle: 'Telepon & WhatsApp darurat, ambulans, babinsa, bhabinkamtibmas', category: 'Menu', href: '/nomor-penting/', keywords: 'nomor penting darurat telepon whatsapp ambulans puskesmas polsek damkar' },
  { id: 'm-profil', title: 'Profil Desa Pangawaren', subtitle: 'Visi misi, sejarah, peta batas, jalan desa & galeri media', category: 'Menu', href: '/profil-desa/', keywords: 'profil desa visi misi sejarah batas wilayah peta jalan dusun' },
  { id: 'm-statistik', title: 'Statistik & Demografi Desa', subtitle: 'Data kependudukan, pendidikan, kesehatan, SDGs & indeks desa', category: 'Menu', href: '/statistik/', keywords: 'statistik bps penduduk demografi sdgs indeks desa pendidikan kesehatan' },
  { id: 'm-pelayanan', title: 'Standar Pelayanan Desa', subtitle: 'Maklumat, SOP, jadwal pelayanan & agenda kegiatan desa', category: 'Menu', href: '/pelayanan-desa/', keywords: 'pelayanan sop maklumat agenda jadwal kantor desa' },
  { id: 'm-tatakelola', title: 'Tata Kelola & APBDes', subtitle: 'Transparansi anggaran APBDes, struktur SOTK, pembangunan & aset', category: 'Menu', href: '/tata-kelola-desa/', keywords: 'tata kelola apbdes anggaran sotk perangkat desa kades sekdes pembangunan' },
  { id: 'm-antikorupsi', title: 'Desa Anti Korupsi', subtitle: 'Indikator integritas dan pelaporan tata kelola bersih', category: 'Menu', href: '/desa-anti-korupsi/', keywords: 'anti korupsi integritas kpk transparansi' },
  { id: 'm-pemilu', title: 'Portal Pemilu, Pilkada & Pilkades', subtitle: 'Data DPT, sebaran TPS, calon, dan rekapitulasi suara', category: 'Menu', href: '/pemilu-pilkada/', keywords: 'pemilu pilkada pilkades dpt tps suara calon kades panitia' },
  { id: 'm-berita', title: 'Warta & Berita Desa', subtitle: 'Kabar terbaru pembangunan dan kegiatan masyarakat Pangawaren', category: 'Menu', href: '/BeritaDesa/', keywords: 'berita warta kabar artikel kegiatan desa' },
  { id: 'm-umkm', title: 'UMKM & Industri Kreatif', subtitle: 'Katalog produk unggulan warga Desa Pangawaren', category: 'Menu', href: '/umkm-dan-industri-kreatif/', keywords: 'umkm produk kuliner kerajinan belanja katalog usaha warga' },
  { id: 'm-potensi', title: 'Potensi Desa Pangawaren', subtitle: 'Pertanian, biofarmaka, UMKM kreatif, BUMDes, pariwisata & alam desa', category: 'Menu', href: '/potensi-desa/', keywords: 'potensi wisata pertanian biofarmaka umkm bumdes alam kebudayaan pangawaren karangpucung' },
];

const QUICK_SURAT_ENTRIES: SearchEntry[] = [
  { id: 's-domisili', title: 'Surat Keterangan Domisili', subtitle: 'Layanan Surat Mandiri • Kependudukan', category: 'Surat', href: '/layanan-surat/', keywords: 'domisili tempat tinggal pindah alamat' },
  { id: 's-sktm', title: 'Surat Keterangan Tidak Mampu (SKTM)', subtitle: 'Layanan Surat Mandiri • Sosial & Bantuan', category: 'Surat', href: '/layanan-surat/', keywords: 'sktm tidak mampu beasiswa kip bpjs miskin' },
  { id: 's-sku', title: 'Surat Keterangan Usaha (SKU)', subtitle: 'Layanan Surat Mandiri • Ekonomi & Usaha', category: 'Surat', href: '/layanan-surat/', keywords: 'sku usaha umkm kur bank kredit izin' },
  { id: 's-lahir', title: 'Surat Keterangan Kelahiran (F-2.01)', subtitle: 'Layanan Surat Mandiri • Kependudukan', category: 'Surat', href: '/layanan-surat/', keywords: 'kelahiran bayi akta lahir f-2.01' },
  { id: 's-mati', title: 'Surat Keterangan Kematian', subtitle: 'Layanan Surat Mandiri • Kependudukan', category: 'Surat', href: '/layanan-surat/', keywords: 'kematian meninggal akta wafat' },
  { id: 's-nikah', title: 'Pengantar Nikah / Numpang Nikah (N1-N4)', subtitle: 'Layanan Surat Mandiri • Pernikahan KUA', category: 'Surat', href: '/layanan-surat/', keywords: 'nikah kua numpang nikah wali n1 n2 n4' },
  { id: 's-pindah', title: 'Surat Pengantar Pindah (SKPWNI)', subtitle: 'Layanan Surat Mandiri • Kependudukan', category: 'Surat', href: '/layanan-surat/', keywords: 'pindah skpwni mutasi kk kependudukan' },
  { id: 's-skck', title: 'Pengantar SKCK & Berkelakuan Baik', subtitle: 'Layanan Surat Mandiri • Umum', category: 'Surat', href: '/layanan-surat/', keywords: 'skck polisi berkelakuan baik kerja lamaran' },
];

const CATEGORY_ICON: Record<SearchEntry['category'], React.ComponentType<{ className?: string }>> = {
  Menu: Compass,
  Surat: FileText,
  Warta: Newspaper,
  Pengumuman: Megaphone,
  UMKM: Store,
  PPID: FileSearch,
  Unduhan: FolderDown,
  FAQ: HelpCircle,
};

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const firestore = useFirestore();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fetchedRef = useRef(false);

  const [queryText, setQueryText] = useState('');
  const [dynamicEntries, setDynamicEntries] = useState<SearchEntry[]>([]);
  const [isLoadingDynamic, setIsLoadingDynamic] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    const t = setTimeout(() => inputRef.current?.focus(), 40);

    if (fetchedRef.current || !firestore) {
      return () => clearTimeout(t);
    }

    let cancelled = false;
    fetchedRef.current = true;
    setIsLoadingDynamic(true);

    (async () => {
      try {
        const collected: SearchEntry[] = [];

        const [newsSnap, annSnap, umkmSnap, faqSnap, ppidSnap, unduhanSnap] = await Promise.allSettled([
          getDocs(query(collection(firestore, 'news'), orderBy('createdAt', 'desc'), limit(20))),
          getDocs(query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc'), limit(15))),
          getDocs(query(collection(firestore, 'katalogProduk'), limit(20))),
          getDoc(doc(firestore, PORTAL_SETTINGS_COLLECTION, FAQ_CONFIG_DOC_ID)),
          getDoc(doc(firestore, PORTAL_SETTINGS_COLLECTION, PPID_CONFIG_DOC_ID)),
          getDoc(doc(firestore, PORTAL_SETTINGS_COLLECTION, UNDUHAN_CONFIG_DOC_ID)),
        ]);

        if (newsSnap.status === 'fulfilled') {
          newsSnap.value.forEach((d) => {
            const data = d.data() as any;
            if (!data?.title) return;
            collected.push({
              id: `news-${d.id}`,
              title: data.title,
              subtitle: data.category ? `Warta Desa • ${data.category}` : 'Warta Desa Pangawaren',
              category: 'Warta',
              href: `/BeritaDesa/detail?id=${encodeURIComponent(d.id)}`,
              keywords: `${data.title} ${data.category || ''} ${data.excerpt || ''}`,
            });
          });
        }

        if (annSnap.status === 'fulfilled') {
          annSnap.value.forEach((d) => {
            const data = d.data() as any;
            if (!data?.title) return;
            collected.push({
              id: `ann-${d.id}`,
              title: data.title,
              subtitle: 'Pengumuman & Maklumat Resmi',
              category: 'Pengumuman',
              href: '/pengumuman/',
              keywords: `${data.title} ${data.content || ''}`,
            });
          });
        }

        if (umkmSnap.status === 'fulfilled') {
          umkmSnap.value.forEach((d) => {
            const data = d.data() as any;
            if (!data?.namaProduk && !data?.name) return;
            const title = data.namaProduk || data.name;
            collected.push({
              id: `umkm-${d.id}`,
              title,
              subtitle: `UMKM • ${data.pelakuUsaha || data.kategori || 'Produk Warga'}`,
              category: 'UMKM',
              href: '/umkm-dan-industri-kreatif/',
              keywords: `${title} ${data.kategori || ''} ${data.pelakuUsaha || ''} ${data.deskripsi || ''}`,
            });
          });
        }

        const faqData: FaqBantuanConfig =
          faqSnap.status === 'fulfilled' && faqSnap.value.exists()
            ? (faqSnap.value.data() as FaqBantuanConfig)
            : DEFAULT_FAQ_BANTUAN_CONFIG;
        (faqData.items || []).forEach((f) => {
          collected.push({
            id: `faq-${f.id}`,
            title: f.pertanyaan,
            subtitle: `FAQ • ${f.kategori}`,
            category: 'FAQ',
            href: '/bantuan/',
            keywords: `${f.pertanyaan} ${f.jawaban} ${f.kategori}`,
          });
        });

        const ppidData: PpidConfig =
          ppidSnap.status === 'fulfilled' && ppidSnap.value.exists()
            ? (ppidSnap.value.data() as PpidConfig)
            : DEFAULT_PPID_CONFIG;
        (ppidData.items || []).forEach((p) => {
          collected.push({
            id: `ppid-${p.id}`,
            title: p.judul,
            subtitle: `PPID • ${p.kategori} (${p.tahun})`,
            category: 'PPID',
            href: '/ppid/',
            keywords: `${p.judul} ${p.ringkasan} ${p.kategori} ${p.tahun}`,
          });
        });

        const unduhanData: UnduhanConfig =
          unduhanSnap.status === 'fulfilled' && unduhanSnap.value.exists()
            ? (unduhanSnap.value.data() as UnduhanConfig)
            : DEFAULT_UNDUHAN_CONFIG;
        (unduhanData.items || []).forEach((u) => {
          collected.push({
            id: `unduhan-${u.id}`,
            title: u.judul,
            subtitle: `Unduhan • ${u.kategori} (${u.tahun})`,
            category: 'Unduhan',
            href: '/unduhan/',
            keywords: `${u.judul} ${u.deskripsi} ${u.kategori}`,
          });
        });

        if (!cancelled) {
          setDynamicEntries(collected);
        }
      } catch {
        // Fallback ke menu statis saja
      } finally {
        if (!cancelled) setIsLoadingDynamic(false);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [open, firestore]);

  const allEntries = useMemo(
    () => [...STATIC_MENU_ENTRIES, ...QUICK_SURAT_ENTRIES, ...dynamicEntries],
    [dynamicEntries]
  );

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) {
      return STATIC_MENU_ENTRIES.slice(0, 8);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return allEntries
      .filter((entry) => {
        const hay = `${entry.title} ${entry.subtitle} ${entry.category} ${entry.keywords}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 14);
  }, [allEntries, queryText]);

  useEffect(() => {
    setActiveIndex(0);
  }, [queryText]);

  const handleSelect = (entry: SearchEntry) => {
    onClose();
    setQueryText('');
    if (entry.external) {
      window.open(entry.href, '_blank', 'noopener,noreferrer');
    } else {
      router.push(entry.href);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 backdrop-blur-sm px-3 sm:px-4 pt-16 sm:pt-24 pb-6"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Global Portal Desa Pangawaren"
      onClick={onClose}
    >
      <div
        data-dark-surface="true"
        className="w-full max-w-2xl rounded-2xl bg-[#0F2147] border border-[#B4D2EA]/35 shadow-[0_24px_70px_rgba(4,10,26,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
          <Search className="h-4 w-4 text-[#DFC9A8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Cari layanan surat, PBB, berita, UMKM, PPID, atau FAQ..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#F5EFE6] placeholder:text-[#D2E4F4]/65 focus:outline-none"
          />
          {isLoadingDynamic && (
            <Loader2 className="h-4 w-4 animate-spin text-[#B4D2EA] shrink-0" />
          )}
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              aria-label="Bersihkan pencarian"
              className="p-1 rounded-lg text-[#D2E4F4] hover:text-[#F5EFE6] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-mono text-[#D2E4F4] hover:text-white"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[62vh] overflow-y-auto p-2 space-y-1">
          {!queryText && (
            <p className="px-3 pt-1.5 pb-1 text-[10px] font-mono uppercase tracking-[0.16em] text-[#D2E4F4]">
              Akses Cepat Menu Utama
            </p>
          )}

          {results.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-sm font-semibold text-[#F5EFE6]">
                Tidak ditemukan hasil untuk &ldquo;{queryText}&rdquo;
              </p>
              <p className="text-xs text-[#D2E4F4]">
                Coba kata kunci lain seperti <span className="text-[#DFC9A8]">domisili</span>,{' '}
                <span className="text-[#DFC9A8]">PBB</span>,{' '}
                <span className="text-[#DFC9A8]">wisata</span>, atau{' '}
                <span className="text-[#DFC9A8]">PPID</span>.
              </p>
            </div>
          ) : (
            results.map((entry, idx) => {
              const Icon = CATEGORY_ICON[entry.category];
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleSelect(entry)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'bg-[#B4D2EA]/18 border border-[#B4D2EA]/45'
                      : 'border border-transparent hover:bg-white/[0.06]'
                  }`}
                >
                  <span
                    className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#B4D2EA] text-[#0F2147]'
                        : 'bg-white/[0.07] text-[#DFC9A8]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-[#F5EFE6] truncate">
                        {entry.title}
                      </p>
                      <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/[0.08] text-[#DFC9A8] shrink-0">
                        {entry.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#D2E4F4] truncate mt-0.5">{entry.subtitle}</p>
                  </div>
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      isSelected ? 'text-[#DFC9A8] translate-x-0.5' : 'text-[#D2E4F4]/50'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-white/10 bg-[#0B1836] flex items-center justify-between text-[10px] text-[#D2E4F4]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3 text-[#DFC9A8]" /> Enter untuk buka
            </span>
            <span className="hidden sm:inline">↑↓ Navigasi</span>
          </div>
          <span className="font-mono text-[#DFC9A8]/85">Portal Desa Pangawaren</span>
        </div>
      </div>
    </div>
  );
}
