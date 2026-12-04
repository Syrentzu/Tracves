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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-base text-stone-600">
        <span className="font-medium text-stone-700">
          Langkah {currentStepMeta.id} dari 5:{" "}
          <strong className="text-stone-900">
            {currentStepMeta.fullTitle}
          </strong>{" "}
          — {currentStepMeta.subtitle}
        </span>
        <span className="inline-flex items-center gap-1.5 text-base text-stone-600">
          <Lock className="h-4 w-4 text-amber-700" />
          Status kunci finalisasi tetap dijaga di setiap rute langkah
        </span>
      </div>

      {/* Container Utama Langkah Kalkulator */}
      <div className="w-full rounded-3xl border border-stone-200 bg-stone-100 p-5 shadow-sm sm:p-6 lg:p-8">
        {!isHydrated ? (
          <div className="py-12 text-center space-y-3">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-stone-300 border-t-amber-700" />
            <p className="text-base font-semibold text-stone-600">
              Memuat data rencana investasi Anda...
            </p>
          </div>
        ) : !isUnlocked ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-orange-300 bg-orange-50 p-6 sm:p-8 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-200 bg-white text-orange-800">
              <AlertTriangle className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3.5 py-1 text-base font-bold text-orange-800">
                <Lock className="h-4 w-4" />
                Proteksi Alur Langkah (Anti-Human-Error)
              </div>
              <h2 className="text-2xl font-extrabold text-stone-800">
                Langkah Sebelumnya Belum Difinalisasi
              </h2>
              <p className="text-base leading-relaxed text-stone-700">
                Untuk menjaga akurasi perhitungan menuju{" "}
                <strong className="text-stone-900">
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-orange-300 bg-white px-3.5 py-2 text-base font-bold text-orange-800 transition hover:bg-orange-100"
                >
                  Langkah {ms.id}: {ms.fullTitle}
                </Link>
              ))}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={requiredStep.path}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-700 px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-amber-800"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Langkah {requiredStep.id}: {requiredStep.fullTitle}
              </Link>
              <Link
                href="/home"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-5 py-3.5 text-base font-semibold text-stone-700 transition hover:bg-stone-200/70"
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
