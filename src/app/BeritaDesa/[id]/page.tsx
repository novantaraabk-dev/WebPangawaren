import { redirect } from 'next/navigation';

export default async function BeritaDetailRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/BeritaDesa/detail?id=${encodeURIComponent(id)}`);
}
