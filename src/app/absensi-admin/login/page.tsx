"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore } from "@/firebase"
import { ShieldCheck, Eye, EyeOff, ArrowLeft, ArrowRight, User, KeyRound, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth"
import { doc, setDoc, collection, query, where, getDocs, getDoc, limit } from "firebase/firestore"
import { INTERNAL_USERS } from "@/lib/internal-users"
import { canAccessAdminAbsensi } from "@/lib/auth-sync"
import Link from "next/link"
import { ScrambleDecodeText, TrackingBlurText } from "@/components/landing/TypographyEffects"

const loginSchema = z.object({
  username: z.string().min(1, "Username admin diperlukan."),
  password: z.string().min(1, "Password admin diperlukan."),
})

export default function AdminAbsensiLoginPage() {
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Tandai komponen mounted (tidak memaksa signOut otomatis agar tidak mengganggu sesi tab lain)
  useEffect(() => {
    setMounted(true)
  }, [])

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  })

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    if (!db || !auth) return
    setIsProcessing(true)
    try {
      const cleanUsername = values.username.trim().toLowerCase()

      // 0. ISOLASI: Cek apakah akun terdaftar sebagai perangkat desa di koleksi 'personel'
      try {
        const personelQuery = query(collection(db, "personel"), where("username", "==", cleanUsername), limit(1))
        const querySnap = await getDocs(personelQuery)
        if (!querySnap.empty) {
          const uData = querySnap.docs[0].data()
          if (uData.role === "perangkat") {
            throw new Error(
              "Akun Anda terdaftar sebagai Perangkat Desa. Silakan login melalui Portal Presensi Mandiri (/absensi/login)."
            )
          }
        }
      } catch (checkErr: any) {
        if (checkErr.message?.includes("Perangkat Desa")) {
          throw checkErr
        }
      }

      const targetAdmin = INTERNAL_USERS.find(
        (u) => u.username === cleanUsername && (u.role === "admin_absensi" || u.role === "admin")
      )

      const targetEmail = targetAdmin
        ? targetAdmin.email
        : cleanUsername.includes("@")
          ? cleanUsername
          : `${cleanUsername}@pangawaren.id`

      try {
        await setPersistence(auth, browserSessionPersistence)
        // Coba masuk langsung dengan email & password
        const userCred = await signInWithEmailAndPassword(auth, targetEmail, values.password)
        await userCred.user.getIdToken(true)

        // Verifikasi kembali setelah auth: pastikan akun memiliki hak akses Admin Absensi (users/{uid} atau personel/{uid})
        const authedEmail = userCred.user.email?.toLowerCase() || ""
        const [personelDoc, userDoc] = await Promise.all([
          getDoc(doc(db, "personel", userCred.user.uid)).catch(() => null),
          getDoc(doc(db, "users", userCred.user.uid)).catch(() => null),
        ])

        const pData = personelDoc?.exists() ? personelDoc.data() : null
        const uData = userDoc?.exists() ? userDoc.data() : null

        if (pData?.role === "perangkat") {
          await signOut(auth)
          throw new Error(
            "Akun Anda terdaftar sebagai Perangkat Desa. Silakan login melalui Portal Presensi Mandiri (/absensi/login)."
          )
        }

        if (uData?.status === "disabled" || pData?.aktif === false) {
          await signOut(auth)
          throw new Error("Akun Admin Absensi Anda sedang dinonaktifkan.")
        }

        const isAllowedViaUsers = canAccessAdminAbsensi(uData?.role, authedEmail, uData?.status)
        const isAllowedViaPersonel =
          pData?.role === "admin" || pData?.role === "admin_absensi" || pData?.username === "adminpangawaren"

        if (!isAllowedViaUsers && !isAllowedViaPersonel) {
          await signOut(auth)
          throw new Error(
            "Akun ini tidak memiliki hak akses Admin Absensi. Pastikan role di Pengaturan Akun adalah Admin Absensi atau Superadmin."
          )
        }
      } catch (authErr: any) {
        // Jika targetAdmin ada di INTERNAL_USERS tapi belum terdaftar di Firebase Auth
        if (targetAdmin && (authErr.code === "auth/user-not-found" || authErr.code === "auth/invalid-credential")) {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, targetAdmin.email, values.password)
            // Daftarkan di Firestore personel agar terverifikasi role-nya
            await setDoc(
              doc(db, "personel", userCredential.user.uid),
              {
                uid: userCredential.user.uid,
                email: targetAdmin.email,
                username: cleanUsername,
                nama: targetAdmin.nama,
                role: targetAdmin.role || "admin",
                aktif: true,
                updated_at: new Date().toISOString(),
              },
              { merge: true }
            )
          } catch {
            throw authErr
          }
        } else {
          throw authErr
        }
      }

      toast({
        title: "Login Admin Berhasil",
        description: "Selamat datang di Panel Monitoring & Rekapitulasi Presensi.",
      })
      router.push("/absensi-admin/dashboard/")
    } catch (error: any) {
      let msg = "Gagal masuk ke panel admin absensi."
      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        msg = "Username atau kata sandi administrator salah."
      } else {
        msg = error.message || msg
      }
      toast({ variant: "destructive", title: "Akses Ditolak", description: msg })
    } finally {
      setIsProcessing(false)
    }
  }

  if (!mounted) {
    return (
      <div className="ws-shell ws-absensi-admin flex min-h-screen items-center justify-center bg-[#161224]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C084FC]" />
      </div>
    )
  }

  return (
    <div className="ws-shell ws-absensi-admin min-h-screen bg-[#161224] flex items-center justify-center p-4 sm:p-6 text-[#F5F3FF] font-sans">
      <div className="rounded-[28px] sm:rounded-[34px] w-full max-w-[440px] p-7 sm:p-10 bg-[#1F1933]/95 border border-[#C084FC]/30 relative shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
        {/* Tombol Kembali ke Login Utama */}
        <Link
          href="/login"
          title="Kembali ke Portal Login Utama"
          className="h-10 w-10 rounded-full bg-white/[0.06] hover:bg-[#C084FC]/20 border border-white/12 text-[#A99EC4] hover:text-[#C084FC] flex items-center justify-center absolute left-6 top-6 transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        {/* Badge Pill Header */}
        <div className="flex justify-center mb-3 pt-2">
          <span className="px-3.5 py-1 rounded-full font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#C084FC] bg-[#C084FC]/12 border border-[#C084FC]/35">
            VIOLET WORKSPACE • ADMIN PRESENSI
          </span>
        </div>

        {/* Emblem Ikon */}
        <div className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center mb-4 bg-[#C084FC]/15 border border-[#C084FC]/35">
          <ShieldCheck className="h-8 w-8 text-[#C084FC]" />
        </div>

        {/* Judul & Keterangan */}
        <div className="text-center space-y-1.5 mb-6">
          <h1 className="text-2xl sm:text-[26px] font-sans font-bold tracking-tight text-[#F5F3FF]">
            <ScrambleDecodeText text="Admin Absensi" triggerOnMount durationMs={680} />
          </h1>
          <TrackingBlurText
            triggerOnMount
            delay={0.14}
            className="text-xs text-[#A99EC4] font-sans max-w-xs mx-auto leading-relaxed"
          >
            Panel monitoring kehadiran harian, verifikasi status, dan rekapitulasi data aparatur desa
          </TrackingBlurText>
        </div>

        {/* Form Login Admin */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" autoComplete="off">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#C084FC] ml-1">
                    Username Admin
                  </FormLabel>
                  <FormControl>
                    <div className="rounded-xl flex items-center px-3.5 h-12 bg-[#161224] border border-[#C084FC]/25 focus-within:border-[#C084FC] focus-within:ring-2 focus-within:ring-[#C084FC]/25 transition-all">
                      <User className="h-4 w-4 text-[#C084FC]/70 shrink-0" />
                      <input
                        placeholder="adminpangawaren"
                        {...field}
                        className="w-full border-0 bg-transparent text-sm font-medium text-[#F5F3FF] placeholder:text-[#A99EC4]/60 focus:outline-none focus:ring-0 px-2.5"
                        autoComplete="off"
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-red-600 ml-1" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#C084FC] ml-1">
                    Kata Sandi
                  </FormLabel>
                  <FormControl>
                    <div className="rounded-xl flex items-center px-3.5 h-12 bg-[#161224] border border-[#C084FC]/25 focus-within:border-[#C084FC] focus-within:ring-2 focus-within:ring-[#C084FC]/25 transition-all">
                      <KeyRound className="h-4 w-4 text-[#C084FC]/70 shrink-0" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        {...field}
                        className="w-full border-0 bg-transparent text-sm font-medium text-[#F5F3FF] placeholder:text-[#A99EC4]/60 focus:outline-none focus:ring-0 px-2.5"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPassword(!showPassword)}
                        className="p-1 text-[#A99EC4] hover:text-[#C084FC] transition-colors cursor-pointer shrink-0"
                        aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-rose-400 ml-1" />
                </FormItem>
              )}
            />

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full h-12 rounded-xl bg-[#C084FC] hover:bg-[#a855f7] text-[#140F22] text-xs sm:text-sm font-sans font-extrabold uppercase tracking-wider shadow-[0_12px_28px_-8px_rgba(192,132,252,0.45)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-60 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  <span>Memverifikasi Admin...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-amber-400" />
                  <span>Masuk Panel Admin</span>
                </>
              )}
            </button>
          </form>
        </Form>

        {/* Footer Link & Akses Cepat */}
        <div className="pt-5 mt-6 border-t border-slate-300/60 flex flex-col items-center gap-2 text-center">
          <Link
            href="/absensi/login"
            className="text-[11px] font-sans text-slate-600 hover:text-emerald-800 transition-colors flex items-center gap-1 font-semibold group"
          >
            <span>Bukan Admin? Masuk Presensi Karyawan</span>
            <ArrowRight className="h-3 w-3 text-emerald-700 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="text-[10px] font-sans font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-800 transition-colors inline-flex items-center gap-1 mt-1"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Kembali ke Portal Login Utama</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
