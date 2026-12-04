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
    handleDraftGoalChange,
    handleFinalizeStep1,
    handleResetAll,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={1}>
      <StepGoal
        draftGoalData={draftData.goalData}
        finalizedGoalData={finalizedData.goalData}
        isFinalized={finalizationStatus.step1}
        onDraftChange={handleDraftGoalChange}
        onFinalize={handleFinalizeStep1}
        onReset={() => {
          handleResetAll();
          router.push("/kalkulator/tujuan");
        }}
        onNext={() => {
          if (!finalizationStatus.step1) return;
          router.push("/kalkulator/profil-risiko");
        }}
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
    handleDraftQuizChange,
    handleFinalizeStep2,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={2}>
      <StepRiskQuiz
        draftAnswers={draftData.quizAnswers}
        finalizedAnswers={finalizedData.quizAnswers}
        isFinalized={finalizationStatus.step2}
        onDraftChange={handleDraftQuizChange}
        onFinalize={handleFinalizeStep2}
        onBack={() => router.push("/kalkulator/tujuan")}
        onNext={() => {
          if (!finalizationStatus.step2) return;
          router.push("/kalkulator/simulasi");
        }}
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
    handleDraftStressChange,
    handleFinalizeStep3,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={3}>
      <StepSimulation
        finalizedGoalData={finalizedData.goalData || draftData.goalData}
        finalizedQuizAnswers={
          finalizedData.quizAnswers || draftData.quizAnswers
        }
        draftStressConfig={draftData.stressConfig}
        finalizedStressConfig={finalizedData.stressConfig}
        isFinalized={finalizationStatus.step3}
        onDraftChange={handleDraftStressChange}
        onFinalize={handleFinalizeStep3}
        onBack={() => router.push("/kalkulator/profil-risiko")}
        onNext={() => {
          if (!finalizationStatus.step3) return;
          router.push("/kalkulator/saran-investasi");
        }}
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
    handleDraftInstrumentChange,
    handleFinalizeStep4,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={4}>
      <StepRecommendation
        finalizedGoalData={finalizedData.goalData || draftData.goalData}
        finalizedQuizAnswers={
          finalizedData.quizAnswers || draftData.quizAnswers
        }
        draftInstrumentId={draftData.selectedInstrumentId}
        finalizedInstrumentId={finalizedData.selectedInstrumentId}
        isFinalized={finalizationStatus.step4}
        onDraftInstrumentChange={handleDraftInstrumentChange}
        onFinalize={handleFinalizeStep4}
        onBack={() => router.push("/kalkulator/simulasi")}
        onNext={() => {
          if (!finalizationStatus.step4) return;
          router.push("/kalkulator/hasil");
        }}
      />
    </CalculatorStepShell>
  );
}

export function HasilStepView() {
  const router = useRouter();
  const {
    draftData,
    finalizedData,
    finalizationStatus,
    checkedChecklist,
    lastSavedText,
    handleFinalizeStep5,
    handleToggleChecklist,
    handleSaveAndDownloadPDF,
    handleResetAll,
  } = useInvestment();

  return (
    <CalculatorStepShell stepNumber={5}>
      <StepFinalResult
        finalizedGoalData={finalizedData.goalData || draftData.goalData}
        finalizedQuizAnswers={
          finalizedData.quizAnswers || draftData.quizAnswers
        }
        finalizedStressConfig={
          finalizedData.stressConfig || draftData.stressConfig
        }
        finalizedInstrumentId={
          finalizedData.selectedInstrumentId || draftData.selectedInstrumentId
        }
        finalizationStatus={finalizationStatus}
        isFinalized={finalizationStatus.step5}
        onFinalizeStep5={handleFinalizeStep5}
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
