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
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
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

const STORAGE_KEY = "tracves_perencana_investasi_v3";
const STORAGE_EVENT = "tracves_storage_change_v3";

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
  activeView: "calculator",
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
    fullTitle: "Kuesioner Profil Risiko",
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
    title: "Produk",
    fullTitle: "Saran & Pilihan Produk",
    subtitle: "Instrumen, Platform & Syarat",
    icon: Sparkles,
  },
  {
    id: 5,
    title: "Hasil & PDF",
    fullTitle: "Hasil Lengkap & Ekspor PDF",
    subtitle: "Rencana Akhir & Checklist",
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

    const rawStep =
      typeof parsed.currentStep === "number" &&
      parsed.currentStep >= 1 &&
      parsed.currentStep <= 5
        ? parsed.currentStep
        : 1;

    let safeStep = rawStep;
    if (safeStep === 5 && !step4Done) {
      safeStep = step3Done ? 4 : step2Done ? 3 : step1Done ? 2 : 1;
    } else if (safeStep === 4 && !step3Done) {
      safeStep = step2Done ? 3 : step1Done ? 2 : 1;
    } else if (safeStep === 3 && !step2Done) {
      safeStep = step1Done ? 2 : 1;
    } else if (safeStep === 2 && !step1Done) {
      safeStep = 1;
    }

    const activeView =
      parsed.activeView === "education" ? "education" : "calculator";

    const nextState = {
      activeView,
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
    const raw = window.localStorage.getItem(STORAGE_KEY);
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
    if (!e || !e.key || e.key === STORAGE_KEY) {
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

export default function HomePage() {
  const appState = useSyncExternalStore(
    subscribeStorage,
    getClientSnapshot,
    getServerSnapshot
  );
  const [explicitSaveTime, setExplicitSaveTime] = useState("");

  const {
    activeView,
    currentStep,
    draftData,
    finalizedData,
    finalizationStatus,
    checkedChecklist,
    savedAt,
  } = appState;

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
      } catch {
        // Abaikan
      }
      cachedRawString = null;
      cachedParsedState = DEFAULT_APP_STATE;
      window.dispatchEvent(new Event(STORAGE_EVENT));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setExplicitSaveTime("");
  };

  const handleSwitchView = (view) => {
    updateAppState({ activeView: view });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const lastSavedText =
    explicitSaveTime || (savedAt ? `Tersimpan pukul ${savedAt}` : "");

  return (
    <div className="w-full min-h-screen flex flex-col bg-slate-50/70 overflow-x-hidden">
      {/* Top Navbar Full-Width 1:1 sejajar dengan BrandLogo "tracves v0.3.0" & Navigasi Mode Utama */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-3.5 space-y-3">
          {/* Baris Utama Header: Logo Kiri & Navigasi Tab + Reset Kanan (Flexbox justify-between) */}
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
            {/* Ujung Kiri: BrandLogo "tracves" + Versi 0.3.0 */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <BrandLogo size="md" />
                <div className="hidden border-l border-slate-200 pl-3.5 sm:block">
                  <div className="text-base font-bold text-slate-800">
                    Perencana Investasi Pintar
                  </div>
                  <p className="text-base text-slate-500">
                    v0.3.0 · 100% Client-Side &amp; Privat
                  </p>
                </div>
              </div>

              {activeView === "calculator" && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  title="Reset seluruh data rencana"
                  className="inline-flex md:hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-base font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>

            {/* Ujung Kanan: Tab Switcher Utama ("Kalkulator Rencana" vs "Edukasi Investasi") + Reset */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
              <nav
                aria-label="Navigasi Utama tracves"
                className="inline-flex w-full md:w-auto rounded-2xl border border-slate-200 bg-slate-100/90 p-1"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchView("calculator")}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-base font-bold transition cursor-pointer ${
                    activeView === "calculator"
                      ? "bg-white text-rose-700 shadow-xs ring-1 ring-slate-200/80"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  Kalkulator Rencana
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchView("education")}
                  className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-base font-bold transition cursor-pointer ${
                    activeView === "education"
                      ? "bg-white text-rose-700 shadow-xs ring-1 ring-slate-200/80"
                      : "text-slate-600 hover:text-slate-900"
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
                  className="hidden md:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-base font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Baris Stepper 5-Langkah Terkunci (Hanya saat mode Kalkulator Rencana aktif) */}
          {activeView === "calculator" && (
            <nav
              aria-label="Tahapan Perencana Investasi 5 Langkah"
              className="w-full border-t border-slate-100 pt-3"
            >
              <div
                className="grid grid-cols-5 gap-2 lg:flex lg:items-center lg:justify-between"
                role="list"
              >
                {WIZARD_STEPS.map((step) => {
                  const Icon = step.icon;
                  const isActive = currentStep === step.id;
                  const isStepFinalized = Boolean(
                    finalizationStatus[`step${step.id}`]
                  );
                  const isCompleted =
                    currentStep > step.id && isStepFinalized;

                  return (
                    <div
                      key={step.id}
                      role="listitem"
                      aria-current={isActive ? "step" : undefined}
                      title={`Langkah ${step.id}: ${step.fullTitle} (Navigasi via tombol bawah)`}
                      className={`flex lg:flex-1 select-none items-center justify-center gap-2 rounded-full border px-2.5 py-2 lg:px-4 transition ${
                        isActive
                          ? "border-rose-200 bg-rose-50 text-rose-700 ring-2 ring-rose-100/80"
                          : isCompleted
                          ? "border-slate-200 bg-slate-100 text-slate-800"
                          : "border-slate-200/80 bg-white text-slate-400"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          isActive
                            ? "bg-rose-700 text-white"
                            : isCompleted
                            ? "bg-slate-800 text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="truncate text-base font-bold">
                        <span className="md:hidden">L{step.id}</span>
                        <span className="hidden md:inline">
                          {step.id}. {step.title}
                        </span>
                      </span>
                      {isStepFinalized && (
                        <Lock className="hidden xl:inline-block h-4 w-4 shrink-0 text-rose-700" />
                      )}
                    </div>
                  );
                })}
              </div>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content Full-Viewport 1:1 */}
      <main className="w-full flex-1 px-4 sm:px-6 lg:px-10 xl:px-12 py-5 sm:py-8">
        {activeView === "education" ? (
          <EducationPage
            onGoToCalculator={() => handleSwitchView("calculator")}
          />
        ) : (
          <>
            {/* Sub-info Strip: Button-Only Navigation Reminder */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-base text-slate-600">
              <span className="font-medium text-slate-700">
                Langkah {currentStep} dari 5:{" "}
                <strong className="text-slate-800">
                  {WIZARD_STEPS[currentStep - 1].fullTitle}
                </strong>{" "}
                — {WIZARD_STEPS[currentStep - 1].subtitle}
              </span>
              <span className="inline-flex items-center gap-1.5 text-base text-slate-600">
                <Lock className="h-4 w-4 text-rose-700" />
                Navigasi langkah via tombol di bawah form
              </span>
            </div>

            {/* Active Step Card Container (Full Width) */}
            <div className="w-full rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6 lg:p-8">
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
                    updateAppState({ currentStep: 2 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              ) : currentStep === 2 ? (
                <StepRiskQuiz
                  draftAnswers={draftData.quizAnswers}
                  finalizedAnswers={finalizedData.quizAnswers}
                  isFinalized={finalizationStatus.step2}
                  onDraftChange={handleDraftQuizChange}
                  onFinalize={handleFinalizeStep2}
                  onBack={() => {
                    updateAppState({ currentStep: 1 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onNext={() => {
                    if (!finalizationStatus.step2) return;
                    updateAppState({ currentStep: 3 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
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
                  onBack={() => {
                    updateAppState({ currentStep: 2 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onNext={() => {
                    if (!finalizationStatus.step3) return;
                    updateAppState({ currentStep: 4 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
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
                  onBack={() => {
                    updateAppState({ currentStep: 3 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onNext={() => {
                    if (!finalizationStatus.step4) return;
                    updateAppState({ currentStep: 5 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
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
                  isFinalized={finalizationStatus.step5}
                  onFinalizeStep5={handleFinalizeStep5}
                  checkedChecklist={checkedChecklist}
                  onToggleChecklist={handleToggleChecklist}
                  onBackToRecommendation={() => {
                    updateAppState({ currentStep: 4 });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onSaveAndDownloadPDF={handleSaveAndDownloadPDF}
                  onResetAll={handleResetAll}
                  lastSavedText={lastSavedText}
                />
              )}
            </div>
          </>
        )}
      </main>

      {/* Footer Full-Width */}
      <footer className="w-full border-t border-slate-200 bg-white py-5">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col gap-2 text-base text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="text-slate-800">tracves</strong> v0.3.0 —
            Perencana Investasi Pintar &amp; Edukasi Keuangan (100% Client-Side).
          </p>
          <p>
            Catatan: Estimasi return, pajak, dan biaya bersifat simulasi edukatif
            untuk membantu perencanaan keuangan pribadi.
          </p>
        </div>
      </footer>
    </div>
  );
}
