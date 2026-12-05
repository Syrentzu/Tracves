/**
 * Utilitas pembuatan laporan PDF 7 Halaman untuk tracves v1.1.0.
 * Menyediakan `buildMasterReportData` sebagai single source of truth untuk
 * Pratinjau Modal 7 Halaman (read-only) dan generator jsPDF Blob download.
 * Menggunakan palet Deep Aqua (#0D7377), Soft Glacier (#E6F4F4 / #F4F9F9),
 * Bright Aqua (#14B8A6), Soft Coral (#E06D53 / #FFF5F2), dan Dark Slate (#1E293B).
 */

import {
  calculateInvestmentPlan,
  formatIDR,
  formatPercent,
  formatDurationMonths,
  generateYearlyProjection,
  toSafeNumber,
} from "./investmentMath";
import {
  RISK_QUESTIONS,
  OJK_VERIFICATION_NOTE,
  getEvaluationSchedule,
  getGoalCategoryById,
} from "./riskScoring";

const TOTAL_REPORT_PAGES = 7;

/**
 * Membersihkan sintaks LaTeX mentah ($...$) dan karakter non-WinAnsi agar
 * teks dirender tajam dan bersih di font Helvetica jsPDF tanpa simbol rusak.
 */
export function sanitizePdfText(input) {
  if (input === null || input === undefined) return "";
  let text = String(input);
  text = text
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/≈/g, "~")
    .replace(/✓|✔/g, "[v]")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2022]/g, " ");
  return text.replace(/[ \t]+/g, " ").trim();
}

function parsePlatformString(raw) {
  const clean = sanitizePdfText(raw);
  const openIdx = clean.indexOf("(");
  const closeIdx = clean.lastIndexOf(")");
  if (openIdx === -1 || closeIdx <= openIdx) {
    return {
      appName: clean || "Platform Terdaftar",
      entityName: "Lembaga Jasa Keuangan Resmi",
      licenseStatus: "Diawasi OJK / Kemenkeu / LPS",
    };
  }
  const appName = clean.slice(0, openIdx).trim();
  const inside = clean.slice(openIdx + 1, closeIdx).trim();
  const dashParts = inside.split(/\s*[—–-]{1,2}\s*/);
  if (dashParts.length >= 2) {
    return {
      appName,
      entityName: dashParts[0].trim(),
      licenseStatus: dashParts.slice(1).join(" - ").trim(),
    };
  }
  return {
    appName,
    entityName: inside,
    licenseStatus: "Berizin & Diawasi Resmi",
  };
}

/**
 * Membangun model data laporan master 7 halaman yang telah divalidasi dengan fallback aman,
 * sehingga baik Preview Modal maupun jsPDF generator menampilkan konten yang 100% identik.
 */
export function buildMasterReportData(liveSyncedState = {}) {
  const rawGoal = liveSyncedState?.goalData || {};
  const goalCategoryObj = getGoalCategoryById(rawGoal.goalCategory || "dana-darurat");
  const goalPriority = rawGoal.goalPriority === "kritis" ? "kritis" : "fleksibel";
  const goalPriorityLabel =
    goalPriority === "kritis"
      ? "Kritis (Wajib Tepat Waktu)"
      : "Fleksibel (Dapat Disesuaikan)";

  const safeGoalData = {
    goalCategory: rawGoal.goalCategory || goalCategoryObj.id,
    goalCategoryLabel: goalCategoryObj.label,
    goalPriority,
    goalPriorityLabel,
    goalName:
      sanitizePdfText(rawGoal.goalName || "Rencana Masa Depan") ||
      "Rencana Masa Depan",
    targetAmount: toSafeNumber(rawGoal.targetAmount, 100_000_000, 0),
    initialCapital: toSafeNumber(rawGoal.initialCapital, 10_000_000, 0),
    years: Math.max(1, Math.min(40, Math.round(toSafeNumber(rawGoal.years, 5, 1, 40)))),
    inflationRate: toSafeNumber(rawGoal.inflationRate, 4, 0, 50),
    annualStepUpPct: toSafeNumber(rawGoal.annualStepUpPct, 0, 0, 50),
    evaluationSchedule: rawGoal.evaluationSchedule || "bulanan",
  };

  const fallbackFV =
    safeGoalData.targetAmount *
    Math.pow(1 + safeGoalData.inflationRate / 100, safeGoalData.years);

  const safeTargetFV = toSafeNumber(liveSyncedState?.targetFV, fallbackFV, 0);
  const inflationDeltaAmount = Math.max(0, safeTargetFV - safeGoalData.targetAmount);
  const inflationMultiplierPct =
    safeGoalData.targetAmount > 0
      ? ((inflationDeltaAmount / safeGoalData.targetAmount) * 100).toFixed(1)
      : "0.0";

  const rawRisk = liveSyncedState?.riskSummary || {};
  const safeRiskSummary = {
    isComplete: Boolean(rawRisk.isComplete),
    answeredCount: toSafeNumber(rawRisk.answeredCount, 0, 0, 8),
    totalQuestions: toSafeNumber(rawRisk.totalQuestions, 8, 1, 8),
    isPriorityModerated: Boolean(rawRisk.isPriorityModerated),
    profile: {
      id: rawRisk.profile?.id || "moderat",
      name: sanitizePdfText(rawRisk.profile?.name || "Moderat"),
      tagline: sanitizePdfText(
        rawRisk.profile?.tagline ||
          "Keseimbangan pertumbuhan modal dan proteksi nilai"
      ),
      description: sanitizePdfText(
        rawRisk.profile?.description ||
          "Anda bersedia menerima fluktuasi nilai portofolio dalam batas wajar demi imbal hasil yang melampaui inflasi secara konsisten."
      ),
      allocation:
        Array.isArray(rawRisk.profile?.allocation) &&
        rawRisk.profile.allocation.length > 0
          ? rawRisk.profile.allocation.map((a) => ({
              percentage: toSafeNumber(a.percentage, 0, 0, 100),
              label: sanitizePdfText(a.label),
              color: a.color || "#0D7377",
            }))
          : [
              { percentage: 50, label: "Obligasi / RDPT / SBN", color: "#0D7377" },
              { percentage: 30, label: "RD Campuran / Emas", color: "#14B8A6" },
              { percentage: 20, label: "Pasar Uang (RDPU)", color: "#1E293B" },
            ],
      rebalanceRule: sanitizePdfText(
        rawRisk.profile?.rebalanceRule ||
          "Evaluasi berkala setiap tahun atau jika porsi aset bergeser > 5%."
      ),
    },
    dimensions: {
      capacity: {
        label: "Kapasitas Finansial",
        score: toSafeNumber(rawRisk.dimensions?.capacity?.score, 8, 0, 12),
        maxScore: 12,
        pct: toSafeNumber(rawRisk.dimensions?.capacity?.pct, 67, 0, 100),
      },
      tolerance: {
        label: "Toleransi Psikologis",
        score: toSafeNumber(rawRisk.dimensions?.tolerance?.score, 5, 0, 8),
        maxScore: 8,
        pct: toSafeNumber(rawRisk.dimensions?.tolerance?.pct, 63, 0, 100),
      },
      need: {
        label: "Kebutuhan Return",
        score: toSafeNumber(rawRisk.dimensions?.need?.score, 8, 0, 12),
        maxScore: 12,
        pct: toSafeNumber(rawRisk.dimensions?.need?.pct, 67, 0, 100),
      },
    },
    totalScore: toSafeNumber(rawRisk.totalScore, 21, 0, 32),
    maxScore: toSafeNumber(rawRisk.maxScore, 32, 1, 32),
  };

  const quizAnswers = liveSyncedState?.quizAnswers || {};
  const questionnaireRows = RISK_QUESTIONS.map((q, idx) => {
    const chosenScore = Number(quizAnswers?.[q.id]);
    const matchedOption = Number.isFinite(chosenScore)
      ? q.options.find((opt) => opt.score === chosenScore)
      : null;
    return {
      number: idx + 1,
      id: q.id,
      category: sanitizePdfText(q.category),
      question: sanitizePdfText(q.question),
      selectedLabel: matchedOption
        ? sanitizePdfText(matchedOption.label)
        : "Belum dipilih (menggunakan estimasi acuan netral)",
      score: matchedOption ? matchedOption.score : null,
      maxScore: 4,
    };
  });

  const rawInst = liveSyncedState?.activeInstrument || {};
  const safePlatforms =
    Array.isArray(rawInst.platforms) && rawInst.platforms.length > 0
      ? rawInst.platforms.map(sanitizePdfText)
      : ["Bibit / Bareksa / Sekuritas Berizin OJK (PT Berizin Resmi — APERD / PPE OJK)"];

  const safeExampleProducts =
    Array.isArray(rawInst.exampleProducts) && rawInst.exampleProducts.length > 0
      ? rawInst.exampleProducts.map(sanitizePdfText)
      : ["Reksa Dana / SBN / Efek Terdaftar OJK"];

  const safeRequirements =
    Array.isArray(rawInst.requirements) && rawInst.requirements.length > 0
      ? rawInst.requirements.map(sanitizePdfText)
      : [
          "Wajib membuka akun/RDN dengan e-KTP aktif dan rekening bank lokal atas nama pribadi.",
          "Perhatikan cut-off time transaksi pukul 13.00 WIB hari bursa (NAB) atau jam bursa BEI 09.00-16.00 WIB.",
          "Pahami risiko fluktuasi nilai pasar serta batas masa pencairan (T+1 hingga T+7 hari bursa).",
        ];

  const safeRules =
    Array.isArray(rawInst.rules) && rawInst.rules.length > 0
      ? rawInst.rules.map(sanitizePdfText)
      : [];

  const safeActiveInstrument = {
    id: rawInst.id || "mix-portfolio",
    name: sanitizePdfText(
      rawInst.name ||
        "Mix Portofolio Seimbang (50% Pasar Uang & 50% Pendapatan Tetap)"
    ),
    shortName: sanitizePdfText(
      rawInst.shortName || rawInst.name || "Portofolio Seimbang"
    ),
    category: sanitizePdfText(rawInst.category || "Diversifikasi Campuran"),
    grossReturnPct: toSafeNumber(rawInst.grossReturnPct, 6.25, 0, 100),
    taxLabel: sanitizePdfText(rawInst.taxLabel || "0% (Bukan Objek Pajak PPh)"),
    feeLabel: sanitizePdfText(rawInst.feeLabel || "0,25% /tahun"),
    riskLevel: sanitizePdfText(rawInst.riskLevel || "Rendah - Menengah"),
    mainRisk: sanitizePdfText(rawInst.mainRisk || "Fluktuasi Suku Bunga & Pasar"),
    liquidity: sanitizePdfText(rawInst.liquidity || "T+1 s.d. T+2 Hari Bursa"),
    minInvestment: sanitizePdfText(
      rawInst.minInvestment || "Mulai Rp 10.000 (atau 1 Lot = 100 Lembar)"
    ),
    exampleProducts: safeExampleProducts,
    platforms: safePlatforms,
    parsedPlatforms: safePlatforms.map(parsePlatformString),
    requirements: safeRequirements,
    rules: safeRules,
  };

  const portfolioItems =
    Array.isArray(liveSyncedState?.portfolioResolution?.items) &&
    liveSyncedState.portfolioResolution.items.length > 0
      ? liveSyncedState.portfolioResolution.items.map((item) => ({
          name: sanitizePdfText(item.instrument?.name || safeActiveInstrument.name),
          shortName: sanitizePdfText(
            item.instrument?.shortName || safeActiveInstrument.shortName
          ),
          weightPct: Math.round(toSafeNumber(item.weightPct, 100, 0, 100)),
          riskLevel: sanitizePdfText(item.instrument?.riskLevel || safeActiveInstrument.riskLevel),
        }))
      : [
          {
            name: safeActiveInstrument.name,
            shortName: safeActiveInstrument.shortName,
            weightPct: 100,
            riskLevel: safeActiveInstrument.riskLevel,
          },
        ];

  const rawReturn = liveSyncedState?.returnBreakdown || {};
  const safeReturnBreakdown = {
    grossReturnPct: toSafeNumber(
      rawReturn.grossReturnPct,
      safeActiveInstrument.grossReturnPct,
      0,
      100
    ),
    taxDragPct: toSafeNumber(rawReturn.taxDragPct, 0, 0, 100),
    feeRatePct: toSafeNumber(rawReturn.feeRatePct, 0.25, 0, 100),
    netReturnPct: toSafeNumber(
      rawReturn.netReturnPct,
      Math.max(0, safeActiveInstrument.grossReturnPct - 0.25),
      -50,
      100
    ),
  };

  const safeRealReturnPct = toSafeNumber(
    liveSyncedState?.realReturnPct,
    safeReturnBreakdown.netReturnPct - safeGoalData.inflationRate
  );

  const rawPlan = liveSyncedState?.plan || {};
  const computedBaselinePlan = calculateInvestmentPlan({
    targetFV: safeTargetFV,
    initialCapital: safeGoalData.initialCapital,
    annualNetReturnPct: safeReturnBreakdown.netReturnPct,
    years: safeGoalData.years,
    annualStepUpPct: safeGoalData.annualStepUpPct,
    annualInflationPct: safeGoalData.inflationRate,
  });

  const safeMonthlyContribution = toSafeNumber(
    rawPlan.monthlyContribution,
    computedBaselinePlan.monthlyContribution,
    0
  );
  const safeFinalYearMonthly = toSafeNumber(
    rawPlan.finalYearMonthlyContribution,
    computedBaselinePlan.finalYearMonthlyContribution,
    0
  );
  const safeTotalPrincipal = toSafeNumber(
    rawPlan.totalPrincipal,
    computedBaselinePlan.totalPrincipal,
    0
  );
  const safeProjectedFinal = toSafeNumber(
    rawPlan.projectedFinalBalance,
    computedBaselinePlan.projectedFinalBalance,
    0
  );
  const safeRealFinal = toSafeNumber(
    rawPlan.realFinalBalance,
    computedBaselinePlan.realFinalBalance,
    0
  );

  const safePlan = {
    monthlyContribution: safeMonthlyContribution,
    finalYearMonthlyContribution: safeFinalYearMonthly,
    projectedFinalBalance: safeProjectedFinal,
    realFinalBalance: safeRealFinal,
    totalPrincipal: safeTotalPrincipal,
    estimatedNetProfit: toSafeNumber(
      rawPlan.estimatedNetProfit,
      safeProjectedFinal - safeTotalPrincipal
    ),
  };

  const rawCashFlow = liveSyncedState?.cashFlow || {};
  const safeCashFlow = {
    monthlyIncome: toSafeNumber(rawCashFlow.monthlyIncome, 10_000_000, 0),
    monthlyExpense: toSafeNumber(rawCashFlow.monthlyExpense, 6_000_000, 0),
    monthlySurplus: toSafeNumber(rawCashFlow.monthlySurplus, 4_000_000, 0),
    savingRatioPct: toSafeNumber(rawCashFlow.savingRatioPct, 15.8, 0, 1000),
    currentEmergencyFund: toSafeNumber(rawCashFlow.currentEmergencyFund, 18_000_000, 0),
    emergencyMonthsCovered: toSafeNumber(rawCashFlow.emergencyMonthsCovered, 3, 0, 500),
    status: rawCashFlow.status || "ideal",
    statusLabel: sanitizePdfText(rawCashFlow.statusLabel || "Sehat & Terjangkau"),
  };

  // Simulasi perbandingan Step-Up DCA (0%, 5%, 10%, 15%)
  const stepUpComparisonRows = [0, 5, 10, 15].map((pct) => {
    const sim = calculateInvestmentPlan({
      targetFV: safeTargetFV,
      initialCapital: safeGoalData.initialCapital,
      annualNetReturnPct: safeReturnBreakdown.netReturnPct,
      years: safeGoalData.years,
      annualStepUpPct: pct,
      annualInflationPct: safeGoalData.inflationRate,
    });
    return {
      stepUpPct: pct,
      label: pct === 0 ? "0% (Setoran Tetap)" : `+${pct}% / tahun`,
      isActive: Math.round(safeGoalData.annualStepUpPct) === pct,
      monthlyStart: sim.monthlyContribution,
      monthlyEnd: sim.finalYearMonthlyContribution,
      totalPrincipal: sim.totalPrincipal,
      projectedFinal: sim.projectedFinalBalance,
    };
  });

  // Analisis Biaya Penundaan (Cost of Delay 1 tahun & 2 tahun)
  const delay1Years = Math.max(1, safeGoalData.years - 1);
  const delay2Years = Math.max(1, safeGoalData.years - 2);
  const planDelay1 =
    safeGoalData.years > 1
      ? calculateInvestmentPlan({
          targetFV: safeTargetFV,
          initialCapital: safeGoalData.initialCapital,
          annualNetReturnPct: safeReturnBreakdown.netReturnPct,
          years: delay1Years,
          annualStepUpPct: safeGoalData.annualStepUpPct,
          annualInflationPct: safeGoalData.inflationRate,
        })
      : null;
  const planDelay2 =
    safeGoalData.years > 2
      ? calculateInvestmentPlan({
          targetFV: safeTargetFV,
          initialCapital: safeGoalData.initialCapital,
          annualNetReturnPct: safeReturnBreakdown.netReturnPct,
          years: delay2Years,
          annualStepUpPct: safeGoalData.annualStepUpPct,
          annualInflationPct: safeGoalData.inflationRate,
        })
      : null;

  const extraMonthlyDelay1 = planDelay1
    ? Math.max(0, planDelay1.monthlyContribution - safePlan.monthlyContribution)
    : safePlan.monthlyContribution * 0.25;
  const extraMonthlyDelay2 = planDelay2
    ? Math.max(0, planDelay2.monthlyContribution - safePlan.monthlyContribution)
    : safePlan.monthlyContribution * 0.55;

  const seriesDelay1SameMonthly =
    safeGoalData.years > 1
      ? generateYearlyProjection({
          initialCapital: safeGoalData.initialCapital,
          monthlyContribution: safePlan.monthlyContribution,
          annualNetReturnPct: safeReturnBreakdown.netReturnPct,
          annualInflationPct: safeGoalData.inflationRate,
          annualStepUpPct: safeGoalData.annualStepUpPct,
          years: delay1Years,
        })
      : null;
  const delay1SameMonthlyFinal = seriesDelay1SameMonthly
    ? seriesDelay1SameMonthly[seriesDelay1SameMonthly.length - 1]?.balance || 0
    : safePlan.projectedFinalBalance * 0.85;
  const costOfDelay1Shortfall = Math.max(
    0,
    safePlan.projectedFinalBalance - delay1SameMonthlyFinal
  );

  const costOfDelay = {
    isShortHorizon: safeGoalData.years <= 2,
    delay1Monthly: planDelay1
      ? planDelay1.monthlyContribution
      : safePlan.monthlyContribution * 1.25,
    extraMonthlyDelay1,
    delay2Monthly: planDelay2
      ? planDelay2.monthlyContribution
      : safePlan.monthlyContribution * 1.55,
    extraMonthlyDelay2,
    costOfDelay1Shortfall,
  };

  const rawStressConfig = liveSyncedState?.stressConfig || {};
  const safeStressConfig = {
    returnDeltaPct: toSafeNumber(rawStressConfig.returnDeltaPct, -2, -10, 0),
    inflationDeltaPct: toSafeNumber(rawStressConfig.inflationDeltaPct, 1.5, 0, 10),
    marketCrashPct: toSafeNumber(rawStressConfig.marketCrashPct, 0, -80, 0),
    crashTiming: rawStressConfig.crashTiming || "year2",
    crashTimingLabel:
      rawStressConfig.crashTiming === "midpoint"
        ? "Pertengahan Horizon"
        : "Akhir Tahun ke-2",
    pauseMonths: Math.round(toSafeNumber(rawStressConfig.pauseMonths, 0, 0, 36)),
  };

  const rawStress = liveSyncedState?.stressResult || {};
  const safeStressResult = {
    optimisticNetReturnPct: toSafeNumber(
      rawStress.optimisticNetReturnPct,
      safeReturnBreakdown.netReturnPct + 2
    ),
    optimisticFinalBalance: toSafeNumber(
      rawStress.optimisticFinalBalance,
      safePlan.projectedFinalBalance * 1.1,
      0
    ),
    stressedNetReturnPct: toSafeNumber(
      rawStress.stressedNetReturnPct,
      safeReturnBreakdown.netReturnPct + safeStressConfig.returnDeltaPct
    ),
    stressedInflationPct: toSafeNumber(
      rawStress.stressedInflationPct,
      safeGoalData.inflationRate + safeStressConfig.inflationDeltaPct,
      0
    ),
    stressedTargetFV: toSafeNumber(
      rawStress.stressedTargetFV,
      safeTargetFV * 1.08,
      0
    ),
    balanceAtTargetYear: toSafeNumber(
      rawStress.balanceAtTargetYear,
      safePlan.projectedFinalBalance * 0.88,
      0
    ),
    shortfallAtTargetYear: toSafeNumber(
      rawStress.shortfallAtTargetYear,
      Math.max(0, safeTargetFV - safePlan.projectedFinalBalance * 0.88),
      0
    ),
    shockImpactAmount: toSafeNumber(
      rawStress.shockImpactAmount,
      0,
      0
    ),
    extraMonthlyNeeded: toSafeNumber(rawStress.extraMonthlyNeeded, 250_000, 0),
    requiredMonthlyOnTime: toSafeNumber(
      rawStress.requiredMonthlyOnTime,
      safePlan.monthlyContribution + 250_000,
      0
    ),
    delayMonths:
      rawStress.delayMonths === null || rawStress.delayMonths === undefined
        ? null
        : toSafeNumber(rawStress.delayMonths, 0, -480, 1200),
  };

  const safeEvalSchedule =
    liveSyncedState?.evaluationSchedule ||
    getEvaluationSchedule(safeGoalData.evaluationSchedule || "bulanan");

  const checkedChecklist = liveSyncedState?.checkedChecklist || {};

  const yearlySeries = generateYearlyProjection({
    initialCapital: safeGoalData.initialCapital,
    monthlyContribution: safePlan.monthlyContribution,
    annualNetReturnPct: safeReturnBreakdown.netReturnPct,
    annualInflationPct: safeGoalData.inflationRate,
    annualStepUpPct: safeGoalData.annualStepUpPct,
    years: safeGoalData.years,
  });

  const yearlyRowsFrom1 = yearlySeries.filter((row) => row.year >= 1);

  const generatedDateLabel = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const kpis = [
    { label: "Target Dana Masa Depan (FV)", val: formatIDR(safeTargetFV) },
    { label: "Modal Awal Tersedia", val: formatIDR(safeGoalData.initialCapital) },
    {
      label: "Kebutuhan Setoran Bulanan Awal",
      val: `${formatIDR(safePlan.monthlyContribution)} /bln`,
    },
    {
      label: "Jangka Waktu & Inflasi",
      val: `${safeGoalData.years} Tahun (${safeGoalData.inflationRate}% /thn)`,
    },
    {
      label: "Profil Risiko Terpilih",
      val: safeRiskSummary.profile.name,
    },
    {
      label: "Instrumen / Portofolio Utama",
      val: safeActiveInstrument.name,
    },
    {
      label: "Estimasi Return Bersih (Net)",
      val: formatPercent(safeReturnBreakdown.netReturnPct, 2),
    },
    {
      label: "Estimasi Saldo Akhir Nominal",
      val: formatIDR(safePlan.projectedFinalBalance),
    },
  ];

  const delayText =
    safeStressResult.delayMonths !== null &&
    safeStressResult.delayMonths !== undefined
      ? safeStressResult.delayMonths > 0
        ? `Mundur +${formatDurationMonths(safeStressResult.delayMonths)}`
        : "Tetap Tepat Waktu"
      : "Melampaui 100 thn (butuh penyesuaian)";

  const mitigationTips = [
    `Tambahkan buffer setoran ${formatIDR(
      safeStressResult.extraMonthlyNeeded
    )}/bulan (atau aktifkan Step-Up DCA +5% hingga +10%/tahun) untuk menutup potensi defisit skenario stres.`,
    "Pisahkan minimal 3-6 bulan pengeluaran dalam Dana Darurat tunai/RDPU agar Anda tidak terpaksa mencairkan portofolio investasi saat pasar terkoreksi.",
    `Lakukan evaluasi ${safeEvalSchedule.shortLabel || "berkala"} dan pertahankan autodebet DCA saat pasar turun agar memperoleh harga rata-rata unit lebih rendah.`,
  ];

  const emergencyStatusText =
    safeCashFlow.emergencyMonthsCovered >= 6
      ? `${safeCashFlow.emergencyMonthsCovered.toFixed(1)} bln pengeluaran (Aman Ideal)`
      : safeCashFlow.emergencyMonthsCovered >= 3
      ? `${safeCashFlow.emergencyMonthsCovered.toFixed(1)} bln pengeluaran (Cukup Minimum)`
      : `${safeCashFlow.emergencyMonthsCovered.toFixed(1)} bln pengeluaran (Perlu Diperkuat)`;

  const strategySummaryText = sanitizePdfText(
    `Untuk mencapai ${safeGoalData.goalName} senilai ${formatIDR(
      safeTargetFV
    )} dalam ${safeGoalData.years} tahun, strategi ${
      safeRiskSummary.profile.name
    } melalui ${
      safeActiveInstrument.shortName
    } memerlukan setoran awal ${formatIDR(
      safePlan.monthlyContribution
    )}/bulan${
      safeGoalData.annualStepUpPct > 0
        ? ` dengan kenaikan Step-Up +${safeGoalData.annualStepUpPct}%/tahun`
        : ""
    }. Return riil setelah inflasi berada di ${formatPercent(
      safeRealReturnPct,
      2
    )}/tahun dengan proyeksi daya beli akhir sebesar ${formatIDR(
      safePlan.realFinalBalance
    )}.`
  );

  return {
    totalPages: TOTAL_REPORT_PAGES,
    generatedDateLabel,
    safeGoalData,
    safeTargetFV,
    inflationDeltaAmount,
    inflationMultiplierPct,
    safeRiskSummary,
    questionnaireRows,
    safeActiveInstrument,
    portfolioItems,
    safeReturnBreakdown,
    safeRealReturnPct,
    safePlan,
    safeCashFlow,
    emergencyStatusText,
    stepUpComparisonRows,
    costOfDelay,
    safeStressConfig,
    safeStressResult,
    delayText,
    mitigationTips,
    safeEvalSchedule,
    checkedChecklist,
    yearlySeries,
    yearlyRowsFrom1,
    strategySummaryText,
    ojkVerificationNote: sanitizePdfText(OJK_VERIFICATION_NOTE),
    kpis,
  };
}

export async function generateMasterPDF(liveSyncedState = {}, options = {}) {
  const onProgress =
    typeof options?.onProgress === "function" ? options.onProgress : null;
  const yieldPaint = () =>
    new Promise((resolve) => {
      setTimeout(resolve, 25);
    });
  const report = async (percent, currentPage, stageLabel) => {
    if (!onProgress) return;
    onProgress({
      percent: Math.max(0, Math.min(100, Math.round(percent))),
      currentPage,
      totalPages: TOTAL_REPORT_PAGES,
      stageLabel,
    });
    await yieldPaint();
  };

  try {
    await report(5, 0, "Menyiapkan pustaka PDF & tata letak A4...");

    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const data = buildMasterReportData(liveSyncedState);
    const {
      totalPages,
      generatedDateLabel,
      safeGoalData,
      safeTargetFV,
      inflationDeltaAmount,
      inflationMultiplierPct,
      safeRiskSummary,
      questionnaireRows,
      safeActiveInstrument,
      portfolioItems,
      safeReturnBreakdown,
      safeRealReturnPct,
      safePlan,
      safeCashFlow,
      emergencyStatusText,
      stepUpComparisonRows,
      costOfDelay,
      safeStressConfig,
      safeStressResult,
      delayText,
      mitigationTips,
      safeEvalSchedule,
      checkedChecklist,
      yearlyRowsFrom1,
      strategySummaryText,
      ojkVerificationNote,
    } = data;

    // Standar Dimensi & Margin Ketat
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const margin = 14;
    const contentWidth = pageWidth - margin * 2; // 182mm
    const rightEdge = pageWidth - margin; // 196mm
    const safeMaxY = 277;

    // Palet Warna Aktif Aplikasi Tracves
    const DARK_SLATE = [30, 41, 59]; // #1E293B
    const MUTED_SLATE = [71, 85, 105]; // #475569
    const DEEP_AQUA = [13, 115, 119]; // #0D7377
    const SOFT_GLACIER = [230, 244, 244]; // #E6F4F4
    const BORDER_GLACIER = [184, 223, 223]; // #B8DFDF
    const ZEBRA_GLACIER = [244, 249, 249]; // #F4F9F9
    const BORDER_SUBTLE = [213, 229, 229]; // #D5E5E5
    const BRIGHT_AQUA = [20, 184, 166]; // #14B8A6
    const SOFT_CORAL = [224, 109, 83]; // #E06D53
    const CORAL_BG = [255, 245, 242]; // #FFF5F2
    const CORAL_BORDER = [250, 210, 200]; // #FAD2C8
    const WHITE = [255, 255, 255];

    const addHeaderFooter = (pageNumber, pageTitle) => {
      // Logo Kiri: tracves. + subjudul Client-Side Planner
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.setTextColor(...DARK_SLATE);
      doc.text("trac", margin, 13);
      const wTrac = doc.getTextWidth("trac");
      doc.setTextColor(...DEEP_AQUA);
      doc.text("ves", margin + wTrac, 13);
      const wVes = doc.getTextWidth("ves");
      doc.setFontSize(16);
      doc.setTextColor(...SOFT_CORAL);
      doc.text(".", margin + wTrac + wVes, 13);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED_SLATE);
      doc.text("Client-Side Planner · v1.1.0", margin, 17.8);

      // Info Kanan Rata Kanan
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...DEEP_AQUA);
      doc.text(sanitizePdfText(pageTitle), rightEdge, 11, { align: "right" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED_SLATE);
      doc.text(`Dicetak: ${generatedDateLabel}`, rightEdge, 14.8, {
        align: "right",
      });

      const goalLine = sanitizePdfText(`Tujuan: ${safeGoalData.goalName}`);
      const goalWrapped = doc.splitTextToSize(goalLine, 98);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...DARK_SLATE);
      doc.text(goalWrapped[0] || goalLine, rightEdge, 18.6, { align: "right" });

      // Garis pembatas tipis horizontal header
      doc.setDrawColor(...BORDER_SUBTLE);
      doc.setLineWidth(0.35);
      doc.line(margin, 21.5, rightEdge, 21.5);

      // Footer Seragam di Semua 7 Halaman
      doc.setDrawColor(...BORDER_SUBTLE);
      doc.setLineWidth(0.35);
      doc.line(margin, 282, rightEdge, 282);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...MUTED_SLATE);
      doc.text(
        "tracves — Simulasi edukatif perencanaan investasi pribadi (100% Client-Side)",
        margin,
        287
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(...DEEP_AQUA);
      doc.text(`Halaman ${pageNumber} dari ${totalPages}`, rightEdge, 287, {
        align: "right",
      });
    };

    const drawSectionHeading = (numLabel, title, subtitle, yPos) => {
      // Kotak ikon nomor Deep Aqua
      doc.setFillColor(...DEEP_AQUA);
      doc.roundedRect(margin, yPos, 6, 5.5, 1.2, 1.2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...WHITE);
      doc.text(String(numLabel), margin + 3, yPos + 3.9, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.8);
      doc.setTextColor(...DARK_SLATE);
      doc.text(sanitizePdfText(title), margin + 8.5, yPos + 4.1);

      if (subtitle) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.8);
        doc.setTextColor(...MUTED_SLATE);
        const subLines = doc.splitTextToSize(
          sanitizePdfText(subtitle),
          contentWidth - 8.5
        );
        doc.text(subLines, margin + 8.5, yPos + 8.2);
        return yPos + 8.5 + subLines.length * 3.4;
      }

      return yPos + 8;
    };

    const drawDynamicTable = ({
      columns,
      rows,
      startY,
      startX = margin,
      fontSize = 8,
      headerFontSize = 8,
      lineHeight = 3.7,
      cellPadX = 2.8,
      cellPadY = 2.1,
      headerBg = DEEP_AQUA,
      zebra = true,
      highlightRowIndex = -1,
    }) => {
      let curY = startY;
      const totalWidth = columns.reduce((s, c) => s + c.width, 0);

      // Header tabel
      doc.setFont("helvetica", "bold");
      doc.setFontSize(headerFontSize);
      let maxHeaderLines = 1;
      const wrappedHeaders = columns.map((col) => {
        const lines = doc.splitTextToSize(
          sanitizePdfText(col.header),
          Math.max(8, col.width - cellPadX * 2)
        );
        if (lines.length > maxHeaderLines) maxHeaderLines = lines.length;
        return lines;
      });
      const headerHeight = maxHeaderLines * lineHeight + cellPadY * 2;

      doc.setFillColor(...headerBg);
      doc.roundedRect(startX, curY, totalWidth, headerHeight, 1.2, 1.2, "F");

      let colX = startX;
      doc.setTextColor(...WHITE);
      columns.forEach((col, cIdx) => {
        const lines = wrappedHeaders[cIdx];
        const align = col.align || "left";
        const textX =
          align === "right" ? colX + col.width - cellPadX : colX + cellPadX;
        lines.forEach((line, lIdx) => {
          doc.text(
            line,
            textX,
            curY + cellPadY + headerFontSize * 0.35 + lIdx * lineHeight,
            { align }
          );
        });
        colX += col.width;
      });
      curY += headerHeight;

      // Baris data dengan tinggi dinamis anti-overflow
      rows.forEach((row, rIdx) => {
        const isHighlighted =
          rIdx === highlightRowIndex || Boolean(row.__highlight);
        const rowBg = isHighlighted
          ? row.__highlightBg || SOFT_GLACIER
          : zebra && rIdx % 2 === 1
          ? ZEBRA_GLACIER
          : WHITE;

        let maxLines = 1;
        const wrappedCells = columns.map((col, cIdx) => {
          const cellRaw = Array.isArray(row) ? row[cIdx] : row.cells[cIdx];
          const textVal =
            typeof cellRaw === "object" && cellRaw !== null
              ? cellRaw.text
              : cellRaw;
          const isBold =
            (typeof cellRaw === "object" && cellRaw !== null && cellRaw.bold) ||
            col.bold ||
            isHighlighted;
          doc.setFont("helvetica", isBold ? "bold" : "normal");
          doc.setFontSize(fontSize);
          const lines = doc.splitTextToSize(
            sanitizePdfText(textVal),
            Math.max(8, col.width - cellPadX * 2)
          );
          if (lines.length > maxLines) maxLines = lines.length;
          return {
            lines,
            isBold,
            color:
              (typeof cellRaw === "object" && cellRaw !== null && cellRaw.color) ||
              col.color ||
              DARK_SLATE,
          };
        });

        const rowHeight = maxLines * lineHeight + cellPadY * 2;

        doc.setFillColor(...rowBg);
        doc.rect(startX, curY, totalWidth, rowHeight, "F");

        doc.setDrawColor(...BORDER_SUBTLE);
        doc.setLineWidth(0.22);
        doc.rect(startX, curY, totalWidth, rowHeight, "S");

        let cellX = startX;
        columns.forEach((col, cIdx) => {
          const cellMeta = wrappedCells[cIdx];
          const align = col.align || "left";
          const textX =
            align === "right" ? cellX + col.width - cellPadX : cellX + cellPadX;

          doc.setFont("helvetica", cellMeta.isBold ? "bold" : "normal");
          doc.setFontSize(fontSize);
          doc.setTextColor(...cellMeta.color);

          cellMeta.lines.forEach((line, lIdx) => {
            doc.text(
              line,
              textX,
              curY + cellPadY + fontSize * 0.35 + lIdx * lineHeight,
              { align }
            );
          });
          cellX += col.width;
        });

        curY += rowHeight;
      });

      return curY;
    };

    const drawCalloutBox = ({
      x = margin,
      width = contentWidth,
      y,
      title,
      bodyLines = [],
      bg = SOFT_GLACIER,
      border = BORDER_GLACIER,
      titleColor = DEEP_AQUA,
      bodyColor = DARK_SLATE,
      padX = 4,
      padY = 3.2,
      titleSize = 8.8,
      bodySize = 8,
      lineHeight = 3.8,
    }) => {
      const innerWidth = width - padX * 2;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(bodySize);

      const wrappedGroups = bodyLines.map((line) =>
        doc.splitTextToSize(sanitizePdfText(line), innerWidth)
      );
      const totalBodyLines = wrappedGroups.reduce((s, g) => s + g.length, 0);

      const titleHeight = title ? 5.2 : 0;
      const boxHeight =
        padY * 2 + titleHeight + totalBodyLines * lineHeight + (title ? 0.5 : 0);

      doc.setFillColor(...bg);
      doc.setDrawColor(...border);
      doc.setLineWidth(0.35);
      doc.roundedRect(x, y, width, boxHeight, 2.2, 2.2, "FD");

      let textY = y + padY + 2.6;
      if (title) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(titleSize);
        doc.setTextColor(...titleColor);
        doc.text(sanitizePdfText(title), x + padX, textY);
        textY += 4.8;
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(bodySize);
      doc.setTextColor(...bodyColor);
      wrappedGroups.forEach((lines) => {
        lines.forEach((line) => {
          doc.text(line, x + padX, textY);
          textY += lineHeight;
        });
      });

      return y + boxHeight;
    };

    // =========================================================================
    // HALAMAN 1 — Sampul, Kartu Hero Target & Ringkasan Eksekutif
    // =========================================================================
    addHeaderFooter(1, "Ringkasan Eksekutif & Target");

    let y = 26;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(...DARK_SLATE);
    doc.text("LAPORAN RENCANA INVESTASI MASTER", margin, y + 3.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED_SLATE);
    doc.text(
      sanitizePdfText(
        `Ringkasan eksekutif terverifikasi untuk tujuan "${safeGoalData.goalName}" — disusun otomatis oleh tracves v1.1.0`
      ),
      margin,
      y + 8.5,
      { maxWidth: contentWidth }
    );

    // 2 Kartu Hero Berdampingan (roundedRect)
    y = 39;
    const heroCardW = (contentWidth - 5) / 2; // 88.5mm each
    const heroCardH = 31;

    // Kartu Kiri: Latar Putih, Border #D5E5E5
    doc.setFillColor(...WHITE);
    doc.setDrawColor(...BORDER_SUBTLE);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, heroCardW, heroCardH, 2.8, 2.8, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(...MUTED_SLATE);
    doc.text("KEBUTUHAN SETORAN RUTIN BULANAN", margin + 4.5, y + 6.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15.5);
    doc.setTextColor(...DARK_SLATE);
    doc.text(formatIDR(safePlan.monthlyContribution), margin + 4.5, y + 15.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(...MUTED_SLATE);
    const leftSubLines = doc.splitTextToSize(
      sanitizePdfText(
        `Durasi ${safeGoalData.years} tahun · ${safeActiveInstrument.shortName}`
      ),
      heroCardW - 9
    );
    doc.text(leftSubLines.slice(0, 2), margin + 4.5, y + 21.5);

    // Kartu Kanan: Latar Soft Glacier #E6F4F4, Border #B8DFDF
    const rightCardX = margin + heroCardW + 5;
    doc.setFillColor(...SOFT_GLACIER);
    doc.setDrawColor(...BORDER_GLACIER);
    doc.setLineWidth(0.45);
    doc.roundedRect(rightCardX, y, heroCardW, heroCardH, 2.8, 2.8, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(...DEEP_AQUA);
    doc.text("TARGET DANA MASA DEPAN (FV)", rightCardX + 4.5, y + 6.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15.5);
    doc.setTextColor(...DEEP_AQUA);
    doc.text(formatIDR(safeTargetFV), rightCardX + 4.5, y + 15.2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...DARK_SLATE);
    doc.text(
      `Return Bersih: ${formatPercent(safeReturnBreakdown.netReturnPct, 2)}/thn`,
      rightCardX + 4.5,
      y + 21.8
    );

    // Bagian 1 — Tabel Ringkasan Tujuan Keuangan & Jadwal Evaluasi
    y = 76;
    y = drawSectionHeading(
      "1",
      "Ringkasan Tujuan Keuangan & Jadwal Evaluasi",
      "Parameter dasar tujuan dana, dampak inflasi tahunan, strategi Step-Up, dan jadwal evaluasi pilihan.",
      y
    );

    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 8,
      headerFontSize: 8,
      lineHeight: 3.6,
      cellPadY: 1.9,
      columns: [
        { header: "Parameter Perencanaan", width: 68, bold: true, color: MUTED_SLATE },
        { header: "Nilai Terkonfigurasi", width: 114, color: DARK_SLATE },
      ],
      rows: [
        ["Nama Tujuan Keuangan", { text: safeGoalData.goalName, bold: true }],
        [
          "Kategori & Prioritas Tujuan",
          `${safeGoalData.goalCategoryLabel} (${safeGoalData.goalPriorityLabel})`,
        ],
        ["Target Dana Awal (Present Value)", formatIDR(safeGoalData.targetAmount)],
        [
          "Target Dana Setelah Inflasi (FV)",
          { text: formatIDR(safeTargetFV), bold: true, color: DEEP_AQUA },
        ],
        [
          "Selisih Dampak Inflasi",
          {
            text: `+${formatIDR(inflationDeltaAmount)} (+${inflationMultiplierPct}% dari nilai hari ini)`,
            color: SOFT_CORAL,
          },
        ],
        ["Modal Awal Tersedia", formatIDR(safeGoalData.initialCapital)],
        [
          "Jangka Waktu Investasi",
          `${safeGoalData.years} Tahun (${safeGoalData.years * 12} Bulan)`,
        ],
        ["Asumsi Inflasi Tahunan", `${formatPercent(safeGoalData.inflationRate, 1)} / tahun`],
        [
          "Step-Up Setoran Tahunan",
          safeGoalData.annualStepUpPct > 0
            ? `+${safeGoalData.annualStepUpPct}% kenaikan otomatis setiap tahun`
            : "0% (Setoran bulanan tetap sepanjang periode)",
        ],
        ["Jadwal Evaluasi Berkala", { text: safeEvalSchedule.label, bold: true }],
      ],
    });

    // Bagian 2 — 3 Kartu Ringkasan Posisi Modal & Target Pertumbuhan + Ringkasan Arah Strategi
    y += 5.5;
    y = drawSectionHeading(
      "2",
      "Posisi Modal, Target Pertumbuhan & Arah Strategi",
      null,
      y
    );

    const triW = (contentWidth - 8) / 3; // 58mm each
    const triH = 22.5;
    const triCards = [
      {
        label: "TOTAL POKOK DISETOR",
        value: formatIDR(safePlan.totalPrincipal),
        sub: "Modal awal + total setoran",
        bg: WHITE,
        border: BORDER_SUBTLE,
        valColor: DARK_SLATE,
      },
      {
        label: "ESTIMASI PROFIT BERSIH",
        value: `+${formatIDR(safePlan.estimatedNetProfit)}`,
        sub: "Efek compounding neto",
        bg: WHITE,
        border: BORDER_SUBTLE,
        valColor: BRIGHT_AQUA,
      },
      {
        label: "PROYEKSI SALDO AKHIR",
        value: formatIDR(safePlan.projectedFinalBalance),
        sub: `Riil: ${formatIDR(safePlan.realFinalBalance)}`,
        bg: SOFT_GLACIER,
        border: BORDER_GLACIER,
        valColor: DEEP_AQUA,
      },
    ];

    triCards.forEach((card, idx) => {
      const cx = margin + idx * (triW + 4);
      doc.setFillColor(...card.bg);
      doc.setDrawColor(...card.border);
      doc.setLineWidth(0.35);
      doc.roundedRect(cx, y + 1, triW, triH, 2.2, 2.2, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.8);
      doc.setTextColor(...MUTED_SLATE);
      doc.text(card.label, cx + 3.5, y + 6.2);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(...card.valColor);
      doc.text(card.value, cx + 3.5, y + 12.8);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(...MUTED_SLATE);
      doc.text(sanitizePdfText(card.sub), cx + 3.5, y + 18.8, {
        maxWidth: triW - 7,
      });
    });

    y += triH + 5;
    drawCalloutBox({
      y,
      title: "Ringkasan Arah Strategi",
      bodyLines: [strategySummaryText],
      bg: SOFT_GLACIER,
      border: BORDER_GLACIER,
      titleColor: DEEP_AQUA,
      bodyColor: DARK_SLATE,
      bodySize: 8.1,
      lineHeight: 3.9,
    });

    await report(14, 1, "Menyusun Halaman 1 dari 7: Sampul & Ringkasan Eksekutif...");

    // =========================================================================
    // HALAMAN 2 — Analisis Kapasitas Arus Kas & Disiplin Setoran (DCA)
    // =========================================================================
    doc.addPage();
    addHeaderFooter(2, "Arus Kas & Disiplin Setoran");

    y = 26;
    y = drawSectionHeading(
      "3",
      "Analisis Arus Kas & Rasio Kemampuan Nabung (Saving Ratio)",
      "Evaluasi kemampuan arus kas bulanan serta kecukupan dana darurat sebelum eksekusi investasi rutin.",
      y
    );

    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 8.1,
      lineHeight: 3.8,
      cellPadY: 2.1,
      columns: [
        { header: "Komponen Arus Kas Bulanan", width: 82, bold: true, color: DARK_SLATE },
        { header: "Nominal / Rasio", width: 52, align: "right", bold: true, color: DEEP_AQUA },
        { header: "Keterangan Kesehatan", width: 48, color: MUTED_SLATE },
      ],
      rows: [
        [
          "Penghasilan Bersih Bulanan",
          formatIDR(safeCashFlow.monthlyIncome),
          "Pemasukan bersih rutin",
        ],
        [
          "Pengeluaran Rutin Bulanan",
          { text: formatIDR(safeCashFlow.monthlyExpense), color: MUTED_SLATE },
          "Biaya hidup & kewajiban",
        ],
        [
          "Sisa Surplus Arus Kas Bulanan",
          { text: formatIDR(safeCashFlow.monthlySurplus), bold: true, color: BRIGHT_AQUA },
          "Penghasilan - Pengeluaran",
        ],
        [
          "Kebutuhan Setoran Investasi (Awal)",
          { text: formatIDR(safePlan.monthlyContribution), bold: true, color: DEEP_AQUA },
          safePlan.monthlyContribution <= safeCashFlow.monthlySurplus
            ? "Terjangkau oleh surplus"
            : "Melebihi surplus bulanan",
        ],
        [
          "Porsi Setoran terhadap Penghasilan",
          {
            text: formatPercent(safeCashFlow.savingRatioPct, 1),
            bold: true,
            color: safeCashFlow.savingRatioPct > 40 ? SOFT_CORAL : DEEP_AQUA,
          },
          safeCashFlow.savingRatioPct <= 30
            ? "Zona ideal (<=30%)"
            : safeCashFlow.savingRatioPct <= 40
            ? "Zona moderat (30-40%)"
            : "Beban tinggi (>40%)",
        ],
        [
          "Status Keamanan Dana Darurat",
          formatIDR(safeCashFlow.currentEmergencyFund),
          emergencyStatusText,
        ],
      ],
    });

    y += 3.5;
    const isCashFlowRisky = safeCashFlow.status === "danger";
    y = drawCalloutBox({
      y,
      title: `Status Arus Kas: ${safeCashFlow.statusLabel}`,
      bodyLines: [
        isCashFlowRisky
          ? "Setoran bulanan saat ini memberi tekanan tinggi pada arus kas. Pertimbangkan memperpanjang durasi, menambah modal awal, atau mengaktifkan Step-Up DCA."
          : "Arus kas berada dalam kondisi sehat untuk menjalankan jadwal setoran rutin secara konsisten tanpa mengganggu kebutuhan operasional harian.",
      ],
      bg: isCashFlowRisky ? CORAL_BG : SOFT_GLACIER,
      border: isCashFlowRisky ? CORAL_BORDER : BORDER_GLACIER,
      titleColor: isCashFlowRisky ? SOFT_CORAL : DEEP_AQUA,
    });

    // Bagian 4 — Simulasi Pertumbuhan Setoran Bertahap (Step-Up DCA) & Dampak Penundaan
    y += 6;
    y = drawSectionHeading(
      "4",
      "Simulasi Step-Up DCA & Biaya Penundaan (Cost of Delay)",
      "Perbandingan setoran tetap vs kenaikan bertahap tahunan (0%, 5%, 10%, 15%) serta dampak menunda mulai.",
      y
    );

    const activeStepIdx = stepUpComparisonRows.findIndex((r) => r.isActive);
    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 7.9,
      headerFontSize: 7.7,
      lineHeight: 3.6,
      cellPadY: 2.1,
      highlightRowIndex: activeStepIdx,
      columns: [
        { header: "Opsi Step-Up / Thn", width: 40, bold: true },
        { header: "Setoran Thn 1", width: 34, align: "right" },
        { header: `Setoran Thn ${safeGoalData.years}`, width: 34, align: "right" },
        { header: "Total Pokok", width: 37, align: "right" },
        { header: "Proyeksi Akhir", width: 37, align: "right", bold: true, color: DEEP_AQUA },
      ],
      rows: stepUpComparisonRows.map((row) => [
        row.isActive ? `${row.label} (Aktif)` : row.label,
        `${formatIDR(row.monthlyStart)}/bln`,
        `${formatIDR(row.monthlyEnd)}/bln`,
        formatIDR(row.totalPrincipal),
        formatIDR(row.projectedFinal),
      ]),
    });

    y += 4.5;
    const delayLines = costOfDelay.isShortHorizon
      ? [
          `Dengan jangka waktu pendek (${safeGoalData.years} tahun), setiap penundaan beberapa bulan langsung memangkas jumlah bulan setor secara signifikan.`,
          `• Estimasi jika mulai tertunda: setoran bulanan harus naik sekitar +${formatIDR(
            costOfDelay.extraMonthlyDelay1
          )}/bulan (menjadi ~${formatIDR(
            costOfDelay.delay1Monthly
          )}/bln) untuk mengejar target yang sama.`,
          "• Memulai segera menjaga beban arus kas tetap ringan dan memaksimalkan waktu bunga majemuk bekerja.",
        ]
      : [
          `Menunda memulai investasi meski hanya 1-2 tahun membuat beban setoran bulanan meningkat tajam untuk mengejar target FV ${formatIDR(
            safeTargetFV
          )}:`,
          `• Jika ditunda 1 Tahun (sisa ${
            safeGoalData.years - 1
          } thn): kebutuhan setoran naik menjadi ${formatIDR(
            costOfDelay.delay1Monthly
          )}/bln (+${formatIDR(
            costOfDelay.extraMonthlyDelay1
          )}/bln). Jika setoran tidak ditambah, potensi saldo berkurang ${formatIDR(
            costOfDelay.costOfDelay1Shortfall
          )}.`,
          `• Jika ditunda 2 Tahun (sisa ${
            safeGoalData.years - 2
          } thn): kebutuhan setoran melonjak menjadi ${formatIDR(
            costOfDelay.delay2Monthly
          )}/bln (+${formatIDR(
            costOfDelay.extraMonthlyDelay2
          )}/bln lebih berat setiap bulan).`,
        ];

    drawCalloutBox({
      y,
      title: "Kotak Edukasi: Biaya Penundaan (Cost of Delay)",
      bodyLines: delayLines,
      bg: CORAL_BG,
      border: CORAL_BORDER,
      titleColor: SOFT_CORAL,
      bodyColor: DARK_SLATE,
      bodySize: 7.9,
      lineHeight: 3.9,
    });

    await report(28, 2, "Menyusun Halaman 2 dari 7: Arus Kas & Step-Up DCA...");

    // =========================================================================
    // HALAMAN 3 — Audit Profil Risiko & Psikologi Investor
    // =========================================================================
    doc.addPage();
    addHeaderFooter(3, "Audit Profil Risiko & Psikologi");

    y = 26;
    y = drawSectionHeading(
      "5",
      "Hasil Profil Risiko & Rekomendasi Alokasi Aset Ideal",
      null,
      y
    );

    // Kartu Utama Profil Risiko
    const profDescLines = doc.splitTextToSize(
      safeRiskSummary.profile.description +
        (safeRiskSummary.isPriorityModerated
          ? " Catatan: Profil dimoderasi otomatis 1 tingkat karena prioritas tujuan bersifat Kritis."
          : ""),
      contentWidth - 8
    );
    const profCardH = 15 + profDescLines.length * 3.5;

    doc.setFillColor(...SOFT_GLACIER);
    doc.setDrawColor(...BORDER_GLACIER);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, contentWidth, profCardH, 2.2, 2.2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...DEEP_AQUA);
    doc.text(safeRiskSummary.profile.name, margin + 4, y + 6.2);

    // Badge Skor di kanan atas kartu profil
    const scorePillText = `Skor ${safeRiskSummary.totalScore}/${safeRiskSummary.maxScore}`;
    doc.setFillColor(...DEEP_AQUA);
    doc.roundedRect(rightEdge - 28, y + 2.5, 24, 5.5, 1.5, 1.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...WHITE);
    doc.text(scorePillText, rightEdge - 16, y + 6.2, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...DARK_SLATE);
    doc.text(safeRiskSummary.profile.tagline, margin + 4, y + 10.6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(...MUTED_SLATE);
    doc.text(profDescLines, margin + 4, y + 14.5);

    y += profCardH + 3;

    // Kartu Visual Alokasi Aset Ideal
    const allocList = safeRiskSummary.profile.allocation;
    const rebalanceWrapped = doc.splitTextToSize(
      `Aturan Rebalancing: ${safeRiskSummary.profile.rebalanceRule}`,
      contentWidth - 8
    );
    const allocBoxH = 10 + allocList.length * 7.2 + rebalanceWrapped.length * 3.4;

    doc.setFillColor(...WHITE);
    doc.setDrawColor(...BORDER_SUBTLE);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentWidth, allocBoxH, 2.2, 2.2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(...DARK_SLATE);
    doc.text("Rekomendasi Alokasi Aset Ideal", margin + 4, y + 5.2);

    const allocColors = [DEEP_AQUA, BRIGHT_AQUA, DARK_SLATE, SOFT_CORAL];
    let barY = y + 9.2;
    const barMaxW = 68;
    const barStartX = margin + 78;

    allocList.forEach((alloc, idx) => {
      const colRgb = allocColors[idx % allocColors.length];
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.6);
      doc.setTextColor(...DARK_SLATE);
      const lblLines = doc.splitTextToSize(alloc.label, 71);
      doc.text(lblLines[0] || alloc.label, margin + 4, barY + 2.8);

      // Track bar
      doc.setFillColor(...ZEBRA_GLACIER);
      doc.roundedRect(barStartX, barY, barMaxW, 3.6, 1, 1, "F");

      // Filled bar
      const fillW = Math.max(2, (alloc.percentage / 100) * barMaxW);
      doc.setFillColor(...colRgb);
      doc.roundedRect(barStartX, barY, fillW, 3.6, 1, 1, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(...DEEP_AQUA);
      doc.text(`${alloc.percentage}%`, rightEdge - 4, barY + 2.8, {
        align: "right",
      });

      barY += 7.2;
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.3);
    doc.setTextColor(...MUTED_SLATE);
    doc.text(rebalanceWrapped, margin + 4, barY + 1.5);

    // Bagian 6 — 3 Dimensi Risiko & Rincian Jawaban Kuesioner
    y += allocBoxH + 4.5;
    y = drawSectionHeading(
      "6",
      "Rincian 3 Dimensi Risiko & Jawaban Kuesioner",
      null,
      y
    );

    const dimList = [
      safeRiskSummary.dimensions.capacity,
      safeRiskSummary.dimensions.tolerance,
      safeRiskSummary.dimensions.need,
    ];
    const dimW = (contentWidth - 6) / 3;
    const dimH = 14.5;

    dimList.forEach((dim, idx) => {
      const dx = margin + idx * (dimW + 3);
      doc.setFillColor(...ZEBRA_GLACIER);
      doc.setDrawColor(...BORDER_SUBTLE);
      doc.roundedRect(dx, y, dimW, dimH, 1.8, 1.8, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.3);
      doc.setTextColor(...DARK_SLATE);
      doc.text(dim.label, dx + 3, y + 4.8);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...DEEP_AQUA);
      doc.text(
        `${dim.score}/${dim.maxScore} (${dim.pct}%)`,
        dx + 3,
        y + 9.5
      );

      // Mini progress bar
      doc.setFillColor(...WHITE);
      doc.rect(dx + 3, y + 11.2, dimW - 6, 1.6, "F");
      doc.setFillColor(...BRIGHT_AQUA);
      doc.rect(dx + 3, y + 11.2, ((dimW - 6) * dim.pct) / 100, 1.6, "F");
    });

    y += dimH + 3;
    drawDynamicTable({
      startY: y,
      fontSize: 7.1,
      headerFontSize: 7.4,
      lineHeight: 3.1,
      cellPadX: 2.2,
      cellPadY: 1.5,
      columns: [
        { header: "No", width: 9, align: "center", bold: true, color: DEEP_AQUA },
        { header: "Aspek & Pertanyaan", width: 73, color: DARK_SLATE },
        { header: "Jawaban Pilihan Anda", width: 85, color: MUTED_SLATE },
        { header: "Skor", width: 15, align: "right", bold: true, color: DEEP_AQUA },
      ],
      rows: questionnaireRows.map((item) => [
        String(item.number),
        `${item.category}: ${item.question}`,
        item.selectedLabel,
        item.score !== null ? `${item.score}/4` : "-/4",
      ]),
    });

    await report(42, 3, "Menyusun Halaman 3 dari 7: Audit Profil Risiko...");

    // =========================================================================
    // HALAMAN 4 — Simulasi Multi-Skenario & Uji Ketahanan (Stress Test)
    // =========================================================================
    doc.addPage();
    addHeaderFooter(4, "Simulasi Multi-Skenario & Stress Test");

    y = 26;
    y = drawSectionHeading(
      "7",
      "Perbandingan Skenario Normal (Acuan) vs Skenario Stress Test",
      "Perbandingan langsung kondisi acuan dasar terhadap skenario tekanan pasar, kenaikan inflasi, dan jeda setoran.",
      y
    );

    const compW = (contentWidth - 5) / 2;
    const compH = 54;

    // Kartu Kiri: Skenario Normal (Acuan) - Deep Aqua
    doc.setFillColor(...WHITE);
    doc.setDrawColor(...BORDER_GLACIER);
    doc.setLineWidth(0.45);
    doc.roundedRect(margin, y + 1, compW, compH, 2.4, 2.4, "FD");
    doc.setFillColor(...DEEP_AQUA);
    doc.roundedRect(margin, y + 1, compW, 8, 2.4, 2.4, "F");
    doc.rect(margin, y + 6, compW, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...WHITE);
    doc.text("SKENARIO NORMAL (ACUAN)", margin + 4, y + 6.4);

    const normalRows = [
      ["Return Bersih", `${formatPercent(safeReturnBreakdown.netReturnPct, 2)} /thn`],
      ["Inflasi Tahunan", `${formatPercent(safeGoalData.inflationRate, 1)} /thn`],
      ["Target Dana (FV)", formatIDR(safeTargetFV)],
      ["Setoran Rutin/Bln", `${formatIDR(safePlan.monthlyContribution)} /bln`],
      ["Proyeksi Saldo Akhir", formatIDR(safePlan.projectedFinalBalance)],
    ];
    let nY = y + 15;
    normalRows.forEach(([k, v], i) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.8);
      doc.setTextColor(...MUTED_SLATE);
      doc.text(k, margin + 4, nY);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...(i === 4 ? DEEP_AQUA : DARK_SLATE));
      doc.text(v, margin + compW - 4, nY, { align: "right" });
      if (i < normalRows.length - 1) {
        doc.setDrawColor(...BORDER_SUBTLE);
        doc.setLineWidth(0.2);
        doc.line(margin + 4, nY + 2.2, margin + compW - 4, nY + 2.2);
      }
      nY += 8.2;
    });

    // Kartu Kanan: Skenario Stress Test (Pesimis) - Soft Coral
    const scX = margin + compW + 5;
    doc.setFillColor(...CORAL_BG);
    doc.setDrawColor(...CORAL_BORDER);
    doc.setLineWidth(0.45);
    doc.roundedRect(scX, y + 1, compW, compH, 2.4, 2.4, "FD");
    doc.setFillColor(...SOFT_CORAL);
    doc.roundedRect(scX, y + 1, compW, 8, 2.4, 2.4, "F");
    doc.rect(scX, y + 6, compW, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...WHITE);
    doc.text("SKENARIO STRESS TEST (PESIMIS)", scX + 4, y + 6.4);

    const stressRowsCard = [
      ["Return Bersih Stres", `${formatPercent(safeStressResult.stressedNetReturnPct, 2)} /thn`],
      ["Inflasi Tahunan Stres", `${formatPercent(safeStressResult.stressedInflationPct, 1)} /thn`],
      ["Target Terinflasi Stres", formatIDR(safeStressResult.stressedTargetFV)],
      ["Setoran Teruji", `${formatIDR(safePlan.monthlyContribution)} /bln`],
      [
        "Saldo Akhir / Defisit",
        `${formatIDR(safeStressResult.balanceAtTargetYear)} (-${formatIDR(
          safeStressResult.shortfallAtTargetYear
        )})`,
      ],
    ];
    let sY = y + 15;
    stressRowsCard.forEach(([k, v], i) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.8);
      doc.setTextColor(...MUTED_SLATE);
      doc.text(k, scX + 4, sY);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(i === 4 ? 7.2 : 7.8);
      doc.setTextColor(...(i === 4 ? SOFT_CORAL : DARK_SLATE));
      doc.text(v, scX + compW - 4, sY, { align: "right" });
      if (i < stressRowsCard.length - 1) {
        doc.setDrawColor(...CORAL_BORDER);
        doc.setLineWidth(0.2);
        doc.line(scX + 4, sY + 2.2, scX + compW - 4, sY + 2.2);
      }
      sY += 8.2;
    });

    // Strip Skenario Optimis (+2%)
    y += compH + 4;
    doc.setFillColor(...ZEBRA_GLACIER);
    doc.setDrawColor(...BORDER_SUBTLE);
    doc.roundedRect(margin, y, contentWidth, 9, 1.8, 1.8, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...BRIGHT_AQUA);
    doc.text("Referensi Skenario Optimis (+2% Return):", margin + 4, y + 5.7);
    doc.setTextColor(...DARK_SLATE);
    doc.text(
      `Return ${formatPercent(
        safeStressResult.optimisticNetReturnPct,
        2
      )}/thn -> Estimasi Saldo ${formatIDR(
        safeStressResult.optimisticFinalBalance
      )}`,
      rightEdge - 4,
      y + 5.7,
      { align: "right" }
    );

    // Bagian 8 — Analisis Dampak Keterlambatan, Market Crash & Rekomendasi Buffer
    y += 14.5;
    y = drawSectionHeading(
      "8",
      "Analisis Dampak Tekanan Pasar, Market Crash & Rekomendasi Buffer",
      null,
      y
    );

    y = drawDynamicTable({
      startY: y + 1,
      fontSize: 7.9,
      lineHeight: 3.6,
      cellPadY: 2.0,
      columns: [
        { header: "Faktor Uji Tekanan", width: 58, bold: true, color: DARK_SLATE },
        { header: "Parameter Simulasi", width: 58, color: MUTED_SLATE },
        { header: "Dampak terhadap Rencana", width: 66, bold: true, color: SOFT_CORAL },
      ],
      rows: [
        [
          "Kenaikan Inflasi Tahunan",
          `+${safeStressConfig.inflationDeltaPct}% (menjadi ${formatPercent(
            safeStressResult.stressedInflationPct,
            1
          )}/thn)`,
          `Target dana naik +${formatIDR(
            Math.max(0, safeStressResult.stressedTargetFV - safeTargetFV)
          )}`,
        ],
        [
          "Penurunan Return Investasi",
          `${safeStressConfig.returnDeltaPct}% (menjadi ${formatPercent(
            safeStressResult.stressedNetReturnPct,
            2
          )}/thn)`,
          `Defisit pada tahun target: ${formatIDR(
            safeStressResult.shortfallAtTargetYear
          )}`,
        ],
        [
          "Simulasi Market Crash & Jeda Setoran",
          `Crash ${safeStressConfig.marketCrashPct}% (${safeStressConfig.crashTimingLabel}), Jeda ${safeStressConfig.pauseMonths} bln`,
          safeStressResult.shockImpactAmount > 0
            ? `Dampak isolasi shock: -${formatIDR(safeStressResult.shockImpactAmount)}`
            : "Tidak ada shock mendadak (0%)",
        ],
        [
          "Waktu Pencapaian Target",
          `Horizon awal ${safeGoalData.years} tahun`,
          delayText,
        ],
      ],
    });

    y += 4;
    y = drawCalloutBox({
      y,
      title: `Rekomendasi Buffer Keamanan: +${formatIDR(
        safeStressResult.extraMonthlyNeeded
      )} / bulan`,
      bodyLines: [
        `Dengan menambahkan cadangan setoran bulanan sebesar ${formatIDR(
          safeStressResult.extraMonthlyNeeded
        )} (sehingga total setoran menjadi ${formatIDR(
          safeStressResult.requiredMonthlyOnTime
        )}/bulan), rencana tetap mampu mengejar target terinflasi meskipun menghadapi skenario pesimis.`,
      ],
      bg: SOFT_GLACIER,
      border: BORDER_GLACIER,
      titleColor: DEEP_AQUA,
      bodyColor: DARK_SLATE,
      bodySize: 7.9,
      lineHeight: 3.8,
    });

    y += 3.5;
    drawCalloutBox({
      y,
      title: "3 Langkah Mitigasi Praktis Menghadapi Gejolak Pasar",
      bodyLines: mitigationTips.map((tip, idx) => `${idx + 1}. ${tip}`),
      bg: WHITE,
      border: BORDER_SUBTLE,
      titleColor: DARK_SLATE,
      bodyColor: MUTED_SLATE,
      bodySize: 7.8,
      lineHeight: 3.7,
    });

    await report(57, 4, "Menyusun Halaman 4 dari 7: Simulasi & Uji Ketahanan...");

    // =========================================================================
    // HALAMAN 5 — Spesifikasi Produk Investasi Terpilih & Analisis Pajak
    // =========================================================================
    doc.addPage();
    addHeaderFooter(5, "Spesifikasi Produk & Analisis Pajak");

    y = 26;
    y = drawSectionHeading(
      "9",
      "Spesifikasi Produk Investasi Utama / Portofolio Pilihan",
      "Rincian karakter instrumen, minimal modal, dan jangka waktu pencairan dana sesuai pilihan Anda.",
      y
    );

    const productRows = [
      ["Nama Produk / Portofolio", { text: safeActiveInstrument.name, bold: true, color: DEEP_AQUA }],
      [
        "Kategori & Tingkat Risiko",
        `${safeActiveInstrument.category} — Tingkat Risiko: ${safeActiveInstrument.riskLevel}`,
      ],
      [
        "Contoh Produk Nyata di Indonesia",
        safeActiveInstrument.exampleProducts.join(", "),
      ],
      ["Minimal Modal Investasi", safeActiveInstrument.minInvestment],
      ["Masa Pencairan (Settlement)", safeActiveInstrument.liquidity],
      ["Risiko Utama Instrumen", safeActiveInstrument.mainRisk],
    ];

    if (portfolioItems.length > 1) {
      productRows.push([
        "Komposisi Bobot Portofolio",
        portfolioItems
          .map((item) => `${item.weightPct}% ${item.shortName}`)
          .join(" + "),
      ]);
    }

    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 8.1,
      lineHeight: 3.8,
      cellPadY: 2.3,
      columns: [
        { header: "Atribut Produk", width: 60, bold: true, color: MUTED_SLATE },
        { header: "Spesifikasi Detail", width: 122, color: DARK_SLATE },
      ],
      rows: productRows,
    });

    // Bagian 10 — Rincian Perhitungan Return Kotor, Pajak & Return Riil
    y += 7;
    y = drawSectionHeading(
      "10",
      "Rincian Perhitungan Return Kotor, Pajak & Return Riil",
      "Alur pengurangan imbal hasil kotor oleh tarif pajak resmi Indonesia, estimasi biaya, dan inflasi.",
      y
    );

    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 8.1,
      lineHeight: 3.8,
      cellPadY: 2.3,
      highlightRowIndex: 3,
      columns: [
        { header: "Tahap Perhitungan Imbal Hasil", width: 72, bold: true },
        { header: "Nilai / Tahun", width: 34, align: "right", bold: true },
        { header: "Dasar Ketentuan", width: 76, color: MUTED_SLATE },
      ],
      rows: [
        [
          "1. Estimasi Return Kotor Tahunan",
          { text: `+${formatPercent(safeReturnBreakdown.grossReturnPct, 2)}`, color: DARK_SLATE },
          "Acuan historis wajar kelas aset",
        ],
        [
          "2. Potongan Tarif Pajak Resmi",
          { text: `-${formatPercent(safeReturnBreakdown.taxDragPct, 2)}`, color: SOFT_CORAL },
          safeActiveInstrument.taxLabel,
        ],
        [
          "3. Estimasi Biaya Transaksi / Manajemen",
          { text: `-${formatPercent(safeReturnBreakdown.feeRatePct, 2)}`, color: MUTED_SLATE },
          safeActiveInstrument.feeLabel,
        ],
        [
          "4. Estimasi Return Bersih Tahunan (Net)",
          { text: formatPercent(safeReturnBreakdown.netReturnPct, 2), color: DEEP_AQUA },
          "Digunakan pada seluruh kalkulasi proyeksi",
        ],
        [
          "5. Asumsi Inflasi Tahunan",
          { text: `-${formatPercent(safeGoalData.inflationRate, 2)}`, color: SOFT_CORAL },
          "Penurunan daya beli tahunan",
        ],
        {
          __highlight: true,
          __highlightBg: safeRealReturnPct >= 0 ? SOFT_GLACIER : CORAL_BG,
          cells: [
            "6. Return Riil Setelah Inflasi",
            {
              text: formatPercent(safeRealReturnPct, 2),
              color: safeRealReturnPct >= 0 ? BRIGHT_AQUA : SOFT_CORAL,
            },
            safeRealReturnPct >= 0
              ? "Pertumbuhan daya beli bersih positif"
              : "Return bersih di bawah laju inflasi",
          ],
        },
      ],
    });

    y += 4.5;
    drawCalloutBox({
      y,
      title: "Catatan Efisiensi Pajak & Return Riil",
      bodyLines: [
        "Reksa dana bukan merupakan objek pajak penghasilan (PPh 0%), sedangkan SBN Ritel dikenakan PPh Final 10%, Deposito PPh Final 20% (>Rp7,5 juta), dan penjualan saham BEI dikenakan PPh Final 0,1% bruto. Selalu fokus pada Return Riil (setelah pajak, biaya, dan inflasi).",
      ],
      bg: SOFT_GLACIER,
      border: BORDER_GLACIER,
      titleColor: DEEP_AQUA,
      bodyColor: DARK_SLATE,
      bodySize: 8,
      lineHeight: 3.9,
    });

    await report(71, 5, "Menyusun Halaman 5 dari 7: Produk & Analisis Pajak...");

    // =========================================================================
    // HALAMAN 6 — Legalitas Platform Resmi OJK/Kemenkeu & Syarat Ketentuan
    // =========================================================================
    doc.addPage();
    addHeaderFooter(6, "Legalitas Platform OJK & Ketentuan");

    y = 26;
    y = drawSectionHeading(
      "11",
      "Daftar Aplikasi / Platform Resmi Terdaftar OJK / Kemenkeu / LPS",
      "Gunakan hanya platform berizin resmi sesuai kelas aset yang dipilih agar aset tersimpan aman di KSEI/Kustodian.",
      y
    );

    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 7.9,
      lineHeight: 3.7,
      cellPadY: 2.2,
      columns: [
        { header: "Nama Aplikasi / Platform", width: 46, bold: true, color: DEEP_AQUA },
        { header: "Entitas Badan Hukum (PT)", width: 70, color: DARK_SLATE },
        { header: "Status Izin & Pengawasan", width: 66, color: MUTED_SLATE },
      ],
      rows: safeActiveInstrument.parsedPlatforms.map((p) => [
        p.appName,
        p.entityName,
        p.licenseStatus,
      ]),
    });

    y += 4;
    y = drawCalloutBox({
      y,
      title: "Verifikasi Resmi Legalitas: Kontak OJK 157",
      bodyLines: [
        ojkVerificationNote,
        "Saluran Resmi: Telepon 157 | WhatsApp 081-157-157-157 | ojk.go.id | waspadainvestasi.ojk.go.id",
      ],
      bg: SOFT_GLACIER,
      border: BORDER_GLACIER,
      titleColor: DEEP_AQUA,
      bodyColor: DARK_SLATE,
      bodySize: 7.9,
      lineHeight: 3.8,
    });

    // Bagian 12 — Syarat, Ketentuan & Catatan Operasional Instrumen
    y += 6;
    y = drawSectionHeading(
      "12",
      "Syarat, Ketentuan & Catatan Operasional Instrumen",
      "Ketentuan pembukaan RDN/SID, dokumen KYC, cut-off time transaksi, serta risiko fluktuasi pasar.",
      y
    );

    const allRules = [
      ...safeActiveInstrument.requirements,
      ...safeActiveInstrument.rules,
      "Simpan bukti transaksi serta laporan posisi portofolio tahunan untuk pelaporan daftar harta di SPT Tahunan Pajak.",
    ];
    const uniqueRules = Array.from(new Set(allRules)).slice(0, 6);

    y = drawDynamicTable({
      startY: y + 1.5,
      fontSize: 7.9,
      lineHeight: 3.7,
      cellPadY: 2.0,
      columns: [
        { header: "No", width: 10, align: "center", bold: true, color: DEEP_AQUA },
        { header: "Ketentuan Operasional & Manajemen Risiko", width: 172, color: DARK_SLATE },
      ],
      rows: uniqueRules.map((ruleText, idx) => [String(idx + 1), ruleText]),
    });

    await report(85, 6, "Menyusun Halaman 6 dari 7: Legalitas OJK & Ketentuan...");

    // =========================================================================
    // HALAMAN 7 — Tabel Proyeksi Pertumbuhan Tahunan, Checklist Evaluasi & Kredit
    // =========================================================================
    doc.addPage();
    addHeaderFooter(7, "Proyeksi Tahunan & Checklist Evaluasi");

    y = 26;
    y = drawSectionHeading(
      "13",
      `Tabel Proyeksi Pertumbuhan Dana (Tahun ke-1 s.d. Tahun ${safeGoalData.years})`,
      "Akumulasi modal pokok, pertumbuhan profit bersih tahunan, serta proyeksi saldo akhir nominal hingga target tercapai.",
      y
    );

    const isSplitProjection = yearlyRowsFrom1.length > 22;

    if (!isSplitProjection) {
      const compactPadY = yearlyRowsFrom1.length > 14 ? 1.3 : 2.0;
      const compactFont = yearlyRowsFrom1.length > 14 ? 7.4 : 8.0;
      const compactLH = yearlyRowsFrom1.length > 14 ? 3.2 : 3.6;

      y = drawDynamicTable({
        startY: y + 1,
        fontSize: compactFont,
        headerFontSize: 7.8,
        lineHeight: compactLH,
        cellPadY: compactPadY,
        columns: [
          { header: "Tahun", width: 26, bold: true, color: DARK_SLATE },
          { header: "Total Pokok Disetor", width: 52, align: "right", color: MUTED_SLATE },
          { header: "Akumulasi Profit Bersih", width: 52, align: "right", bold: true, color: BRIGHT_AQUA },
          { header: "Proyeksi Saldo Akhir", width: 52, align: "right", bold: true, color: DEEP_AQUA },
        ],
        rows: yearlyRowsFrom1.map((row) => [
          `Tahun ${row.year}`,
          formatIDR(row.totalPrincipal),
          `+${formatIDR(row.totalProfit)}`,
          formatIDR(row.balance),
        ]),
      });
    } else {
      // Split 2 tabel berdampingan untuk horizon panjang (23 s.d. 40 tahun) agar selalu muat di Halaman 7
      const midPoint = Math.ceil(yearlyRowsFrom1.length / 2);
      const leftRows = yearlyRowsFrom1.slice(0, midPoint);
      const rightRows = yearlyRowsFrom1.slice(midPoint);
      const halfW = (contentWidth - 4) / 2; // 89mm

      const colsSplit = [
        { header: "Thn", width: 11, align: "center", bold: true, color: DARK_SLATE },
        { header: "Pokok Disetor", width: 26, align: "right", color: MUTED_SLATE },
        { header: "Profit Bersih", width: 25, align: "right", bold: true, color: BRIGHT_AQUA },
        { header: "Saldo Akhir", width: 27, align: "right", bold: true, color: DEEP_AQUA },
      ];

      const yLeftEnd = drawDynamicTable({
        startY: y + 1,
        startX: margin,
        fontSize: 6.5,
        headerFontSize: 6.7,
        lineHeight: 2.8,
        cellPadX: 1.4,
        cellPadY: 1.15,
        columns: colsSplit,
        rows: leftRows.map((row) => [
          String(row.year),
          formatIDR(row.totalPrincipal),
          formatIDR(row.totalProfit),
          formatIDR(row.balance),
        ]),
      });

      const yRightEnd = drawDynamicTable({
        startY: y + 1,
        startX: margin + halfW + 4,
        fontSize: 6.5,
        headerFontSize: 6.7,
        lineHeight: 2.8,
        cellPadX: 1.4,
        cellPadY: 1.15,
        columns: colsSplit,
        rows: rightRows.map((row) => [
          String(row.year),
          formatIDR(row.totalPrincipal),
          formatIDR(row.totalProfit),
          formatIDR(row.balance),
        ]),
      });

      y = Math.max(yLeftEnd, yRightEnd);
    }

    // Bagian 14 — Checklist Evaluasi Berkala (Sesuai Jadwal Pilihan Pengguna)
    y = Math.min(y + 5.5, safeMaxY - 72);
    y = drawSectionHeading(
      "14",
      `Checklist Evaluasi Berkala (${safeEvalSchedule.label})`,
      null,
      y
    );

    const chkItems = (safeEvalSchedule.checklist || []).slice(0, 4);
    const chkWrapped = chkItems.map((txt, idx) => ({
      text: sanitizePdfText(txt),
      isChecked: Boolean(checkedChecklist[`chk-${idx}`]),
      lines: doc.splitTextToSize(sanitizePdfText(txt), contentWidth - 15),
    }));
    const chkLineH = isSplitProjection ? 3.3 : 3.7;
    const chkBoxH =
      5 + chkWrapped.reduce((s, item) => s + item.lines.length * chkLineH + 2.2, 0);

    doc.setFillColor(...ZEBRA_GLACIER);
    doc.setDrawColor(...BORDER_SUBTLE);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentWidth, chkBoxH, 2.2, 2.2, "FD");

    let cy = y + 4.2;
    chkWrapped.forEach((item) => {
      // Kotak centang vektor bersih
      doc.setFillColor(...(item.isChecked ? DEEP_AQUA : WHITE));
      doc.setDrawColor(...(item.isChecked ? DEEP_AQUA : BORDER_GLACIER));
      doc.setLineWidth(0.35);
      doc.roundedRect(margin + 4, cy - 0.5, 3.6, 3.6, 0.6, 0.6, "FD");

      if (item.isChecked) {
        doc.setDrawColor(...WHITE);
        doc.setLineWidth(0.45);
        doc.line(margin + 4.8, cy + 1.3, margin + 5.5, cy + 2.1);
        doc.line(margin + 5.5, cy + 2.1, margin + 6.9, cy + 0.4);
      }

      doc.setFont("helvetica", item.isChecked ? "bold" : "normal");
      doc.setFontSize(isSplitProjection ? 7.4 : 7.9);
      doc.setTextColor(...(item.isChecked ? DEEP_AQUA : DARK_SLATE));
      item.lines.forEach((line, lIdx) => {
        doc.text(line, margin + 10.2, cy + 2.3 + lIdx * chkLineH);
      });

      cy += item.lines.length * chkLineH + 2.2;
    });

    // Bagian 15 — Disclaimer & Kredit Aplikasi
    y = Math.max(y + chkBoxH + 4, safeMaxY - 29);
    y = drawSectionHeading("15", "Disclaimer & Kredit Aplikasi", null, y);

    drawCalloutBox({
      y,
      title: "tracves v1.1.0 (whunder.space) — Perencana Investasi Client-Side Non-Komersial",
      bodyLines: [
        "Dokumen ini dihasilkan 100% di browser perangkat Anda untuk tujuan simulasi dan edukasi perencanaan keuangan pribadi. Angka imbal hasil, pajak, dan inflasi bersifat estimasi acuan dan bukan jaminan kinerja masa depan ataupun nasihat investasi berlisensi. Pastikan legalitas produk melalui Kontak OJK 157 (ojk.go.id).",
      ],
      bg: SOFT_GLACIER,
      border: BORDER_GLACIER,
      titleColor: DEEP_AQUA,
      bodyColor: MUTED_SLATE,
      padY: 2.6,
      titleSize: 8.1,
      bodySize: 7.3,
      lineHeight: 3.3,
    });

    await report(98, 7, "Menyusun Halaman 7 dari 7: Proyeksi, Checklist & Kredit...");

    // =========================================================================
    // DIRECT BLOB DOWNLOAD (Browser-Safe without popup blocking)
    // =========================================================================
    const pdfBlob = doc.output("blob");
    await report(100, 7, "Laporan Master 7 halaman siap diunduh!");

    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement("a");
    link.href = blobUrl;
    const sanitizedGoal =
      (safeGoalData.goalName || "rencana")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "rencana";
    link.download = `tracves-${sanitizedGoal}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {
        // Abaikan
      }
    }, 2000);

    return true;
  } catch (err) {
    console.error("Gagal menyusun atau mengunduh PDF Master:", err);
    throw err;
  }
}
