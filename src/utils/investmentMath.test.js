import test from "node:test";
import assert from "node:assert/strict";
import {
  toSafeNumber,
  formatIDR,
  formatPercent,
  formatDurationMonths,
  calculateFutureValueInflation,
  calculateNetReturn,
  calculateRealReturn,
  getMonthlyRate,
  calculateInvestmentPlan,
  generateYearlyProjection,
  analyzeCashFlowCapacity,
  simulateStressTest,
} from "./investmentMath.js";
import { getEvaluationSchedule, EVALUATION_SCHEDULES } from "./riskScoring.js";
import { buildMasterReportData, sanitizePdfText } from "./pdfGenerator.js";

test("toSafeNumber handles edge cases without throwing", () => {
  assert.equal(toSafeNumber(undefined, 10), 10);
  assert.equal(toSafeNumber(null, 5), 5);
  assert.equal(toSafeNumber("", 0), 0);
  assert.equal(toSafeNumber(NaN, 42), 42);
  assert.equal(toSafeNumber(Infinity, 100), 100);
  assert.equal(toSafeNumber(-Infinity, 0), 0);
  assert.equal(toSafeNumber(150, 0, 0, 100), 100);
  assert.equal(toSafeNumber(-5, 0, 0, 100), 0);
  assert.equal(toSafeNumber("5000000", 0), 5000000);
});

test("format helpers produce safe string outputs without NaN", () => {
  assert.ok(formatIDR(0).includes("0"));
  assert.ok(!formatIDR(NaN).includes("NaN"));
  assert.ok(!formatPercent(NaN).includes("NaN"));
  assert.equal(formatDurationMonths(0), "0 bulan");
  assert.equal(formatDurationMonths(12), "1 tahun");
  assert.equal(formatDurationMonths(18), "1 tahun 6 bulan");
  assert.equal(formatDurationMonths(null), "0 bulan");
  assert.equal(formatDurationMonths(undefined), "0 bulan");
});

test("calculateFutureValueInflation handles 0 and boundary values safely", () => {
  const fv = calculateFutureValueInflation(0, 4, 5);
  assert.equal(fv, 0);

  const fvNormal = calculateFutureValueInflation(100_000_000, 4, 5);
  assert.ok(Number.isFinite(fvNormal));
  assert.ok(fvNormal > 100_000_000);
});

test("calculateNetReturn handles missing or empty instrument safely", () => {
  const resNull = calculateNetReturn(null);
  assert.equal(resNull.netReturnPct, 0);

  const resNormal = calculateNetReturn({
    grossReturnPct: 6.5,
    taxRatePct: 0,
    feeRatePct: 0.25,
    taxType: "none",
  });
  assert.equal(resNormal.netReturnPct, 6.25);
});

test("calculateInvestmentPlan generates finite values with step-up DCA", () => {
  const plan = calculateInvestmentPlan({
    targetFV: 100_000_000,
    initialCapital: 10_000_000,
    annualNetReturnPct: 6,
    years: 5,
    annualStepUpPct: 5,
    annualInflationPct: 4,
  });

  assert.ok(Number.isFinite(plan.monthlyContribution));
  assert.ok(plan.monthlyContribution > 0);
  assert.ok(Number.isFinite(plan.projectedFinalBalance));
  assert.ok(Number.isFinite(plan.realFinalBalance));
  assert.ok(plan.projectedFinalBalance >= 99_000_000);
});

test("generateYearlyProjection handles 0 initial capital and years", () => {
  const series = generateYearlyProjection({
    initialCapital: 0,
    monthlyContribution: 1_000_000,
    annualNetReturnPct: 5,
    annualInflationPct: 3,
    annualStepUpPct: 0,
    years: 3,
  });

  assert.equal(series.length, 4); // Year 0, 1, 2, 3
  assert.equal(series[0].year, 0);
  assert.equal(series[0].balance, 0);
  assert.ok(series[3].balance > 36_000_000);
});

test("analyzeCashFlowCapacity calculates surplus and saving ratio safely", () => {
  const cashFlow = analyzeCashFlowCapacity({
    monthlyIncome: 10_000_000,
    monthlyExpense: 6_000_000,
    currentEmergencyFund: 18_000_000,
    requiredMonthlyContribution: 4_000_000,
  });

  assert.equal(cashFlow.monthlySurplus, 4_000_000);
  assert.equal(cashFlow.savingRatioPct, 40);
  assert.equal(cashFlow.emergencyMonthsCovered, 3);
});

test("simulateStressTest provides resilience metrics without NaN", () => {
  const stress = simulateStressTest({
    initialCapital: 10_000_000,
    normalMonthlyContribution: 1_500_000,
    normalNetReturnPct: 6,
    normalInflationPct: 4,
    years: 5,
    annualStepUpPct: 0,
    marketCrashPct: 20,
    crashTiming: "year2",
    pauseMonths: 3,
    stressReturnDropPct: 2,
    stressInflationHikePct: 1,
  });

  assert.ok(Number.isFinite(stress.balanceAtTargetYear));
  assert.ok(Number.isFinite(stress.shortfallAtTargetYear));
  assert.ok(Number.isFinite(stress.requiredMonthlyOnTime));
  assert.ok(stress.requiredMonthlyOnTime >= 0);
});

test("getEvaluationSchedule resolves default when given invalid id", () => {
  const sched = getEvaluationSchedule("nonexistent_schedule");
  assert.ok(sched);
  assert.equal(sched.id, "bulanan");
  assert.ok(Array.isArray(sched.checklist));
  assert.ok(sched.checklist.length > 0);
});

test("sanitizePdfText strips raw LaTeX tokens and normalizes non-WinAnsi symbols", () => {
  assert.equal(sanitizePdfText("Skor $19/20$ dan 1 $Lot=100$ Lembar"), "Skor 19/20 dan 1 Lot=100 Lembar");
  assert.equal(sanitizePdfText("Minimal ≥ 3 thn → T+2"), "Minimal >= 3 thn -> T+2");
});

test("buildMasterReportData safely handles empty or partial state without NaN for 7 pages", () => {
  const data = buildMasterReportData({});
  assert.equal(data.totalPages, 7);
  assert.equal(data.kpis.length, 8);
  assert.equal(data.stepUpComparisonRows.length, 4);
  assert.equal(data.questionnaireRows.length, 8);
  assert.equal(data.mitigationTips.length, 3);
  assert.ok(data.safeGoalData.goalName.length > 0);
  assert.ok(!JSON.stringify(data).includes("NaN"));
  assert.ok(data.yearlySeries.length >= 2);
});

test("buildMasterReportData supports 40-year horizon without truncation on 7-page layout", () => {
  const data = buildMasterReportData({
    goalData: {
      goalName: "Dana Pensiun 40 Tahun",
      targetAmount: 500_000_000,
      initialCapital: 25_000_000,
      years: 40,
      inflationRate: 4,
      annualStepUpPct: 5,
      evaluationSchedule: "bulanan",
    },
  });
  assert.equal(data.yearlySeries.length, 41); // Th 0..40
  assert.equal(data.yearlyRowsFrom1.length, 40); // Th 1..40
  assert.equal(data.totalPages, 7);
});
