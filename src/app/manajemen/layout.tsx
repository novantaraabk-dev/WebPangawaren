'use client';

import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { ManajemenSidebar } from '@/components/layout/ManajemenSidebar';
import { WorkspaceIdentityBar } from '@/components/layout/WorkspaceIdentityBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { Toaster } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';
import { Settings, Loader2, ArrowRightLeft } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useFirebase, useFirestore } from '@/firebase';
import { useVillageIdentity } from '@/lib/village-identity';
import { canAccessManajemen, isBootstrapSuperadminEmail } from '@/lib/auth-sync';
import { doc, getDoc } from 'firebase/firestore';

function ManagementGuard({ children }: { children: React.ReactNode }) {
  const { auth, user, isUserLoading } = useFirebase();
  const db = useFirestore();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  useVillageIdentity();

  useEffect(() => {
    if (!isUserLoading) {
      const activeUser = user || auth?.currentUser;

      if (!activeUser) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('isAdmin');
          localStorage.removeItem('adminEmail');
          localStorage.removeItem('adminRole');
          localStorage.removeItem('lastWorkspace');
        }
        setAuthorized(false);
        router.replace('/manajemen/login');
        return;
      }

      const checkManagementAccess = async () => {
        const email = activeUser.email?.toLowerCase() || '';

        // 1. ISOLASI: Blokir akun Admin Absensi & Perangkat Absensi dari Manajemen Desa
        if (email.endsWith('@pangawaren.id') || email === 'adminpangawaren@pangawaren.id') {
          if (email.startsWith('adminpangawaren') || email === 'admin@pangawaren.id') {
            setAuthorized(false);
            router.replace('/absensi-admin/dashboard');
            return;
          }
          setAuthorized(false);
          router.replace('/absensi/dashboard');
          return;
        }

        // 2. Izinkan email bootstrap Superadmin resmi desa
        if (isBootstrapSuperadminEmail(email)) {
          setAuthorized(true);
          return;
        }

        // 3. Verifikasi ketat berbasis role di Firestore users/{uid}
        if (db) {
          try {
            const userSnap = await getDoc(doc(db, 'users', activeUser.uid));
            if (userSnap.exists()) {
              const uData = userSnap.data();
              if (canAccessManajemen(uData?.role, email, uData?.status)) {
                setAuthorized(true);
                return;
              }
              if (['admin_website', 'admin', 'admin_desa'].includes(uData?.role) && uData?.status !== 'disabled') {
                setAuthorized(false);
                router.replace('/admin');
                return;
              }
            }
          } catch (err) {
            console.error('Error verifying management access:', err);
          }
        }

        if (typeof window !== 'undefined') {
          localStorage.removeItem('isAdmin');
          localStorage.removeItem('adminEmail');
          localStorage.removeItem('adminRole');
          localStorage.removeItem('lastWorkspace');
        }
        setAuthorized(false);
        router.replace('/manajemen/login');
      };

      checkManagementAccess();
    }
  }, [user, auth, isUserLoading, router, db]);

  if (isUserLoading || !authorized) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFB] dark:bg-[#070D14] font-sans">
        <div className="flex flex-col items-center bg-white dark:bg-[#0D1722] p-8 rounded-2xl border border-[#061E2B]/10 dark:border-white/10 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-[#EEF5F8] dark:bg-cyan-950/60 flex items-center justify-center mb-4">
            <Loader2 className="h-6 w-6 animate-spin text-[#0E7490] dark:text-cyan-300" />
          </div>
          <p className="text-xs font-bold text-[#061E2B] dark:text-slate-200 uppercase tracking-wider">
            Memverifikasi Akses Manajemen Desa...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default function ManajemenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const isLoginRoute = pathname === '/manajemen/login' || pathname?.startsWith('/manajemen/login/');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (isLoginRoute) {
    return (
      <>
        {children}
        <Toaster />
      </>
    );
  }

  if (!mounted) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#F8FAFB] dark:bg-[#070D14]">
        <div className="flex flex-col items-center bg-white dark:bg-[#0D1722] p-8 rounded-2xl border border-[#061E2B]/10 dark:border-white/10 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E7490] dark:text-cyan-300" />
        </div>
      </div>
    );
  }

  return (
    <ManagementGuard>
      <SidebarProvider>
        <div className="ws-shell ws-manajemen flex min-h-screen w-full overflow-hidden bg-[#F8FAFC] text-[#0F172A] font-sans transition-colors duration-300">
          <ManajemenSidebar />
          <SidebarInset className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC] transition-colors duration-300">
            {/* Header Mobile (Putih Cerah & Deep Emerald) */}
            <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-4 md:hidden text-slate-900 shadow-xs">
              <div className="flex items-center gap-2">
                <SidebarTrigger className="h-9 w-9 rounded-xl bg-[#059669] hover:bg-[#047857] text-white shadow-md active:scale-95 transition-all" />
                <span className="font-hero font-extrabold text-sm text-slate-900 uppercase tracking-wider">Manajemen Desa</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Link href="/admin/surat">
                  <Button variant="outline" size="sm" className="h-8 px-2.5 text-[10px] font-condensed font-extrabold uppercase text-[#0284C7] bg-[#0284C7]/10 border-[#0284C7]/30 hover:bg-[#0284C7]/20 gap-1 rounded-full">
                    <ArrowRightLeft className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span className="hidden min-[380px]:inline">Web Admin</span>
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" asChild className="rounded-full h-8 w-8 text-slate-600 hover:text-[#059669] hover:bg-slate-100">
                  <Link href="/manajemen/settings">
                    <Settings className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </header>

            <WorkspaceIdentityBar workspace="manajemen" />

            {/* Main Content Area */}
            <main className="flex-1 w-full max-w-screen-2xl mx-auto p-0 overflow-y-auto bg-[#F8FAFC] transition-colors duration-300">
              <div className="pb-24 md:pb-8">
                {children}
              </div>
            </main>
          </SidebarInset>
        </div>
        <BottomNav />
        <Toaster />
      </SidebarProvider>
    </ManagementGuard>
  );
}
