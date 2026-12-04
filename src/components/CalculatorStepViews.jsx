"use client";

import { useRouter } from "next/navigation";
import CalculatorStepShell from "@/components/CalculatorStepShell";
import StepGoal from "@/components/StepGoal";
import StepRiskQuiz from "@/components/StepRiskQuiz";
import StepSimulation from "@/components/StepSimulation";
import StepRecommendation from "@/components/StepRecommendation";
import StepFinalResult from "@/components/StepFinalResult";
import { WIZARD_STEPS, useInvestment } from "@/context/InvestmentContext";

export function TujuanStepView() {
  const router = useRouter();
  const {
    draftData,
    finalizedData,
    finalizationStatus,
    liveSyncedState,
    handleDraftGoalChange,
    handleFinalizeStep1,
    handleResetAll,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={1}>
      <StepGoal
        draftGoalData={draftData.goalData}
        finalizedGoalData={finalizedData.goalData}
        liveSyncedState={liveSyncedState}
        isFinalized={finalizationStatus.step1}
        onDraftChange={handleDraftGoalChange}
        onFinalize={handleFinalizeStep1}
        onReset={() => {
          handleResetAll();
          router.push("/kalkulator/tujuan");
        }}
        onNext={() => router.push("/kalkulator/profil-risiko")}
      />
    </CalculatorStepShell>
  );
}

export function ProfilRisikoStepView() {
  const router = useRouter();
  const {
    draftData,
    finalizedData,
    finalizationStatus,
    liveSyncedState,
    handleDraftQuizChange,
    handleFinalizeStep2,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={2}>
      <StepRiskQuiz
        draftAnswers={draftData.quizAnswers}
        finalizedAnswers={finalizedData.quizAnswers}
        goalData={liveSyncedState.goalData}
        isFinalized={finalizationStatus.step2}
        onDraftChange={handleDraftQuizChange}
        onFinalize={handleFinalizeStep2}
        onBack={() => router.push("/kalkulator/tujuan")}
        onNext={() => router.push("/kalkulator/simulasi")}
      />
    </CalculatorStepShell>
  );
}

export function SimulasiStepView() {
  const router = useRouter();
  const {
    draftData,
    finalizedData,
    finalizationStatus,
    liveSyncedState,
    handleDraftStressChange,
    handleFinalizeStep3,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={3}>
      <StepSimulation
        liveSyncedState={liveSyncedState}
        draftStressConfig={draftData.stressConfig}
        finalizedStressConfig={finalizedData.stressConfig}
        isFinalized={finalizationStatus.step3}
        onDraftChange={handleDraftStressChange}
        onFinalize={handleFinalizeStep3}
        onBack={() => router.push("/kalkulator/profil-risiko")}
        onNext={() => router.push("/kalkulator/saran-investasi")}
      />
    </CalculatorStepShell>
  );
}

export function SaranInvestasiStepView() {
  const router = useRouter();
  const {
    draftData,
    finalizedData,
    finalizationStatus,
    liveSyncedState,
    handleDraftInstrumentChange,
    handleFinalizeStep4,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={4}>
      <StepRecommendation
        liveSyncedState={liveSyncedState}
        draftPortfolioConfig={draftData.portfolioConfig}
        finalizedPortfolioConfig={finalizedData.portfolioConfig}
        isFinalized={finalizationStatus.step4}
        onDraftInstrumentChange={handleDraftInstrumentChange}
        onFinalize={handleFinalizeStep4}
        onBack={() => router.push("/kalkulator/simulasi")}
        onNext={() => router.push("/kalkulator/hasil")}
      />
    </CalculatorStepShell>
  );
}

export function HasilStepView() {
  const router = useRouter();
  const {
    finalizationStatus,
    liveSyncedState,
    checkedChecklist,
    lastSavedText,
    handleFinalizeStep5,
    handleLockAllMenus,
    handleToggleChecklist,
    handleSaveAndDownloadPDF,
    handleResetAll,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={5}>
      <StepFinalResult
        liveSyncedState={liveSyncedState}
        finalizationStatus={finalizationStatus}
        isFinalized={finalizationStatus.step5}
        onFinalizeStep5={handleFinalizeStep5}
        onLockAllMenus={handleLockAllMenus}
        checkedChecklist={checkedChecklist}
        onToggleChecklist={handleToggleChecklist}
        onBackToRecommendation={() =>
          router.push("/kalkulator/saran-investasi")
        }
        onGoToStep={(stepId) => {
          const target = WIZARD_STEPS.find((s) => s.id === stepId);
          if (target) router.push(target.path);
        }}
        onSaveAndDownloadPDF={handleSaveAndDownloadPDF}
        onResetAll={() => {
          handleResetAll();
          router.push("/kalkulator/tujuan");
        }}
        lastSavedText={lastSavedText}
      />
    </CalculatorStepShell>
  );
}
