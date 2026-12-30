import { redirect } from 'next/navigation';

export default async function AdminEditBeritaRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/berita/edit?id=${encodeURIComponent(id)}`);
}
