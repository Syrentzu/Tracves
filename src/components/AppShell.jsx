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
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import ToastNotification from "@/components/ToastNotification";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";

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

  const { finalizationStatus, handleResetAll } = useInvestment();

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

  const handleHamburgerStepClick = (stepPath) => {
    setIsStepMenuOpen(false);
    router.push(stepPath);
  };

  return (
    <div className="w-full min-h-screen flex flex-col bg-gray-50 text-[#1F1F23] overflow-x-hidden">
      {/* Top Navbar Full-Width 1:1 Nordic Mist */}
      <header className="sticky top-0 z-30 w-full border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-3.5 space-y-3">
          {/* Baris Utama Header: Logo Kiri (Klik -> /home) & Navigasi Tab Kanan */}
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <Link
                  href="/home"
                  onClick={() => setIsStepMenuOpen(false)}
                  title="Kembali ke Homepage tracves"
                  className="inline-flex items-center rounded-xl py-1 pr-1 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#335C67]/30"
                >
                  <BrandLogo size="md" />
                </Link>
                <div className="hidden border-l border-zinc-300 pl-3.5 sm:block">
                  <div className="text-base font-bold text-[#1F1F23]">
                    Perencana Investasi Pintar
                  </div>
                  <p className="text-base text-zinc-700">
                    v0.5.1 · 100% Client-Side &amp; Privat
                  </p>
                </div>
              </div>

              {isCalculatorActive && (
                <button
                  type="button"
                  onClick={handleResetAndNavigate}
                  title="Reset seluruh data rencana"
                  className="inline-flex md:hidden items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 py-2 text-base font-semibold text-zinc-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-[#92400E] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>

            {/* Ujung Kanan: Tab Navigasi Berbasis Route URL Asli + Reset */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
              <nav
                aria-label="Navigasi Utama tracves"
                className="inline-flex w-full md:w-auto rounded-2xl border border-zinc-200 bg-gray-50 p-1"
              >
                <Link
                  href="/home"
                  onClick={() => setIsStepMenuOpen(false)}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-base font-bold transition ${
                    isHomeActive
                      ? "bg-white text-[#335C67] shadow-xs ring-1 ring-zinc-200"
                      : "text-zinc-700 hover:text-[#1F1F23]"
                  }`}
                >
                  <HomeIcon className="h-4 w-4 shrink-0" />
                  Beranda
                </Link>
                <Link
                  href="/kalkulator"
                  onClick={() => setIsStepMenuOpen(false)}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-base font-bold transition ${
                    isCalculatorActive
                      ? "bg-white text-[#335C67] shadow-xs ring-1 ring-zinc-200"
                      : "text-zinc-700 hover:text-[#1F1F23]"
                  }`}
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  Kalkulator Rencana
                </Link>
                <Link
                  href="/edukasi"
                  onClick={() => setIsStepMenuOpen(false)}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-base font-bold transition ${
                    isEducationActive
                      ? "bg-white text-[#335C67] shadow-xs ring-1 ring-zinc-200"
                      : "text-zinc-700 hover:text-[#1F1F23]"
                  }`}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  Edukasi Investasi
                </Link>
              </nav>

              {isCalculatorActive && (
                <button
                  type="button"
                  onClick={handleResetAndNavigate}
                  title="Reset seluruh data rencana"
                  className="hidden md:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-base font-semibold text-zinc-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-[#92400E] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Centered Hamburger Menu 5 Langkah (Hanya saat rute /kalkulator/* aktif) */}
          {isCalculatorActive && (
            <div className="w-full border-t border-zinc-200 pt-3 flex flex-col items-center">
              <button
                type="button"
                aria-expanded={isStepMenuOpen}
                aria-controls="tracves-step-horizontal-menu"
                onClick={() => setIsStepMenuOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-base font-bold text-[#1F1F23] shadow-xs transition hover:border-[#335C67] hover:bg-[#F0FDF9] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30 cursor-pointer"
              >
                {isStepMenuOpen ? (
                  <X className="h-5 w-5 shrink-0 text-[#335C67]" />
                ) : (
                  <Menu className="h-5 w-5 shrink-0 text-[#335C67]" />
                )}
                <span>
                  Langkah {activeStep.id} dari 5: {activeStep.fullTitle}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-700 transition-transform duration-200 ${
                    isStepMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Anchored Horizontal Menu tepat di bawah tombol Hamburger */}
              {isStepMenuOpen && (
                <nav
                  id="tracves-step-horizontal-menu"
                  aria-label="Navigasi Horizontal 5 Langkah Investasi"
                  className="mt-2.5 w-full flex justify-center"
                >
                  <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-white p-2 shadow-md">
                    {WIZARD_STEPS.map((step) => {
                      const Icon = STEP_ICONS[step.iconKey] || Target;
                      const isActive = pathname.startsWith(step.path);
                      const isStepFinalized = Boolean(
                        finalizationStatus[`step${step.id}`]
                      );

                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => handleHamburgerStepClick(step.path)}
                          aria-current={isActive ? "step" : undefined}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-base font-bold transition cursor-pointer ${
                            isActive
                              ? "border-[#335C67] bg-[#335C67] text-white shadow-xs"
                              : isStepFinalized
                              ? "border-[#A7F3D0] bg-[#F0FDF9] text-[#1F1F23] hover:border-[#257A61]"
                              : "border-zinc-200 bg-gray-50 text-zinc-700 hover:bg-zinc-100"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                              isActive
                                ? "bg-white text-[#335C67]"
                                : isStepFinalized
                                ? "bg-[#257A61] text-white"
                                : "bg-zinc-200 text-[#1F1F23]"
                            }`}
                          >
                            {isStepFinalized ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Icon className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <span>
                            {step.id}. {step.title}
                          </span>
                          {isStepFinalized && (
                            <Lock
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? "text-[#CCFBF1]" : "text-[#1F5E4B]"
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
          )}
        </div>
      </header>

      {/* Main Content Full-Viewport 1:1 */}
      <main className="w-full flex-1 px-4 sm:px-6 lg:px-10 xl:px-12 py-5 sm:py-8">
        {children}
      </main>

      {/* Footer Full-Width & Kredit Resmi v0.5.1 */}
      <footer className="w-full border-t border-zinc-200 bg-white py-5">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col gap-2 text-base text-zinc-700 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-medium text-zinc-700">
            <strong className="text-[#1F1F23]">tracves</strong> v0.5.1 —
            Perencana Investasi Pintar &amp; Edukasi Keuangan (100% Client-Side).
          </p>
          <p className="leading-relaxed text-zinc-600">
            Catatan &amp; Kredit: Proyek tracves (v0.5.1) ini dibuat hanya untuk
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
