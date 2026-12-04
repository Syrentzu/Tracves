"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, X, FileDown } from "lucide-react";
import { useInvestment } from "@/context/InvestmentContext";

export default function ToastNotification() {
  const { activeToast, dismissToast } = useInvestment();

  useEffect(() => {
    if (!activeToast) return undefined;
    const timer = setTimeout(() => {
      dismissToast();
    }, 9000);
    return () => clearTimeout(timer);
  }, [activeToast, dismissToast]);

  if (!activeToast) return null;

  const handleScrollToPdf = () => {
    dismissToast();
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-full sm:max-w-md z-50"
    >
      <div className="rounded-2xl border border-amber-400 bg-stone-800 p-4 sm:p-5 text-stone-50 shadow-xl">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white">
            <CheckCircle2 className="h-5 w-5" />
          </span>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="text-base font-extrabold text-amber-300">
                {activeToast.title}
              </p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Tutup notifikasi"
                className="rounded-lg p-1 text-stone-300 transition hover:bg-stone-700 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-base leading-relaxed text-stone-200">
              {activeToast.message}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              {activeToast.nextStepPath ? (
                <Link
                  href={activeToast.nextStepPath}
                  onClick={dismissToast}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-base font-bold text-white transition hover:bg-yellow-600"
                >
                  <span>{activeToast.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleScrollToPdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-base font-bold text-white transition hover:bg-yellow-600 cursor-pointer"
                >
                  <FileDown className="h-4 w-4 shrink-0" />
                  <span>{activeToast.ctaLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
