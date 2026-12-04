"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  useCallback,
  useMemo,
} from "react";
import {
  calculateRiskProfile,
  getInstrumentsForProfile,
} from "@/utils/riskScoring";

const STORAGE_KEY = "tracves_perencana_investasi_v4";
const LEGACY_STORAGE_KEY = "tracves_perencana_investasi_v3";
const STORAGE_EVENT = "tracves_storage_change_v4";
export const QUIZ_ORDER_STORAGE_KEY = "tracves_quiz_option_order_v5";

export const DEFAULT_GOAL_DATA = {
  goalName: "Dana Darurat",
  targetAmount: 100000000,
  initialCapital: 10000000,
  years: 5,
  inflationRate: 4,
  evaluationSchedule: "kuartalan",
};

export const DEFAULT_STRESS_CONFIG = {
  returnDeltaPct: -2,
  inflationDeltaPct: 1.5,
};

export const DEFAULT_APP_STATE = {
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

export const WIZARD_STEPS = [
  {
    id: 1,
    path: "/kalkulator/tujuan",
    title: "Tujuan",
    fullTitle: "Tujuan Investasi",
    subtitle: "Target, Jangka Waktu & Jadwal Evaluasi",
    iconKey: "target",
  },
  {
    id: 2,
    path: "/kalkulator/profil-risiko",
    title: "Profil Risiko",
    fullTitle: "Profil Risiko",
    subtitle: "Kuesioner 5 Pertanyaan",
    iconKey: "shield",
  },
  {
    id: 3,
    path: "/kalkulator/simulasi",
    title: "Simulasi",
    fullTitle: "Simulasi & Stress Test",
    subtitle: "Skenario Normal vs Pesimis",
    iconKey: "sliders",
  },
  {
    id: 4,
    path: "/kalkulator/saran-investasi",
    title: "Saran Produk",
    fullTitle: "Saran Produk",
    subtitle: "Instrumen, Platform & Syarat",
    iconKey: "sparkles",
  },
  {
    id: 5,
    path: "/kalkulator/hasil",
    title: "Hasil & PDF",
    fullTitle: "Hasil & PDF",
    subtitle: "Rencana Akhir & Ekspor 5 Halaman",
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

    const step1Done = Boolean(status.step1 && finalized.goalData);
    const step2Done = Boolean(status.step2 && step1Done && finalized.quizAnswers);
    const step3Done = Boolean(
      status.step3 && step2Done && finalized.stressConfig
    );
    const step4Done = Boolean(
      status.step4 && step3Done && finalized.selectedInstrumentId
    );
    const step5Done = Boolean(status.step5 && step4Done);

    const nextState = {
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

const emptySubscribe = () => () => {};

const InvestmentContext = createContext(null);

export function InvestmentProvider({ children }) {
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

  const {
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
          step3: false,
          step4: false,
          step5: false,
        },
      }));
    },
    [updateAppState]
  );

  const handleFinalizeStep1 = useCallback(
    (cleanGoal) => {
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
        title: "Langkah 1 Berhasil Difinalisasi!",
        message:
          "Target dana masa depan (FV) dan jadwal evaluasi berkala telah dikunci.",
        ctaLabel: "Lanjut ke Langkah 2: Profil Risiko",
        nextStepPath: "/kalkulator/profil-risiko",
      });
    },
    [updateAppState]
  );

  // Handlers Langkah 2 (Kuesioner Profil Risiko)
  const handleDraftQuizChange = useCallback(
    (nextAnswers) => {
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
    },
    [updateAppState]
  );

  const handleFinalizeStep2 = useCallback(
    (cleanAnswers) => {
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
      setActiveToast({
        id: Date.now(),
        title: "Langkah 2 Berhasil Difinalisasi!",
        message:
          "Skor kuesioner dan kategori profil risiko Anda telah dikunci.",
        ctaLabel: "Lanjut ke Langkah 3: Simulasi",
        nextStepPath: "/kalkulator/simulasi",
      });
    },
    [updateAppState]
  );

  // Handlers Langkah 3 (Simulasi & Parameter Stress Test)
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
          step5: false,
        },
      }));
    },
    [updateAppState]
  );

  const handleFinalizeStep3 = useCallback(
    (cleanStress) => {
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
        title: "Langkah 3 Berhasil Difinalisasi!",
        message:
          "Parameter simulasi Skenario Normal vs Stress Test telah dikunci.",
        ctaLabel: "Lanjut ke Langkah 4: Saran Produk",
        nextStepPath: "/kalkulator/saran-investasi",
      });
    },
    [updateAppState]
  );

  // Handlers Langkah 4 (Saran & Pilihan Produk Investasi)
  const handleDraftInstrumentChange = useCallback(
    (instrumentId) => {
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
    },
    [updateAppState]
  );

  const handleFinalizeStep4 = useCallback(
    (chosenInstrumentId) => {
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
      setActiveToast({
        id: Date.now(),
        title: "Langkah 4 Berhasil Difinalisasi!",
        message:
          "Pilihan produk investasi resmi dan catatan penempatannya telah dikunci.",
        ctaLabel: "Lanjut ke Langkah 5: Hasil & PDF",
        nextStepPath: "/kalkulator/hasil",
      });
    },
    [updateAppState]
  );

  // Handlers Langkah 5 (Hasil Akhir, Checklist & PDF)
  const handleFinalizeStep5 = useCallback(() => {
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
    setActiveToast({
      id: Date.now(),
      title: "Rencana Akhir Berhasil Difinalisasi!",
      message:
        "Seluruh ringkasan 5 langkah terkunci. Anda kini dapat mengunduh laporan PDF 5 halaman.",
      ctaLabel: "Menuju Tombol Unduh PDF",
      nextStepPath: "",
    });
  }, [updateAppState]);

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
    const nowLabel = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    updateAppState({ savedAt: nowLabel });
    setExplicitSaveTime(`Disimpan & diunduh pukul ${nowLabel}`);
  }, [updateAppState]);

  const handleResetAll = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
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

  const hasSavedPlan = Boolean(finalizationStatus.step1 || savedAt);
  const lastSavedText =
    explicitSaveTime || (savedAt ? `Tersimpan pukul ${savedAt}` : "");

  const value = useMemo(
    () => ({
      isHydrated,
      draftData,
      finalizedData,
      finalizationStatus,
      checkedChecklist,
      savedAt,
      lastSavedText,
      hasSavedPlan,
      activeToast,
      dismissToast,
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
      handleToggleChecklist,
      handleSaveAndDownloadPDF,
      handleResetAll,
    }),
    [
      isHydrated,
      draftData,
      finalizedData,
      finalizationStatus,
      checkedChecklist,
      savedAt,
      lastSavedText,
      hasSavedPlan,
      activeToast,
      dismissToast,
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
