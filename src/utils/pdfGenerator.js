/**
 * Utilitas pembuatan laporan PDF 10 Halaman untuk tracves v1.1.0.
 * Menyediakan `buildMasterReportData` sebagai single source of truth untuk
 * Pratinjau Modal 10 Halaman (read-only) dan generator jsPDF Blob download.
 * Menggunakan palet Deep Aqua (#0D7377), Soft Glacier (#F4F9F9),
 * Bright Aqua (#14B8A6), dan Dark Slate (#1E293B), dengan penjagaan data menyeluruh.
 */

import {
  formatIDR,
  formatPercent,
  formatDurationMonths,
  generateYearlyProjection,
  toSafeNumber,
} from "./investmentMath";
import { getEvaluationSchedule } from "./riskScoring";

/**
 * Membangun model data laporan master 10 halaman yang telah divalidasi dengan fallback aman,
 * sehingga baik Preview Modal maupun jsPDF generator menampilkan konten yang 100% identik.
 */
export function buildMasterReportData(liveSyncedState = {}) {
  const rawGoal = liveSyncedState?.goalData || {};
  const safeGoalData = {
    goalName: String(rawGoal.goalName || "Rencana Masa Depan").trim() || "Rencana Masa Depan",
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

  const rawRisk = liveSyncedState?.riskSummary || {};
  const safeRiskSummary = {
    profile: {
      id: rawRisk.profile?.id || "moderat",
      name: rawRisk.profile?.name || "Moderat",
      tagline:
        rawRisk.profile?.tagline ||
        "Keseimbangan pertumbuhan modal dan proteksi nilai",
      allocation:
        Array.isArray(rawRisk.profile?.allocation) &&
        rawRisk.profile.allocation.length > 0
          ? rawRisk.profile.allocation
          : [
              { percentage: 50, label: "Pendapatan Tetap" },
              { percentage: 50, label: "Pasar Uang" },
            ],
      rebalanceRule:
        rawRisk.profile?.rebalanceRule ||
        "Evaluasi berkala setiap tahun atau jika porsi aset bergeser > 5%.",
    },
    dimensions: {
      capacity: {
        score: toSafeNumber(rawRisk.dimensions?.capacity?.score, 8, 0, 12),
        pct: toSafeNumber(rawRisk.dimensions?.capacity?.pct, 67, 0, 100),
      },
      tolerance: {
        score: toSafeNumber(rawRisk.dimensions?.tolerance?.score, 5, 0, 8),
        pct: toSafeNumber(rawRisk.dimensions?.tolerance?.pct, 63, 0, 100),
      },
      need: {
        score: toSafeNumber(rawRisk.dimensions?.need?.score, 8, 0, 12),
        pct: toSafeNumber(rawRisk.dimensions?.need?.pct, 67, 0, 100),
      },
    },
    totalScore: toSafeNumber(rawRisk.totalScore, 21, 0, 32),
    maxScore: toSafeNumber(rawRisk.maxScore, 32, 1, 32),
  };

  const rawInst = liveSyncedState?.activeInstrument || {};
  const safeActiveInstrument = {
    id: rawInst.id || "mix-portfolio",
    name:
      rawInst.name ||
      "Mix Portofolio Seimbang (50% Pasar Uang & 50% Pendapatan Tetap)",
    category: rawInst.category || "Diversifikasi Campuran",
    platforms:
      Array.isArray(rawInst.platforms) && rawInst.platforms.length > 0
        ? rawInst.platforms
        : ["APERD & Sekuritas Berizin OJK"],
    grossReturnPct: toSafeNumber(rawInst.grossReturnPct, 6.25, 0, 100),
    taxLabel: rawInst.taxLabel || "Bebas Pajak (Reksa Dana)",
    feeLabel: rawInst.feeLabel || "0.25% /tahun",
    riskLevel: rawInst.riskLevel || "Rendah - Menengah",
    mainRisk: rawInst.mainRisk || "Fluktuasi Suku Bunga",
    liquidity: rawInst.liquidity || "T+1 s/d T+2 hari bursa",
    minInvestment: rawInst.minInvestment || "Rp 10.000",
  };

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
  const fallbackMonthly = Math.max(
    0,
    (safeTargetFV - safeGoalData.initialCapital) / (safeGoalData.years * 12)
  );
  const safeMonthlyContribution = toSafeNumber(
    rawPlan.monthlyContribution,
    fallbackMonthly,
    0
  );
  const safeTotalPrincipal = toSafeNumber(
    rawPlan.totalPrincipal,
    safeGoalData.initialCapital + safeMonthlyContribution * safeGoalData.years * 12,
    0
  );
  const safeProjectedFinal = toSafeNumber(
    rawPlan.projectedFinalBalance,
    safeTargetFV,
    0
  );
  const safeRealFinal = toSafeNumber(
    rawPlan.realFinalBalance,
    safeProjectedFinal /
      Math.pow(1 + safeGoalData.inflationRate / 100, safeGoalData.years),
    0
  );

  const safePlan = {
    monthlyContribution: safeMonthlyContribution,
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
    statusLabel: rawCashFlow.statusLabel || "Arus Kas Sehat",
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
      safePlan.projectedFinalBalance * 0.12,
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
        : toSafeNumber(rawStress.delayMonths, 0, 0),
  };

  const safeEvalSchedule =
    liveSyncedState?.evaluationSchedule ||
    getEvaluationSchedule(safeGoalData.evaluationSchedule || "bulanan");

  const yearlySeries = generateYearlyProjection({
    initialCapital: safeGoalData.initialCapital,
    monthlyContribution: safePlan.monthlyContribution,
    annualNetReturnPct: safeReturnBreakdown.netReturnPct,
    annualInflationPct: safeGoalData.inflationRate,
    annualStepUpPct: safeGoalData.annualStepUpPct,
    years: safeGoalData.years,
  });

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

  const cashFlowLines = [
    `Penghasilan Bersih Bulanan: ${formatIDR(safeCashFlow.monthlyIncome)}`,
    `Pengeluaran Rutin Bulanan: ${formatIDR(safeCashFlow.monthlyExpense)}`,
    `Surplus Arus Kas Bersih: ${formatIDR(safeCashFlow.monthlySurplus)}`,
    `Rasio Kemampuan Nabung (Saving Ratio): ${formatPercent(safeCashFlow.savingRatioPct, 1)}`,
    `Dana Darurat Saat Ini: ${formatIDR(safeCashFlow.currentEmergencyFund)} (${safeCashFlow.emergencyMonthsCovered.toFixed(1)} bulan pengeluaran)`,
    `Status Arus Kas: ${safeCashFlow.statusLabel}`,
    `Opsi Kenaikan Setoran Tahunan (Step-Up DCA): +${safeGoalData.annualStepUpPct}% /tahun`,
  ];

  const riskLines = [
    `Kategori Profil Risiko Akhir: ${safeRiskSummary.profile.name}`,
    `Total Skor Kuesioner (8 Pertanyaan): ${safeRiskSummary.totalScore} / ${safeRiskSummary.maxScore}`,
    `Tagline Profil: ${safeRiskSummary.profile.tagline}`,
    `Sub-skor Kapasitas Risiko Finansial: ${safeRiskSummary.dimensions.capacity.score} / 12 (${safeRiskSummary.dimensions.capacity.pct}%)`,
    `Sub-skor Toleransi Psikologis: ${safeRiskSummary.dimensions.tolerance.score} / 8 (${safeRiskSummary.dimensions.tolerance.pct}%)`,
    `Sub-skor Kebutuhan Return: ${safeRiskSummary.dimensions.need.score} / 12 (${safeRiskSummary.dimensions.need.pct}%)`,
  ];

  const instLines = [
    `Nama Instrumen Pilihan: ${safeActiveInstrument.name}`,
    `Kategori: ${safeActiveInstrument.category}`,
    `Entitas Platform Resmi: ${safeActiveInstrument.platforms[0] || "Tersedia di APERD/Sekuritas Berizin OJK"}`,
    `Estimasi Return Kotor: ${safeActiveInstrument.grossReturnPct}% /tahun`,
    `Ketentuan Pajak PPh: ${safeActiveInstrument.taxLabel}`,
    `Estimasi Biaya: ${safeActiveInstrument.feeLabel}`,
    `Tingkat Risiko: ${safeActiveInstrument.riskLevel} (${safeActiveInstrument.mainRisk})`,
    `Masa Pencairan (Settlement): ${safeActiveInstrument.liquidity}`,
    `Minimum Investasi: ${safeActiveInstrument.minInvestment}`,
  ];

  const taxLines = [
    `Return Kotor (Gross): ${safeReturnBreakdown.grossReturnPct.toFixed(2)}% /tahun`,
    `Pengurangan Pajak (Tax Drag): ${safeReturnBreakdown.taxDragPct.toFixed(2)}% /tahun (${safeActiveInstrument.taxLabel})`,
    `Pengurangan Biaya (Fee Rate): ${safeReturnBreakdown.feeRatePct.toFixed(2)}% /tahun`,
    `Return Bersih Efektif (Net Return): ${safeReturnBreakdown.netReturnPct.toFixed(2)}% /tahun`,
    `Asumsi Inflasi Tahunan: ${safeGoalData.inflationRate}% /tahun`,
    `Return Riil Sesungguhnya (Net Return - Inflasi): ${safeRealReturnPct.toFixed(2)}% /tahun`,
  ];

  const scenarioLines = [
    `Skenario Optimis (+2% return): ${formatIDR(safeStressResult.optimisticFinalBalance)}`,
    `Skenario Normal (Baseline): ${formatIDR(safePlan.projectedFinalBalance)}`,
    `Skenario Pesimis (Stress Test): ${formatIDR(safeStressResult.balanceAtTargetYear)}`,
    `Besar Defisit pada Skenario Pesimis: ${formatIDR(safeStressResult.shortfallAtTargetYear)}`,
  ];

  const delayText =
    safeStressResult.delayMonths !== null &&
    safeStressResult.delayMonths !== undefined
      ? formatDurationMonths(safeStressResult.delayMonths)
      : "Butuh penyesuaian target";

  const stressLines = [
    `Dampak Isolasi Guncangan Stres: ${formatIDR(safeStressResult.shockImpactAmount)}`,
    `Tambahan Setoran Bulanan untuk Mitigasi: ${formatIDR(safeStressResult.extraMonthlyNeeded)} /bulan`,
    `Total Setoran Bulanan Rekomendasi Stres: ${formatIDR(safeStressResult.requiredMonthlyOnTime)} /bulan`,
    `Perpanjangan Durasi jika Terkena Stres: ${delayText}`,
  ];

  const guideLines = [
    `Jadwal Evaluasi Berkala Anda: ${safeEvalSchedule.label || "Bulanan (1 Bulan 1x)"}`,
    "1. Pastikan rekening RDN / akun investasi terverifikasi resmi OJK.",
    "2. Lakukan autodebet setoran rutin tepat setelah tanggal gajian.",
    "3. Jangan panik saat pasar berfluktuasi jangka pendek; pertahankan DCA.",
    "4. Verifikasi status legalitas via Kontak OJK 157 (ojk.go.id).",
    "5. Laporan ini diterbitkan non-komersial oleh tracves v1.1.0.",
  ];

  return {
    totalPages: 10,
    generatedDateLabel,
    safeGoalData,
    safeTargetFV,
    safeRiskSummary,
    safeActiveInstrument,
    safeReturnBreakdown,
    safeRealReturnPct,
    safePlan,
    safeCashFlow,
    safeStressResult,
    safeEvalSchedule,
    yearlySeries,
    kpis,
    cashFlowLines,
    riskLines,
    instLines,
    taxLines,
    scenarioLines,
    stressLines,
    guideLines,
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
      totalPages: 10,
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
      safeRiskSummary,
      yearlySeries,
      kpis,
      cashFlowLines,
      riskLines,
      instLines,
      taxLines,
      scenarioLines,
      stressLines,
      guideLines,
    } = data;

    // Palet Warna Brand Tracves
    const primaryColor = [13, 115, 119]; // #0D7377 Deep Aqua
    const textColor = [30, 41, 59]; // #1E293B Dark Slate
    const mutedColor = [71, 85, 105]; // #475569 Muted Slate
    const cardBgColor = [244, 249, 249]; // #F4F9F9 Glacier White

    function addHeaderFooter(pageNumber) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("tracves v1.1.0 — Laporan Master Perencanaan Investasi Pintar", 15, 12);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
      doc.text("Resmi OJK & Kemenkeu Ready | Non-Commercial Educational Report", 15, 17);

      doc.setDrawColor(213, 229, 229);
      doc.setLineWidth(0.3);
      doc.line(15, 19, 195, 19);

      // Footer
      doc.line(15, 283, 195, 283);
      doc.text(
        "Disclaimer: Simulasi ini bersifat edukatif dan bukan jaminan kepastian masa depan. Verifikasi legalitas melalui OJK 157 (ojk.go.id).",
        15,
        287,
        { maxWidth: 140 }
      );
      doc.text(`Halaman ${pageNumber} dari ${totalPages}`, 195, 287, {
        align: "right",
      });
    }

    // =========================================================================
    // HALAMAN 1: Sampul & Ringkasan Eksekutif
    // =========================================================================
    addHeaderFooter(1);

    doc.setFillColor(cardBgColor[0], cardBgColor[1], cardBgColor[2]);
    doc.roundedRect(15, 25, 180, 45, 3, 3, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("LAPORAN MASTER", 22, 38);
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`Perencanaan Tujuan: ${safeGoalData.goalName}`, 22, 48, {
      maxWidth: 166,
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(`Disusun otomatis oleh sistem tracves v1.1.0 pada ${generatedDateLabel}`, 22, 60);

    let startY = 78;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Ringkasan KPI Utama Eksekutif", 15, startY);

    startY += 6;
    kpis.forEach((kpi, idx) => {
      const col = idx % 2 === 0 ? 15 : 108;
      const row = Math.floor(idx / 2);
      const boxY = startY + row * 22;

      doc.setFillColor(cardBgColor[0], cardBgColor[1], cardBgColor[2]);
      doc.roundedRect(col, boxY, 87, 19, 2, 2, "F");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
      doc.text(kpi.label, col + 4, boxY + 5.5, { maxWidth: 79 });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(String(kpi.val), col + 4, boxY + 11.5, { maxWidth: 79 });
    });
    await report(10, 1, "Menyusun Halaman 1 dari 10: Sampul & Ringkasan KPI...");

    // =========================================================================
    // HALAMAN 2: Analisis Tujuan Finansial & Kapasitas Arus Kas
    // =========================================================================
    doc.addPage();
    addHeaderFooter(2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 2: Analisis Tujuan & Kapasitas Arus Kas", 15, 28);

    let yPos = 40;
    cashFlowLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
      yPos += 10;
    });
    await report(20, 2, "Menyusun Halaman 2 dari 10: Analisis Arus Kas...");

    // =========================================================================
    // HALAMAN 3: Audit Profil Risiko & Psikologi Investor
    // =========================================================================
    doc.addPage();
    addHeaderFooter(3);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 3: Audit Profil Risiko & Psikologi Investor", 15, 28);

    yPos = 40;
    riskLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
      yPos += 10;
    });
    await report(30, 3, "Menyusun Halaman 3 dari 10: Audit Profil Risiko...");

    // =========================================================================
    // HALAMAN 4: Strategi Alokasi Aset & Diversifikasi Portofolio
    // =========================================================================
    doc.addPage();
    addHeaderFooter(4);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 4: Strategi Alokasi Aset & Diversifikasi", 15, 28);

    yPos = 40;
    safeRiskSummary.profile.allocation.forEach((alloc) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${alloc.percentage}% — ${alloc.label}`, 18, yPos);
      yPos += 8;
    });

    yPos += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Aturan Rebalancing Portofolio:", 18, yPos);
    yPos += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(safeRiskSummary.profile.rebalanceRule, 18, yPos, { maxWidth: 170 });
    await report(40, 4, "Menyusun Halaman 4 dari 10: Strategi Alokasi Aset...");

    // =========================================================================
    // HALAMAN 5: Spesifikasi Produk & Legalitas OJK
    // =========================================================================
    doc.addPage();
    addHeaderFooter(5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 5: Spesifikasi Produk & Legalitas OJK", 15, 28);

    yPos = 40;
    instLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
      yPos += 11;
    });
    await report(50, 5, "Menyusun Halaman 5 dari 10: Spesifikasi Produk OJK...");

    // =========================================================================
    // HALAMAN 6: Analisis Pajak, Biaya & Return Riil
    // =========================================================================
    doc.addPage();
    addHeaderFooter(6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 6: Analisis Pajak, Biaya & Return Riil", 15, 28);

    yPos = 40;
    taxLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
      yPos += 10;
    });
    await report(60, 6, "Menyusun Halaman 6 dari 10: Analisis Pajak & Return Riil...");

    // =========================================================================
    // HALAMAN 7: Simulasi Multi-Skenario (Optimis vs Normal vs Pesimis)
    // =========================================================================
    doc.addPage();
    addHeaderFooter(7);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 7: Simulasi Multi-Skenario Ekonomi", 15, 28);

    yPos = 40;
    scenarioLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
      yPos += 10;
    });
    await report(70, 7, "Menyusun Halaman 7 dari 10: Simulasi Multi-Skenario...");

    // =========================================================================
    // HALAMAN 8: Uji Ketahanan (Stress Test): Market Crash & Jeda Setoran
    // =========================================================================
    doc.addPage();
    addHeaderFooter(8);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 8: Uji Ketahanan & Mitigasi Risiko", 15, 28);

    yPos = 40;
    stressLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`• ${line}`, 18, yPos, { maxWidth: 170 });
      yPos += 10;
    });
    await report(80, 8, "Menyusun Halaman 8 dari 10: Uji Ketahanan Stres...");

    // =========================================================================
    // HALAMAN 9: Tabel Proyeksi Pertumbuhan Dana Tahun demi Tahun
    // =========================================================================
    doc.addPage();
    addHeaderFooter(9);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 9: Proyeksi Pertumbuhan Tahunan", 15, 28);

    yPos = 38;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Thn", 15, yPos);
    doc.text("Setoran/Bln", 30, yPos);
    doc.text("Akumulasi Pokok", 68, yPos);
    doc.text("Hasil Bersih", 115, yPos);
    doc.text("Saldo Nominal", 152, yPos);

    yPos += 4;
    doc.setDrawColor(213, 229, 229);
    doc.line(15, yPos, 195, yPos);
    yPos += 5;

    const isDenseTable = yearlySeries.length > 26;
    const rowStep = isDenseTable ? 5.3 : 7;
    const tableFontSize = isDenseTable ? 7.5 : 8;

    yearlySeries.forEach((row) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(tableFontSize);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(String(row.year), 15, yPos);
      doc.text(formatIDR(row.monthlyDepositThisYear), 30, yPos);
      doc.text(formatIDR(row.totalPrincipal), 68, yPos);
      doc.text(formatIDR(row.totalProfit), 115, yPos);
      doc.text(formatIDR(row.balance), 152, yPos);
      yPos += rowStep;
    });
    await report(90, 9, "Menyusun Halaman 9 dari 10: Proyeksi Pertumbuhan Tahunan...");

    // =========================================================================
    // HALAMAN 10: Panduan Eksekusi, Checklist & Disclaimer
    // =========================================================================
    doc.addPage();
    addHeaderFooter(10);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text("Halaman 10: Panduan Eksekusi & Disclaimer", 15, 28);

    yPos = 40;
    guideLines.forEach((line) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(line, 18, yPos, { maxWidth: 170 });
      yPos += 12;
    });
    await report(95, 10, "Menyusun Halaman 10 dari 10: Panduan Eksekusi & Disclaimer...");

    // =========================================================================
    // DIRECT BLOB DOWNLOAD (Browser-Safe without popup blocking)
    // =========================================================================
    const pdfBlob = doc.output("blob");
    await report(100, 10, "Laporan Master 10 halaman siap diunduh!");

    const blobUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement("a");
    link.href = blobUrl;
    const sanitizedGoal = (safeGoalData.goalName || "rencana")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "rencana";
    link.download = `Laporan-Tracves-v1.1.0-${sanitizedGoal}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Bersihkan URL Object setelah proses unduhan terpicu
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
