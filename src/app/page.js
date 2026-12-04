"use client";

import { useState, useSyncExternalStore, useCallback } from "react";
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
import HomePage from "@/components/HomePage";
import StepGoal from "@/components/StepGoal";
import StepRiskQuiz from "@/components/StepRiskQuiz";
import StepSimulation from "@/components/StepSimulation";
import StepRecommendation from "@/components/StepRecommendation";
import StepFinalResult from "@/components/StepFinalResult";
import EducationPage from "@/components/EducationPage";
import {
  calculateRiskProfile,
  getInstrumentsForProfile,
} from "@/utils/riskScoring";

const STORAGE_KEY = "tracves_perencana_investasi_v4";
const LEGACY_STORAGE_KEY = "tracves_perencana_investasi_v3";
const STORAGE_EVENT = "tracves_storage_change_v4";

const DEFAULT_GOAL_DATA = {
  goalName: "Dana Darurat",
  targetAmount: 100000000,
  initialCapital: 10000000,
  years: 5,
  inflationRate: 4,
  evaluationSchedule: "kuartalan",
};

const DEFAULT_STRESS_CONFIG = {
  returnDeltaPct: -2,
  inflationDeltaPct: 1.5,
};

const DEFAULT_APP_STATE = {
  currentStep: 1,
  draftData: {
    goalData: DEFAULT_GOAL_DATA,
    quizAnswers: {},
    stressConfig: DEFAULT_STRESS_CONFIG,
    selectedInstrumentId: "",
  },
  finalizedData: {
    goalData: null,
    quizAnswers: null,
    stressConfig: null,
    selectedInstrumentId: "",
  },
  finalizationStatus: {
    step1: false,
    step2: false,
    step3: false,
    step4: false,
    step5: false,
  },
  checkedChecklist: {},
  savedAt: "",
};

const WIZARD_STEPS = [
  {
    id: 1,
    title: "Tujuan",
    fullTitle: "Tujuan Investasi",
    subtitle: "Target, Jangka Waktu & Jadwal Evaluasi",
    icon: Target,
  },
  {
    id: 2,
    title: "Profil Risiko",
    fullTitle: "Profil Risiko",
    subtitle: "Kuesioner 5 Pertanyaan",
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: "Simulasi",
    fullTitle: "Simulasi & Stress Test",
    subtitle: "Skenario Normal vs Pesimis",
    icon: SlidersHorizontal,
  },
  {
    id: 4,
    title: "Saran Produk",
    fullTitle: "Saran Produk",
    subtitle: "Instrumen, Platform & Syarat",
    icon: Sparkles,
  },
  {
    id: 5,
    title: "Hasil & PDF",
    fullTitle: "Hasil & PDF",
    subtitle: "Rencana Akhir & Ekspor 5 Halaman",
    icon: FileDown,
  },
];

let cachedRawString = null;
let cachedParsedState = DEFAULT_APP_STATE;

function parseStoredState(raw) {
  if (!raw) return DEFAULT_APP_STATE;
  if (raw === cachedRawString) return cachedParsedState;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_APP_STATE;

    const draft = parsed.draftData || {};
    const finalized = parsed.finalizedData || {};
    const status = parsed.finalizationStatus || {};

    const step1Done = Boolean(status.step1 && finalized.goalData);
    const step2Done = Boolean(status.step2 && step1Done && finalized.quizAnswers);
    const step3Done = Boolean(
      status.step3 && step2Done && finalized.stressConfig
    );
    const step4Done = Boolean(
      status.step4 && step3Done && finalized.selectedInstrumentId
    );
    const step5Done = Boolean(status.step5 && step4Done);

    const safeStep =
      typeof parsed.currentStep === "number" &&
      parsed.currentStep >= 1 &&
      parsed.currentStep <= 5
        ? parsed.currentStep
        : 1;

    const nextState = {
      currentStep: safeStep,
      draftData: {
        goalData: { ...DEFAULT_GOAL_DATA, ...(draft.goalData || {}) },
        quizAnswers: draft.quizAnswers || {},
        stressConfig: {
          ...DEFAULT_STRESS_CONFIG,
          ...(draft.stressConfig || {}),
        },
        selectedInstrumentId: draft.selectedInstrumentId || "",
      },
      finalizedData: {
        goalData: finalized.goalData
          ? { ...DEFAULT_GOAL_DATA, ...finalized.goalData }
          : null,
        quizAnswers: finalized.quizAnswers || null,
        stressConfig: finalized.stressConfig
          ? { ...DEFAULT_STRESS_CONFIG, ...finalized.stressConfig }
          : null,
        selectedInstrumentId: finalized.selectedInstrumentId || "",
      },
      finalizationStatus: {
        step1: step1Done,
        step2: step2Done,
        step3: step3Done,
        step4: step4Done,
        step5: step5Done,
      },
      checkedChecklist: parsed.checkedChecklist || {},
      savedAt: parsed.savedAt || "",
    };

    cachedRawString = raw;
    cachedParsedState = nextState;
    return nextState;
  } catch {
    return DEFAULT_APP_STATE;
  }
}

function getClientSnapshot() {
  if (typeof window === "undefined") return DEFAULT_APP_STATE;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return parseStoredState(raw);
  } catch {
    return DEFAULT_APP_STATE;
  }
}

function getServerSnapshot() {
  return DEFAULT_APP_STATE;
}

function subscribeStorage(callback) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e) => {
    if (
      !e ||
      !e.key ||
      e.key === STORAGE_KEY ||
      e.key === LEGACY_STORAGE_KEY
    ) {
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function writeStoredState(nextState) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(nextState);
    cachedRawString = serialized;
    cachedParsedState = nextState;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // Abaikan error kuota penyimpanan browser
  }
}

export default function MainPage() {
  const appState = useSyncExternalStore(
    subscribeStorage,
    getClientSnapshot,
    getServerSnapshot
  );

  // Homepage selalu menjadi tampilan pertama saat aplikasi dibuka
  const [activeView, setActiveView] = useState("home");
  const [isStepMenuOpen, setIsStepMenuOpen] = useState(false);
  const [explicitSaveTime, setExplicitSaveTime] = useState("");

  const {
    currentStep,
    draftData,
    finalizedData,
    finalizationStatus,
    checkedChecklist,
    savedAt,
  } = appState;

  const activeStepMeta = WIZARD_STEPS[currentStep - 1] || WIZARD_STEPS[0];

  const updateAppState = useCallback((updater) => {
    const current = getClientSnapshot();
    const nextPartial = typeof updater === "function" ? updater(current) : updater;
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const nextState = {
      ...current,
      ...nextPartial,
      savedAt: nowLabel,
    };
    writeStoredState(nextState);
  }, []);

  // Handlers Langkah 1 (Tujuan Investasi)
  const handleDraftGoalChange = (nextGoal) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        goalData: nextGoal,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step1: false,
        step3: false,
        step4: false,
        step5: false,
      },
    }));
  };

  const handleFinalizeStep1 = (cleanGoal) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        goalData: cleanGoal,
      },
      finalizedData: {
        ...prev.finalizedData,
        goalData: cleanGoal,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step1: true,
      },
    }));
  };

  // Handlers Langkah 2 (Kuesioner Profil Risiko)
  const handleDraftQuizChange = (nextAnswers) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        quizAnswers: nextAnswers,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step2: false,
        step3: false,
        step4: false,
        step5: false,
      },
    }));
  };

  const handleFinalizeStep2 = (cleanAnswers) => {
    const riskResult = calculateRiskProfile(cleanAnswers);
    const availableInstruments = getInstrumentsForProfile(riskResult.profileKey);

    updateAppState((prev) => {
      const currentDraftInst = prev.draftData.selectedInstrumentId;
      const isCurrentValid = availableInstruments.some(
        (item) => item.id === currentDraftInst
      );
      const nextDraftInst = isCurrentValid
        ? currentDraftInst
        : availableInstruments[0].id;

      return {
        draftData: {
          ...prev.draftData,
          quizAnswers: cleanAnswers,
          selectedInstrumentId: nextDraftInst,
        },
        finalizedData: {
          ...prev.finalizedData,
          quizAnswers: cleanAnswers,
        },
        finalizationStatus: {
          ...prev.finalizationStatus,
          step2: true,
        },
      };
    });
  };

  // Handlers Langkah 3 (Simulasi & Parameter Stress Test)
  const handleDraftStressChange = (nextStress) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        stressConfig: nextStress,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step3: false,
        step5: false,
      },
    }));
  };

  const handleFinalizeStep3 = (cleanStress) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        stressConfig: cleanStress,
      },
      finalizedData: {
        ...prev.finalizedData,
        stressConfig: cleanStress,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step3: true,
      },
    }));
  };

  // Handlers Langkah 4 (Saran & Pilihan Produk Investasi)
  const handleDraftInstrumentChange = (instrumentId) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        selectedInstrumentId: instrumentId,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step4: false,
        step5: false,
      },
    }));
  };

  const handleFinalizeStep4 = (chosenInstrumentId) => {
    updateAppState((prev) => {
      const riskResult = calculateRiskProfile(
        prev.finalizedData.quizAnswers || prev.draftData.quizAnswers
      );
      const instruments = getInstrumentsForProfile(riskResult.profileKey);
      const validId = instruments.some((inst) => inst.id === chosenInstrumentId)
        ? chosenInstrumentId
        : instruments[0].id;

      return {
        draftData: {
          ...prev.draftData,
          selectedInstrumentId: validId,
        },
        finalizedData: {
          ...prev.finalizedData,
          selectedInstrumentId: validId,
        },
        finalizationStatus: {
          ...prev.finalizationStatus,
          step4: true,
        },
      };
    });
  };

  // Handlers Langkah 5 (Hasil Akhir, Checklist & PDF)
  const handleFinalizeStep5 = () => {
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updateAppState((prev) => ({
      finalizationStatus: {
        ...prev.finalizationStatus,
        step5: true,
      },
      savedAt: nowLabel,
    }));
    setExplicitSaveTime(`Difinalisasi pukul ${nowLabel}`);
  };

  const handleToggleChecklist = (key) => {
    updateAppState((prev) => ({
      checkedChecklist: {
        ...prev.checkedChecklist,
        [key]: !prev.checkedChecklist[key],
      },
    }));
  };

  const handleSaveAndDownloadPDF = () => {
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updateAppState({ savedAt: nowLabel });
    setExplicitSaveTime(`Disimpan & diunduh pukul ${nowLabel}`);
  };

  const handleResetAll = () => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Abaikan
      }
      cachedRawString = null;
      cachedParsedState = DEFAULT_APP_STATE;
      window.dispatchEvent(new Event(STORAGE_EVENT));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setExplicitSaveTime("");
    setIsStepMenuOpen(false);
  };

  const handleSwitchView = (view) => {
    setActiveView(view);
    setIsStepMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleJumpToStep = (stepId) => {
    updateAppState({ currentStep: stepId });
    setIsStepMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const hasSavedPlan = Boolean(finalizationStatus.step1 || savedAt);
  const lastSavedText =
    explicitSaveTime || (savedAt ? `Tersimpan pukul ${savedAt}` : "");

  return (
    <div className="w-full min-h-screen flex flex-col bg-stone-50 text-stone-800 overflow-x-hidden">
      {/* Top Navbar Full-Width 1:1 Earth-Tone */}
      <header className="sticky top-0 z-30 w-full border-b border-stone-200 bg-stone-50/95 backdrop-blur-md">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-3.5 space-y-3">
          {/* Baris Utama Header: Logo Kiri (Klik -> Homepage) & Navigasi Tab Kanan */}
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => handleSwitchView("home")}
                  title="Kembali ke Homepage tracves"
                  className="inline-flex items-center rounded-xl py-1 pr-1 transition hover:opacity-85 focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer"
                >
                  <BrandLogo size="md" />
                </button>
                <div className="hidden border-l border-stone-300 pl-3.5 sm:block">
                  <div className="text-base font-bold text-stone-800">
                    Perencana Investasi Pintar
                  </div>
                  <p className="text-base text-stone-500">
                    v0.4.0 · 100% Client-Side &amp; Privat
                  </p>
                </div>
              </div>

              {activeView === "calculator" && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  title="Reset seluruh data rencana"
                  className="inline-flex md:hidden items-center gap-1.5 rounded-full border border-stone-300 bg-stone-100 px-3.5 py-2 text-base font-semibold text-stone-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>

            {/* Ujung Kanan: Tab Navigasi Utama + Reset */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
              <nav
                aria-label="Navigasi Utama tracves"
                className="inline-flex w-full md:w-auto rounded-2xl border border-stone-200 bg-stone-100 p-1"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchView("home")}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-base font-bold transition cursor-pointer ${
                    activeView === "home"
                      ? "bg-stone-50 text-amber-800 shadow-xs ring-1 ring-stone-200"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <HomeIcon className="h-4 w-4 shrink-0" />
                  Beranda
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchView("calculator")}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-base font-bold transition cursor-pointer ${
                    activeView === "calculator"
                      ? "bg-stone-50 text-amber-800 shadow-xs ring-1 ring-stone-200"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  Kalkulator Rencana
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchView("education")}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-base font-bold transition cursor-pointer ${
                    activeView === "education"
                      ? "bg-stone-50 text-amber-800 shadow-xs ring-1 ring-stone-200"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  Edukasi Investasi
                </button>
              </nav>

              {activeView === "calculator" && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  title="Reset seluruh data rencana"
                  className="hidden md:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-stone-300 bg-stone-100 px-4 py-2 text-base font-semibold text-stone-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-800 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Centered Hamburger Menu 5 Langkah (Hanya saat mode Kalkulator Rencana aktif) */}
          {activeView === "calculator" && (
            <div className="w-full border-t border-stone-200 pt-3 flex flex-col items-center">
              <button
                type="button"
                aria-expanded={isStepMenuOpen}
                aria-controls="tracves-step-horizontal-menu"
                onClick={() => setIsStepMenuOpen((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2.5 rounded-full border border-amber-300 bg-stone-100 px-5 py-2.5 text-base font-bold text-stone-800 shadow-xs transition hover:border-amber-500 hover:bg-yellow-50 focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer"
              >
                {isStepMenuOpen ? (
                  <X className="h-5 w-5 shrink-0 text-amber-700" />
                ) : (
                  <Menu className="h-5 w-5 shrink-0 text-amber-700" />
                )}
                <span>
                  Langkah {currentStep} dari 5: {activeStepMeta.fullTitle}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-stone-600 transition-transform duration-200 ${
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
                  <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-stone-100 p-2 shadow-md">
                    {WIZARD_STEPS.map((step) => {
                      const Icon = step.icon;
                      const isActive = currentStep === step.id;
                      const isStepFinalized = Boolean(
                        finalizationStatus[`step${step.id}`]
                      );

                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => handleJumpToStep(step.id)}
                          aria-current={isActive ? "step" : undefined}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-base font-bold transition cursor-pointer ${
                            isActive
                              ? "border-amber-700 bg-amber-700 text-white shadow-xs"
                              : isStepFinalized
                              ? "border-amber-200 bg-yellow-50 text-stone-800 hover:border-amber-400"
                              : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-200/60"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                              isActive
                                ? "bg-stone-50 text-amber-800"
                                : isStepFinalized
                                ? "bg-stone-800 text-amber-300"
                                : "bg-stone-200 text-stone-700"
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
                                isActive ? "text-yellow-100" : "text-amber-700"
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
        {activeView === "home" ? (
          <HomePage
            onStartCalculator={() => {
              updateAppState({ currentStep: 1 });
              handleSwitchView("calculator");
            }}
            onOpenEducation={() => handleSwitchView("education")}
            hasSavedPlan={hasSavedPlan}
            savedGoalName={
              finalizedData.goalData?.goalName || draftData.goalData?.goalName
            }
            onResumeCalculator={() => handleSwitchView("calculator")}
          />
        ) : activeView === "education" ? (
          <EducationPage
            onGoToCalculator={() => handleSwitchView("calculator")}
          />
        ) : (
          <>
            {/* Sub-info Strip */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-base text-stone-600">
              <span className="font-medium text-stone-700">
                Langkah {currentStep} dari 5:{" "}
                <strong className="text-stone-900">
                  {activeStepMeta.fullTitle}
                </strong>{" "}
                — {activeStepMeta.subtitle}
              </span>
              <span className="inline-flex items-center gap-1.5 text-base text-stone-600">
                <Lock className="h-4 w-4 text-amber-700" />
                Status kunci finalisasi tetap dijaga di setiap langkah
              </span>
            </div>

            {/* Active Step Card Container (Full Width Soft Cream Surface) */}
            <div className="w-full rounded-3xl border border-stone-200 bg-stone-100 p-5 shadow-sm sm:p-6 lg:p-8">
              {currentStep === 1 ? (
                <StepGoal
                  draftGoalData={draftData.goalData}
                  finalizedGoalData={finalizedData.goalData}
                  isFinalized={finalizationStatus.step1}
                  onDraftChange={handleDraftGoalChange}
                  onFinalize={handleFinalizeStep1}
                  onReset={handleResetAll}
                  onNext={() => {
                    if (!finalizationStatus.step1) return;
                    handleJumpToStep(2);
                  }}
                />
              ) : currentStep === 2 ? (
                <StepRiskQuiz
                  draftAnswers={draftData.quizAnswers}
                  finalizedAnswers={finalizedData.quizAnswers}
                  isFinalized={finalizationStatus.step2}
                  onDraftChange={handleDraftQuizChange}
                  onFinalize={handleFinalizeStep2}
                  onBack={() => handleJumpToStep(1)}
                  onNext={() => {
                    if (!finalizationStatus.step2) return;
                    handleJumpToStep(3);
                  }}
                />
              ) : currentStep === 3 ? (
                <StepSimulation
                  finalizedGoalData={
                    finalizedData.goalData || draftData.goalData
                  }
                  finalizedQuizAnswers={
                    finalizedData.quizAnswers || draftData.quizAnswers
                  }
                  draftStressConfig={draftData.stressConfig}
                  finalizedStressConfig={finalizedData.stressConfig}
                  isFinalized={finalizationStatus.step3}
                  onDraftChange={handleDraftStressChange}
                  onFinalize={handleFinalizeStep3}
                  onBack={() => handleJumpToStep(2)}
                  onNext={() => {
                    if (!finalizationStatus.step3) return;
                    handleJumpToStep(4);
                  }}
                />
              ) : currentStep === 4 ? (
                <StepRecommendation
                  finalizedGoalData={
                    finalizedData.goalData || draftData.goalData
                  }
                  finalizedQuizAnswers={
                    finalizedData.quizAnswers || draftData.quizAnswers
                  }
                  draftInstrumentId={draftData.selectedInstrumentId}
                  finalizedInstrumentId={finalizedData.selectedInstrumentId}
                  isFinalized={finalizationStatus.step4}
                  onDraftInstrumentChange={handleDraftInstrumentChange}
                  onFinalize={handleFinalizeStep4}
                  onBack={() => handleJumpToStep(3)}
                  onNext={() => {
                    if (!finalizationStatus.step4) return;
                    handleJumpToStep(5);
                  }}
                />
              ) : (
                <StepFinalResult
                  finalizedGoalData={
                    finalizedData.goalData || draftData.goalData
                  }
                  finalizedQuizAnswers={
                    finalizedData.quizAnswers || draftData.quizAnswers
                  }
                  finalizedStressConfig={
                    finalizedData.stressConfig || draftData.stressConfig
                  }
                  finalizedInstrumentId={
                    finalizedData.selectedInstrumentId ||
                    draftData.selectedInstrumentId
                  }
                  finalizationStatus={finalizationStatus}
                  isFinalized={finalizationStatus.step5}
                  onFinalizeStep5={handleFinalizeStep5}
                  checkedChecklist={checkedChecklist}
                  onToggleChecklist={handleToggleChecklist}
                  onBackToRecommendation={() => handleJumpToStep(4)}
                  onGoToStep={handleJumpToStep}
                  onSaveAndDownloadPDF={handleSaveAndDownloadPDF}
                  onResetAll={handleResetAll}
                  lastSavedText={lastSavedText}
                />
              )}
            </div>
          </>
        )}
      </main>

      {/* Footer Full-Width & Kredit Resmi v0.4.0 */}
      <footer className="w-full border-t border-stone-200 bg-stone-100 py-5">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col gap-2 text-base text-stone-600 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-medium text-stone-700">
            <strong className="text-stone-900">tracves</strong> v0.4.0 —
            Perencana Investasi Pintar &amp; Edukasi Keuangan (100% Client-Side).
          </p>
          <p className="leading-relaxed text-stone-700">
            Catatan &amp; Kredit: Proyek tracves (v0.4.0) ini dibuat hanya untuk
            iseng-isengan dan eksplorasi belajar semata, bukan proyek komersial
            dan belum diseriusin. Seluruh perhitungan bersifat simulasi
            edukatif.
          </p>
        </div>
      </footer>
    </div>
  );
}
