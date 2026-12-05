"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  useCallback,
  useMemo,
} from "react";
import { useRateLimit } from "@/context/RateLimitContext";
import {
  calculateRiskProfile,
  getInstrumentsForProfile,
  resolvePortfolioSelection,
  getEvaluationSchedule,
} from "@/utils/riskScoring";
import {
  calculateFutureValueInflation,
  calculateNetReturn,
  calculateRealReturn,
  calculateInvestmentPlan,
  analyzeCashFlowCapacity,
  simulateStressTest,
  toSafeNumber,
} from "@/utils/investmentMath";

const STORAGE_KEY = "tracves_perencana_investasi_v110";
const LEGACY_STORAGE_KEYS = [
  "tracves_perencana_investasi_v5_5",
  "tracves_perencana_investasi_v5_4",
  "tracves_perencana_investasi_v4",
  "tracves_perencana_investasi_v3",
];
const STORAGE_EVENT = "tracves_storage_change_v5_4";
export const QUIZ_ORDER_STORAGE_KEY = "tracves_quiz_option_order_v5_4";

export const DEFAULT_GOAL_DATA = {
  goalCategory: "dana-darurat",
  goalName: "Dana Darurat",
  goalPriority: "kritis",
  targetAmount: 100000000,
  initialCapital: 10000000,
  years: 5,
  inflationRate: 4,
  annualStepUpPct: 0,
  monthlyIncome: 10000000,
  monthlyExpense: 6000000,
  currentEmergencyFund: 15000000,
  evaluationSchedule: "kuartalan",
};

export const DEFAULT_STRESS_CONFIG = {
  returnDeltaPct: -2,
  inflationDeltaPct: 1.5,
  marketCrashPct: 0,
  crashTiming: "year2",
  pauseMonths: 0,
};

export const DEFAULT_PORTFOLIO_CONFIG = {
  selectionMode: "single",
  selectedInstrumentId: "",
  portfolioMix: [
    { instrumentId: "rdpu", weightPct: 50 },
    { instrumentId: "rdpt", weightPct: 50 },
  ],
  compareIds: ["rdpu", "sbn-ritel"],
};

export const DEFAULT_APP_STATE = {
  draftData: {
    goalData: DEFAULT_GOAL_DATA,
    quizAnswers: {},
    stressConfig: DEFAULT_STRESS_CONFIG,
    selectedInstrumentId: "",
    portfolioConfig: DEFAULT_PORTFOLIO_CONFIG,
  },
  finalizedData: {
    goalData: null,
    quizAnswers: null,
    stressConfig: null,
    selectedInstrumentId: "",
    portfolioConfig: null,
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

export const WIZARD_STEPS = [
  {
    id: 1,
    path: "/planner/tujuan",
    title: "Tujuan & Arus Kas",
    shortTitle: "Tujuan",
    fullTitle: "Tujuan & Arus Kas",
    subtitle: "Target, Saving Ratio, Step-Up DCA & Jadwal",
    iconKey: "target",
  },
  {
    id: 2,
    path: "/planner/profil-risiko",
    title: "Profil & Risiko",
    shortTitle: "Risiko",
    fullTitle: "Profil & Psikologi Risiko",
    subtitle: "8 Pertanyaan & 3 Dimensi Risiko",
    iconKey: "shield",
  },
  {
    id: 3,
    path: "/planner/simulasi",
    title: "Simulasi & Stres",
    shortTitle: "Simulasi",
    fullTitle: "Simulasi & Stress Test",
    subtitle: "3 Skenario, Market Crash & Jeda Setoran",
    iconKey: "sliders",
  },
  {
    id: 4,
    path: "/planner/saran-investasi",
    title: "Produk OJK",
    shortTitle: "Produk OJK",
    fullTitle: "Katalog & Saran Produk OJK",
    subtitle: "Filter, Bandingkan 2 Produk & Mix Portofolio",
    iconKey: "sparkles",
  },
  {
    id: 5,
    path: "/planner/hasil",
    title: "Laporan & PDF",
    shortTitle: "Hasil & PDF",
    fullTitle: "Laporan Master & PDF 10 Halaman",
    subtitle: "Bento Grid, Proyeksi Riil & PDF 10 Halaman",
    iconKey: "filedown",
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

    const mergedDraftGoal = { ...DEFAULT_GOAL_DATA, ...(draft.goalData || {}) };
    const mergedDraftStress = {
      ...DEFAULT_STRESS_CONFIG,
      ...(draft.stressConfig || {}),
    };
    const mergedDraftPortfolio = {
      ...DEFAULT_PORTFOLIO_CONFIG,
      ...(draft.portfolioConfig || {}),
      selectedInstrumentId:
        draft.portfolioConfig?.selectedInstrumentId ||
        draft.selectedInstrumentId ||
        "",
    };

    const nextState = {
      draftData: {
        goalData: mergedDraftGoal,
        quizAnswers: draft.quizAnswers || {},
        stressConfig: mergedDraftStress,
        selectedInstrumentId: mergedDraftPortfolio.selectedInstrumentId,
        portfolioConfig: mergedDraftPortfolio,
      },
      finalizedData: {
        goalData: finalized.goalData
          ? { ...DEFAULT_GOAL_DATA, ...finalized.goalData }
          : null,
        quizAnswers: finalized.quizAnswers || null,
        stressConfig: finalized.stressConfig
          ? { ...DEFAULT_STRESS_CONFIG, ...finalized.stressConfig }
          : null,
        selectedInstrumentId:
          finalized.portfolioConfig?.selectedInstrumentId ||
          finalized.selectedInstrumentId ||
          "",
        portfolioConfig: finalized.portfolioConfig
          ? { ...DEFAULT_PORTFOLIO_CONFIG, ...finalized.portfolioConfig }
          : null,
      },
      finalizationStatus: {
        step1: Boolean(status.step1),
        step2: Boolean(status.step2),
        step3: Boolean(status.step3),
        step4: Boolean(status.step4),
        step5: Boolean(status.step5),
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
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const found = window.localStorage.getItem(legacyKey);
        if (found) {
          raw = found;
          break;
        }
      }
    }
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
      LEGACY_STORAGE_KEYS.includes(e.key)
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

const emptySubscribe = () => () => {};

const InvestmentContext = createContext(null);

export function InvestmentProvider({ children }) {
  const { recordAction } = useRateLimit();

  const appState = useSyncExternalStore(
    subscribeStorage,
    getClientSnapshot,
    getServerSnapshot
  );

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [explicitSaveTime, setExplicitSaveTime] = useState("");
  const [activeToast, setActiveToast] = useState(null);

  const dismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  const showToast = useCallback((toast) => {
    setActiveToast(toast);
  }, []);

  const {
    draftData,
    finalizedData,
    finalizationStatus,
    checkedChecklist,
    savedAt,
  } = appState;

  const updateAppState = useCallback((updater) => {
    const current = getClientSnapshot();
    const nextPartial =
      typeof updater === "function" ? updater(current) : updater;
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

  // =========================================================================
  // LIVE INTERCONNECTED STATE (Tersinkron Otomatis Lintas ke-5 Menu)
  // =========================================================================
  const liveSyncedState = useMemo(() => {
    const goalData = draftData.goalData || DEFAULT_GOAL_DATA;
    const quizAnswers = draftData.quizAnswers || {};
    const stressConfig = draftData.stressConfig || DEFAULT_STRESS_CONFIG;
    const portfolioConfig =
      draftData.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG;

    const riskSummary = calculateRiskProfile(
      quizAnswers,
      goalData.goalPriority || "fleksibel"
    );

    const portfolioResolution = resolvePortfolioSelection({
      profileKey: riskSummary.profileKey,
      selectionMode: portfolioConfig.selectionMode || "single",
      selectedInstrumentId:
        portfolioConfig.selectedInstrumentId ||
        draftData.selectedInstrumentId ||
        "",
      portfolioMix: portfolioConfig.portfolioMix || [],
    });

    const activeInstrument = portfolioResolution.effectiveInstrument;
    const returnBreakdown = calculateNetReturn(activeInstrument);

    const safeTargetPV = toSafeNumber(goalData.targetAmount, 0, 0);
    const safeInitial = toSafeNumber(goalData.initialCapital, 0, 0);
    const safeYears = Math.round(toSafeNumber(goalData.years, 5, 1, 40));
    const safeInflation = toSafeNumber(goalData.inflationRate, 4, 0, 30);
    const safeStepUp = toSafeNumber(goalData.annualStepUpPct, 0, 0, 50);

    const targetFV = calculateFutureValueInflation(
      safeTargetPV,
      safeInflation,
      safeYears
    );
    const realReturnPct = calculateRealReturn(
      returnBreakdown.netReturnPct,
      safeInflation
    );

    const plan = calculateInvestmentPlan({
      targetFV,
      initialCapital: safeInitial,
      annualNetReturnPct: returnBreakdown.netReturnPct,
      years: safeYears,
      annualStepUpPct: safeStepUp,
      annualInflationPct: safeInflation,
    });

    const cashFlow = analyzeCashFlowCapacity({
      monthlyIncome: goalData.monthlyIncome,
      monthlyExpense: goalData.monthlyExpense,
      currentEmergencyFund: goalData.currentEmergencyFund,
      requiredMonthlyContribution: plan.monthlyContribution,
    });

    const stressResult = simulateStressTest({
      presentValue: safeTargetPV,
      initialCapital: safeInitial,
      baseInflationPct: safeInflation,
      baseNetReturnPct: returnBreakdown.netReturnPct,
      years: safeYears,
      normalMonthlyContribution: plan.monthlyContribution,
      annualStepUpPct: safeStepUp,
      returnDeltaPct: toSafeNumber(stressConfig.returnDeltaPct, -2, -10, 0),
      inflationDeltaPct: toSafeNumber(stressConfig.inflationDeltaPct, 1.5, 0, 10),
      marketCrashPct: toSafeNumber(stressConfig.marketCrashPct, 0, -80, 0),
      crashTiming: stressConfig.crashTiming || "year2",
      pauseMonths: toSafeNumber(stressConfig.pauseMonths, 0, 0, 36),
    });

    const evaluationSchedule = getEvaluationSchedule(
      goalData.evaluationSchedule
    );

    const lockedMenusCount = [
      finalizationStatus.step1,
      finalizationStatus.step2,
      finalizationStatus.step3,
      finalizationStatus.step4,
      finalizationStatus.step5,
    ].filter(Boolean).length;

    return {
      goalData,
      quizAnswers,
      stressConfig,
      portfolioConfig,
      riskSummary,
      portfolioResolution,
      activeInstrument,
      returnBreakdown,
      realReturnPct,
      targetFV,
      plan,
      cashFlow,
      stressResult,
      evaluationSchedule,
      lockedMenusCount,
    };
  }, [draftData, finalizationStatus]);

  // Handlers Menu 1 (Tujuan & Arus Kas) — live sync tanpa mereset menu lain
  const handleDraftGoalChange = useCallback(
    (nextGoal) => {
      updateAppState((prev) => ({
        draftData: {
          ...prev.draftData,
          goalData: nextGoal,
        },
        finalizationStatus: {
          ...prev.finalizationStatus,
          step1: false,
        },
      }));
    },
    [updateAppState]
  );

  const handleFinalizeStep1 = useCallback(
    (cleanGoal) => {
      if (!recordAction()) return;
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
      setActiveToast({
        id: Date.now(),
        title: "Parameter Menu 1 Disimpan & Dikunci!",
        message:
          "Tujuan, arus kas, Step-Up DCA, dan jadwal evaluasi kini terkunci & tersinkron ke seluruh menu.",
        ctaLabel: "Buka Menu 2: Profil & Risiko",
        nextStepPath: "/planner/profil-risiko",
      });
    },
    [updateAppState, recordAction]
  );

  // Handlers Menu 2 (Profil & Psikologi Risiko — 8 Pertanyaan)
  const handleDraftQuizChange = useCallback(
    (nextAnswers) => {
      updateAppState((prev) => {
        const goalPriority = prev.draftData.goalData?.goalPriority || "fleksibel";
        const riskResult = calculateRiskProfile(nextAnswers, goalPriority);
        const availableInstruments = getInstrumentsForProfile(riskResult.profileKey);
        const currentInst =
          prev.draftData.portfolioConfig?.selectedInstrumentId ||
          prev.draftData.selectedInstrumentId;
        const nextInst =
          currentInst || (availableInstruments[0]?.id || "rdpu");

        return {
          draftData: {
            ...prev.draftData,
            quizAnswers: nextAnswers,
            selectedInstrumentId: nextInst,
            portfolioConfig: {
              ...(prev.draftData.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG),
              selectedInstrumentId: nextInst,
            },
          },
          finalizationStatus: {
            ...prev.finalizationStatus,
            step2: false,
          },
        };
      });
    },
    [updateAppState]
  );

  const handleFinalizeStep2 = useCallback(
    (cleanAnswers) => {
      if (!recordAction()) return;
      updateAppState((prev) => {
        const goalPriority = prev.draftData.goalData?.goalPriority || "fleksibel";
        const riskResult = calculateRiskProfile(cleanAnswers, goalPriority);
        const availableInstruments = getInstrumentsForProfile(riskResult.profileKey);
        const currentDraftInst =
          prev.draftData.portfolioConfig?.selectedInstrumentId ||
          prev.draftData.selectedInstrumentId;
        const isCurrentValid = availableInstruments.some(
          (item) => item.id === currentDraftInst
        );
        const nextDraftInst = isCurrentValid
          ? currentDraftInst
          : availableInstruments[0]?.id || "rdpu";

        return {
          draftData: {
            ...prev.draftData,
            quizAnswers: cleanAnswers,
            selectedInstrumentId: nextDraftInst,
            portfolioConfig: {
              ...(prev.draftData.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG),
              selectedInstrumentId: nextDraftInst,
            },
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
      setActiveToast({
        id: Date.now(),
        title: "Parameter Menu 2 Disimpan & Dikunci!",
        message:
          "Profil risiko 3 dimensi telah dikunci dan langsung menyelaraskan rekomendasi produk di Menu 4.",
        ctaLabel: "Buka Menu 3: Simulasi & Stres",
        nextStepPath: "/planner/simulasi",
      });
    },
    [updateAppState, recordAction]
  );

  // Handlers Menu 3 (Simulasi Multi-Skenario & Stress Test Lanjutan)
  const handleDraftStressChange = useCallback(
    (nextStress) => {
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
    },
    [updateAppState]
  );

  const handleFinalizeStep3 = useCallback(
    (cleanStress) => {
      if (!recordAction()) return;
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
      setActiveToast({
        id: Date.now(),
        title: "Parameter Menu 3 Disimpan & Dikunci!",
        message:
          "Skenario Optimis, Normal, Pesimis, Market Crash & Jeda Setoran telah tersinkron ke Laporan Master.",
        ctaLabel: "Buka Menu 4: Katalog Produk OJK",
        nextStepPath: "/planner/saran-investasi",
      });
    },
    [updateAppState, recordAction]
  );

  // Handlers Menu 4 (Katalog, Filter, Perbandingan & Mix Portofolio OJK)
  const handleDraftInstrumentChange = useCallback(
    (instrumentIdOrConfig) => {
      updateAppState((prev) => {
        const prevPortfolio =
          prev.draftData.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG;
        const nextPortfolio =
          typeof instrumentIdOrConfig === "string"
            ? {
                ...prevPortfolio,
                selectionMode: "single",
                selectedInstrumentId: instrumentIdOrConfig,
              }
            : {
                ...prevPortfolio,
                ...instrumentIdOrConfig,
              };

        return {
          draftData: {
            ...prev.draftData,
            selectedInstrumentId: nextPortfolio.selectedInstrumentId || "",
            portfolioConfig: nextPortfolio,
          },
          finalizationStatus: {
            ...prev.finalizationStatus,
            step4: false,
          },
        };
      });
    },
    [updateAppState]
  );

  const handleFinalizeStep4 = useCallback(
    (chosenConfig) => {
      if (!recordAction()) return;
      updateAppState((prev) => {
        const prevPortfolio =
          prev.draftData.portfolioConfig || DEFAULT_PORTFOLIO_CONFIG;
        const nextPortfolio =
          typeof chosenConfig === "string"
            ? {
                ...prevPortfolio,
                selectionMode: "single",
                selectedInstrumentId: chosenConfig,
              }
            : {
                ...prevPortfolio,
                ...chosenConfig,
              };

        return {
          draftData: {
            ...prev.draftData,
            selectedInstrumentId: nextPortfolio.selectedInstrumentId || "",
            portfolioConfig: nextPortfolio,
          },
          finalizedData: {
            ...prev.finalizedData,
            selectedInstrumentId: nextPortfolio.selectedInstrumentId || "",
            portfolioConfig: nextPortfolio,
          },
          finalizationStatus: {
            ...prev.finalizationStatus,
            step4: true,
          },
        };
      });
      setActiveToast({
        id: Date.now(),
        title: "Parameter Menu 4 Disimpan & Dikunci!",
        message:
          "Instrumen/portofolio OJK pilihan Anda telah dikunci dan langsung memperbarui proyeksi akhir di Menu 5.",
        ctaLabel: "Buka Menu 5: Laporan & PDF 10 Hal",
        nextStepPath: "/planner/hasil",
      });
    },
    [updateAppState, recordAction]
  );

  // Handlers Menu 5 (Laporan Master & PDF 10 Halaman)
  const handleFinalizeStep5 = useCallback(() => {
    if (!recordAction()) return;
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updateAppState((prev) => ({
      finalizedData: {
        goalData: prev.draftData.goalData,
        quizAnswers: prev.draftData.quizAnswers,
        stressConfig: prev.draftData.stressConfig,
        selectedInstrumentId: prev.draftData.selectedInstrumentId,
        portfolioConfig: prev.draftData.portfolioConfig,
      },
      finalizationStatus: {
        ...prev.finalizationStatus,
        step5: true,
      },
      savedAt: nowLabel,
    }));
    setExplicitSaveTime(`Dikunci pukul ${nowLabel}`);
    setActiveToast({
      id: Date.now(),
      title: "Laporan Master Menu 5 Disimpan & Dikunci!",
      message:
        "Seluruh parameter tersinkron telah dikunci. Anda kini siap mengunduh Laporan Master PDF 10 Halaman.",
      ctaLabel: "Menuju Tombol Unduh PDF 10 Halaman",
      nextStepPath: "",
    });
  }, [updateAppState, recordAction]);

  // Opsional: Kunci seluruh 5 menu sekaligus dari Menu 5
  const handleLockAllMenus = useCallback(() => {
    if (!recordAction()) return;
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updateAppState((prev) => ({
      finalizedData: {
        goalData: prev.draftData.goalData,
        quizAnswers: prev.draftData.quizAnswers,
        stressConfig: prev.draftData.stressConfig,
        selectedInstrumentId: prev.draftData.selectedInstrumentId,
        portfolioConfig: prev.draftData.portfolioConfig,
      },
      finalizationStatus: {
        step1: true,
        step2: true,
        step3: true,
        step4: true,
        step5: true,
      },
      savedAt: nowLabel,
    }));
    setExplicitSaveTime(`Semua 5 menu terkunci pukul ${nowLabel}`);
    setActiveToast({
      id: Date.now(),
      title: "Seluruh 5 Menu Berhasil Dikunci!",
      message:
        "Laporan Master 10 halaman siap diekspor dengan data tersinkron penuh.",
      ctaLabel: "Menuju Tombol Unduh PDF",
      nextStepPath: "",
    });
  }, [updateAppState, recordAction]);

  const handleToggleChecklist = useCallback(
    (key) => {
      updateAppState((prev) => ({
        checkedChecklist: {
          ...prev.checkedChecklist,
          [key]: !prev.checkedChecklist[key],
        },
      }));
    },
    [updateAppState]
  );

  const handleSaveAndDownloadPDF = useCallback(() => {
    if (!recordAction()) return false;
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updateAppState({ savedAt: nowLabel });
    setExplicitSaveTime(`Disimpan & diunduh pukul ${nowLabel}`);
    return true;
  }, [updateAppState, recordAction]);

  const handleResetAll = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        LEGACY_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
        window.localStorage.removeItem(QUIZ_ORDER_STORAGE_KEY);
      } catch {
        // Abaikan
      }
      cachedRawString = null;
      cachedParsedState = DEFAULT_APP_STATE;
      window.dispatchEvent(new Event(STORAGE_EVENT));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setExplicitSaveTime("");
    setActiveToast(null);
  }, []);

  const getNextRequiredStep = useCallback(() => {
    if (!finalizationStatus.step1) return WIZARD_STEPS[0];
    if (!finalizationStatus.step2) return WIZARD_STEPS[1];
    if (!finalizationStatus.step3) return WIZARD_STEPS[2];
    if (!finalizationStatus.step4) return WIZARD_STEPS[3];
    return WIZARD_STEPS[4];
  }, [finalizationStatus]);

  const hasSavedPlan = Boolean(
    finalizationStatus.step1 ||
      finalizationStatus.step2 ||
      finalizationStatus.step3 ||
      finalizationStatus.step4 ||
      savedAt
  );
  const lastSavedText =
    explicitSaveTime || (savedAt ? `Tersimpan pukul ${savedAt}` : "");

  const value = useMemo(
    () => ({
      isHydrated,
      draftData,
      finalizedData,
      finalizationStatus,
      liveSyncedState,
      checkedChecklist,
      savedAt,
      lastSavedText,
      hasSavedPlan,
      activeToast,
      dismissToast,
      showToast,
      getNextRequiredStep,
      handleDraftGoalChange,
      handleFinalizeStep1,
      handleDraftQuizChange,
      handleFinalizeStep2,
      handleDraftStressChange,
      handleFinalizeStep3,
      handleDraftInstrumentChange,
      handleFinalizeStep4,
      handleFinalizeStep5,
      handleLockAllMenus,
      handleToggleChecklist,
      handleSaveAndDownloadPDF,
      handleResetAll,
    }),
    [
      isHydrated,
      draftData,
      finalizedData,
      finalizationStatus,
      liveSyncedState,
      checkedChecklist,
      savedAt,
      lastSavedText,
      hasSavedPlan,
      activeToast,
      dismissToast,
      showToast,
      getNextRequiredStep,
      handleDraftGoalChange,
      handleFinalizeStep1,
      handleDraftQuizChange,
      handleFinalizeStep2,
      handleDraftStressChange,
      handleFinalizeStep3,
      handleDraftInstrumentChange,
      handleFinalizeStep4,
      handleFinalizeStep5,
      handleLockAllMenus,
      handleToggleChecklist,
      handleSaveAndDownloadPDF,
      handleResetAll,
    ]
  );

  return (
    <InvestmentContext.Provider value={value}>
      {children}
    </InvestmentContext.Provider>
  );
}

export function useInvestment() {
  const ctx = useContext(InvestmentContext);
  if (!ctx) {
    throw new Error(
      "useInvestment harus dipanggil di dalam InvestmentProvider."
    );
  }
  return ctx;
}
