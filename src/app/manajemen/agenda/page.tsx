"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, FilePlus, Globe, RefreshCw, ExternalLink, Settings, AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { RincianKegiatan } from "@/components/agenda/RincianKegiatan"
import { InputAgendaForm } from "@/components/agenda/InputAgendaForm"
import { useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { doc } from "firebase/firestore"
import { DriveSettingsInfo } from "@/lib/types"
import { buildGoogleCalendarEmbedUrl, resolveCalendarId } from "@/lib/google-config"

export default function AgendaPage() {
  const db = useFirestore()
  const { user } = useUser()
  const [iframeKey, setIframeKey] = useState(0)

  const driveSettingsRef = useMemoFirebase(
    () => (db ? doc(db, "driveSettings", "default") : null),
    [db]
  )
  const { data: driveSettings, isLoading: isDriveLoading } = useDoc<DriveSettingsInfo>(driveSettingsRef, {
    realtime: true,
  })

  const villageSettingsRef = useMemoFirebase(
    () => (db ? doc(db, "settings", "village") : null),
    [db]
  )
  const { data: villageSettings } = useDoc(villageSettingsRef)

  const userDocRef = useMemoFirebase(
    () => (db && user ? doc(db, "users", user.uid) : null),
    [db, user]
  )
  const { data: userData } = useDoc(userDocRef)

  const activeCalendarId = useMemo(
    () =>
      resolveCalendarId(
        driveSettings?.calendarId,
        villageSettings?.googleCalendarId,
        userData?.googleCalendarId
      ),
    [driveSettings, villageSettings, userData]
  )

  const calendarEmbedUrl = useMemo(
    () => buildGoogleCalendarEmbedUrl(activeCalendarId),
    [activeCalendarId]
  )

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-6xl mx-auto font-sans">
      <header className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-[#ECE8E1] shadow-[inset_2px_2px_5px_#c8c4be,inset_-2px_-2px_5px_#ffffff] border border-stone-300/40 text-emerald-800 flex items-center justify-center shrink-0">
          <Calendar className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-condensed font-extrabold text-slate-900 uppercase tracking-tight">
            Agenda Kegiatan Desa
          </h1>
          <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">
            Manajemen Kalender & Penjadwalan Acara Pemerintahan Desa
          </p>
        </div>
      </header>

      <Tabs defaultValue="rincian" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-14 bg-[#ECE8E1] p-1.5 rounded-2xl shadow-[inset_2px_2px_5px_#c8c4be,inset_-2px_-2px_5px_#ffffff] border border-stone-300/40 text-stone-600">
          <TabsTrigger
            value="rincian"
            className="gap-2 text-[10px] sm:text-xs font-condensed font-black uppercase rounded-xl h-full data-[state=active]:bg-[#ECE8E1] data-[state=active]:text-slate-900 data-[state=active]:shadow-[4px_4px_10px_#c8c4be,-4px_-4px_10px_#ffffff] data-[state=active]:border data-[state=active]:border-white/80 text-stone-600 hover:text-slate-900 transition-all"
          >
            <Calendar className="h-4 w-4 text-emerald-700" />
            Rincian Agenda
          </TabsTrigger>
          <TabsTrigger
            value="input"
            className="gap-2 text-[10px] sm:text-xs font-condensed font-black uppercase rounded-xl h-full data-[state=active]:bg-[#ECE8E1] data-[state=active]:text-slate-900 data-[state=active]:shadow-[4px_4px_10px_#c8c4be,-4px_-4px_10px_#ffffff] data-[state=active]:border data-[state=active]:border-white/80 text-stone-600 hover:text-slate-900 transition-all"
          >
            <FilePlus className="h-4 w-4 text-stone-700" />
            Input Jadwal Baru
          </TabsTrigger>
          <TabsTrigger
            value="visual"
            className="gap-2 text-[10px] sm:text-xs font-condensed font-black uppercase rounded-xl h-full data-[state=active]:bg-[#ECE8E1] data-[state=active]:text-slate-900 data-[state=active]:shadow-[4px_4px_10px_#c8c4be,-4px_-4px_10px_#ffffff] data-[state=active]:border data-[state=active]:border-white/80 text-stone-600 hover:text-slate-900 transition-all"
          >
            <Globe className="h-4 w-4 text-sky-700" />
            Tampilan Kalender
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rincian" className="mt-6">
          <RincianKegiatan />
        </TabsContent>

        <TabsContent value="input" className="mt-6">
          <InputAgendaForm />
        </TabsContent>

        <TabsContent value="visual" className="mt-6 space-y-4">
          <div className="bg-[#ECE8E1] shadow-[6px_6px_14px_#c8c4be,-6px_-6px_14px_#ffffff] border border-white/60 rounded-3xl overflow-hidden p-3 sm:p-4 space-y-3">
            {/* Bar Status & Aksi Sinkronisasi Google Calendar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 min-w-0">
                {isDriveLoading ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-stone-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-700" />
                    Memuat konfigurasi Google Calendar...
                  </span>
                ) : calendarEmbedUrl ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-900 bg-emerald-600/10 border border-emerald-600/20 px-3 py-1 rounded-xl truncate max-w-full">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate font-mono">{activeCalendarId}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-900 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-xl">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    ID Google Calendar belum berupa alamat email / Calendar ID
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {calendarEmbedUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIframeKey((k) => k + 1)}
                      className="h-8 px-3 rounded-xl text-[11px] font-condensed font-black uppercase bg-[#ECE8E1] shadow-[3px_3px_7px_#c8c4be,-3px_-3px_7px_#ffffff] border border-white/70 text-slate-800 hover:text-emerald-700 active:scale-95 transition-all inline-flex items-center gap-1.5"
                      title="Muat ulang tampilan Google Calendar"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Muat Ulang
                    </button>
                    <a
                      href={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(activeCalendarId)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-xl text-[11px] font-condensed font-black uppercase bg-emerald-700 hover:bg-emerald-800 text-white shadow-[3px_3px_7px_#c8c4be,-3px_-3px_7px_#ffffff] active:scale-95 transition-all inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Buka Google Calendar
                    </a>
                  </>
                )}
              </div>
            </div>

            {isDriveLoading ? (
              <div className="aspect-[4/3] md:aspect-video w-full rounded-2xl bg-[#ECE8E1] shadow-[inset_2px_2px_5px_#c8c4be,inset_-2px_-2px_5px_#ffffff] border border-stone-300/40 flex flex-col items-center justify-center gap-2 text-stone-500">
                <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
                <p className="text-xs font-condensed font-black uppercase tracking-wider">
                  Menghubungkan ke Google Calendar...
                </p>
              </div>
            ) : calendarEmbedUrl ? (
              <div className="aspect-[4/3] md:aspect-video w-full rounded-2xl overflow-hidden shadow-[inset_2px_2px_5px_#c8c4be,inset_-2px_-2px_5px_#ffffff] border border-stone-300/40 bg-white">
                <iframe
                  key={`${calendarEmbedUrl}-${iframeKey}`}
                  src={calendarEmbedUrl}
                  style={{ border: 0 }}
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  title={`Google Calendar ${activeCalendarId}`}
                  className="w-full h-full"
                ></iframe>
              </div>
            ) : (
              <div className="aspect-[4/3] md:aspect-video w-full rounded-2xl bg-[#ECE8E1] shadow-[inset_2px_2px_5px_#c8c4be,inset_-2px_-2px_5px_#ffffff] border border-stone-300/40 flex flex-col items-center justify-center p-6 text-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 flex items-center justify-center">
                  <Calendar className="h-6 w-6" />
                </div>
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-condensed font-extrabold uppercase text-slate-900">
                    Google Calendar Belum Tersambung untuk Tampilan Embed
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Masukkan alamat email Google atau Calendar ID (contoh:{" "}
                    <code className="font-mono font-bold text-slate-800">namaakun@gmail.com</code>) pada kolom{" "}
                    <strong>Google Calendar ID</strong> di menu Pengaturan agar tampilan kalender otomatis tersambung.
                  </p>
                </div>
                <Link
                  href="/admin/settings"
                  className="h-9 px-4 rounded-xl text-xs font-condensed font-black uppercase bg-emerald-700 hover:bg-emerald-800 text-white shadow-[3px_3px_8px_#c8c4be,-3px_-3px_8px_#ffffff] inline-flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Atur di /admin/settings
                </Link>
              </div>
            )}
          </div>

          <p className="text-[10px] text-center text-stone-500 font-bold uppercase tracking-widest font-condensed">
            * Tersambung otomatis ke Google Calendar ({activeCalendarId || "belum diatur"}) dari pengaturan sistem. Jika kalender tampak kosong saat belum login Google, pastikan izin berbagi kalender diaktifkan ke publik.
          </p>
        </TabsContent>
      </Tabs>
    </div>
  )
}
