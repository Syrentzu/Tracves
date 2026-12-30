"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  RotateCcw,
  Lock,
  Calculator,
  BookOpen,
  Home as HomeIcon,
  AlertTriangle,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import ToastNotification from "@/components/ToastNotification";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";
import { useRateLimit } from "@/context/RateLimitContext";

export default function AppShell({ children }) {
  const pathname = usePathname() || "/home";
  const router = useRouter();
  const [showResetModal, setShowResetModal] = useState(false);

  const { finalizationStatus, handleResetAll } = useInvestment();
  const { remainingQuota, maxActions } = useRateLimit();

  const isHomeActive =
    pathname === "/home" || pathname === "/home/" || pathname === "/";
  const isPlannerActive =
    pathname.startsWith("/planner") || pathname.startsWith("/kalkulator");
  const isEducationActive = pathname.startsWith("/edukasi");

  const confirmResetAndNavigate = () => {
    setShowResetModal(false);
    handleResetAll();
    router.push("/planner/tujuan");
  };

  const completedStepsCount = [
    finalizationStatus.step1,
    finalizationStatus.step2,
    finalizationStatus.step3,
    finalizationStatus.step4,
    finalizationStatus.step5,
  ].filter(Boolean).length;
  const progressPct = Math.round((completedStepsCount / 5) * 100);

  return (
    <div className="w-full max-w-full min-h-screen flex flex-col bg-[#F4F9F9] text-[#1E293B] overflow-x-hidden">
      {/* Sticky Top Header (Max height 56px) */}
      <header className="sticky top-0 z-30 w-full max-w-full h-14 border-b border-[#D5E5E5] bg-white/95 backdrop-blur-md">
        <div className="w-full max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          {/* Zone 1: Brand + Version */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <Link
              href="/home"
              title="Kembali ke Homepage tracves"
              className="inline-flex items-center gap-2 rounded-lg py-1 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30 shrink-0 whitespace-nowrap"
            >
              <BrandLogo size="sm" />
              <span className="rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-2 py-0.5 text-[11px] font-extrabold text-[#0D7377]">
                v1.1.0
              </span>
            </Link>
          </div>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Navigasi Utama Desktop"
          className="hidden md:flex items-center gap-6 text-sm font-semibold"
        >
          <Link
            href="/home"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              isHomeActive
                ? "text-[#0D7377] font-extrabold underline decoration-2 underline-offset-8"
                : "text-[#475569] hover:text-[#1E293B]"
            }`}
          >
            Beranda
          </Link>
          <Link
            href="/planner/tujuan"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              isPlannerActive
                ? "text-[#0D7377] font-extrabold underline decoration-2 underline-offset-8"
                : "text-[#475569] hover:text-[#1E293B]"
            }`}
          >
            Planner
          </Link>
          <Link
            href="/edukasi"
            className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
              isEducationActive
                ? "text-[#0D7377] font-extrabold underline decoration-2 underline-offset-8"
                : "text-[#475569] hover:text-[#1E293B]"
            }`}
          >
            Edukasi
          </Link>
        </nav>

        {/* Zone 3: Quota & Reset */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-xs font-semibold text-[#475569] tabular-nums whitespace-nowrap">
            Kuotaku: {remainingQuota}/{maxActions}
          </span>
          {isPlannerActive && (
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              title="Reset seluruh data rencana"
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#D5E5E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] transition hover:border-[#FAD2C8] hover:bg-[#FFF5F2] hover:text-[#C24B31] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
        </div>
      </header>

      {/* Horizontal Stepper Bar Ringkas (Khusus Halaman Planner) */}
      {isPlannerActive && (
        <div className="w-full bg-white border-b border-[#D5E5E5] py-2.5">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-2">
            <nav
              aria-label="Stepper Planner v1.1.0"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar whitespace-nowrap py-1"
            >
              {WIZARD_STEPS.map((step) => {
                const isActive = pathname.startsWith(step.path);
                const isLocked = Boolean(finalizationStatus[`step${step.id}`]);

                return (
                  <Link
                    key={step.id}
                    href={step.path}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-[#0D7377] text-white shadow-xs"
                        : isLocked
                        ? "bg-[#E6F4F4] text-[#0D7377] border border-[#B8DFDF]"
                        : "bg-[#F4F9F9] text-[#475569] border border-[#D5E5E5] hover:bg-white"
                    }`}
                  >
                    <span>
                      {step.id}. {step.shortTitle}
                    </span>
                    {isLocked && <Lock className="h-3 w-3" />}
                  </Link>
                );
              })}
            </nav>
            {/* Slim progress bar */}
            <div className="h-1 w-full bg-[#D5E5E5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#14B8A6] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Content (Full-Viewport 1:1 proporsional max-w-[1440px], pb-28 sm:pb-16 untuk menghindari bottom nav mobile) */}
      <main className="w-full max-w-[1440px] mx-auto flex-1 px-4 sm:px-6 lg:px-10 py-5 sm:py-6 lg:py-8 pb-28 sm:pb-16 overflow-x-hidden">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#D5E5E5] flex md:hidden items-center justify-around px-2 shadow-lg"
      >
        <Link
          href="/home"
          className={`flex flex-col items-center justify-center gap-1 py-1 px-4 rounded-xl transition ${
            isHomeActive ? "text-[#0D7377] font-bold" : "text-[#475569]"
          }`}
        >
          <HomeIcon className="h-5 w-5" />
          <span className="text-[11px]">Beranda</span>
        </Link>
        <Link
          href="/planner/tujuan"
          className={`flex flex-col items-center justify-center gap-1 py-1 px-4 rounded-xl transition ${
            isPlannerActive ? "text-[#0D7377] font-bold" : "text-[#475569]"
          }`}
        >
          <Calculator className="h-5 w-5" />
          <span className="text-[11px]">Planner</span>
        </Link>
        <Link
          href="/edukasi"
          className={`flex flex-col items-center justify-center gap-1 py-1 px-4 rounded-xl transition ${
            isEducationActive ? "text-[#0D7377] font-bold" : "text-[#475569]"
          }`}
        >
          <BookOpen className="h-5 w-5" />
          <span className="text-[11px]">Edukasi</span>
        </Link>
      </nav>

      {/* Footer Desktop */}
      <footer className="hidden md:block w-full border-t border-[#D5E5E5] bg-white py-5 mt-auto">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between text-xs text-[#475569]">
          <p>
            <strong className="text-[#1E293B]">tracves</strong> v1.1.0 — Perencana Investasi Pintar (100% Client-Side).
          </p>
          <p>Simulasi edukatif non-komersial.</p>
        </div>
      </footer>

      {/* Dialog Konfirmasi Reset Aman (Tanpa window.confirm) */}
      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#D5E5E5] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF5F2] border border-[#FAD2C8] text-[#C24B31]">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div className="space-y-1">
                <h3
                  id="reset-confirm-title"
                  className="text-base font-extrabold text-[#1E293B]"
                >
                  Reset Seluruh Data Planner?
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Semua input tujuan, jawaban kuesioner risiko, simulasi stres, dan pilihan produk akan dikembalikan ke awal. Kuota sesi rate limiter tetap terjaga.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="min-h-[44px] rounded-xl border border-[#D5E5E5] bg-white px-4 py-2 text-sm font-semibold text-[#475569] transition hover:bg-[#F4F9F9] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmResetAndNavigate}
                className="min-h-[44px] rounded-xl bg-[#E06D53] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#C24B31] cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastNotification />
    </div>
  );
}
