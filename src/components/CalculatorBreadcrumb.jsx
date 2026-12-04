"use client";

import Link from "next/link";
import { Home, ChevronRight, CheckCircle2, Lock } from "lucide-react";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";

export default function CalculatorBreadcrumb({ currentStepNumber }) {
  const { finalizationStatus } = useInvestment();

  return (
    <nav
      aria-label="Breadcrumb Kalkulator Investasi"
      className="mb-4 rounded-2xl border border-stone-200/80 bg-white px-3 py-2.5 sm:px-4 sm:py-3 shadow-xs"
    >
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[13px] sm:text-base">
        {/* Root: Beranda */}
        <li className="inline-flex items-center">
          <Link
            href="/home"
            className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-zinc-700 transition hover:bg-[#F6F7F5] hover:text-[#18181B]"
          >
            <Home className="h-4 w-4 shrink-0 text-[#1B4332]" />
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
                className="h-4 w-4 shrink-0 text-zinc-500"
              />

              {isCurrent ? (
                <span
                  aria-current="page"
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#1B4332]/30 bg-[#ECFDF5] px-2.5 sm:px-3 py-1.5 font-extrabold text-[#1B4332]"
                >
                  <span>
                    {step.id}. {step.title}
                  </span>
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#1B4332]"
                    />
                  )}
                </span>
              ) : canJump ? (
                <Link
                  href={step.path}
                  title={`Kembali ke Langkah ${step.id}: ${step.fullTitle}`}
                  className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-bold transition ${
                    isCompleted
                      ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#18181B] hover:border-[#1B4332] hover:text-[#1B4332]"
                      : "border-amber-200 bg-[#FFFBEB] text-[#B45309] hover:bg-amber-100"
                  }`}
                >
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#1B4332]"
                    />
                  )}
                  <span>
                    {step.id}. {step.title}
                  </span>
                </Link>
              ) : (
                <span
                  title={`Selesaikan langkah sebelumnya untuk membuka Langkah ${step.id}: ${step.fullTitle}`}
                  className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-stone-200/80 bg-[#F6F7F5] px-2.5 py-1.5 font-medium text-zinc-600 select-none"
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
