"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2, Plane, Printer, Map, PieChart, Settings } from "lucide-react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SppdUpload } from "@/components/sppd/SppdUpload"
import { SppdCetakForm } from "@/components/sppd/SppdCetakForm"
import { SppdRekap } from "@/components/sppd/SppdRekap"
import { SppdSettingsForm } from "@/components/sppd/SppdSettingsForm"
import { useUser } from "@/firebase"
import {
  MaskRevealText,
  ScrambleDecodeText,
  SplitTextReveal,
  TrackingBlurText,
} from "@/components/landing/TypographyEffects"

export default function SppdPage() {
  const { user, isUserLoading } = useUser()
  const [activeTab, setActiveTab] = useState("pengajuan")
  const [selectedSppdForPrint, setSelectedSppdForPrint] = useState<any>(null)

  if (isUserLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F7F9F8]">
        <div className="h-12 w-12 rounded-2xl bg-[#070b10] flex items-center justify-center shadow-sm">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-300" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] gap-4 p-4 text-center font-sans">
        <h2 className="text-xl font-bold font-condensed uppercase text-slate-900">Akses Dibatasi</h2>
        <p className="text-slate-500 text-xs">Silakan login untuk mengelola Manajemen SPPD Desa.</p>
        <Button asChild className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-condensed font-extrabold uppercase">
          <Link href="/manajemen/login">Login Sekarang</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-4xl mx-auto font-sans">
      <header className="flex items-center gap-3.5">
        <Button variant="ghost" size="icon" asChild className="rounded-xl h-10 w-10 text-slate-700 hover:bg-stone-200/60">
          <Link href="/manajemen/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-condensed font-extrabold text-slate-900 uppercase tracking-tight">
            <ScrambleDecodeText text="Manajemen SPPD Desa" triggerOnMount durationMs={650} />
          </h1>
          <TrackingBlurText triggerOnMount className="text-xs text-slate-500 font-medium">
            Sistem Pengelolaan Biaya Perjalanan Dinas &amp; Cetak Berkas Resmi
          </TrackingBlurText>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full h-auto sm:h-13 mb-6 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 gap-2">
          <TabsTrigger
            value="pengajuan"
            className="rounded-xl py-2.5 sm:py-0 gap-2 text-[10px] sm:text-xs font-condensed font-extrabold uppercase transition-all cursor-pointer"
          >
            <Map className="h-4 w-4" />
            Pengajuan
          </TabsTrigger>
          <TabsTrigger
            value="cetak"
            className="rounded-xl py-2.5 sm:py-0 gap-2 text-[10px] sm:text-xs font-condensed font-extrabold uppercase transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Cetak Dokumen
          </TabsTrigger>
          <TabsTrigger
            value="rekap"
            className="rounded-xl py-2.5 sm:py-0 gap-2 text-[10px] sm:text-xs font-condensed font-extrabold uppercase transition-all cursor-pointer"
          >
            <PieChart className="h-4 w-4" />
            Rekapitulasi
          </TabsTrigger>
          <TabsTrigger
            value="setting"
            className="rounded-xl py-2.5 sm:py-0 gap-2 text-[10px] sm:text-xs font-condensed font-extrabold uppercase transition-all cursor-pointer"
          >
            <Settings className="h-4 w-4" />
            Setting SPPD
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pengajuan" className="mt-0 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3.5 pb-4 border-b border-slate-200/70">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Plane className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-condensed font-black text-base sm:text-lg text-slate-900 uppercase tracking-tight leading-tight">
                  <MaskRevealText triggerOnMount>Formulir Pengajuan SPPD</MaskRevealText>
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-wider">Input rincian biaya dan tujuan perjalanan dinas</p>
              </div>
            </div>
            <SppdUpload onSuccess={() => setActiveTab("cetak")} />
          </div>
        </TabsContent>

        <TabsContent value="cetak" className="mt-0">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
             <div className="mb-6 flex items-center gap-3.5 pb-4 border-b border-slate-200/70">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Printer className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-condensed font-black text-base sm:text-lg text-slate-900 uppercase tracking-tight leading-tight">
                  <SplitTextReveal text="Cetak Dokumen Resmi" triggerOnMount />
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-wider">Cetak Surat Perintah Tugas &amp; Rincian SPPD Format PDF</p>
              </div>
            </div>
            <SppdCetakForm
              initialSelectedSppd={selectedSppdForPrint}
              onClearInitialSelected={() => setSelectedSppdForPrint(null)}
            />
          </div>
        </TabsContent>

        <TabsContent value="rekap" className="mt-0">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <PieChart className="h-4 w-4" />
              </div>
              <h3 className="font-condensed font-black uppercase text-slate-900 text-base tracking-tight">
                <MaskRevealText triggerOnMount>Rekapitulasi Histori SPPD</MaskRevealText>
              </h3>
            </div>
            <SppdRekap
              onSelectSppd={(sppd) => {
                setSelectedSppdForPrint(sppd)
                setActiveTab("cetak")
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="setting" className="mt-0">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-3.5 pb-4 border-b border-slate-200/70">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-condensed font-black text-base sm:text-lg text-slate-900 uppercase tracking-tight leading-tight">
                  <ScrambleDecodeText text="Setting SPPD" triggerOnMount durationMs={550} />
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-wider">
                  Pengaturan Dasar Surat Tugas, Pembebanan Anggaran SPD &amp; Pergantian Tahun Anggaran
                </p>
              </div>
            </div>
            <SppdSettingsForm />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
