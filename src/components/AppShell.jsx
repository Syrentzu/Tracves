"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Target,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  FileDown,
  Check,
  RotateCcw,
  Lock,
  Calculator,
  BookOpen,
  Menu,
  X,
  ChevronDown,
  Home as HomeIcon,
  RefreshCw,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import ToastNotification from "@/components/ToastNotification";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";
import { useRateLimit } from "@/context/RateLimitContext";

const STEP_ICONS = {
  target: Target,
  shield: ShieldCheck,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  filedown: FileDown,
};

export default function AppShell({ children }) {
  const pathname = usePathname() || "/home";
  const router = useRouter();
  const [isStepMenuOpen, setIsStepMenuOpen] = useState(false);

  const { finalizationStatus, liveSyncedState, handleResetAll } = useInvestment();
  const { remainingQuota, maxActions } = useRateLimit();

  const isHomeActive = pathname === "/home" || pathname === "/";
  const isCalculatorActive = pathname.startsWith("/kalkulator");
  const isEducationActive = pathname.startsWith("/edukasi");

  const activeStep =
    WIZARD_STEPS.find((step) => pathname.startsWith(step.path)) ||
    WIZARD_STEPS[0];

  const handleResetAndNavigate = () => {
    handleResetAll();
    setIsStepMenuOpen(false);
    router.push("/kalkulator/tujuan");
  };

  const handleMenuStepClick = (stepPath) => {
    setIsStepMenuOpen(false);
    router.push(stepPath);
  };

  return (
    <div className="w-full max-w-full min-h-screen flex flex-col bg-[#F4F9F9] text-[#1E293B] overflow-x-hidden">
      {/* Top Navbar Full-Width 1:1 Soft Glacier */}
      <header className="sticky top-0 z-30 w-full max-w-full border-b border-[#D5E5E5] bg-white/95 backdrop-blur-md">
        <div className="w-full max-w-full px-3 py-3 sm:px-6 lg:px-10 xl:px-12 sm:py-3.5 space-y-2.5 sm:space-y-3">
          {/* Baris Utama Header: Logo Kiri (Klik -> /home) & Navigasi Tab Kanan */}
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-3.5">
            <div className="flex items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                <Link
                  href="/home"
                  onClick={() => setIsStepMenuOpen(false)}
                  title="Kembali ke Homepage tracves"
                  className="inline-flex min-h-[44px] items-center rounded-xl py-1 pr-1 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30 shrink-0"
                >
                  <BrandLogo size="md" />
                </Link>
                <div className="hidden border-l border-[#D5E5E5] pl-3.5 sm:block min-w-0">
                  <div className="text-base font-bold text-[#1E293B]">
                    Perencana Investasi Pintar
                  </div>
                  <p className="text-sm sm:text-base text-[#475569]">
                    v0.5.5 · Sisa kuota: {remainingQuota}/{maxActions} aksi
                  </p>
                </div>
              </div>

              {isCalculatorActive && (
                <button
                  type="button"
                  onClick={handleResetAndNavigate}
                  title="Reset seluruh data rencana"
                  className="inline-flex md:hidden min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#D5E5E5] bg-white px-3.5 py-2 text-[14px] font-semibold text-[#1E293B] transition hover:border-[#FAD2C8] hover:bg-[#FFF5F2] hover:text-[#C24B31] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Ujung Kanan: Tab Navigasi Berbasis Route URL Asli + Reset */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5 w-full md:w-auto">
              <nav
                aria-label="Navigasi Utama tracves"
                className="grid grid-cols-3 md:inline-flex w-full md:w-auto gap-1 rounded-2xl border border-[#D5E5E5] bg-[#F4F9F9] p-1"
              >
                <Link
                  href="/home"
                  onClick={() => setIsStepMenuOpen(false)}
                  className={`min-h-[44px] md:flex-initial inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-2 text-[13px] sm:text-base font-bold whitespace-nowrap transition ${
                    isHomeActive
                      ? "bg-white text-[#0D7377] shadow-xs ring-1 ring-[#B8DFDF]"
                      : "text-[#475569] hover:text-[#1E293B]"
                  }`}
                >
                  <HomeIcon className="h-4 w-4 shrink-0" />
                  <span>Beranda</span>
                </Link>
                <Link
                  href="/kalkulator/tujuan"
                  onClick={() => setIsStepMenuOpen(false)}
                  className={`min-h-[44px] md:flex-initial inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-2 text-[13px] sm:text-base font-bold whitespace-nowrap transition ${
                    isCalculatorActive
                      ? "bg-white text-[#0D7377] shadow-xs ring-1 ring-[#B8DFDF]"
                      : "text-[#475569] hover:text-[#1E293B]"
                  }`}
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  <span className="sm:hidden">Kalkulator</span>
                  <span className="hidden sm:inline">Kalkulator Rencana</span>
                </Link>
                <Link
                  href="/edukasi"
                  onClick={() => setIsStepMenuOpen(false)}
                  className={`min-h-[44px] md:flex-initial inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-1.5 sm:px-3.5 py-2 text-[13px] sm:text-base font-bold whitespace-nowrap transition ${
                    isEducationActive
                      ? "bg-white text-[#0D7377] shadow-xs ring-1 ring-[#B8DFDF]"
                      : "text-[#475569] hover:text-[#1E293B]"
                  }`}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span className="sm:hidden">Edukasi</span>
                  <span className="hidden sm:inline">Edukasi Investasi</span>
                </Link>
              </nav>

              {isCalculatorActive && (
                <button
                  type="button"
                  onClick={handleResetAndNavigate}
                  title="Reset seluruh data rencana"
                  className="hidden md:inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#D5E5E5] bg-white px-4 py-2 text-base font-semibold text-[#1E293B] transition hover:border-[#FAD2C8] hover:bg-[#FFF5F2] hover:text-[#C24B31] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Bar Navigasi 5 Menu Mandiri Saling Terhubung (Hanya saat rute /kalkulator/* aktif) */}
          {isCalculatorActive && (
            <div className="w-full border-t border-[#D5E5E5] pt-2.5 sm:pt-3">
              {/* Desktop & Tablet (md+): Horizontal Pill Tabs */}
              <nav
                aria-label="Navigasi 5 Menu Terhubung Kalkulator"
                className="hidden md:flex flex-wrap items-center justify-center gap-2"
              >
                {WIZARD_STEPS.map((step) => {
                  const Icon = STEP_ICONS[step.iconKey] || Target;
                  const isActive = pathname.startsWith(step.path);
                  const isStepLocked = Boolean(
                    finalizationStatus[`step${step.id}`]
                  );

                  return (
                    <Link
                      key={step.id}
                      href={step.path}
                      aria-current={isActive ? "page" : undefined}
                      className={`min-h-[44px] inline-flex items-center gap-2 rounded-full border px-3.5 lg:px-4 py-2 text-[14px] lg:text-[15px] font-bold transition ${
                        isActive
                          ? "border-[#0D7377] bg-[#0D7377] text-white shadow-xs"
                          : isStepLocked
                          ? "border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377] hover:border-[#0D7377]"
                          : "border-[#D5E5E5] bg-[#F4F9F9] text-[#475569] hover:border-[#B8DFDF] hover:bg-white hover:text-[#1E293B]"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          isActive
                            ? "bg-white text-[#0D7377]"
                            : isStepLocked
                            ? "bg-[#14B8A6] text-white"
                            : "bg-white border border-[#D5E5E5] text-[#1E293B]"
                        }`}
                      >
                        {isStepLocked ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="whitespace-nowrap">
                        {step.id}. {step.title}
                      </span>
                      {isStepLocked && (
                        <Lock
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? "text-[#B8DFDF]" : "text-[#0D7377]"
                          }`}
                        />
                      )}
                    </Link>
                  );
                })}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3 py-1.5 text-[13px] font-bold text-[#0D7377]">
                  <RefreshCw className="h-3.5 w-3.5 text-[#14B8A6]" />
                  <span>{liveSyncedState.lockedMenusCount}/5 Terkunci</span>
                </span>
              </nav>

              {/* Mobile (320px - <md): Centered Menu Drawer / Grid Kompak */}
              <div className="flex flex-col items-center md:hidden">
                <button
                  type="button"
                  aria-expanded={isStepMenuOpen}
                  aria-controls="tracves-step-horizontal-menu"
                  onClick={() => setIsStepMenuOpen((prev) => !prev)}
                  className="w-full max-w-full min-h-[44px] inline-flex items-center justify-between gap-2 rounded-full border border-[#D5E5E5] bg-white px-3.5 py-2 text-[14px] font-bold text-[#1E293B] shadow-xs transition hover:border-[#0D7377] hover:bg-[#E6F4F4] focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    {isStepMenuOpen ? (
                      <X className="h-5 w-5 shrink-0 text-[#0D7377]" />
                    ) : (
                      <Menu className="h-5 w-5 shrink-0 text-[#0D7377]" />
                    )}
                    <span className="truncate">
                      Menu {activeStep.id}/5: {activeStep.title}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <span className="rounded-full bg-[#E6F4F4] px-2 py-0.5 text-[12px] font-bold text-[#0D7377]">
                      {liveSyncedState.lockedMenusCount}/5
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#475569] transition-transform duration-200 ${
                        isStepMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>

                {isStepMenuOpen && (
                  <nav
                    id="tracves-step-horizontal-menu"
                    aria-label="Navigasi 5 Menu Kalkulator Mobile"
                    className="mt-2.5 w-full flex justify-center"
                  >
                    <div className="w-full max-w-full grid grid-cols-1 min-[330px]:grid-cols-2 gap-2 rounded-2xl border border-[#D5E5E5] bg-white p-2 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.12)]">
                      {WIZARD_STEPS.map((step, index) => {
                        const Icon = STEP_ICONS[step.iconKey] || Target;
                        const isActive = pathname.startsWith(step.path);
                        const isStepLocked = Boolean(
                          finalizationStatus[`step${step.id}`]
                        );
                        const isLastStep = index === WIZARD_STEPS.length - 1;

                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => handleMenuStepClick(step.path)}
                            aria-current={isActive ? "page" : undefined}
                            className={`min-h-[44px] inline-flex items-center justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-[13px] font-bold transition cursor-pointer ${
                              isLastStep ? "min-[330px]:col-span-2" : ""
                            } ${
                              isActive
                                ? "border-[#0D7377] bg-[#0D7377] text-white shadow-xs"
                                : isStepLocked
                                ? "border-[#B8DFDF] bg-[#E6F4F4] text-[#1E293B] hover:border-[#0D7377]"
                                : "border-[#D5E5E5] bg-[#F4F9F9] text-[#475569] hover:bg-[#E6F4F4]/60 hover:text-[#1E293B]"
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                  isActive
                                    ? "bg-white text-[#0D7377]"
                                    : isStepLocked
                                    ? "bg-[#14B8A6] text-white"
                                    : "bg-[#D5E5E5]/80 text-[#1E293B]"
                                }`}
                              >
                                {isStepLocked ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Icon className="h-3.5 w-3.5" />
                                )}
                              </span>
                              <span className="truncate">
                                {step.id}. {step.shortTitle}
                              </span>
                            </span>
                            {isStepLocked && (
                              <Lock
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isActive ? "text-[#B8DFDF]" : "text-[#0D7377]"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </nav>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Full-Viewport 1:1 */}
      <main className="w-full max-w-full flex-1 px-3 sm:px-6 lg:px-10 xl:px-12 py-4 sm:py-8 overflow-x-hidden">
        {children}
      </main>

      {/* Footer Full-Width & Kredit Resmi v0.5.5 */}
      <footer className="w-full max-w-full border-t border-[#D5E5E5] bg-white py-5">
        <div className="w-full max-w-full px-3 sm:px-6 lg:px-10 xl:px-12 flex flex-col gap-2 text-[14px] sm:text-base text-[#475569] lg:flex-row lg:items-center lg:justify-between">
          <p className="font-medium text-[#475569] break-words">
            <strong className="text-[#1E293B]">tracves</strong> v0.5.5 —
            Perencana Investasi Pintar &amp; Edukasi Keuangan (100% Client-Side).
          </p>
          <p className="leading-relaxed text-[#475569] break-words">
            Catatan &amp; Kredit: Proyek tracves (v0.5.5) ini dibuat hanya untuk
            iseng-isengan dan eksplorasi belajar semata, bukan proyek komersial
            dan belum diseriusin. Seluruh perhitungan bersifat simulasi
            edukatif.
          </p>
        </div>
      </footer>

      <ToastNotification />
    </div>
  );
}
