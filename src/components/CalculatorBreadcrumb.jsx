"use client";

import Link from "next/link";
import { Home, ChevronRight, CheckCircle2, Lock } from "lucide-react";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";

export default function CalculatorBreadcrumb({ currentStepNumber }) {
  const { finalizationStatus } = useInvestment();

  return (
    <nav
      aria-label="Breadcrumb Kalkulator Investasi"
      className="mb-4 rounded-2xl border border-[#D5E5E5] bg-white px-3 py-2.5 sm:px-4 sm:py-3 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)]"
    >
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[13px] sm:text-base">
        {/* Root: Beranda */}
        <li className="inline-flex items-center">
          <Link
            href="/home"
            className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B]"
          >
            <Home className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Beranda</span>
          </Link>
        </li>

        {WIZARD_STEPS.map((step) => {
          const isCurrent = step.id === currentStepNumber;
          const isCompleted = Boolean(finalizationStatus[`step${step.id}`]);
          const isPrevious = step.id < currentStepNumber;
          const canJump = isPrevious || isCompleted;

          return (
            <li key={step.id} className="inline-flex items-center gap-1 sm:gap-1.5">
              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-[#475569]"
              />

              {isCurrent ? (
                <span
                  aria-current="page"
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#0D7377]/35 bg-[#E6F4F4] px-2.5 sm:px-3 py-1.5 font-extrabold text-[#0D7377]"
                >
                  <span>
                    {step.id}. {step.title}
                  </span>
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#14B8A6]"
                    />
                  )}
                </span>
              ) : canJump ? (
                <Link
                  href={step.path}
                  title={`Kembali ke Langkah ${step.id}: ${step.fullTitle}`}
                  className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-bold transition ${
                    isCompleted
                      ? "border-[#B8DFDF] bg-[#E6F4F4] text-[#1E293B] hover:border-[#0D7377] hover:text-[#0D7377]"
                      : "border-[#FAD2C8] bg-[#FFF5F2] text-[#C24B31] hover:bg-[#FFEBE5]"
                  }`}
                >
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#14B8A6]"
                    />
                  )}
                  <span>
                    {step.id}. {step.title}
                  </span>
                </Link>
              ) : (
                <span
                  title={`Selesaikan langkah sebelumnya untuk membuka Langkah ${step.id}: ${step.fullTitle}`}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] px-2.5 py-1.5 font-medium text-[#475569] select-none"
                >
                  <Lock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {step.id}. {step.title}
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
