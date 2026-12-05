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

  const isDismissOnlyAction =
    activeToast.ctaLabel === "Selesai" || activeToast.ctaLabel === "Tutup";

  const handleActionClick = () => {
    dismissToast();
    if (!isDismissOnlyAction && typeof window !== "undefined") {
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
      className="fixed bottom-20 md:bottom-5 right-3 left-3 sm:right-4 sm:left-auto sm:w-full sm:max-w-md z-40"
    >
      <div className="rounded-2xl border border-[#0D7377] bg-[#1E293B] p-4 sm:p-5 text-white shadow-xl">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D7377] text-[#14B8A6]">
            <CheckCircle2 className="h-5 w-5" />
          </span>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[15px] sm:text-base font-extrabold text-[#B8DFDF] break-words">
                {activeToast.title}
              </p>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Tutup notifikasi"
                className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 inline-flex items-center justify-center rounded-lg text-slate-200 transition hover:bg-slate-800 hover:text-white cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-[15px] sm:text-base leading-relaxed text-slate-100 break-words">
              {activeToast.message}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              {activeToast.nextStepPath ? (
                <Link
                  href={activeToast.nextStepPath}
                  onClick={dismissToast}
                  className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-4 py-2.5 text-[15px] sm:text-base font-bold text-white transition hover:bg-[#095255]"
                >
                  <span>{activeToast.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleActionClick}
                  className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-4 py-2.5 text-[15px] sm:text-base font-bold text-white transition hover:bg-[#095255] cursor-pointer"
                >
                  {!isDismissOnlyAction && (
                    <FileDown className="h-4 w-4 shrink-0" />
                  )}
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
