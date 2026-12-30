'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Trash2,
  Calendar,
  Megaphone,
  ImageIcon,
  Pencil,
  ExternalLink,
  Loader2,
  X,
  AlertCircle,
} from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Announcement } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { uploadToCloudinary } from '@/lib/upload-cloudinary';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

function formatPublishDate(value: any, short = false) {
  if (!value) return '-';
  const dateObj = typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
  if (Number.isNaN(dateObj.getTime())) return '-';
  return dateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: short ? 'short' : 'long',
    year: 'numeric',
  });
}

export function AnnouncementList() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [editingItem, setEditingItem] = useState<Announcement | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [isUploadingEdit, setIsUploadingEdit] = useState(false);

  const announcementsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'announcements'), orderBy('publishDate', 'desc'));
  }, [firestore]);

  const {
    data: announcements,
    isLoading,
    error,
  } = useCollection<Announcement>(announcementsQuery, {
    realtime: true,
    suppressGlobalError: true,
  });

  const openEditDialog = (item: Announcement) => {
    setEditingItem(item);
    setEditTitle(item.title || '');
    setEditContent(item.content || '');
    setEditImageUrl(item.imageUrl || '');
  };

  const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: 'File Terlalu Besar',
        description: 'Maksimal ukuran gambar adalah 2MB.',
        variant: 'destructive',
      });
      return;
    }
    setIsUploadingEdit(true);
    try {
      const secureUrl = await uploadToCloudinary(file, 'pengumuman-desa');
      setEditImageUrl(secureUrl);
      toast({ title: 'Gambar Terunggah' });
    } catch (err: any) {
      toast({
        title: 'Gagal Mengunggah',
        description: err?.message || 'Gagal mengunggah gambar.',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingEdit(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !editingItem) return;
    if (!editTitle.trim() || !editContent.trim()) {
      toast({
        title: 'Formulir tidak lengkap',
        description: 'Judul dan isi pengumuman tidak boleh kosong.',
        variant: 'destructive',
      });
      return;
    }

    setIsSavingEdit(true);
    try {
      await updateDoc(doc(firestore, 'announcements', editingItem.id), {
        title: editTitle.trim(),
        content: editContent.trim(),
        imageUrl: editImageUrl.trim(),
        updatedAt: serverTimestamp(),
      });
      toast({
        title: 'Pengumuman Diperbarui',
        description: 'Perubahan pengumuman langsung tampil di halaman publik.',
      });
      setEditingItem(null);
    } catch (err) {
      console.error('Error updating announcement:', err);
      toast({
        title: 'Gagal Memperbarui',
        description: 'Terjadi kesalahan saat menyimpan perubahan pengumuman.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'announcements', id);
    try {
      await deleteDoc(docRef);
      toast({
        title: 'Pengumuman Dihapus',
        description: 'Pengumuman telah berhasil dihapus.',
      });
    } catch (err) {
      console.error('Error deleting announcement: ', err);
      toast({
        title: 'Gagal Menghapus',
        description: 'Terjadi kesalahan saat menghapus pengumuman.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <Card className="rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs bg-white overflow-hidden">
        <CardHeader className="p-3.5 sm:p-6 bg-slate-50/50 border-b border-slate-100">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3.5 w-64 mt-1" />
        </CardHeader>
        <CardContent className="p-3.5 sm:p-6 space-y-3">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="rounded-[1.6rem] border border-stone-200/90 shadow-sm bg-white overflow-hidden">
        <CardHeader className="p-5 sm:p-6 bg-stone-50 border-b border-stone-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm sm:text-lg font-condensed font-extrabold uppercase tracking-tight text-slate-900 flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#070b10] text-[#d4e157] shrink-0">
                  <Megaphone className="h-4 w-4" />
                </div>
                <span>Daftar Pengumuman Terbit</span>
              </CardTitle>
              <CardDescription className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">
                Daftar seluruh pengumuman resmi yang sedang aktif ditampilkan di portal desa.
              </CardDescription>
            </div>
            <Badge className="bg-[#d4e157]/20 text-[#4c5b08] border border-[#d4e157]/50 font-bold text-[10px] sm:text-xs px-2.5 py-1 rounded-full shrink-0">
              {announcements?.length || 0} Pengumuman
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-6">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center gap-3 text-rose-700 text-xs sm:text-sm font-medium">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>Gagal memuat daftar pengumuman. Pastikan koneksi dan izin akses admin aktif.</span>
            </div>
          ) : !announcements || announcements.length === 0 ? (
            <div className="text-center py-10 sm:py-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 p-6">
              <Megaphone className="h-8 w-8 sm:h-10 sm:w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs sm:text-sm font-bold text-slate-600">Belum Ada Pengumuman Terbit</p>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1">Gunakan formulir di atas untuk menerbitkan pengumuman baru.</p>
            </div>
          ) : (
            <>
              {/* Tampilan Mobile (Card List View) */}
              <div className="block sm:hidden space-y-3">
                {announcements.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200/80 bg-white p-3 space-y-2.5 shadow-2xs hover:border-emerald-200 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-xs text-slate-800 leading-snug line-clamp-2 flex-1">
                        {item.title}
                      </h4>
                      <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md shrink-0 flex items-center gap-1">
                        <Calendar className="h-2.5 w-2.5" />
                        {formatPublishDate(item.publishDate, true)}
                      </span>
                    </div>

                    {item.imageUrl && (
                      <div className="relative aspect-video max-h-32 w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-100">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                    )}

                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                      {item.content}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[9px] font-semibold text-slate-400 truncate">
                        Oleh: {item.authorName || 'Admin Desa'}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-[10px] font-bold rounded-lg"
                        >
                          <Link href={`/pengumuman/detail?id=${item.id}`} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(item)}
                          className="h-7 px-2.5 text-[10px] font-bold rounded-lg"
                        >
                          <Pencil className="h-3 w-3 mr-1" />
                          <span>Edit</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="destructive"
                              size="sm"
                              className="h-7 px-2.5 text-[10px] font-bold rounded-lg shadow-2xs flex items-center gap-1 bg-rose-600 hover:bg-rose-700"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Hapus</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="w-[92vw] sm:max-w-md rounded-2xl p-4 sm:p-6">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-sm sm:text-base font-bold text-slate-800">
                                Hapus Pengumuman?
                              </AlertDialogTitle>
                              <AlertDialogDescription className="text-xs text-slate-500">
                                Pengumuman &quot;{item.title}&quot; akan dihapus permanen dari sistem dan portal warga.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="gap-2 sm:gap-0 mt-3">
                              <AlertDialogCancel className="rounded-xl text-xs font-bold h-9">Batal</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(item.id)}
                                className="rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 h-9"
                              >
                                Ya, Hapus
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tampilan Desktop / Tablet (Table View) */}
              <div className="hidden sm:block rounded-2xl border border-stone-200 overflow-hidden">
                <Table>
                  <TableHeader className="bg-stone-50 border-b border-stone-200">
                    <TableRow>
                      <TableHead className="font-condensed font-bold text-slate-700 text-xs uppercase tracking-wider">Judul Pengumuman</TableHead>
                      <TableHead className="font-condensed font-bold text-slate-700 text-xs uppercase tracking-wider">Tanggal Terbit</TableHead>
                      <TableHead className="font-condensed font-bold text-slate-700 text-xs uppercase tracking-wider text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {announcements.map((announcement) => (
                      <TableRow key={announcement.id} className="hover:bg-slate-50/50">
                        <TableCell className="font-semibold text-slate-800 text-xs sm:text-sm">
                          <div className="flex items-center gap-2">
                            {announcement.imageUrl && (
                              <ImageIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            <span className="line-clamp-1">{announcement.title}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            <span>{formatPublishDate(announcement.publishDate)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="h-8 px-2.5 rounded-lg text-xs font-bold"
                              title="Lihat di halaman publik"
                            >
                              <Link
                                href={`/pengumuman/detail?id=${announcement.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-3.5 w-3.5 mr-1" />
                                <span>Lihat</span>
                              </Link>
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(announcement)}
                              className="h-8 px-2.5 rounded-lg text-xs font-bold"
                            >
                              <Pencil className="h-3.5 w-3.5 mr-1" />
                              <span>Edit</span>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="h-8 px-2.5 rounded-lg text-xs font-bold shadow-2xs hover:bg-rose-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                                  <span>Hapus</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="w-[95vw] sm:max-w-md rounded-2xl p-6">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-base font-bold text-slate-800">
                                    Anda yakin ingin menghapus?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription className="text-xs text-slate-500">
                                    Aksi ini tidak dapat dibatalkan. Pengumuman &quot;{announcement.title}&quot; akan dihapus secara permanen dari server.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="gap-2 sm:gap-0 mt-4">
                                  <AlertDialogCancel className="rounded-xl text-xs font-bold">Batal</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(announcement.id)}
                                    className="rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700"
                                  >
                                    Ya, Hapus
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingItem} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent className="w-[95vw] sm:max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-condensed font-extrabold uppercase tracking-tight text-slate-900">
              Edit Pengumuman
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Perbarui judul, isi, atau gambar lampiran pengumuman resmi.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-announcement-title" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Judul Pengumuman *
              </Label>
              <Input
                id="edit-announcement-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={isSavingEdit}
                required
                className="rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-announcement-content" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Isi Pengumuman *
              </Label>
              <Textarea
                id="edit-announcement-content"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                disabled={isSavingEdit}
                required
                className="rounded-xl min-h-[140px]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Gambar Lampiran (Opsional)
              </Label>
              {editImageUrl && (
                <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img src={editImageUrl} alt="Preview" className="h-full w-full object-cover" />
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    onClick={() => setEditImageUrl('')}
                    className="absolute top-2 right-2 h-7 w-7 rounded-full"
                    title="Hapus Gambar"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleEditFileChange}
                  disabled={isUploadingEdit || isSavingEdit}
                  className="rounded-xl text-xs"
                />
                {isUploadingEdit && <Loader2 className="h-4 w-4 animate-spin text-emerald-700 shrink-0" />}
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingItem(null)}
                disabled={isSavingEdit}
                className="rounded-xl text-xs font-bold"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSavingEdit || isUploadingEdit}
                className="rounded-xl bg-[#d4e157] hover:bg-[#c2cf38] text-slate-950 font-black text-xs uppercase tracking-wider"
              >
                {isSavingEdit && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
                Simpan Perubahan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
