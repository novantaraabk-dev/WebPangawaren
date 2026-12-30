'use client';
import { phoneValidationSchema, validatePhoneForSubmission } from './form-helpers';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Loader2,
  User,
  HeartHandshake,
  UploadCloud,
  FileCheck,
  Sparkles,
  Calendar,
  Building2,
  ShieldCheck,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SubmissionSuccess } from '../submission-success';
import { addSubmission } from '@/lib/submissions';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { getResidentByNik } from '@/lib/residents';
import { cn, formatDbDateToForm } from '@/lib/utils';

const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = (error) => reject(error);
  });
};

interface GoogleFileUploaderProps {
  label: string;
  onFileSelect: (file: File, fieldName: string) => void;
  fieldName: string;
  isRequired?: boolean;
  disabled?: boolean;
}

function GoogleFileUploader({ label, onFileSelect, fieldName, isRequired, disabled }: GoogleFileUploaderProps) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onFileSelect(file, fieldName);
    }
  };

  return (
    <FormItem className="flex flex-col">
      <FormLabel className={cn("text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2", isRequired && "after:content-['*'] after:ml-0.5 after:text-red-500")}>
        {label}
      </FormLabel>
      <FormControl>
        <div className={cn(
          "relative group border-2 border-dashed rounded-2xl p-4 transition-all hover:border-primary/50 bg-slate-50/50",
          fileName && "border-emerald-200 bg-emerald-50/30",
          disabled && "opacity-50 cursor-not-allowed"
        )}>
          <input
            type="file"
            onChange={handleFileChange}
            disabled={disabled || !!fileName}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
            accept="image/jpeg,image/png,application/pdf"
          />
          <div className="flex flex-col items-center justify-center text-center gap-2 py-2">
            {fileName ? (
              <>
                <div className="p-2 bg-white rounded-full shadow-sm">
                  <FileCheck className="h-6 w-6 text-emerald-600 animate-in zoom-in" />
                </div>
                <p className="text-[10px] font-black text-emerald-700 line-clamp-1 uppercase px-2 tracking-tight">{fileName}</p>
              </>
            ) : (
              <>
                <div className="p-2 bg-white rounded-full shadow-sm">
                  <UploadCloud className="h-6 w-6 text-slate-400 group-hover:text-primary transition-colors" />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] group-hover:text-slate-600 transition-colors">
                  Pilih Berkas
                </p>
              </>
            )}
          </div>
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}

const FormSection = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
  <div className="space-y-6 rounded-[2rem] border p-6 md:p-8 bg-white shadow-sm">
    <div className="flex items-center gap-3 border-b pb-4">
      <Icon className="h-5 w-5 text-primary" />
      <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-slate-800">{title}</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>
  </div>
);

const HUBUNGAN_WALI_PRESETS = [
  'Ayah Kandung',
  'Kakek Kandung',
  'Saudara Laki-laki Sekandung',
  'Saudara Laki-laki Seayah',
  'Paman Sekandung',
];

const waliSchema = z.object({
  nik: z.string().length(16, 'NIK Wali harus 16 digit.'),
  name: z.string().min(1, 'Nama lengkap dan alias wali wajib diisi.'),
  birthPlace: z.string().min(1, 'Tempat lahir wali wajib diisi.'),
  birthDate: z.string().min(1, 'Tanggal lahir wali wajib diisi.'),
  nationality: z.string().min(1, 'Warganegara wajib diisi.'),
  religion: z.string().min(1, 'Agama wajib diisi.'),
  job: z.string().min(1, 'Pekerjaan wajib diisi.'),
  address: z.string().min(1, 'Tempat tinggal wali wajib diisi.'),
});

const formSchema = z.object({
  phone: phoneValidationSchema,
  wali: waliSchema,
  hubunganWali: z.string().min(1, 'Hubungan wali dengan calon mempelai wanita wajib diisi.'),
  brideNik: z.string().optional(),
  brideName: z.string().min(1, 'Nama calon mempelai wanita wajib diisi.'),
  brideFatherName: z.string().min(1, 'Nama ayah (binti) calon mempelai wanita wajib diisi.'),
  groomNik: z.string().optional(),
  groomName: z.string().min(1, 'Nama calon mempelai pria wajib diisi.'),
  groomFatherName: z.string().min(1, 'Nama ayah (bin) calon mempelai pria wajib diisi.'),
  marriageDate: z.string().min(1, 'Tanggal pernikahan wajib diisi.'),
  kuaKecamatan: z.string().min(1, 'KUA Kecamatan wajib diisi.'),
  kuaKabupaten: z.string().min(1, 'Kabupaten/Kota KUA wajib diisi.'),
});

export function WaliForm({ isAdmin = false }: { isAdmin?: boolean }) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketNumber, setTicketNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearchingWali, setIsSearchingWali] = useState(false);
  const [isSearchingBride, setIsSearchingBride] = useState(false);
  const [isSearchingGroom, setIsSearchingGroom] = useState(false);
  const [filesToUpload, setFilesToUpload] = useState<Array<{ fieldName: string; file: File }>>([]);

  const { firestore } = useFirebase();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: '',
      wali: {
        nik: '',
        name: '',
        birthPlace: '',
        birthDate: '',
        nationality: 'Indonesia',
        religion: 'Islam',
        job: '',
        address: '',
      },
      hubunganWali: 'Ayah Kandung',
      brideNik: '',
      brideName: '',
      brideFatherName: '',
      groomNik: '',
      groomName: '',
      groomFatherName: '',
      marriageDate: '',
      kuaKecamatan: 'Karangpucung',
      kuaKabupaten: 'Cilacap',
    },
  });

  const waliNik = form.watch('wali.nik');
  const brideNik = form.watch('brideNik');
  const groomNik = form.watch('groomNik');
  const hubunganWali = form.watch('hubunganWali');
  const waliName = form.watch('wali.name');

  // Auto-fill Data Wali Nikah dari Database Kependudukan
  useEffect(() => {
    const fetchWali = async () => {
      if (waliNik?.length === 16 && firestore) {
        setIsSearchingWali(true);
        try {
          const res = await getResidentByNik(firestore, waliNik);
          if (res) {
            const upperName = res.fullName.toUpperCase();
            form.setValue('wali.name', upperName);
            form.setValue('wali.birthPlace', res.placeOfBirth || '');
            form.setValue('wali.birthDate', formatDbDateToForm(res.dateOfBirth));
            form.setValue('wali.nationality', 'Indonesia');
            form.setValue('wali.religion', res.religion || 'Islam');
            form.setValue('wali.job', res.occupation || 'Wiraswasta');
            if ((res as any).telepon && !form.getValues('phone')) {
              form.setValue('phone', (res as any).telepon);
            }
            const fullAddress = `${res.address}, RT ${res.rt} RW ${res.rw}, ${res.kelurahan}, Kec. Karangpucung, Kab. Cilacap`;
            form.setValue('wali.address', fullAddress);

            if (
              form.getValues('hubunganWali').toLowerCase().includes('ayah') &&
              !form.getValues('brideFatherName')
            ) {
              form.setValue('brideFatherName', upperName);
            }

            toast({ title: 'Data Wali Ditemukan', description: `${res.fullName} berhasil dimuat.` });
          }
        } catch (error) {
          console.error('Error autofill wali:', error);
        } finally {
          setIsSearchingWali(false);
        }
      }
    };
    fetchWali();
  }, [waliNik, firestore, form, toast]);

  // Auto-fill Data Calon Mempelai Wanita (Opsional via NIK)
  useEffect(() => {
    const fetchBride = async () => {
      if (brideNik && brideNik.length === 16 && firestore) {
        setIsSearchingBride(true);
        try {
          const res = await getResidentByNik(firestore, brideNik);
          if (res) {
            form.setValue('brideName', res.fullName.toUpperCase());
            if ((res as any).fatherName) {
              form.setValue('brideFatherName', String((res as any).fatherName).toUpperCase());
            } else if (hubunganWali.toLowerCase().includes('ayah') && waliName) {
              form.setValue('brideFatherName', waliName.toUpperCase());
            }
            toast({ title: 'Data Calon Mempelai Wanita Ditemukan', description: `${res.fullName} berhasil dimuat.` });
          }
        } catch (error) {
          console.error('Error autofill bride:', error);
        } finally {
          setIsSearchingBride(false);
        }
      }
    };
    fetchBride();
  }, [brideNik, firestore, form, toast, hubunganWali, waliName]);

  // Auto-fill Data Calon Mempelai Pria (Opsional via NIK)
  useEffect(() => {
    const fetchGroom = async () => {
      if (groomNik && groomNik.length === 16 && firestore) {
        setIsSearchingGroom(true);
        try {
          const res = await getResidentByNik(firestore, groomNik);
          if (res) {
            form.setValue('groomName', res.fullName.toUpperCase());
            if ((res as any).fatherName) {
              form.setValue('groomFatherName', String((res as any).fatherName).toUpperCase());
            }
            toast({ title: 'Data Calon Mempelai Pria Ditemukan', description: `${res.fullName} berhasil dimuat.` });
          }
        } catch (error) {
          console.error('Error autofill groom:', error);
        } finally {
          setIsSearchingGroom(false);
        }
      }
    };
    fetchGroom();
  }, [groomNik, firestore, form, toast]);

  const handleFileSelect = (file: File, fieldName: string) => {
    setFilesToUpload((prev) => [...prev.filter((f) => f.fieldName !== fieldName), { file, fieldName }]);
  };

  const generateTicketNumber = () => `WLI-${Date.now().toString().slice(-6)}`;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;

    if (!isAdmin) {
      if (!validatePhoneForSubmission(values.phone, isAdmin)) {
        form.setError('phone', { message: 'Nomor HP / WhatsApp wajib diisi (minimal 9 digit).' });
        return;
      }
      const hasKtp = filesToUpload.some((f) => f.fieldName === 'ktp');
      const hasKk = filesToUpload.some((f) => f.fieldName === 'kk');
      if (!hasKtp || !hasKk) {
        toast({ title: 'Berkas Belum Lengkap', description: 'Mohon unggah foto KTP dan KK Wali Nikah.', variant: 'destructive' });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const newTicketNumber = generateTicketNumber();

      const filesPayload = await Promise.all(
        filesToUpload.map(async (fileData) => {
          const base64Data = await convertFileToBase64(fileData.file);
          return {
            base64Data,
            mimeType: fileData.file.type,
            targetFileName: `${fileData.fieldName}_${values.wali.nik}`,
            fieldName: fileData.fieldName,
          };
        }),
      );

      const ttlWaliStr = `${values.wali.birthPlace}, ${values.wali.birthDate}`;

      await addSubmission(firestore, {
        ticketNumber: newTicketNumber,
        requesterName: values.wali.name,
        nik: values.wali.nik,
        letterType: 'Surat Keterangan Wali',
        purpose: `Surat Keterangan Wali Nikah (${values.hubunganWali} dari ${values.brideName})`,
        formData: {
          ...values,
          wali: values.wali,

          // Identitas Wali Nikah (1-6)
          nama_wali: values.wali.name,
          form_nama_wali: values.wali.name,
          nik_wali: values.wali.nik,
          form_nik_wali: values.wali.nik,
          ttl_wali: ttlWaliStr,
          form_ttl_wali: ttlWaliStr,
          tempat_lahir_wali: values.wali.birthPlace,
          tanggal_lahir_wali: values.wali.birthDate,
          warga_negara_wali: values.wali.nationality,
          form_warga_negara_wali: values.wali.nationality,
          agama_wali: values.wali.religion,
          form_agama_wali: values.wali.religion,
          pekerjaan_wali: values.wali.job,
          form_pekerjaan_wali: values.wali.job,
          alamat_wali: values.wali.address,
          form_alamat_wali: values.wali.address,

          // Keterangan Pernikahan & Hubungan Wali
          hubungan_wali: values.hubunganWali,
          form_hubungan_wali: values.hubunganWali,
          nama_calon_istri: values.brideName,
          form_nama_calon_istri: values.brideName,
          binti_calon_istri: values.brideFatherName,
          form_binti_calon_istri: values.brideFatherName,
          nama_calon_suami: values.groomName,
          form_nama_calon_suami: values.groomName,
          bin_calon_suami: values.groomFatherName,
          form_bin_calon_suami: values.groomFatherName,
          tanggal_nikah: values.marriageDate,
          form_tanggal_nikah: values.marriageDate,
          kua_kecamatan: values.kuaKecamatan,
          form_kua_kecamatan: values.kuaKecamatan,
          kua_kabupaten: values.kuaKabupaten,
          form_kua_kabupaten: values.kuaKabupaten,

          phone: values.phone,
          telepon: values.phone,
          form_telepon: values.phone,
        },
        filesToUpload: filesPayload,
      });

      setTicketNumber(newTicketNumber);
      setIsSubmitted(true);
      toast({ title: 'Pengajuan Berhasil', description: `Nomor tiket Anda: ${newTicketNumber}` });
    } catch (error: any) {
      toast({ title: 'Gagal Mengajukan', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <SubmissionSuccess
        ticketNumber={ticketNumber}
        onReset={() => {
          form.reset();
          setIsSubmitted(false);
          setFilesToUpload([]);
        }}
      />
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Banner Informasi Surat */}
        <div className="p-6 md:p-8 border-2 border-primary/20 rounded-[2.5rem] bg-emerald-50/40 shadow-sm space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary text-white rounded-2xl shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-slate-800">
                Formulir Surat Keterangan Wali Nikah
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Isi identitas wali nikah dan keterangan pernikahan calon mempelai sesuai format resmi KUA.
              </p>
            </div>
          </div>
        </div>

        {/* Bagian I: Identitas Wali Nikah (1-6) */}
        <FormSection title="I. Identitas Wali Nikah" icon={User}>
          <FormField
            control={form.control}
            name="wali.nik"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-bold text-primary">NIK Wali Nikah (16 Digit) *</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="3301xxxxxxxxxxxx"
                      {...field}
                      disabled={isSubmitting}
                      maxLength={16}
                      className="h-12 rounded-xl font-mono text-base tracking-wider"
                    />
                    {isSearchingWali && <Loader2 className="absolute right-4 top-3 h-6 w-6 animate-spin text-primary" />}
                  </div>
                </FormControl>
                <p className="text-[11px] text-slate-400 mt-1">Ketik 16 digit NIK warga desa untuk pengisian identitas wali secara otomatis.</p>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="wali.name"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-semibold text-slate-700">1. Nama Lengkap dan Alias *</FormLabel>
                <FormControl>
                  <Input placeholder="Nama lengkap wali nikah sesuai KTP" {...field} disabled={isSubmitting} className="uppercase h-12 rounded-xl font-semibold" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-3 md:col-span-2">
            <FormField
              control={form.control}
              name="wali.birthPlace"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-slate-700">2. Tempat Lahir *</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: Cilacap" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="wali.birthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-slate-700">Tanggal Lahir *</FormLabel>
                  <FormControl>
                    <Input placeholder="DD-MM-YYYY" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="wali.nationality"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">3. Warganegara *</FormLabel>
                <FormControl>
                  <Input placeholder="Indonesia" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="wali.religion"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">4. Agama *</FormLabel>
                <FormControl>
                  <Input placeholder="Islam" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="wali.job"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">5. Pekerjaan *</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Petani / Wiraswasta" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Nomor HP / WhatsApp {!isAdmin && <span className="text-red-500">*</span>}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={isAdmin ? "Opsional untuk pengajuan admin" : "Contoh: 081234567890"}
                    {...field}
                    disabled={isSubmitting}
                    className="h-12 rounded-xl"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="wali.address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-semibold text-slate-700">6. Tempat Tinggal *</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Contoh: Dusun Pangawaren RT 001 RW 002 Desa Pangawaren, Kec. Karangpucung, Kab. Cilacap"
                    {...field}
                    disabled={isSubmitting}
                    className="rounded-2xl min-h-[75px]"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </FormSection>

        {/* Bagian II: Keterangan Hubungan Wali & Pernikahan */}
        <FormSection title="II. Keterangan Pernikahan & Hubungan Wali" icon={HeartHandshake}>
          <div className="md:col-span-2 space-y-2">
            <FormField
              control={form.control}
              name="hubunganWali"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-slate-700">
                    Status / Hubungan Wali dengan Calon Mempelai Wanita *
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Contoh: Ayah Kandung / Kakek Kandung / Saudara Laki-laki Sekandung"
                      {...field}
                      disabled={isSubmitting}
                      className="h-12 rounded-xl font-semibold"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] font-semibold text-slate-500 self-center mr-1">Pilihan Cepat:</span>
              {HUBUNGAN_WALI_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => form.setValue('hubunganWali', preset)}
                  className={cn(
                    'text-xs rounded-lg h-7 px-2.5 bg-white border-slate-200 hover:bg-emerald-50 hover:text-emerald-800',
                    hubunganWali === preset && 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold',
                  )}
                >
                  <Sparkles className="h-3 w-3 mr-1 text-emerald-600" />
                  {preset}
                </Button>
              ))}
            </div>
          </div>

          {/* Calon Mempelai Wanita */}
          <FormField
            control={form.control}
            name="brideNik"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-semibold text-slate-600">
                  NIK Calon Mempelai Wanita (Opsional — untuk Auto-fill)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Ketik 16 digit NIK jika warga desa (opsional)"
                      {...field}
                      disabled={isSubmitting}
                      maxLength={16}
                      className="h-11 rounded-xl font-mono text-sm tracking-wider bg-slate-50/70"
                    />
                    {isSearchingBride && <Loader2 className="absolute right-4 top-2.5 h-5 w-5 animate-spin text-primary" />}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="brideName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">Nama Calon Mempelai Wanita *</FormLabel>
                <FormControl>
                  <Input placeholder="Nama lengkap calon mempelai wanita" {...field} disabled={isSubmitting} className="uppercase h-12 rounded-xl font-semibold" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="brideFatherName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">Binti (Nama Ayah Calon Wanita) *</FormLabel>
                <FormControl>
                  <Input placeholder="Nama ayah kandung calon mempelai wanita" {...field} disabled={isSubmitting} className="uppercase h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Calon Mempelai Pria */}
          <FormField
            control={form.control}
            name="groomNik"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-semibold text-slate-600">
                  NIK Calon Mempelai Pria (Opsional — untuk Auto-fill)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Ketik 16 digit NIK jika warga desa (opsional)"
                      {...field}
                      disabled={isSubmitting}
                      maxLength={16}
                      className="h-11 rounded-xl font-mono text-sm tracking-wider bg-slate-50/70"
                    />
                    {isSearchingGroom && <Loader2 className="absolute right-4 top-2.5 h-5 w-5 animate-spin text-primary" />}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="groomName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">Nama Calon Mempelai Pria *</FormLabel>
                <FormControl>
                  <Input placeholder="Nama lengkap calon mempelai pria" {...field} disabled={isSubmitting} className="uppercase h-12 rounded-xl font-semibold" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="groomFatherName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">Bin (Nama Ayah Calon Pria) *</FormLabel>
                <FormControl>
                  <Input placeholder="Nama ayah kandung calon mempelai pria" {...field} disabled={isSubmitting} className="uppercase h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Tanggal & KUA Pencatatan */}
          <FormField
            control={form.control}
            name="marriageDate"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-primary" />
                  Tanggal Pernikahan *
                </FormLabel>
                <FormControl>
                  <Input type="date" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="kuaKecamatan"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-primary" />
                  KUA Kecamatan *
                </FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Karangpucung" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="kuaKabupaten"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">Kabupaten / Kota *</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Cilacap" {...field} disabled={isSubmitting} className="h-12 rounded-xl" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </FormSection>

        {/* Bagian III: Upload Berkas Persyaratan */}
        <FormSection title={`III. Unggah Berkas Persyaratan ${isAdmin ? '(Opsional Admin)' : '(Wajib)'}`} icon={UploadCloud}>
          <GoogleFileUploader
            label="Foto KTP Wali Nikah"
            fieldName="ktp"
            onFileSelect={handleFileSelect}
            isRequired={!isAdmin}
            disabled={isSubmitting}
          />
          <GoogleFileUploader
            label="Foto Kartu Keluarga (KK)"
            fieldName="kk"
            onFileSelect={handleFileSelect}
            isRequired={!isAdmin}
            disabled={isSubmitting}
          />
        </FormSection>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 rounded-2xl text-base font-black uppercase tracking-wider shadow-lg shadow-primary/20"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Memproses Pengajuan...
            </>
          ) : (
            'Ajukan Surat Keterangan Wali'
          )}
        </Button>
      </form>
    </Form>
  );
}
