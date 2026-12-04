"use client";

import { useState, useMemo } from "react";
import {
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Building2,
  FileText,
  CalendarCheck,
  SlidersHorizontal,
  ArrowLeft,
  RotateCcw,
  FileDown,
  Sparkles,
  Info,
  PiggyBank,
  Clock,
  ChevronRight,
  LineChart,
  Lock,
} from "lucide-react";
import {
  calculateRiskProfile,
  getInstrumentsForProfile,
  getInstrumentById,
  getEvaluationSchedule,
} from "@/utils/riskScoring";
import {
  calculateFutureValueInflation,
  calculateNetReturn,
  calculateRealReturn,
  calculateInvestmentPlan,
  generateYearlyProjection,
  simulateStressTest,
  formatIDR,
  formatIDRCompact,
  formatPercent,
  formatDurationMonths,
  toSafeNumber,
} from "@/utils/investmentMath";
import { generateInvestmentPlanPDF } from "@/utils/pdfGenerator";

function GrowthComparisonChart({
  normalSeries,
  stressSeries,
  targetNormalFV,
  targetStressFV,
  years,
}) {
  const [hoveredYear, setHoveredYear] = useState(null);

  const width = 760;
  const height = 320;
  const padLeft = 80;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 42;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxYValue = Math.max(
    1,
    targetNormalFV,
    targetStressFV,
    ...normalSeries.map((d) => d.balance),
    ...stressSeries.map((d) => d.balance)
  );

  const yMax = maxYValue * 1.1;

  const getX = (year) => {
    if (years <= 0) return padLeft;
    return padLeft + (year / years) * innerW;
  };

  const getY = (val) => {
    const ratio = Math.min(1.15, Math.max(0, val / yMax));
    return padTop + innerH - ratio * innerH;
  };

  const buildPath = (series, accessor) =>
    series
      .map((pt, idx) => {
        const x = getX(pt.year).toFixed(1);
        const y = getY(accessor(pt)).toFixed(1);
        return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");

  const normalPath = buildPath(normalSeries, (d) => d.balance);
  const stressPath = buildPath(stressSeries, (d) => d.balance);
  const principalPath = buildPath(normalSeries, (d) => d.totalPrincipal);

  const normalAreaPath = `${normalPath} L ${getX(years).toFixed(1)} ${(
    padTop + innerH
  ).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    value: yMax * t,
    y: getY(yMax * t),
  }));

  const xStep = years <= 8 ? 1 : years <= 16 ? 2 : years <= 25 ? 5 : 10;
  const xTicks = [];
  for (let y = 0; y <= years; y += xStep) {
    xTicks.push(y);
  }
  if (xTicks[xTicks.length - 1] !== years) {
    xTicks.push(years);
  }

  const activeYear = hoveredYear !== null ? hoveredYear : years;
  const activeNormal =
    normalSeries[activeYear] || normalSeries[normalSeries.length - 1];
  const activeStress =
    stressSeries[activeYear] || stressSeries[stressSeries.length - 1];

  return (
    <div className="space-y-4">
      {/* Interactive Year Readout Bar */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-4">
        <div>
          <div className="text-sm font-semibold text-slate-500">
            Titik Pantau
          </div>
          <div className="mt-1 text-base font-bold text-slate-800">
            Tahun ke-{activeYear}{" "}
            <span className="text-sm font-normal text-slate-500">
              {hoveredYear === null ? "(Akhir)" : "(Dipilih)"}
            </span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-rose-700">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-700" />
            Normal
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-rose-700">
            {formatIDR(activeNormal?.balance || 0)}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            Stress Test
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-amber-800">
            {formatIDR(activeStress?.balance || 0)}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
            Total Pokok
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-slate-800">
            {formatIDR(activeNormal?.totalPrincipal || 0)}
          </div>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label="Grafik perbandingan pertumbuhan dana Skenario Normal vs Stress Test"
          onMouseLeave={() => setHoveredYear(null)}
        >
          <defs>
            <linearGradient id="normalAreaCrimson" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#be123c" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#be123c" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-600 text-[13px] font-medium"
              >
                {formatIDRCompact(tick.value)}
              </text>
            </g>
          ))}

          {/* Target Reference Lines */}
          <line
            x1={padLeft}
            y1={getY(targetNormalFV)}
            x2={width - padRight}
            y2={getY(targetNormalFV)}
            stroke="#be123c"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity="0.55"
          />
          {Math.abs(targetStressFV - targetNormalFV) > 1 && (
            <line
              x1={padLeft}
              y1={getY(targetStressFV)}
              x2={width - padRight}
              y2={getY(targetStressFV)}
              stroke="#d97706"
              strokeWidth="1.4"
              strokeDasharray="4 4"
              opacity="0.65"
            />
          )}

          {/* Area under normal curve */}
          <path d={normalAreaPath} fill="url(#normalAreaCrimson)" />

          {/* Total Principal Line */}
          <path
            d={principalPath}
            fill="none"
            stroke="#64748b"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />

          {/* Stress Test Line */}
          <path
            d={stressPath}
            fill="none"
            stroke="#d97706"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Normal Line (Soft Crimson #BE123C) */}
          <path
            d={normalPath}
            fill="none"
            stroke="#be123c"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Vertical Hover Indicator */}
          {hoveredYear !== null && (
            <line
              x1={getX(hoveredYear)}
              y1={padTop}
              x2={getX(hoveredYear)}
              y2={padTop + innerH}
              stroke="#64748b"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          )}

          {/* Interactive Points & Hover Columns */}
          {normalSeries.map((pt, idx) => {
            const x = getX(pt.year);
            const yNorm = getY(pt.balance);
            const yStress = getY(stressSeries[idx]?.balance || 0);
            const isActive = activeYear === pt.year;
            const colWidth = years > 0 ? innerW / years : innerW;

            return (
              <g key={pt.year}>
                {isActive && (
                  <>
                    <circle
                      cx={x}
                      cy={yStress}
                      r="5.5"
                      fill="#d97706"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x}
                      cy={yNorm}
                      r="6"
                      fill="#be123c"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </>
                )}
                <rect
                  x={Math.max(padLeft, x - colWidth / 2)}
                  y={padTop}
                  width={Math.max(12, colWidth)}
                  height={innerH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredYear(pt.year)}
                  onClick={() => setHoveredYear(pt.year)}
                />
              </g>
            );
          })}

          {/* X Axis Labels */}
          {xTicks.map((yearTick) => (
            <text
              key={yearTick}
              x={getX(yearTick)}
              y={height - 12}
              textAnchor="middle"
              className="fill-slate-600 text-[13px] font-medium"
            >
              Thn {yearTick}
            </text>
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-slate-700">
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-5 rounded bg-rose-700" />
          Skenario Normal
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-5 rounded bg-amber-600" />
          Skenario Stress Test
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-slate-500" />
          Total Pokok Disetor
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-rose-700" />
          Target Inflasi Normal / Stres
        </span>
      </div>
    </div>
  );
}

export default function StepResultPlan({
  finalizedGoalData,
  finalizedQuizAnswers,
  draftInstrumentId,
  finalizedInstrumentId,
  draftStressConfig,
  finalizedStressConfig,
  isFinalized,
  onDraftInstrumentChange,
  onDraftStressChange,
  onFinalizeStep3,
  checkedChecklist,
  onToggleChecklist,
  onBackToQuiz,
  onSaveAndDownloadPDF,
  onResetAll,
  lastSavedText,
}) {
  const [pdfFeedback, setPdfFeedback] = useState("");

  const riskSummary = useMemo(
    () => calculateRiskProfile(finalizedQuizAnswers || {}),
    [finalizedQuizAnswers]
  );

  const instruments = useMemo(
    () => getInstrumentsForProfile(riskSummary.profileKey),
    [riskSummary.profileKey]
  );

  const draftInstrument = useMemo(
    () => getInstrumentById(riskSummary.profileKey, draftInstrumentId),
    [riskSummary.profileKey, draftInstrumentId]
  );

  const hasFinalizedCalculations = Boolean(
    isFinalized && finalizedInstrumentId && finalizedStressConfig
  );

  const officialInstrument = useMemo(
    () =>
      getInstrumentById(
        riskSummary.profileKey,
        finalizedInstrumentId || draftInstrumentId
      ),
    [riskSummary.profileKey, finalizedInstrumentId, draftInstrumentId]
  );

  const evaluationSchedule = useMemo(
    () => getEvaluationSchedule(finalizedGoalData.evaluationSchedule),
    [finalizedGoalData.evaluationSchedule]
  );

  const safeTargetPV = toSafeNumber(finalizedGoalData.targetAmount, 0, 0);
  const safeInitial = toSafeNumber(finalizedGoalData.initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(finalizedGoalData.years, 5, 1, 40));
  const safeInflation = toSafeNumber(finalizedGoalData.inflationRate, 4, 0, 30);

  const targetFV = useMemo(
    () => calculateFutureValueInflation(safeTargetPV, safeInflation, safeYears),
    [safeTargetPV, safeInflation, safeYears]
  );

  const returnBreakdown = useMemo(
    () => calculateNetReturn(officialInstrument),
    [officialInstrument]
  );

  const realReturnPct = useMemo(
    () => calculateRealReturn(returnBreakdown.netReturnPct, safeInflation),
    [returnBreakdown.netReturnPct, safeInflation]
  );

  const plan = useMemo(
    () =>
      calculateInvestmentPlan({
        targetFV,
        initialCapital: safeInitial,
        annualNetReturnPct: returnBreakdown.netReturnPct,
        years: safeYears,
      }),
    [targetFV, safeInitial, returnBreakdown.netReturnPct, safeYears]
  );

  const normalSeries = useMemo(
    () =>
      generateYearlyProjection({
        initialCapital: safeInitial,
        monthlyContribution: plan.monthlyContribution,
        annualNetReturnPct: returnBreakdown.netReturnPct,
        years: safeYears,
      }),
    [
      safeInitial,
      plan.monthlyContribution,
      returnBreakdown.netReturnPct,
      safeYears,
    ]
  );

  const officialStressConfig = finalizedStressConfig || draftStressConfig;
  const officialStressReturnDelta = toSafeNumber(
    officialStressConfig.returnDeltaPct,
    -2,
    -10,
    0
  );
  const officialStressInflationDelta = toSafeNumber(
    officialStressConfig.inflationDeltaPct,
    1.5,
    0,
    10
  );

  const stressResult = useMemo(
    () =>
      simulateStressTest({
        presentValue: safeTargetPV,
        initialCapital: safeInitial,
        baseInflationPct: safeInflation,
        baseNetReturnPct: returnBreakdown.netReturnPct,
        years: safeYears,
        normalMonthlyContribution: plan.monthlyContribution,
        returnDeltaPct: officialStressReturnDelta,
        inflationDeltaPct: officialStressInflationDelta,
      }),
    [
      safeTargetPV,
      safeInitial,
      safeInflation,
      returnBreakdown.netReturnPct,
      safeYears,
      plan.monthlyContribution,
      officialStressReturnDelta,
      officialStressInflationDelta,
    ]
  );

  const draftReturnDelta = toSafeNumber(
    draftStressConfig.returnDeltaPct,
    -2,
    -10,
    0
  );
  const draftInflationDelta = toSafeNumber(
    draftStressConfig.inflationDeltaPct,
    1.5,
    0,
    10
  );

  const principalSharePct =
    plan.projectedFinalBalance > 0
      ? Math.min(
          100,
          Math.max(0, (plan.totalPrincipal / plan.projectedFinalBalance) * 100)
        )
      : 100;
  const profitSharePct = Math.max(0, 100 - principalSharePct);

  const handleDownloadPDF = () => {
    if (!hasFinalizedCalculations) return;
    onSaveAndDownloadPDF();
    const downloadedName = generateInvestmentPlanPDF({
      goalData: finalizedGoalData,
      riskSummary,
      activeInstrument: officialInstrument,
      returnBreakdown,
      realReturnPct,
      targetFV,
      plan,
      normalSeries,
      stressConfig: officialStressConfig,
      stressResult,
      evaluationSchedule,
    });
    setPdfFeedback(`PDF 3 halaman berhasil diunduh: ${downloadedName}`);
    setTimeout(() => setPdfFeedback(""), 5000);
  };

  return (
    <div className="space-y-8">
      {/* Header & Top Status Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1 text-sm font-semibold text-rose-700">
            <Sparkles className="h-4 w-4" />
            Langkah 3 dari 3 — Instrumen, Kalkulasi &amp; Stress Test
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Rencana Investasi: {finalizedGoalData.goalName || "Tujuan Anda"}
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-slate-600">
            Target saat ini{" "}
            <span className="font-bold tabular-nums text-slate-800">
              {formatIDR(safeTargetPV)}
            </span>{" "}
            · Jangka waktu{" "}
            <span className="font-bold text-slate-800">
              {safeYears} tahun
            </span>{" "}
            · Modal awal{" "}
            <span className="font-bold tabular-nums text-slate-800">
              {formatIDR(safeInitial)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isFinalized ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-800">
              <CheckCircle2 className="h-4 w-4 text-rose-700" />
              Sudah Difinalisasi
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800">
              <AlertTriangle className="h-4 w-4" />
              Belum Difinalisasi
            </span>
          )}
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Semua
          </button>
        </div>
      </div>

      {lastSavedText && isFinalized && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm sm:text-base text-slate-700">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-700" />
            Data langkah ini telah difinalisasi &amp; terkunci di browser
            (LocalStorage).
          </span>
          <span className="font-bold text-slate-700">{lastSavedText}</span>
        </div>
      )}

      {pdfFeedback && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-base font-semibold text-rose-700">
          <FileDown className="h-5 w-5 shrink-0" />
          {pdfFeedback}
        </div>
      )}

      {/* 1. KARTU PROFIL RISIKO (DARI HASIL FINALISASI LANGKAH 2) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 lg:max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-sm font-bold ${riskSummary.profile.colorScheme.badgeBg} ${riskSummary.profile.colorScheme.badgeText} ${riskSummary.profile.colorScheme.badgeBorder}`}
              >
                <Shield className="h-4 w-4" />
                Profil Risiko: {riskSummary.profile.name}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold tabular-nums text-slate-700">
                Skor Kuesioner: {riskSummary.totalScore} / {riskSummary.maxScore}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-800">
              {riskSummary.profile.tagline}
            </h3>
            <p className="text-base leading-relaxed text-slate-600">
              {riskSummary.profile.description}
            </p>
          </div>

          <div className="w-full rounded-xl border border-slate-200/80 bg-slate-50 p-4 sm:p-5 lg:max-w-md">
            <div className="text-sm font-bold uppercase tracking-wider text-slate-600">
              Saran Alokasi Aset Ideal
            </div>
            <div className="mt-3 flex h-4 w-full overflow-hidden rounded-full bg-slate-200">
              {riskSummary.profile.allocation.map((alloc) => (
                <div
                  key={alloc.label}
                  style={{
                    width: `${alloc.percentage}%`,
                    backgroundColor: alloc.color,
                  }}
                  title={`${alloc.label}: ${alloc.percentage}%`}
                />
              ))}
            </div>
            <div className="mt-3.5 space-y-2">
              {riskSummary.profile.allocation.map((alloc) => (
                <div
                  key={alloc.label}
                  className="flex items-center justify-between text-sm sm:text-base"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: alloc.color }}
                    />
                    {alloc.label}
                  </span>
                  <span className="font-bold tabular-nums text-slate-800">
                    {alloc.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. PILIHAN OPSI INSTRUMEN INVESTASI (DRAFT INPUT) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              A. Pilih Instrumen Investasi (Profil {riskSummary.profile.name})
            </h3>
            <p className="mt-1 text-base leading-relaxed text-slate-600">
              Pilih instrumen yang Anda inginkan. Perubahan pilihan memerlukan
              klik tombol{" "}
              <strong className="text-slate-800">
                Finalisasi &amp; Hitung Rencana
              </strong>{" "}
              di bagian tengah bawah.
            </p>
          </div>
          <span className="self-start sm:self-auto rounded-full border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-sm font-bold text-slate-700">
            3 Opsi Tersedia
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {instruments.map((inst) => {
            const isSelected = draftInstrument.id === inst.id;
            const instNet = calculateNetReturn(inst);

            return (
              <button
                key={inst.id}
                type="button"
                onClick={() => onDraftInstrumentChange(inst.id)}
                className={`h-full flex flex-col justify-between rounded-2xl border p-5 sm:p-6 text-left transition cursor-pointer ${
                  isSelected
                    ? "border-rose-300 bg-rose-50/60 ring-2 ring-rose-100 shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
                      {inst.category}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-bold ${
                        isSelected
                          ? "bg-rose-700 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {isSelected ? "Dipilih (Draft)" : inst.badge}
                    </span>
                  </div>

                  <h4 className="mt-3.5 text-lg font-extrabold text-slate-800">
                    {inst.name}
                  </h4>
                  <p className="mt-2 text-base leading-relaxed text-slate-600">
                    {inst.description}
                  </p>
                </div>

                <div className="mt-5 pt-2 text-sm sm:text-base">
                  <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">Return Kotor / Thn</span>
                    <span className="font-bold tabular-nums text-slate-800">
                      {formatPercent(inst.grossReturnPct, 2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">Pajak &amp; Biaya</span>
                    <span className="font-bold tabular-nums text-rose-700">
                      -{formatPercent(instNet.taxDragPct + instNet.feeRatePct, 2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                    <span className="font-bold text-slate-700">
                      Return Bersih / Thn
                    </span>
                    <span className="text-lg font-extrabold tabular-nums text-slate-800">
                      {formatPercent(instNet.netReturnPct, 2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2.5">
                    <span className="text-slate-600">Tingkat Risiko</span>
                    <span className="font-bold text-slate-700">
                      {inst.riskLevel}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. PANEL STRESS TEST (2 KOLOM SEJAJAR: KIRI KONTROL SLIDER, KANAN HASIL STRESS TEST) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Kiri: Kontrol Pengaturan Stress Test (Draft) */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6 space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-100/70 px-3.5 py-1 text-sm font-bold text-amber-800">
                <AlertTriangle className="h-4 w-4" />
                B. Pengaturan Stress Test
              </div>
              <button
                type="button"
                onClick={() =>
                  onDraftStressChange({
                    returnDeltaPct: -2,
                    inflationDeltaPct: 1.5,
                  })
                }
                className="rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-50 cursor-pointer"
              >
                Reset Default (-2% / +1,5%)
              </button>
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-800">
                Simulasi Penurunan Return &amp; Kenaikan Inflasi
              </h3>
              <p className="mt-1.5 text-base leading-relaxed text-slate-700">
                Geser slider untuk menguji ketahanan rencana, lalu tekan{" "}
                <strong>Finalisasi &amp; Hitung Rencana</strong>.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2.5 rounded-xl border border-amber-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2 text-sm sm:text-base">
                  <span className="flex items-center gap-2 font-bold text-slate-800">
                    <SlidersHorizontal className="h-4 w-4 text-rose-700" />
                    Penurunan Return Bersih
                  </span>
                  <span className="rounded-md bg-rose-50 px-2.5 py-1 font-extrabold tabular-nums text-rose-700">
                    {formatPercent(draftReturnDelta, 1)} (Draft)
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Slider penurunan return bersih"
                  min={-6}
                  max={0}
                  step={0.5}
                  value={draftReturnDelta}
                  onChange={(e) =>
                    onDraftStressChange({
                      ...draftStressConfig,
                      returnDeltaPct: Number(e.target.value),
                    })
                  }
                  className="h-2.5 w-full cursor-pointer accent-rose-700"
                />
                <div className="flex justify-between text-sm text-slate-500">
                  <span>-6,0% (Pesimis)</span>
                  <span>-2,0%</span>
                  <span>0% (Normal)</span>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-amber-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2 text-sm sm:text-base">
                  <span className="flex items-center gap-2 font-bold text-slate-800">
                    <TrendingUp className="h-4 w-4 text-amber-700" />
                    Kenaikan Inflasi Tahunan
                  </span>
                  <span className="rounded-md bg-amber-50 px-2.5 py-1 font-extrabold tabular-nums text-amber-800">
                    +{formatPercent(draftInflationDelta, 1)} (Draft)
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Slider kenaikan inflasi tahunan"
                  min={0}
                  max={5}
                  step={0.5}
                  value={draftInflationDelta}
                  onChange={(e) =>
                    onDraftStressChange({
                      ...draftStressConfig,
                      inflationDeltaPct: Number(e.target.value),
                    })
                  }
                  className="h-2.5 w-full cursor-pointer accent-amber-600"
                />
                <div className="flex justify-between text-sm text-slate-500">
                  <span>+0% (Normal)</span>
                  <span>+1,5%</span>
                  <span>+5,0% (Tinggi)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-amber-200/80 pt-4">
            <span className="text-sm font-semibold text-amber-800">
              {isFinalized
                ? "Terkunci. Tekan ulang jika mengubah pilihan."
                : "Perubahan belum difinalisasi."}
            </span>
            <button
              type="button"
              onClick={onFinalizeStep3}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-700 px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-rose-800 focus:outline-none focus:ring-2 focus:ring-rose-200 cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              Finalisasi &amp; Hitung Rencana
            </button>
          </div>
        </div>

        {/* Kanan: Hasil Simulasi Stress Test (atau Status Menunggu Finalisasi) */}
        {hasFinalizedCalculations ? (
          <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6 space-y-4">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-lg font-bold text-amber-800 sm:text-xl">
                  <AlertTriangle className="h-5 w-5 text-amber-700" />
                  Hasil Simulasi Stress Test
                </h3>
                <span className="rounded-full border border-amber-200 bg-white px-3 py-1 text-sm font-bold tabular-nums text-amber-800">
                  Return {formatPercent(stressResult.stressedNetReturnPct, 2)} ·
                  Inflasi {formatPercent(stressResult.stressedInflationPct, 1)}
                </span>
              </div>

              <div className="rounded-xl border border-amber-200 bg-white p-4 text-sm sm:text-base">
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-600">
                    Target Dana Stres (Inflasi{" "}
                    {formatPercent(stressResult.stressedInflationPct, 1)})
                  </span>
                  <span className="text-base sm:text-lg font-extrabold tabular-nums text-slate-800">
                    {formatIDR(stressResult.stressedTargetFV)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-600">Selisih Kenaikan Target</span>
                  <span className="font-bold tabular-nums text-amber-800">
                    +
                    {formatIDR(
                      Math.max(0, stressResult.stressedTargetFV - targetFV)
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <Clock className="h-4 w-4 text-amber-700" />
                    Waktu Pencapaian (Setoran Tetap)
                  </span>
                  <span className="text-base sm:text-lg font-extrabold text-slate-800">
                    {stressResult.isUnreachableWithinCap
                      ? "> 100 tahun"
                      : formatDurationMonths(stressResult.reachedMonths)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2.5">
                  <span className="text-slate-600">Dampak Keterlambatan</span>
                  <span className="font-bold text-rose-700">
                    {stressResult.isUnreachableWithinCap
                      ? "Sulit tercapai tanpa top-up"
                      : stressResult.delayMonths > 0
                      ? `Terlambat ${formatDurationMonths(
                          stressResult.delayMonths
                        )}`
                      : stressResult.delayMonths === 0
                      ? "Tetap tepat waktu"
                      : `Lebih cepat ${formatDurationMonths(
                          Math.abs(stressResult.delayMonths)
                        )}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm sm:text-base font-bold text-rose-700">
                  Saran Solusi Agar Tetap Tepat Waktu
                </span>
                <span className="text-lg font-extrabold tabular-nums text-slate-800">
                  {stressResult.extraMonthlyNeeded > 0
                    ? `+${formatIDR(stressResult.extraMonthlyNeeded)} / bln`
                    : "Sudah Aman"}
                </span>
              </div>
              <p className="mt-2 text-base leading-relaxed text-slate-700">
                {stressResult.extraMonthlyNeeded > 0 ? (
                  <>
                    Naikkan setoran rutin bulanan menjadi{" "}
                    <strong className="tabular-nums text-rose-700">
                      {formatIDR(stressResult.requiredMonthlyOnTime)}
                    </strong>{" "}
                    agar target tetap tercapai dalam {safeYears} tahun.
                  </>
                ) : (
                  <>
                    Modal awal dan setoran Anda saat ini masih mencukupi untuk
                    mencapai target tepat waktu dalam {safeYears} tahun.
                  </>
                )}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8 text-center">
            <AlertTriangle className="h-9 w-9 text-amber-700" />
            <h3 className="mt-3 text-xl font-bold text-amber-800">
              Menunggu Finalisasi Langkah 3
            </h3>
            <p className="mt-2 max-w-md text-base leading-relaxed text-amber-800">
              Pilih instrumen dan atur slider Stress Test di samping, lalu tekan{" "}
              <strong>&ldquo;Finalisasi &amp; Hitung Rencana&rdquo;</strong>{" "}
              untuk menampilkan hasil kalkulasi, grafik perbandingan, dan
              membuka unduhan PDF 3 halaman.
            </p>
          </div>
        )}
      </section>

      {/* 4. KPI METRIK UTAMA & AREA ANALISIS 12-KOLOM (HANYA TERBUKA SETELAH FINALISASI) */}
      {hasFinalizedCalculations ? (
        <>
          {/* Kartu Metrik Hasil Utama (KPI) - 4 Kolom */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-slate-800">
                Ringkasan Metrik Utama ({officialInstrument.shortName})
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3.5 py-1.5 text-sm font-bold text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-rose-700" />
                Hasil Terkunci
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="h-full flex flex-col justify-between rounded-2xl border border-rose-200 bg-rose-700 p-5 sm:p-6 text-white shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 text-sm font-bold uppercase tracking-wider text-rose-100">
                    <span>Setoran Rutin Bulanan</span>
                    <PiggyBank className="h-5 w-5 shrink-0" />
                  </div>
                  <div className="mt-3 text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight">
                    {formatIDR(plan.monthlyContribution)}
                  </div>
                </div>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-rose-50">
                  {plan.isCoveredByInitial
                    ? "Modal awal sudah mencukupi tanpa setoran tambahan."
                    : `Selama ${plan.months} bulan (${safeYears} thn) di ${officialInstrument.shortName}.`}
                </p>
              </div>

              <div className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div>
                  <div className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Target Dana Masa Depan (FV)
                  </div>
                  <div className="mt-3 text-2xl sm:text-3xl font-extrabold tabular-nums text-slate-800">
                    {formatIDR(targetFV)}
                  </div>
                </div>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                  Harga kini {formatIDR(safeTargetPV)} + inflasi{" "}
                  {formatPercent(safeInflation, 1)}/thn.
                </p>
              </div>

              <div className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div>
                  <div className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Return Bersih vs Return Riil
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-rose-700">
                      {formatPercent(returnBreakdown.netReturnPct, 2)}
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                      bersih/thn
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                  Return Riil:{" "}
                  <span
                    className={`font-bold tabular-nums ${
                      realReturnPct >= 0 ? "text-slate-800" : "text-rose-700"
                    }`}
                  >
                    {realReturnPct >= 0 ? "+" : ""}
                    {formatPercent(realReturnPct, 2)}/thn
                  </span>
                </p>
              </div>

              <div className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <div>
                  <div className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Estimasi Profit Bersih
                  </div>
                  <div className="mt-3 text-2xl sm:text-3xl font-extrabold tabular-nums text-slate-800">
                    {formatIDR(plan.estimatedNetProfit)}
                  </div>
                </div>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                  Dari total pokok{" "}
                  <span className="font-bold tabular-nums text-slate-800">
                    {formatIDR(plan.totalPrincipal)}
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Area Analisis Utama: Grid 12-Kolom */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Kiri (7/12): Visualisasi Grafik + Komposisi Saldo Akhir */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="flex-1 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
                      <LineChart className="h-4 w-4 text-rose-700" />
                      Visualisasi Pertumbuhan Portofolio
                    </div>
                    <h3 className="mt-1 text-xl font-bold text-slate-800">
                      Normal vs Stress Test (Tahun 0 – {safeYears})
                    </h3>
                  </div>
                  <p className="text-sm text-slate-500">
                    Sentuh / arahkan kursor ke titik tahun
                  </p>
                </div>

                <GrowthComparisonChart
                  normalSeries={normalSeries}
                  stressSeries={stressResult.yearlySeries}
                  targetNormalFV={targetFV}
                  targetStressFV={stressResult.stressedTargetFV}
                  years={safeYears}
                />
              </div>

              {/* Komposisi Proyeksi Saldo Akhir */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-800">
                    Komposisi Proyeksi Saldo Akhir ({safeYears} Tahun)
                  </h4>
                  <span className="text-lg font-extrabold tabular-nums text-slate-800">
                    {formatIDR(plan.projectedFinalBalance)}
                  </span>
                </div>

                <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="bg-slate-700 transition-all duration-300"
                    style={{ width: `${principalSharePct}%` }}
                    title={`Total Pokok Disetor: ${principalSharePct.toFixed(1)}%`}
                  />
                  <div
                    className="bg-rose-700 transition-all duration-300"
                    style={{ width: `${profitSharePct}%` }}
                    title={`Estimasi Keuntungan Bersih: ${profitSharePct.toFixed(1)}%`}
                  />
                </div>

                <div className="text-sm sm:text-base">
                  <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">Modal Awal Tersedia</span>
                    <span className="font-bold tabular-nums text-slate-800">
                      {formatIDR(safeInitial)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">
                      Akumulasi Setoran Rutin ({plan.months} bln)
                    </span>
                    <span className="font-bold tabular-nums text-slate-800">
                      {formatIDR(plan.totalMonthlyDeposits)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                    <span className="font-semibold text-rose-700">
                      Estimasi Keuntungan Bersih ({profitSharePct.toFixed(1)}%)
                    </span>
                    <span className="font-extrabold tabular-nums text-rose-700">
                      {formatIDR(plan.estimatedNetProfit)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2.5">
                    <span className="font-bold text-slate-800">
                      Total Proyeksi Saldo Akhir
                    </span>
                    <span className="font-extrabold tabular-nums text-slate-800">
                      {formatIDR(plan.projectedFinalBalance)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-sm sm:text-base leading-relaxed text-slate-600">
                  <Info className="mt-1 h-4 w-4 shrink-0 text-slate-500" />
                  <span>
                    Bunga majemuk bulanan efektif berdasarkan return bersih{" "}
                    <strong className="text-slate-800">
                      {formatPercent(returnBreakdown.netReturnPct, 2)}/thn
                    </strong>{" "}
                    (kotor {formatPercent(returnBreakdown.grossReturnPct, 2)}{" "}
                    dikurangi pajak &amp; biaya).
                  </span>
                </div>
              </div>
            </div>

            {/* Kanan (5/12): Detail Platform, Pajak, Aturan & Checklist Evaluasi */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* Detail Pajak, Biaya, Platform Resmi & Aturan */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-base font-bold text-slate-800">
                    <Building2 className="h-5 w-5 text-rose-700" />
                    Rincian Pajak &amp; Platform Resmi
                  </div>
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-bold text-slate-700">
                    {officialInstrument.shortName}
                  </span>
                </div>

                <div className="text-sm sm:text-base">
                  <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">Tarif Pajak</span>
                    <span className="text-right font-bold text-slate-800">
                      {officialInstrument.taxLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">Biaya Transaksi</span>
                    <span className="text-right font-bold text-slate-800">
                      {officialInstrument.feeLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100">
                    <span className="text-slate-600">Likuiditas</span>
                    <span className="text-right font-bold text-slate-800">
                      {officialInstrument.liquidity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-slate-600">Minimal Investasi</span>
                    <span className="text-right font-bold text-slate-800">
                      {officialInstrument.minInvestment}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-sm font-bold text-slate-700">
                    Platform Resmi (Diawasi OJK / Kemenkeu / BEI):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {officialInstrument.platforms.map((platform) => (
                      <span
                        key={platform}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-800">
                    <FileText className="h-4 w-4 text-slate-700" />
                    Aturan &amp; Catatan Penting
                  </div>
                  <ul className="space-y-2">
                    {officialInstrument.rules.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm sm:text-base leading-relaxed text-slate-700"
                      >
                        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-rose-700" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Jadwal Evaluasi & Checklist Manual */}
              <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarCheck className="h-5 w-5 text-rose-700" />
                    <h4 className="text-base font-bold text-slate-800">
                      Evaluasi: {evaluationSchedule.label}
                    </h4>
                  </div>
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-sm font-bold text-rose-700">
                    {evaluationSchedule.intervalLabel}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-slate-600">
                  Checklist manual setiap evaluasi{" "}
                  {evaluationSchedule.label.toLowerCase()}:
                </p>
                <div className="space-y-2.5">
                  {evaluationSchedule.checklist.map((item, idx) => {
                    const key = `${evaluationSchedule.id}-${idx}`;
                    const isChecked = Boolean(checkedChecklist[key]);
                    return (
                      <label
                        key={key}
                        className={`flex items-start gap-3 rounded-xl border p-3 text-sm sm:text-base transition cursor-pointer ${
                          isChecked
                            ? "border-slate-200 bg-slate-50 text-slate-400 line-through"
                            : "border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleChecklist(key)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 accent-rose-700"
                        />
                        <span className="leading-relaxed">{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </>
      ) : null}

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan dengan justify-between) */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t border-slate-200">
        {/* Posisi Kiri: Kembali */}
        <button
          type="button"
          onClick={onBackToQuiz}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>

        {/* Posisi Tengah: Finalisasi & Hitung Rencana + Badge Status */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onFinalizeStep3}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            Finalisasi &amp; Hitung Rencana
          </button>
          <span
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold ${
              isFinalized
                ? "border-slate-200 bg-slate-100 text-slate-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {isFinalized ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-rose-700" />
                Terkunci
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4" />
                Belum Terkunci
              </>
            )}
          </span>
        </div>

        {/* Posisi Kanan: Simpan & Download Rencana (PDF) */}
        <button
          type="button"
          disabled={!hasFinalizedCalculations}
          onClick={handleDownloadPDF}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold transition ${
            hasFinalizedCalculations
              ? "bg-rose-700 text-white shadow-sm hover:bg-rose-800 focus:outline-none focus:ring-2 focus:ring-rose-200 cursor-pointer"
              : "border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
          }`}
        >
          <FileDown className="h-4 w-4" />
          Simpan &amp; Download Rencana (PDF)
        </button>
      </div>
    </div>
  );
}
