'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { signInWithEmailAndPassword, setPersistence, browserSessionPersistence } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Loader2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  Globe,
  ShieldCheck,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/logo';
import { useToast } from '@/hooks/use-toast';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import {
  canAccessAdminWebsite,
  isBootstrapAdminWebsiteEmail,
  isBootstrapSuperadminEmail,
} from '@/lib/auth-sync';
import { useVillageIdentity } from '@/lib/village-identity';
import { TrackingBlurText, TypewriterText } from '@/components/landing/TypographyEffects';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { auth, firestore, user, isUserLoading } = useFirebase();
  const { identity } = useVillageIdentity();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeAdminEmail, setActiveAdminEmail] = useState<string | null>(null);

  const heroRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'heroImage', 'default');
  }, [firestore]);
  const { data: heroData } = useDoc<{ imageUrl: string }>(heroRef);
  const heroImageUrl =
    heroData?.imageUrl || 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2000';

  // Cek sesi aktif khusus Admin Website
  useEffect(() => {
    if (isUserLoading || typeof window === 'undefined') return;
    const activeUser = user || auth?.currentUser;
    if (!activeUser || !activeUser.email) {
      setActiveAdminEmail(null);
      return;
    }

    const verifySession = async () => {
      const userEmail = activeUser.email!.toLowerCase();
      if (isBootstrapSuperadminEmail(userEmail) || isBootstrapAdminWebsiteEmail(userEmail)) {
        setActiveAdminEmail(userEmail);
        return;
      }
      if (!firestore) return;
      try {
        const userSnap = await getDoc(doc(firestore, 'users', activeUser.uid));
        const userData = userSnap.exists() ? userSnap.data() : null;
        if (canAccessAdminWebsite(userData?.role, userEmail, userData?.status)) {
          setActiveAdminEmail(userEmail);
        } else {
          setActiveAdminEmail(null);
        }
      } catch {
        setActiveAdminEmail(null);
      }
    };

    verifySession();
  }, [user, auth, isUserLoading, firestore]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      toast({
        title: 'Input Belum Lengkap',
        description: 'Masukkan email dan kata sandi Admin Website.',
        variant: 'destructive',
      });
      return;
    }

    if (cleanEmail.endsWith('@pangawaren.id')) {
      toast({
        title: 'Portal Login Tidak Sesuai',
        description: 'Akun Presensi/Absensi (@pangawaren.id) tidak dapat masuk di Portal Admin Website.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      if (!auth) {
        throw new Error('Layanan autentikasi Firebase belum siap.');
      }

      await setPersistence(auth, browserSessionPersistence);
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword);
      await credential.user.getIdToken(true);
      const authedEmail = credential.user.email?.toLowerCase() || '';

      const isSuperBootstrap = isBootstrapSuperadminEmail(authedEmail);
      const isWebBootstrap = isBootstrapAdminWebsiteEmail(authedEmail);
      let allowed = isSuperBootstrap || isWebBootstrap;
      let userRole = isSuperBootstrap ? 'superadmin' : isWebBootstrap ? 'admin_website' : '';
      let userStatus = 'active';

      if (!allowed && firestore) {
        const userSnap = await getDoc(doc(firestore, 'users', credential.user.uid));
        if (userSnap.exists()) {
          const data = userSnap.data();
          userRole = data?.role || '';
          userStatus = data?.status || 'active';
          allowed = canAccessAdminWebsite(userRole, authedEmail, userStatus);
        }
      }

      if (!allowed) {
        await auth.signOut();
        if (userStatus === 'disabled') {
          throw new Error('Akun Anda sedang dinonaktifkan oleh administrator.');
        }
        if (userRole === 'manajemen') {
          throw new Error(
            'Akun ini khusus untuk Portal Manajemen Desa. Silakan login melalui /manajemen/login.'
          );
        }
        throw new Error(
          'Akun tidak memiliki hak akses Admin Website. Pastikan akun sudah diintegrasikan dengan role Admin Website atau Superadmin.'
        );
      }

      if (typeof window !== 'undefined') {
        sessionStorage.setItem('isAdmin', 'true');
        sessionStorage.setItem('adminEmail', authedEmail);
        sessionStorage.setItem('adminRole', userRole || 'admin_website');
        sessionStorage.setItem('lastWorkspace', 'website');
      }

      toast({
        title: 'Login Admin Website Berhasil',
        description: `Selamat datang kembali, ${authedEmail}`,
      });

      router.replace('/admin');
    } catch (error: any) {
      let msg = error?.message || 'Gagal masuk ke Portal Admin Website.';
      if (
        error?.code === 'auth/invalid-credential' ||
        error?.code === 'auth/wrong-password' ||
        error?.code === 'auth/user-not-found'
      ) {
        msg = 'Email atau kata sandi salah, atau akun belum diintegrasikan ke Firebase Auth.';
      } else if (error?.code === 'auth/too-many-requests') {
        msg = 'Terlalu banyak percobaan login. Tunggu beberapa saat lalu coba lagi.';
      }
      toast({
        title: 'Gagal Masuk',
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    if (auth) await auth.signOut();
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('adminRole');
    setActiveAdminEmail(null);
  };

  return (
    <div className="ws-shell ws-admin-web min-h-screen w-full grid lg:grid-cols-2 bg-[#F8FAFC] text-[#0F172A]">
      {/* Kolom Kiri: Form Login Admin Website (Putih Cerah & Royal Sapphire) */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link href="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0284C7] transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span>Pilih Portal Lain</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0284C7]/10 border border-[#0284C7]/30 text-[11px] font-mono font-bold uppercase tracking-wider text-[#0284C7]">
            <Globe className="h-3.5 w-3.5" />
            Admin Website
          </span>
        </div>

        <div className="w-full max-w-md mx-auto my-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Logo />
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#0284C7]">
                  BRIGHT SAPPHIRE • PUBLIKASI WEB
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  <TypewriterText text="Login Admin Website" triggerOnMount />
                </h1>
              </div>
            </div>
            <TrackingBlurText
              triggerOnMount
              delay={0.14}
              className="text-xs text-slate-600 leading-relaxed"
            >
              Khusus pengelola portal publik, berita, profil desa, layanan surat, dan pengaturan akun Desa {identity.namaDesa}.
            </TrackingBlurText>
          </div>

          {activeAdminEmail ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-800 p-5 space-y-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    Sesi Admin Website Aktif
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 break-all">
                    Masuk sebagai <span className="font-mono font-semibold">{activeAdminEmail}</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={() => router.push('/admin')} className="flex-1 bg-[#061E2B] hover:bg-[#0E7490] text-white text-xs font-bold h-10 rounded-xl">
                  Masuk Dashboard Admin
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={handleLogout} className="text-xs font-semibold h-10 rounded-xl">
                  <LogOut className="mr-1.5 h-3.5 w-3.5" />
                  Ganti Akun
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4 bg-white dark:bg-[#0D1722] p-6 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm">
              <div className="space-y-1.5">
                <Label htmlFor="admin-email" className="text-xs font-semibold">
                  Email Admin Website
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="pemdespangawaren@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    autoComplete="email"
                    className="pl-9 h-10 text-sm rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-password" className="text-xs font-semibold">
                  Kata Sandi
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    autoComplete="current-password"
                    className="pl-9 pr-10 h-10 text-sm rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#061E2B] hover:bg-[#0E7490] text-white font-bold text-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Memverifikasi Akses...
                  </>
                ) : (
                  <>
                    Masuk Admin Website
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

              <div className="pt-2 border-t border-slate-100 dark:border-white/5 text-center">
                <Link
                  href="/manajemen/login"
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#0E7490] transition-colors"
                >
                  Ingin masuk ke Portal Manajemen Desa? Klik di sini →
                </Link>
              </div>
            </form>
          )}
        </div>

        <p className="text-[11px] text-slate-400 text-center lg:text-left">
          Pemerintah Desa {identity.namaDesa} • Autentikasi Terpisah Berbasis Role Firebase
        </p>
      </div>

      {/* Kolom Kanan: Visual Editorial */}
      <div className="hidden lg:block relative overflow-hidden bg-[#061E2B]">
        <Image
          src={heroImageUrl}
          alt={`Desa ${identity.namaDesa}`}
          fill
          className="object-cover opacity-35"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061E2B] via-[#061E2B]/65 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end p-14 text-white space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 w-fit text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-cyan-300" />
            Zona Administrasi Website Publik
          </div>
          <h2 className="text-3xl font-extrabold leading-tight">
            Kendali Penuh Konten, Layanan Surat &amp; Hak Akses Sistem
          </h2>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            Portal ini berdiri sendiri terpisah dari Sistem Manajemen Desa untuk menjaga keamanan data dan pemisahan tugas antar operator.
          </p>
        </div>
      </div>
    </div>
  );
}
