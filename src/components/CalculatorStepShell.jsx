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
    <div className="w-full max-w-full">
      {/* Breadcrumb Navigation di atas seluruh rute /kalkulator/* */}
      <CalculatorBreadcrumb currentStepNumber={currentStepMeta.id} />

      {/* Sub-info Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[14px] sm:text-base text-[#475569]">
        <span className="font-medium text-[#475569] break-words">
          Langkah {currentStepMeta.id} dari 5:{" "}
          <strong className="text-[#1E293B]">
            {currentStepMeta.fullTitle}
          </strong>{" "}
          — {currentStepMeta.subtitle}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[14px] sm:text-base text-[#475569]">
          <Lock className="h-4 w-4 shrink-0 text-[#0D7377]" />
          <span>Status kunci finalisasi tetap dijaga di setiap rute langkah</span>
        </span>
      </div>

      {/* Container Utama Langkah Kalkulator */}
      <div className="w-full max-w-full rounded-3xl border border-[#D5E5E5] bg-white p-4 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] sm:p-6 lg:p-8">
        {!isHydrated ? (
          <div className="py-12 text-center space-y-3">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#D5E5E5] border-t-[#0D7377]" />
            <p className="text-[15px] sm:text-base font-semibold text-[#475569]">
              Memuat data rencana investasi Anda...
            </p>
          </div>
        ) : !isUnlocked ? (
          <div className="mx-auto max-w-2xl rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-4 sm:p-8 text-center space-y-5">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FAD2C8] bg-white text-[#E06D53]">
              <AlertTriangle className="h-7 w-7" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FAD2C8] bg-white px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#C24B31]">
                <Lock className="h-4 w-4 shrink-0 text-[#E06D53]" />
                <span>Proteksi Alur Langkah (Anti-Human-Error)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B] break-words">
                Langkah Sebelumnya Belum Difinalisasi
              </h2>
              <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
                Untuk menjaga akurasi perhitungan menuju{" "}
                <strong className="text-[#1E293B]">
                  Langkah {currentStepMeta.id} ({currentStepMeta.fullTitle})
                </strong>
                , Anda wajib menyelesaikan dan menekan tombol finalisasi pada
                langkah prasyarat berikut terlebih dahulu:
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {missingSteps.map((ms) => (
                <Link
                  key={ms.id}
                  href={ms.path}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#FAD2C8] bg-white px-3.5 py-2 text-[14px] sm:text-base font-bold text-[#C24B31] transition hover:bg-[#FFEBE5]"
                >
                  Langkah {ms.id}: {ms.fullTitle}
                </Link>
              ))}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
              <Link
                href={requiredStep.path}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>
                  Kembali ke Langkah {requiredStep.id}: {requiredStep.fullTitle}
                </span>
              </Link>
              <Link
                href="/home"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B]"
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
