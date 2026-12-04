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
    <div className="w-full space-y-8">
      {/* Hero Section Full-Width Nordic Mist */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 lg:p-12 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Kolom Kiri (7/12): Typewriter, Penjelasan Jujur & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-1.5 text-base font-bold text-[#1F5E4B]">
              <Sparkles className="h-4 w-4 text-[#257A61]" />
              tracves v0.5.1 · 100% Client-Side &amp; Gratis
            </div>

            <div className="space-y-3">
              <BrandLogo size="lg" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#1F1F23]">
                Perencana Investasi Pintar Berbasis Simulasi Realistis
              </h1>
            </div>

            {/* Area Efek Mesin Tik Berulang (Looping Typewriter) */}
            <TypewriterAnimation phrases={TYPEWRITER_PHRASES} />

            {/* Penjelasan Ringkas & Jujur */}
            <p className="text-base sm:text-lg leading-relaxed text-zinc-700">
              <strong className="text-[#1F1F23]">tracvest</strong> adalah alat
              bantu perencanaan dan simulasi investasi berbasis{" "}
              <strong className="text-[#1F1F23]">client-side</strong> (100%
              gratis, tanpa server database, seluruh data tersimpan privat di
              browser Anda, dan masih dalam tahap pengembangan). Pelajari konsep
              dasar instrumen Indonesia lalu hitung strategi investasimu secara
              terstruktur dalam 5 langkah.
            </p>

            {/* Dua Tombol CTA Utama Proporsional */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Link
                href="/kalkulator/tujuan"
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2.5 rounded-xl bg-[#335C67] px-6 py-4 text-base font-bold text-white shadow-sm transition hover:bg-[#274750] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30"
              >
                <Calculator className="h-5 w-5 shrink-0" />
                Mulai Hitung Rencana Investasi
                <ArrowRight className="h-5 w-5 shrink-0" />
              </Link>

              <Link
                href="/edukasi"
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2.5 rounded-xl border border-[#1F1F23] bg-[#1F1F23] px-6 py-4 text-base font-bold text-white shadow-sm transition hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-300"
              >
                <BookOpen className="h-5 w-5 shrink-0 text-[#A7F3D0]" />
                Pelajari Instrumen Investasi
              </Link>
            </div>

            {isHydrated && hasSavedPlan && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-3 text-base">
                <span className="flex items-center gap-2 text-zinc-700">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#257A61]" />
                  Tersimpan rencana terakhir:{" "}
                  <strong className="text-[#1F1F23]">
                    {savedGoalName || "Tujuan Investasi"}
                  </strong>
                </span>
                <Link
                  href={nextRequiredStep.path}
                  className="font-bold text-[#335C67] underline underline-offset-4 hover:text-[#274750]"
                >
                  Lanjutkan (Langkah {nextRequiredStep.id}:{" "}
                  {nextRequiredStep.title})
                </Link>
              </div>
            )}
          </div>

          {/* Kolom Kanan (5/12): Ringkasan Alur 5 Langkah */}
          <div className="lg:col-span-5 rounded-2xl border border-zinc-200 bg-gray-50 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h2 className="text-lg font-extrabold text-[#1F1F23]">
                Alur 5 Langkah Terstruktur
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#F0FDF9] px-3 py-1 text-base font-bold text-[#1F5E4B]">
                <Lock className="h-4 w-4 text-[#257A61]" />
                Finalisasi Manual
              </span>
            </div>

            <ol className="space-y-3 text-base">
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
                  className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#335C67] text-base font-extrabold text-white">
                    {item.num}
                  </span>
                  <div>
                    <div className="font-bold text-[#1F1F23]">{item.title}</div>
                    <p className="text-base leading-relaxed text-zinc-700">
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
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#CCFBF1] bg-[#F0FDF9] text-[#335C67]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="text-xl font-extrabold text-[#1F1F23]">
            100% Privat di Browser
          </h3>
          <p className="text-base leading-relaxed text-zinc-700">
            Tidak memerlukan login maupun server database eksternal. Seluruh
            perhitungan berjalan langsung di perangkat Anda dan tersimpan di{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[#1F1F23]">
              localStorage
            </code>
            .
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#CCFBF1] bg-[#F0FDF9] text-[#335C67]">
            <SlidersHorizontal className="h-5 w-5" />
          </span>
          <h3 className="text-xl font-extrabold text-[#1F1F23]">
            Simulasi Realistis &amp; Stress Test
          </h3>
          <p className="text-base leading-relaxed text-zinc-700">
            Menghitung target dana setelah inflasi, potongan pajak dan biaya
            produk di Indonesia, hingga skenario pesimis agar rencana lebih siap
            menghadapi gejolak pasar.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm space-y-2.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#CCFBF1] bg-[#F0FDF9] text-[#335C67]">
            <FileText className="h-5 w-5" />
          </span>
          <h3 className="text-xl font-extrabold text-[#1F1F23]">
            Laporan PDF 5 Halaman
          </h3>
          <p className="text-base leading-relaxed text-zinc-700">
            Cetak ringkasan eksekutif, rincian kuesioner risiko, stress test,
            detail produk terpilih, serta tabel proyeksi tahunan dalam dokumen
            PDF yang rapi.
          </p>
        </div>
      </section>
    </div>
  );
}
