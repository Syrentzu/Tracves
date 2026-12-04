"use client";

import Link from "next/link";
import { Home, ChevronRight, CheckCircle2, Lock } from "lucide-react";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";

export default function CalculatorBreadcrumb({ currentStepNumber }) {
  const { finalizationStatus } = useInvestment();

  return (
    <nav
      aria-label="Breadcrumb Kalkulator Investasi"
      className="mb-4 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-xs"
    >
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-base">
        {/* Root: Beranda */}
        <li className="inline-flex items-center">
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-zinc-700 transition hover:bg-gray-100 hover:text-[#1F1F23]"
          >
            <Home className="h-4 w-4 shrink-0 text-[#335C67]" />
            <span>Beranda</span>
          </Link>
        </li>

        {WIZARD_STEPS.map((step) => {
          const isCurrent = step.id === currentStepNumber;
          const isCompleted = Boolean(finalizationStatus[`step${step.id}`]);
          const isPrevious = step.id < currentStepNumber;
          const canJump = isPrevious || isCompleted;

          return (
            <li key={step.id} className="inline-flex items-center gap-1.5">
              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-zinc-600"
              />

              {isCurrent ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#335C67]/30 bg-[#F0FDF9] px-3 py-1 font-extrabold text-[#335C67]"
                >
                  <span>
                    {step.id}. {step.title}
                  </span>
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#1F5E4B]"
                    />
                  )}
                </span>
              ) : canJump ? (
                <Link
                  href={step.path}
                  title={`Kembali ke Langkah ${step.id}: ${step.fullTitle}`}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-bold transition ${
                    isCompleted
                      ? "border-[#A7F3D0] bg-[#F0FDF9] text-[#1F1F23] hover:border-[#257A61] hover:text-[#1F5E4B]"
                      : "border-amber-200 bg-amber-50 text-[#92400E] hover:bg-amber-100"
                  }`}
                >
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[#1F5E4B]"
                    />
                  )}
                  <span>
                    {step.id}. {step.title}
                  </span>
                </Link>
              ) : (
                <span
                  title={`Selesaikan langkah sebelumnya untuk membuka Langkah ${step.id}: ${step.fullTitle}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-gray-50 px-2.5 py-1 font-medium text-zinc-600 select-none"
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
