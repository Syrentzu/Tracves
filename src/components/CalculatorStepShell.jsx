"use client";

import Link from "next/link";
import { RefreshCw, Lock, CheckCircle2 } from "lucide-react";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";
import { formatIDRCompact, formatPercent } from "@/utils/investmentMath";
import CalculatorBreadcrumb from "@/components/CalculatorBreadcrumb";

export default function CalculatorStepShell({ stepNumber, children }) {
  const { isHydrated, finalizationStatus, liveSyncedState } = useInvestment();

  const currentStepMeta =
    WIZARD_STEPS.find((s) => s.id === stepNumber) || WIZARD_STEPS[0];
  const isCurrentLocked = Boolean(
    finalizationStatus[`step${currentStepMeta.id}`]
  );

  return (
    <div className="w-full max-w-full space-y-4">
      {/* Breadcrumb Navigation di atas seluruh rute /kalkulator/* */}
      <CalculatorBreadcrumb currentStepNumber={currentStepMeta.id} />

      {/* Live Interconnected Sync Strip lintas ke-5 Menu */}
      {isHydrated && (
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between text-[14px] sm:text-[15px]">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#B8DFDF] px-3 py-1 font-bold text-[#0D7377] shrink-0">
              <RefreshCw className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>Sinkronisasi Live 5 Menu</span>
            </span>
            <span className="font-semibold text-[#1E293B] break-words">
              Menu {currentStepMeta.id}: {currentStepMeta.fullTitle}
            </span>
            <span className="text-[#475569] hidden sm:inline">
              — {currentStepMeta.subtitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[13px] sm:text-[14px]">
            <Link
              href="/kalkulator/tujuan"
              className="rounded-lg border border-[#B8DFDF] bg-white px-2.5 py-1 font-bold text-[#1E293B] hover:border-[#0D7377]"
            >
              Target FV:{" "}
              <span className="tabular-nums text-[#0D7377]">
                {formatIDRCompact(liveSyncedState.targetFV)}
              </span>
            </Link>
            <Link
              href="/kalkulator/profil-risiko"
              className="rounded-lg border border-[#B8DFDF] bg-white px-2.5 py-1 font-bold text-[#1E293B] hover:border-[#0D7377]"
            >
              Profil:{" "}
              <span className="text-[#0D7377]">
                {liveSyncedState.riskSummary.profile.name}
              </span>
            </Link>
            <Link
              href="/kalkulator/saran-investasi"
              className="rounded-lg border border-[#B8DFDF] bg-white px-2.5 py-1 font-bold text-[#1E293B] hover:border-[#0D7377]"
            >
              Return Bersih:{" "}
              <span className="tabular-nums text-[#0D7377]">
                {formatPercent(liveSyncedState.returnBreakdown.netReturnPct, 2)}
              </span>
            </Link>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${
                isCurrentLocked
                  ? "bg-[#0D7377] text-white"
                  : "bg-[#FFF5F2] border border-[#FAD2C8] text-[#C24B31]"
              }`}
            >
              {isCurrentLocked ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#14B8A6]" />
                  <span>Menu Ini Terkunci</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#E06D53]" />
                  <span>Draft Tersinkron</span>
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Container Utama Menu Kalkulator (Bebas diakses kapan saja tanpa blokir) */}
      <div className="w-full max-w-full rounded-3xl border border-[#D5E5E5] bg-white p-4 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] sm:p-6 lg:p-8">
        {!isHydrated ? (
          <div className="py-12 text-center space-y-3">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#D5E5E5] border-t-[#0D7377]" />
            <p className="text-[15px] sm:text-base font-semibold text-[#475569]">
              Memuat data rencana investasi tersinkron Anda...
            </p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
