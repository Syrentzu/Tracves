"use client";

import Link from "next/link";
import {
  Calculator,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  SlidersHorizontal,
  FileText,
  Sparkles,
  Lock,
  CheckCircle2,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import TypewriterAnimation from "@/components/TypewriterAnimation";
import { useInvestment } from "@/context/InvestmentContext";

const TYPEWRITER_PHRASES = [
  "mau invest, pelajari dan hitung di tracvest",
  "tracvest adalah perencana investasi client-side yang masih dalam tahap pengembangan.",
  "simulasikan target inflasi, profil risiko, dan stress test secara gratis & privat.",
];

export default function HomePage() {
  const {
    isHydrated,
    hasSavedPlan,
    finalizedData,
    draftData,
    getNextRequiredStep,
  } = useInvestment();

  const savedGoalName =
    finalizedData.goalData?.goalName || draftData.goalData?.goalName;
  const nextRequiredStep = getNextRequiredStep();

  return (
    <div className="w-full max-w-full space-y-6 sm:space-y-8">
      {/* Hero Section Full-Width Soft Alabaster */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-4 sm:p-10 lg:p-12 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Kolom Kiri (7/12): Typewriter, Penjelasan Jujur & CTA */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1.5 text-[14px] sm:text-base font-bold text-[#1B4332]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D97706]" />
              <span>tracves v0.5.2 · 100% Client-Side &amp; Gratis</span>
            </div>

            <div className="space-y-2.5 sm:space-y-3">
              <BrandLogo size="lg" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#18181B] break-words">
                Perencana Investasi Pintar Berbasis Simulasi Realistis
              </h1>
            </div>

            {/* Area Efek Mesin Tik Berulang (Looping Typewriter) */}
            <TypewriterAnimation phrases={TYPEWRITER_PHRASES} />

            {/* Penjelasan Ringkas & Jujur */}
            <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
              <strong className="text-[#18181B]">tracvest</strong> adalah alat
              bantu perencanaan dan simulasi investasi berbasis{" "}
              <strong className="text-[#18181B]">client-side</strong> (100%
              gratis, tanpa server database, seluruh data tersimpan privat di
              browser Anda, dan masih dalam tahap pengembangan). Pelajari konsep
              dasar instrumen Indonesia lalu hitung strategi investasimu secara
              terstruktur dalam 5 langkah.
            </p>

            {/* Dua Tombol CTA Utama Proporsional */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/kalkulator/tujuan"
                className="min-h-[48px] inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 sm:px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#143326] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/30"
              >
                <Calculator className="h-5 w-5 shrink-0" />
                <span className="text-center">Mulai Hitung Rencana Investasi</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>

              <Link
                href="/edukasi"
                className="min-h-[48px] inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-[#18181B] bg-[#18181B] px-5 sm:px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-300"
              >
                <BookOpen className="h-5 w-5 shrink-0 text-[#A7F3D0]" />
                <span className="text-center">Pelajari Instrumen Investasi</span>
              </Link>
            </div>

            {isHydrated && hasSavedPlan && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-[15px] sm:text-base">
                <span className="flex items-start sm:items-center gap-2 text-zinc-700 break-words">
                  <CheckCircle2 className="mt-0.5 sm:mt-0 h-5 w-5 shrink-0 text-[#1B4332]" />
                  <span>
                    Tersimpan rencana terakhir:{" "}
                    <strong className="text-[#18181B]">
                      {savedGoalName || "Tujuan Investasi"}
                    </strong>
                  </span>
                </span>
                <Link
                  href={nextRequiredStep.path}
                  className="inline-flex min-h-[44px] items-center font-bold text-[#1B4332] underline underline-offset-4 hover:text-[#143326]"
                >
                  Lanjutkan (Langkah {nextRequiredStep.id}:{" "}
                  {nextRequiredStep.title})
                </Link>
              </div>
            )}
          </div>

          {/* Kolom Kanan (5/12): Ringkasan Alur 5 Langkah */}
          <div className="lg:col-span-5 rounded-2xl border border-stone-200/80 bg-[#F6F7F5] p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#18181B]">
                Alur 5 Langkah Terstruktur
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-[13px] sm:text-base font-bold text-[#1B4332]">
                <Lock className="h-4 w-4 shrink-0 text-[#1B4332]" />
                <span>Finalisasi Manual</span>
              </span>
            </div>

            <ol className="space-y-3 text-[15px] sm:text-base">
              {[
                {
                  num: "1",
                  title: "Tujuan & Jadwal Evaluasi",
                  desc: "Target dana + asumsi inflasi serta 7 opsi evaluasi (mingguan hingga tahunan).",
                },
                {
                  num: "2",
                  title: "Kuesioner Profil Risiko",
                  desc: "5 pertanyaan psikologi & horizon untuk memetakan profil Konservatif, Moderat, atau Agresif.",
                },
                {
                  num: "3",
                  title: "Simulasi Stress Test",
                  desc: "Uji ketahanan rencana terhadap penurunan return dan lonjakan inflasi.",
                },
                {
                  num: "4",
                  title: "Saran & Pemilihan Produk",
                  desc: "Bandingkan platform resmi, minimal modal, masa pencairan, pajak, dan syarat.",
                },
                {
                  num: "5",
                  title: "Hasil Lengkap & PDF 5 Halaman",
                  desc: "Grafik proyeksi, checklist evaluasi, dan ekspor laporan PDF anti-overflow.",
                },
              ].map((item) => (
                <li
                  key={item.num}
                  className="flex items-start gap-3 rounded-xl border border-stone-200/80 bg-white p-3.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1B4332] text-sm sm:text-base font-extrabold text-white">
                    {item.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[#18181B] break-words">
                      {item.title}
                    </div>
                    <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Kartu Keunggulan Inti (3 Kolom Responsif) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#1B4332]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#18181B]">
            100% Privat di Browser
          </h3>
          <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
            Tidak memerlukan login maupun server database eksternal. Seluruh
            perhitungan berjalan langsung di perangkat Anda dan tersimpan di{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-[#18181B]">
              localStorage
            </code>
            .
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#1B4332]">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#18181B]">
            Simulasi Realistis &amp; Stress Test
          </h3>
          <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
            Menghitung target dana setelah inflasi, potongan pajak dan biaya
            produk di Indonesia, hingga skenario pesimis agar rencana lebih siap
            menghadapi gejolak pasar.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#1B4332]">
            <FileText className="h-5 w-5" />
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#18181B]">
            Laporan PDF 5 Halaman
          </h3>
          <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
            Cetak ringkasan eksekutif, rincian kuesioner risiko, stress test,
            detail produk terpilih, serta tabel proyeksi tahunan dalam dokumen
            PDF yang rapi.
          </p>
        </div>
      </section>
    </div>
  );
}
