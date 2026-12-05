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
      {/* Hero Section Full-Width Soft Glacier */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D5E5E5] bg-white p-4 sm:p-10 lg:p-12 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Kolom Kiri (7/12): Typewriter, Penjelasan Jujur & CTA */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1.5 text-[14px] sm:text-base font-bold text-[#0D7377]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#E06D53]" />
              <span>tracves v1.1.0 · 100% Client-Side &amp; Gratis</span>
            </div>

            <div className="space-y-2.5 sm:space-y-3">
              <BrandLogo size="lg" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1E293B] break-words">
                Perencana Investasi Pintar Berbasis Simulasi Realistis
              </h1>
            </div>

            {/* Area Efek Mesin Tik Berulang (Looping Typewriter) */}
            <TypewriterAnimation phrases={TYPEWRITER_PHRASES} />

            {/* Penjelasan Ringkas & Jujur */}
            <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
              <strong className="text-[#1E293B]">tracvest</strong> adalah alat
              bantu perencanaan dan simulasi investasi berbasis{" "}
              <strong className="text-[#1E293B]">client-side</strong> (100%
              gratis, tanpa server database, seluruh data tersimpan privat di
              browser Anda, dan masih dalam tahap pengembangan). Pelajari konsep
              dasar instrumen Indonesia lalu hitung strategi investasimu secara
              terstruktur dalam menu <strong className="text-[#1E293B]">Planner</strong>.
            </p>

            {/* Dua Tombol CTA Utama Proporsional */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/planner/tujuan"
                className="min-h-[48px] inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-5 sm:px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255] focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30"
              >
                <Calculator className="h-5 w-5 shrink-0" />
                <span className="text-center">Mulai Hitung Rencana Investasi</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>

              <Link
                href="/edukasi"
                className="min-h-[48px] inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-[#1E293B] bg-[#1E293B] px-5 sm:px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <BookOpen className="h-5 w-5 shrink-0 text-[#14B8A6]" />
                <span className="text-center">Pelajari Instrumen Investasi</span>
              </Link>
            </div>

            {isHydrated && hasSavedPlan && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-3 text-[15px] sm:text-base">
                <span className="flex items-start sm:items-center gap-2 text-[#475569] break-words">
                  <CheckCircle2 className="mt-0.5 sm:mt-0 h-5 w-5 shrink-0 text-[#14B8A6]" />
                  <span>
                    Tersimpan rencana terakhir:{" "}
                    <strong className="text-[#1E293B]">
                      {savedGoalName || "Tujuan Investasi"}
                    </strong>
                  </span>
                </span>
                <Link
                  href={nextRequiredStep.path}
                  className="inline-flex min-h-[44px] items-center font-bold text-[#0D7377] underline underline-offset-4 hover:text-[#095255]"
                >
                  Lanjutkan (Langkah {nextRequiredStep.id}:{" "}
                  {nextRequiredStep.title})
                </Link>
              </div>
            )}
          </div>

          {/* Kolom Kanan (5/12): Ringkasan Alur 5 Langkah */}
          <div className="lg:col-span-5 rounded-2xl border border-[#D5E5E5] bg-[#F4F9F9] p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E5E5] pb-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
                Alur 5 Menu Terhubung
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3 py-1 text-[13px] sm:text-base font-bold text-[#0D7377]">
                <Lock className="h-4 w-4 shrink-0 text-[#0D7377]" />
                <span>Finalisasi Manual</span>
              </span>
            </div>

            <ol className="space-y-3 text-[15px] sm:text-base">
              {[
                {
                  num: "1",
                  title: "Tujuan & Arus Kas",
                  desc: "Target dana + asumsi inflasi, saving ratio, dan 7 opsi evaluasi (mingguan–tahunan).",
                },
                {
                  num: "2",
                  title: "Profil & Risiko",
                  desc: "Kuesioner 8 pertanyaan terstruktur dengan acakan Fisher-Yates dan 3 dimensi risiko.",
                },
                {
                  num: "3",
                  title: "Simulasi & Stres",
                  desc: "Uji ketahanan 3 skenario, market crash shock, dan jeda setoran darurat.",
                },
                {
                  num: "4",
                  title: "Produk OJK & Mix",
                  desc: "Filter katalog, bandingkan 2 produk, dan simulasikan mix portofolio 1–3 instrumen.",
                },
                {
                  num: "5",
                  title: "Hasil & PDF 10 Hal",
                  desc: "Bento dashboard, tabel proyeksi riil tahunan, checklist, dan laporan PDF 10 halaman.",
                },
              ].map((item) => (
                <li
                  key={item.num}
                  className="flex items-start gap-3 rounded-xl border border-[#D5E5E5] bg-white p-3.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0D7377] text-sm sm:text-base font-extrabold text-white">
                    {item.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[#1E293B] break-words">
                      {item.title}
                    </div>
                    <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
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
        <div className="rounded-2xl border border-[#D5E5E5] bg-white p-5 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
            100% Privat di Browser
          </h3>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Tidak memerlukan login maupun server database eksternal. Seluruh
            perhitungan berjalan langsung di perangkat Anda dan tersimpan di{" "}
            <code className="rounded bg-[#E6F4F4] px-1.5 py-0.5 text-[#1E293B]">
              localStorage
            </code>
            .
          </p>
        </div>

        <div className="rounded-2xl border border-[#D5E5E5] bg-white p-5 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377]">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
            Simulasi Realistis &amp; Stress Test
          </h3>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Menghitung target dana setelah inflasi, potongan pajak dan biaya
            produk di Indonesia, hingga skenario pesimis agar rencana lebih siap
            menghadapi gejolak pasar.
          </p>
        </div>

        <div className="rounded-2xl border border-[#D5E5E5] bg-white p-5 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377]">
            <FileText className="h-5 w-5" />
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
            Laporan PDF 10 Halaman
          </h3>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Cetak ringkasan eksekutif, rincian kuesioner risiko, stress test,
            detail produk terpilih, serta tabel proyeksi tahunan dalam dokumen
            PDF yang rapi.
          </p>
        </div>
      </section>
    </div>
  );
}
