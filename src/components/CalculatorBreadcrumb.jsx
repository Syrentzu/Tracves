"use client";

import Link from "next/link";
import { Home, ChevronRight, CheckCircle2, Lock } from "lucide-react";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";

export default function CalculatorBreadcrumb({ currentStepNumber }) {
  const { finalizationStatus } = useInvestment();

  return (
    <nav
      aria-label="Breadcrumb Kalkulator Investasi"
      className="mb-4 rounded-2xl border border-stone-200 bg-stone-100/90 px-4 py-3 shadow-xs"
    >
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-base">
        {/* Root: Beranda */}
        <li className="inline-flex items-center">
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900"
          >
            <Home className="h-4 w-4 shrink-0 text-amber-700" />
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
                className="h-4 w-4 shrink-0 text-stone-400"
              />

              {isCurrent ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-yellow-50 px-3 py-1 font-extrabold text-amber-900"
                >
                  <span>
                    {step.id}. {step.title}
                  </span>
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-amber-700"
                    />
                  )}
                </span>
              ) : canJump ? (
                <Link
                  href={step.path}
                  title={`Kembali ke Langkah ${step.id}: ${step.fullTitle}`}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-bold transition ${
                    isCompleted
                      ? "border-stone-300 bg-stone-50 text-stone-800 hover:border-amber-400 hover:bg-yellow-50 hover:text-amber-800"
                      : "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100"
                  }`}
                >
                  {isCompleted && (
                    <CheckCircle2
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-amber-700"
                    />
                  )}
                  <span>
                    {step.id}. {step.title}
                  </span>
                </Link>
              ) : (
                <span
                  title={`Selesaikan langkah sebelumnya untuk membuka Langkah ${step.id}: ${step.fullTitle}`}
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 font-medium text-stone-400 select-none"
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
