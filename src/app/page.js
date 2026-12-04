"use client";

import { useState, useSyncExternalStore, useCallback } from "react";
import {
  Target,
  ShieldCheck,
  BarChart3,
  Check,
  RotateCcw,
  Lock,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import StepGoal from "@/components/StepGoal";
import StepRiskQuiz from "@/components/StepRiskQuiz";
import StepResultPlan from "@/components/StepResultPlan";
import {
  calculateRiskProfile,
  getInstrumentsForProfile,
} from "@/utils/riskScoring";

const STORAGE_KEY = "tracves_perencana_investasi_v2";
const STORAGE_EVENT = "tracves_storage_change";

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
    selectedInstrumentId: "",
    stressConfig: DEFAULT_STRESS_CONFIG,
  },
  finalizedData: {
    goalData: null,
    quizAnswers: null,
    selectedInstrumentId: "",
    stressConfig: null,
  },
  finalizationStatus: {
    step1: false,
    step2: false,
    step3: false,
  },
  checkedChecklist: {},
  savedAt: "",
};

const WIZARD_STEPS = [
  {
    id: 1,
    title: "Tujuan Investasi",
    subtitle: "Target & Jangka Waktu",
    icon: Target,
  },
  {
    id: 2,
    title: "Profil Risiko",
    subtitle: "Kuesioner 5 Pertanyaan",
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: "Rencana & Simulasi",
    subtitle: "Instrumen & Stress Test",
    icon: BarChart3,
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
    const step2Done = Boolean(status.step2 && finalized.quizAnswers);
    const step3Done = Boolean(
      status.step3 &&
        step1Done &&
        step2Done &&
        finalized.selectedInstrumentId &&
        finalized.stressConfig
    );

    const rawStep =
      typeof parsed.currentStep === "number" &&
      parsed.currentStep >= 1 &&
      parsed.currentStep <= 3
        ? parsed.currentStep
        : 1;

    let safeStep = rawStep;
    if (safeStep === 3 && (!step1Done || !step2Done)) {
      safeStep = step1Done ? 2 : 1;
    } else if (safeStep === 2 && !step1Done) {
      safeStep = 1;
    }

    const nextState = {
      currentStep: safeStep,
      draftData: {
        goalData: { ...DEFAULT_GOAL_DATA, ...(draft.goalData || {}) },
        quizAnswers: draft.quizAnswers || {},
        selectedInstrumentId: draft.selectedInstrumentId || "",
        stressConfig: {
          ...DEFAULT_STRESS_CONFIG,
          ...(draft.stressConfig || {}),
        },
      },
      finalizedData: {
        goalData: finalized.goalData
          ? { ...DEFAULT_GOAL_DATA, ...finalized.goalData }
          : null,
        quizAnswers: finalized.quizAnswers || null,
        selectedInstrumentId: finalized.selectedInstrumentId || "",
        stressConfig: finalized.stressConfig
          ? { ...DEFAULT_STRESS_CONFIG, ...finalized.stressConfig }
          : null,
      },
      finalizationStatus: {
        step1: step1Done,
        step2: step2Done,
        step3: step3Done,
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

  // Handlers Langkah 1 (Draft vs Finalized)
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

  // Handlers Langkah 2 (Draft vs Finalized)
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

  // Handlers Langkah 3 (Draft vs Finalized)
  const handleDraftInstrumentChange = (instrumentId) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        selectedInstrumentId: instrumentId,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step3: false,
      },
    }));
  };

  const handleDraftStressChange = (nextStress) => {
    updateAppState((prev) => ({
      draftData: {
        ...prev.draftData,
        stressConfig: nextStress,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step3: false,
      },
    }));
  };

  const handleFinalizeStep3 = () => {
    updateAppState((prev) => {
      const riskResult = calculateRiskProfile(
        prev.finalizedData.quizAnswers || prev.draftData.quizAnswers
      );
      const instruments = getInstrumentsForProfile(riskResult.profileKey);
      const chosenId = instruments.some(
        (inst) => inst.id === prev.draftData.selectedInstrumentId
      )
        ? prev.draftData.selectedInstrumentId
        : instruments[0].id;

      return {
        draftData: {
          ...prev.draftData,
          selectedInstrumentId: chosenId,
        },
        finalizedData: {
          ...prev.finalizedData,
          selectedInstrumentId: chosenId,
          stressConfig: { ...prev.draftData.stressConfig },
        },
        finalizationStatus: {
          ...prev.finalizationStatus,
          step3: true,
        },
      };
    });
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

  const lastSavedText =
    explicitSaveTime || (savedAt ? `Tersimpan pukul ${savedAt}` : "");

  return (
    <div className="w-full min-h-screen flex flex-col bg-slate-50/70 overflow-x-hidden">
      {/* Top Navbar Full-Width 1:1 dengan BrandLogo "tracves" di ujung kiri & Stepper di ujung kanan */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-3.5">
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Ujung Kiri: BrandLogo "tracves" + Subjudul + Reset (mobile) */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <BrandLogo size="md" />
                <div className="hidden border-l border-slate-200 pl-3.5 sm:block">
                  <div className="text-sm font-bold text-slate-800">
                    Perencana Investasi Pintar
                  </div>
                  <p className="text-sm text-slate-500">
                    v0.2.1 · 100% Client-Side &amp; Privat
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAll}
                title="Reset seluruh data rencana"
                className="inline-flex md:hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>

            {/* Ujung Kanan: Capsule Stepper Terkunci (Button-Only Step Navigation) + Reset (desktop) */}
            <div className="flex items-center justify-between md:justify-end gap-2.5">
              <nav
                aria-label="Tahapan Perencana Investasi"
                className="w-full md:w-auto"
              >
                <div
                  className="grid grid-cols-3 gap-2 md:inline-flex md:items-center md:gap-2"
                  role="list"
                >
                  {WIZARD_STEPS.map((step) => {
                    const Icon = step.icon;
                    const isActive = currentStep === step.id;
                    const isStepFinalized =
                      (step.id === 1 && finalizationStatus.step1) ||
                      (step.id === 2 && finalizationStatus.step2) ||
                      (step.id === 3 && finalizationStatus.step3);
                    const isCompleted =
                      (step.id === 1 &&
                        currentStep > 1 &&
                        finalizationStatus.step1) ||
                      (step.id === 2 &&
                        currentStep > 2 &&
                        finalizationStatus.step2);

                    return (
                      <div
                        key={step.id}
                        role="listitem"
                        aria-current={isActive ? "step" : undefined}
                        title={`Langkah ${step.id}: ${step.title} (Navigasi via tombol bawah)`}
                        className={`flex select-none items-center justify-center md:justify-start gap-2 rounded-full border px-2.5 py-1.5 lg:px-3.5 transition ${
                          isActive
                            ? "border-rose-200 bg-rose-50 text-rose-700 ring-2 ring-rose-100/80"
                            : isCompleted
                            ? "border-slate-200 bg-slate-100 text-slate-800"
                            : "border-slate-200/80 bg-white text-slate-400"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            isActive
                              ? "bg-rose-700 text-white"
                              : isCompleted
                              ? "bg-slate-800 text-white"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Icon className="h-3 w-3" />
                          )}
                        </span>
                        <span className="truncate text-sm font-bold">
                          <span className="sm:hidden">L{step.id}</span>
                          <span className="hidden sm:inline">{step.title}</span>
                        </span>
                        {isStepFinalized && (
                          <Lock className="hidden lg:inline-block h-3.5 w-3.5 shrink-0 text-rose-700" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </nav>

              <button
                type="button"
                onClick={handleResetAll}
                title="Reset seluruh data rencana"
                className="hidden md:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Full-Viewport 1:1 */}
      <main className="w-full flex-1 px-4 sm:px-6 lg:px-10 xl:px-12 py-5 sm:py-8">
        {/* Sub-info Strip: Button-Only Navigation Reminder */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-slate-600">
          <span className="font-medium text-slate-700">
            Langkah {currentStep} dari 3:{" "}
            <strong className="text-slate-800">
              {WIZARD_STEPS[currentStep - 1].title}
            </strong>{" "}
            — {WIZARD_STEPS[currentStep - 1].subtitle}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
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
          ) : (
            <StepResultPlan
              finalizedGoalData={
                finalizedData.goalData || draftData.goalData
              }
              finalizedQuizAnswers={
                finalizedData.quizAnswers || draftData.quizAnswers
              }
              draftInstrumentId={draftData.selectedInstrumentId}
              finalizedInstrumentId={finalizedData.selectedInstrumentId}
              draftStressConfig={draftData.stressConfig}
              finalizedStressConfig={finalizedData.stressConfig}
              isFinalized={finalizationStatus.step3}
              onDraftInstrumentChange={handleDraftInstrumentChange}
              onDraftStressChange={handleDraftStressChange}
              onFinalizeStep3={handleFinalizeStep3}
              checkedChecklist={checkedChecklist}
              onToggleChecklist={handleToggleChecklist}
              onBackToQuiz={() => {
                updateAppState({ currentStep: 2 });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onSaveAndDownloadPDF={handleSaveAndDownloadPDF}
              onResetAll={handleResetAll}
              lastSavedText={lastSavedText}
            />
          )}
        </div>
      </main>

      {/* Footer Full-Width */}
      <footer className="w-full border-t border-slate-200 bg-white py-5">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="text-slate-800">tracves</strong> v0.2.1 —
            Perencana Investasi Pintar (100% Client-Side &amp; LocalStorage).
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
