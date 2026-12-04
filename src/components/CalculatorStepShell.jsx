"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, Lock } from "lucide-react";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";
import CalculatorBreadcrumb from "@/components/CalculatorBreadcrumb";

export default function CalculatorStepShell({ stepNumber, children }) {
  const { isHydrated, finalizationStatus, getNextRequiredStep } =
    useInvestment();

  const currentStepMeta =
    WIZARD_STEPS.find((s) => s.id === stepNumber) || WIZARD_STEPS[0];

  // Cek seluruh prasyarat finalisasi langkah sebelumnya
  const missingSteps = WIZARD_STEPS.filter(
    (s) => s.id < stepNumber && !finalizationStatus[`step${s.id}`]
  );
  const isUnlocked = stepNumber === 1 || missingSteps.length === 0;
  const requiredStep = getNextRequiredStep();

  return (
    <div className="w-full">
      {/* Breadcrumb Navigation di atas seluruh rute /kalkulator/* */}
      <CalculatorBreadcrumb currentStepNumber={currentStepMeta.id} />

      {/* Sub-info Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-base text-zinc-600">
        <span className="font-medium text-zinc-700">
          Langkah {currentStepMeta.id} dari 5:{" "}
          <strong className="text-[#1F1F23]">
            {currentStepMeta.fullTitle}
          </strong>{" "}
          — {currentStepMeta.subtitle}
        </span>
        <span className="inline-flex items-center gap-1.5 text-base text-zinc-700">
          <Lock className="h-4 w-4 text-[#257A61]" />
          Status kunci finalisasi tetap dijaga di setiap rute langkah
        </span>
      </div>

      {/* Container Utama Langkah Kalkulator */}
      <div className="w-full rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 lg:p-8">
        {!isHydrated ? (
          <div className="py-12 text-center space-y-3">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-[#335C67]" />
            <p className="text-base font-semibold text-zinc-700">
              Memuat data rencana investasi Anda...
            </p>
          </div>
        ) : !isUnlocked ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-white text-[#92400E]">
              <AlertTriangle className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3.5 py-1 text-base font-bold text-[#92400E]">
                <Lock className="h-4 w-4" />
                Proteksi Alur Langkah (Anti-Human-Error)
              </div>
              <h2 className="text-2xl font-extrabold text-[#1F1F23]">
                Langkah Sebelumnya Belum Difinalisasi
              </h2>
              <p className="text-base leading-relaxed text-zinc-700">
                Untuk menjaga akurasi perhitungan menuju{" "}
                <strong className="text-[#1F1F23]">
                  Langkah {currentStepMeta.id} ({currentStepMeta.fullTitle})
                </strong>
                , Anda wajib menyelesaikan dan menekan tombol finalisasi pada
                langkah prasyarat berikut terlebih dahulu:
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {missingSteps.map((ms) => (
                <Link
                  key={ms.id}
                  href={ms.path}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-base font-bold text-[#92400E] transition hover:bg-amber-100/70"
                >
                  Langkah {ms.id}: {ms.fullTitle}
                </Link>
              ))}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={requiredStep.path}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750]"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Langkah {requiredStep.id}: {requiredStep.fullTitle}
              </Link>
              <Link
                href="/home"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3.5 text-base font-semibold text-zinc-700 transition hover:bg-gray-50"
              >
                Ke Beranda
              </Link>
            </div>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
