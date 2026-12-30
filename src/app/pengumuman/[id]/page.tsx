import { redirect } from 'next/navigation';

export default async function PengumumanDetailRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/pengumuman/detail?id=${encodeURIComponent(id)}`);
}
