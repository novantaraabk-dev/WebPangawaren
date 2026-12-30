import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { ComplaintList } from './_components/complaint-list';

export default function AdminPengaduanPage() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <PageHeader
          title="Jawab Pengaduan Warga"
          description="Tinjau dan berikan tanggapan untuk setiap pengaduan yang masuk."
        />
        <Button
          asChild
          variant="outline"
          className="w-full sm:w-auto rounded-xl border-stone-300 bg-white hover:bg-stone-50 text-slate-800 font-bold text-xs gap-2"
        >
          <Link href="/pengaduan/" target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Lihat Halaman Publik</span>
          </Link>
        </Button>
      </div>
      <ComplaintList />
    </div>
  );
}
