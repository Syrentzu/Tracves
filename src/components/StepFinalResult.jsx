"use client";

import { useState, useMemo } from "react";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  Building2,
  FileText,
  CalendarCheck,
  ArrowLeft,
  RotateCcw,
  FileDown,
  Sparkles,
  PiggyBank,
  LineChart,
  Lock,
  Wallet,
  Target,
  ShieldCheck,
} from "lucide-react";
import {
  calculateRiskProfile,
  getInstrumentById,
  getEvaluationSchedule,
  OJK_VERIFICATION_NOTE,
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
import { checkRateLimit } from "@/utils/rateLimiter";
import { QUIZ_ORDER_STORAGE_KEY } from "@/context/InvestmentContext";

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
  const padLeft = 84;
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
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-200 bg-gray-50 p-4 sm:grid-cols-4">
        <div>
          <div className="text-base font-semibold text-zinc-700">
            Titik Pantau
          </div>
          <div className="mt-1 text-base font-bold text-[#1F1F23]">
            Tahun ke-{activeYear}{" "}
            <span className="font-medium text-zinc-600">
              {hoveredYear === null ? "(Akhir)" : "(Dipilih)"}
            </span>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-base font-semibold text-[#335C67]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#335C67]" />
            Normal
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-[#335C67]">
            {formatIDR(activeNormal?.balance || 0)}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-base font-semibold text-[#92400E]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#92400E]" />
            Stress Test
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-[#92400E]">
            {formatIDR(activeStress?.balance || 0)}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-base font-semibold text-zinc-700">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            Total Pokok
          </div>
          <div className="mt-1 text-base font-bold tabular-nums text-[#1F1F23]">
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
            <linearGradient id="normalAreaSteel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#335C67" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#257A61" stopOpacity="0.03" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#e4e4e7"
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-zinc-700 text-[13px] font-medium"
              >
                {formatIDRCompact(tick.value)}
              </text>
            </g>
          ))}

          <line
            x1={padLeft}
            y1={getY(targetNormalFV)}
            x2={width - padRight}
            y2={getY(targetNormalFV)}
            stroke="#257A61"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            opacity="0.9"
          />
          {Math.abs(targetStressFV - targetNormalFV) > 1 && (
            <line
              x1={padLeft}
              y1={getY(targetStressFV)}
              x2={width - padRight}
              y2={getY(targetStressFV)}
              stroke="#92400E"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              opacity="0.85"
            />
          )}

          <path d={normalAreaPath} fill="url(#normalAreaSteel)" />

          <path
            d={principalPath}
            fill="none"
            stroke="#3f3f46"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />

          <path
            d={stressPath}
            fill="none"
            stroke="#92400E"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d={normalPath}
            fill="none"
            stroke="#335C67"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {hoveredYear !== null && (
            <line
              x1={getX(hoveredYear)}
              y1={padTop}
              x2={getX(hoveredYear)}
              y2={padTop + innerH}
              stroke="#52525b"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          )}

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
                      fill="#92400E"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x}
                      cy={yNorm}
                      r="6"
                      fill="#335C67"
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

          {xTicks.map((yearTick) => (
            <text
              key={yearTick}
              x={getX(yearTick)}
              y={height - 12}
              textAnchor="middle"
              className="fill-zinc-700 text-[13px] font-medium"
            >
              Thn {yearTick}
            </text>
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-base font-medium text-zinc-700">
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-5 rounded bg-[#335C67]" />
          Skenario Normal
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-5 rounded bg-[#92400E]" />
          Skenario Stress Test
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-zinc-700" />
          Total Pokok Disetor
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-[#257A61]" />
          Target Inflasi Normal / Stres
        </span>
      </div>
    </div>
  );
}

export default function StepFinalResult({
  finalizedGoalData,
  finalizedQuizAnswers,
  finalizedStressConfig,
  finalizedInstrumentId,
  finalizationStatus,
  isFinalized,
  onFinalizeStep5,
  checkedChecklist,
  onToggleChecklist,
  onBackToRecommendation,
  onGoToStep,
  onSaveAndDownloadPDF,
  onResetAll,
  lastSavedText,
}) {
  const [pdfFeedback, setPdfFeedback] = useState("");
  const [pdfRateLimitedMsg, setPdfRateLimitedMsg] = useState("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [showFullTable, setShowFullTable] = useState(false);

  const unfinalizedSteps = useMemo(() => {
    const missing = [];
    if (!finalizationStatus?.step1) missing.push({ id: 1, label: "Langkah 1 (Tujuan)" });
    if (!finalizationStatus?.step2) missing.push({ id: 2, label: "Langkah 2 (Profil Risiko)" });
    if (!finalizationStatus?.step3) missing.push({ id: 3, label: "Langkah 3 (Simulasi)" });
    if (!finalizationStatus?.step4) missing.push({ id: 4, label: "Langkah 4 (Produk)" });
    return missing;
  }, [finalizationStatus]);

  const allPriorFinalized = unfinalizedSteps.length === 0;

  const riskSummary = useMemo(
    () => calculateRiskProfile(finalizedQuizAnswers || {}),
    [finalizedQuizAnswers]
  );

  const officialInstrument = useMemo(
    () => getInstrumentById(riskSummary.profileKey, finalizedInstrumentId),
    [riskSummary.profileKey, finalizedInstrumentId]
  );

  const evaluationSchedule = useMemo(
    () => getEvaluationSchedule(finalizedGoalData?.evaluationSchedule),
    [finalizedGoalData?.evaluationSchedule]
  );

  const safeTargetPV = toSafeNumber(finalizedGoalData?.targetAmount, 0, 0);
  const safeInitial = toSafeNumber(finalizedGoalData?.initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(finalizedGoalData?.years, 5, 1, 40));
  const safeInflation = toSafeNumber(finalizedGoalData?.inflationRate, 4, 0, 30);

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

  const safeStressConfig = finalizedStressConfig || {
    returnDeltaPct: -2,
    inflationDeltaPct: 1.5,
  };
  const stressReturnDelta = toSafeNumber(
    safeStressConfig.returnDeltaPct,
    -2,
    -10,
    0
  );
  const stressInflationDelta = toSafeNumber(
    safeStressConfig.inflationDeltaPct,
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
        returnDeltaPct: stressReturnDelta,
        inflationDeltaPct: stressInflationDelta,
      }),
    [
      safeTargetPV,
      safeInitial,
      safeInflation,
      returnBreakdown.netReturnPct,
      safeYears,
      plan.monthlyContribution,
      stressReturnDelta,
      stressInflationDelta,
    ]
  );

  const principalSharePct =
    plan.projectedFinalBalance > 0
      ? Math.min(
          100,
          Math.max(0, (plan.totalPrincipal / plan.projectedFinalBalance) * 100)
        )
      : 100;
  const profitSharePct = Math.max(0, 100 - principalSharePct);

  const yearlyRows = useMemo(
    () => normalSeries.filter((row) => row.year >= 1),
    [normalSeries]
  );
  const displayedRows = showFullTable ? yearlyRows : yearlyRows.slice(0, 6);

  const handleDownloadPDF = async () => {
    if (!isFinalized || !allPriorFinalized || isGeneratingPdf) return;

    const rateCheck = checkRateLimit({
      key: "client:pdf_export",
      limit: 3,
      windowMs: 30_000,
    });

    if (!rateCheck.allowed) {
      setPdfFeedback("");
      setPdfRateLimitedMsg(
        `Batas unduh PDF tercapai (maks. 3 kali per 30 detik). Silakan tunggu ${rateCheck.retryAfterSec} detik sebelum mengunduh ulang.`
      );
      return;
    }

    setPdfRateLimitedMsg("");
    setIsGeneratingPdf(true);

    try {
      let quizOptionOrder = null;
      if (typeof window !== "undefined") {
        try {
          const rawOrder = window.localStorage.getItem(QUIZ_ORDER_STORAGE_KEY);
          quizOptionOrder = rawOrder ? JSON.parse(rawOrder) : null;
        } catch {
          quizOptionOrder = null;
        }
      }

      onSaveAndDownloadPDF();
      const { generateInvestmentPlanPDF } = await import(
        "@/utils/pdfGenerator"
      );
      const downloadedName = await generateInvestmentPlanPDF({
        goalData: finalizedGoalData,
        quizAnswers: finalizedQuizAnswers || {},
        quizOptionOrder,
        riskSummary,
        activeInstrument: officialInstrument,
        returnBreakdown,
        realReturnPct,
        targetFV,
        plan,
        normalSeries,
        stressConfig: safeStressConfig,
        stressResult,
        evaluationSchedule,
      });
      setPdfFeedback(`Laporan PDF 5 halaman berhasil diunduh: ${downloadedName}`);
      setTimeout(() => setPdfFeedback(""), 6000);
    } catch {
      setPdfRateLimitedMsg(
        "Gagal menyiapkan dokumen PDF di browser. Silakan coba klik ulang."
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const isFullyLocked = isFinalized && allPriorFinalized;

  return (
    <div className="space-y-8">
      {/* Header & Top Status Bar */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1.5 text-base font-semibold text-[#1F5E4B]">
            <Sparkles className="h-4 w-4 text-[#335C67]" />
            Langkah 5 dari 5 — Hasil Lengkap Rencana Investasi &amp; Ekspor PDF
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1F1F23] sm:text-3xl">
            Rencana Investasi: {finalizedGoalData?.goalName || "Tujuan Anda"}
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-zinc-700">
            Ringkasan menyeluruh dari Langkah 1 sampai 4 telah siap. Tekan{" "}
            <strong className="text-[#1F1F23]">Finalisasi Rencana Akhir</strong>{" "}
            untuk mengunci seluruh laporan dan mengaktifkan unduhan PDF 5 halaman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isFullyLocked ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-2 text-base font-bold text-[#1F5E4B]">
              <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
              Rencana Akhir Terkunci
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-base font-bold text-[#92400E]">
              <AlertTriangle className="h-4 w-4" />
              Menunggu Finalisasi Akhir
            </span>
          )}
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-base font-semibold text-zinc-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-[#92400E] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Semua
          </button>
        </div>
      </div>

      {/* Warning jika pengguna lompat ke Langkah 5 lewat Hamburger Menu sebelum mengunci Langkah 1-4 */}
      {!allPriorFinalized && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-base text-[#92400E] space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E]" />
            <div>
              <div className="font-extrabold text-[#1F1F23]">
                Beberapa langkah sebelumnya masih berstatus Draft (Belum Difinalisasi)
              </div>
              <p className="mt-1 leading-relaxed text-[#92400E]">
                Pratinjau di bawah menggunakan data draft sementara. Untuk mengunci
                rencana akhir dan mengunduh PDF resmi, silakan finalisasi langkah
                berikut terlebih dahulu:
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {unfinalizedSteps.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => onGoToStep?.(step.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-base font-bold text-[#92400E] transition hover:bg-amber-100/70 cursor-pointer"
              >
                Kunci {step.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {lastSavedText && isFullyLocked && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-3 text-base text-zinc-700">
          <span className="flex items-center gap-2 font-medium text-[#1F5E4B]">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#257A61]" />
            Seluruh data rencana akhir telah difinalisasi &amp; tersimpan aman di
            browser (LocalStorage).
          </span>
          <span className="font-bold text-[#1F1F23]">{lastSavedText}</span>
        </div>
      )}

      {pdfRateLimitedMsg && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-base font-semibold text-[#92400E]">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#92400E]" />
          {pdfRateLimitedMsg}
        </div>
      )}

      {pdfFeedback && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-3.5 text-base font-semibold text-[#1F5E4B]">
          <FileDown className="h-5 w-5 shrink-0 text-[#257A61]" />
          {pdfFeedback}
        </div>
      )}

      {/* 1. RINGKASAN LANGKAH 1 (TUJUAN) & LANGKAH 2 (PROFIL RISIKO) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identitas Tujuan (Langkah 1) */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-lg font-extrabold text-[#1F1F23]">
            <Target className="h-5 w-5 text-[#335C67]" />
            Identitas Tujuan Keuangan (Langkah 1)
          </div>
          <div className="space-y-2.5 text-base">
            <div className="flex items-center justify-between py-2 border-b border-zinc-200">
              <span className="text-zinc-700">Nama Tujuan</span>
              <span className="font-bold text-[#1F1F23]">
                {finalizedGoalData?.goalName}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-200">
              <span className="text-zinc-700">Target Dana (Harga Kini)</span>
              <span className="font-bold tabular-nums text-[#1F1F23]">
                {formatIDR(safeTargetPV)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-200">
              <span className="text-zinc-700">Modal Awal Tersedia</span>
              <span className="font-bold tabular-nums text-[#1F1F23]">
                {formatIDR(safeInitial)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-zinc-200">
              <span className="text-zinc-700">Jangka Waktu &amp; Inflasi</span>
              <span className="font-bold tabular-nums text-[#1F1F23]">
                {safeYears} Tahun · {formatPercent(safeInflation, 1)}/thn
              </span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-zinc-700">Jadwal Evaluasi Dipilih</span>
              <span className="font-bold text-[#335C67]">
                {evaluationSchedule.label}
              </span>
            </div>
          </div>
        </div>

        {/* Profil Risiko & Alokasi Aset (Langkah 2) */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-lg font-extrabold text-[#1F1F23]">
              <Shield className="h-5 w-5 text-[#257A61]" />
              Profil Risiko Investor (Langkah 2)
            </div>
            <span className="rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1 text-base font-bold text-[#1F5E4B]">
              {riskSummary.profile.name} ({riskSummary.totalScore}/
              {riskSummary.maxScore})
            </span>
          </div>
          <p className="text-base leading-relaxed text-zinc-700">
            {riskSummary.profile.description}
          </p>
          <div className="rounded-xl border border-zinc-200 bg-gray-50 p-4 space-y-3">
            <div className="text-base font-bold text-[#1F1F23]">
              Saran Alokasi Aset Ideal:
            </div>
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-zinc-200">
              {riskSummary.profile.allocation.map((alloc) => (
                <div
                  key={alloc.label}
                  style={{
                    width: `${alloc.percentage}%`,
                    backgroundColor: alloc.color,
                  }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-base">
              {riskSummary.profile.allocation.map((alloc) => (
                <span
                  key={alloc.label}
                  className="inline-flex items-center gap-2 font-semibold text-zinc-700"
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: alloc.color }}
                  />
                  {alloc.label}:{" "}
                  <strong className="text-[#1F1F23]">{alloc.percentage}%</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. KPI METRIK UTAMA (4 KARTU) */}
      <section className="space-y-4">
        <h3 className="text-xl font-extrabold text-[#1F1F23]">
          Ringkasan Angka Rencana Investasi ({officialInstrument.shortName})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-full flex flex-col justify-between rounded-2xl border border-[#274750] bg-[#335C67] p-5 sm:p-6 text-white shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-2 text-base font-bold uppercase tracking-wider text-[#CCFBF1]">
                <span>Setoran Rutin / Bln</span>
                <PiggyBank className="h-5 w-5 shrink-0 text-[#CCFBF1]" />
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight">
                {formatIDR(plan.monthlyContribution)}
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-[#F0FDF9]">
              {plan.isCoveredByInitial
                ? "Modal awal sudah mencukupi tanpa setoran tambahan."
                : `Selama ${plan.months} bulan (${safeYears} thn).`}
            </p>
          </div>

          <div className="h-full flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs">
            <div>
              <div className="text-base font-bold uppercase tracking-wider text-zinc-600">
                Target Dana (FV)
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-extrabold tabular-nums text-[#1F1F23]">
                {formatIDR(targetFV)}
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-zinc-700">
              Harga kini {formatIDR(safeTargetPV)} + inflasi{" "}
              {formatPercent(safeInflation, 1)}/thn.
            </p>
          </div>

          <div className="h-full flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs">
            <div>
              <div className="text-base font-bold uppercase tracking-wider text-zinc-600">
                Return Bersih &amp; Riil
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#335C67]">
                  {formatPercent(returnBreakdown.netReturnPct, 2)}
                </span>
                <span className="text-base font-semibold text-zinc-600">
                  /thn
                </span>
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-zinc-700">
              Return Riil:{" "}
              <span
                className={`font-bold tabular-nums ${
                  realReturnPct >= 0 ? "text-[#1F5E4B]" : "text-[#92400E]"
                }`}
              >
                {realReturnPct >= 0 ? "+" : ""}
                {formatPercent(realReturnPct, 2)}/thn
              </span>
            </p>
          </div>

          <div className="h-full flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs">
            <div>
              <div className="text-base font-bold uppercase tracking-wider text-zinc-600">
                Estimasi Profit Bersih
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-extrabold tabular-nums text-[#1F5E4B]">
                {formatIDR(plan.estimatedNetProfit)}
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-zinc-700">
              Dari total pokok{" "}
              <span className="font-bold tabular-nums text-[#1F1F23]">
                {formatIDR(plan.totalPrincipal)}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 3. DETAIL PRODUK TERPILIH (LANGKAH 4) */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1 text-base font-bold text-[#1F5E4B]">
              Produk Investasi Terpilih (Langkah 4)
            </span>
            <h3 className="mt-2 text-2xl font-extrabold text-[#1F1F23]">
              {officialInstrument.name}
            </h3>
            {officialInstrument.exampleProducts && (
              <p className="mt-1 text-base text-zinc-700">
                Contoh produk: {officialInstrument.exampleProducts.join(" · ")}
              </p>
            )}
          </div>
          <span className="rounded-xl border border-zinc-200 bg-gray-50 px-4 py-2 text-base font-bold text-[#1F1F23]">
            Risiko: {officialInstrument.riskLevel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-base">
          <div className="rounded-xl border border-zinc-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 font-bold text-zinc-700">
              <Building2 className="h-4 w-4 text-[#335C67]" />
              Aplikasi / Platform Resmi
            </div>
            <div className="mt-1.5 font-semibold text-[#1F1F23]">
              {officialInstrument.platforms.join(" · ")}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 font-bold text-zinc-700">
              <Wallet className="h-4 w-4 text-[#335C67]" />
              Minimal Modal Investasi
            </div>
            <div className="mt-1.5 font-extrabold text-[#1F1F23]">
              {officialInstrument.minInvestment}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 font-bold text-zinc-700">
              <Lock className="h-4 w-4 text-[#335C67]" />
              Masa Pencairan (Likuiditas)
            </div>
            <div className="mt-1.5 font-extrabold text-[#1F1F23]">
              {officialInstrument.liquidity}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-zinc-200 bg-gray-50 p-4 text-base space-y-2">
            <div className="font-bold text-[#1F1F23]">
              Rincian Imbal Hasil, Pajak &amp; Biaya:
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-200">
              <span className="text-zinc-700">Return Kotor Tahunan</span>
              <span className="font-bold tabular-nums text-[#1F1F23]">
                {formatPercent(returnBreakdown.grossReturnPct, 2)}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-200">
              <span className="text-zinc-700">Pajak ({officialInstrument.taxLabel})</span>
              <span className="font-bold tabular-nums text-[#92400E]">
                -{formatPercent(returnBreakdown.taxDragPct, 2)}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-200">
              <span className="text-zinc-700">Estimasi Biaya ({officialInstrument.feeLabel})</span>
              <span className="font-bold tabular-nums text-[#92400E]">
                -{formatPercent(returnBreakdown.feeRatePct, 2)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5">
              <span className="font-bold text-[#1F1F23]">Return Bersih Tahunan</span>
              <span className="font-extrabold tabular-nums text-[#335C67]">
                {formatPercent(returnBreakdown.netReturnPct, 2)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#CCFBF1] bg-[#F0FDF9] p-4 text-base">
            <div className="flex items-center gap-2 font-bold text-[#1F1F23]">
              <FileText className="h-4 w-4 text-[#335C67]" />
              Syarat &amp; Ketentuan Penting Investasi
            </div>
            <ul className="mt-2.5 space-y-1.5 text-zinc-700">
              {(officialInstrument.requirements || officialInstrument.rules).map(
                (rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#257A61]" />
                    <span className="leading-relaxed">{rule}</span>
                  </li>
                )
              )}
            </ul>
            <div className="mt-3 flex items-start gap-2 border-t border-[#CCFBF1] pt-3 text-base text-zinc-700">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#257A61]" />
              <span className="leading-relaxed">{OJK_VERIFICATION_NOTE}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AREA ANALISIS 12-KOLOM: GRAFIK + STRESS TEST + CHECKLIST */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Kiri (7/12): Grafik + Komposisi Saldo + Tabel Proyeksi */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wider text-zinc-600">
                  <LineChart className="h-4 w-4 text-[#335C67]" />
                  Visualisasi Pertumbuhan Portofolio
                </div>
                <h3 className="mt-1 text-xl font-bold text-[#1F1F23]">
                  Normal vs Stress Test (Tahun 0 – {safeYears})
                </h3>
              </div>
              <p className="text-base text-zinc-600">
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

          {/* Komposisi Saldo Akhir */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-lg font-bold text-[#1F1F23]">
                Komposisi Proyeksi Saldo Akhir ({safeYears} Tahun)
              </h4>
              <span className="text-xl font-extrabold tabular-nums text-[#1F1F23]">
                {formatIDR(plan.projectedFinalBalance)}
              </span>
            </div>

            <div className="flex h-4 w-full overflow-hidden rounded-full bg-zinc-200">
              <div
                className="bg-[#335C67] transition-all duration-300"
                style={{ width: `${principalSharePct}%` }}
                title={`Total Pokok Disetor: ${principalSharePct.toFixed(1)}%`}
              />
              <div
                className="bg-[#257A61] transition-all duration-300"
                style={{ width: `${profitSharePct}%` }}
                title={`Estimasi Keuntungan Bersih: ${profitSharePct.toFixed(1)}%`}
              />
            </div>

            <div className="text-base">
              <div className="flex items-center justify-between py-2.5 border-b border-zinc-200">
                <span className="text-zinc-700">Modal Awal Tersedia</span>
                <span className="font-bold tabular-nums text-[#1F1F23]">
                  {formatIDR(safeInitial)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 border-b border-zinc-200">
                <span className="text-zinc-700">
                  Akumulasi Setoran Rutin ({plan.months} bln)
                </span>
                <span className="font-bold tabular-nums text-[#1F1F23]">
                  {formatIDR(plan.totalMonthlyDeposits)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2.5">
                <span className="font-semibold text-[#1F5E4B]">
                  Estimasi Keuntungan Bersih ({profitSharePct.toFixed(1)}%)
                </span>
                <span className="font-extrabold tabular-nums text-[#1F5E4B]">
                  {formatIDR(plan.estimatedNetProfit)}
                </span>
              </div>
            </div>
          </div>

          {/* Tabel Proyeksi Tahunan */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-lg font-bold text-[#1F1F23]">
                Proyeksi Saldo per Tahun (Skenario Normal)
              </h4>
              {yearlyRows.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowFullTable((prev) => !prev)}
                  className="rounded-xl border border-zinc-200 bg-gray-50 px-3.5 py-1.5 text-base font-bold text-zinc-700 hover:bg-gray-100 cursor-pointer"
                >
                  {showFullTable
                    ? "Tampilkan Ringkas"
                    : `Lihat Semua ${yearlyRows.length} Tahun`}
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-base">
                <thead>
                  <tr className="border-b border-zinc-200 bg-gray-50 text-[#1F1F23]">
                    <th className="px-3 py-2.5 font-bold">Tahun</th>
                    <th className="px-3 py-2.5 font-bold text-right">Pokok</th>
                    <th className="px-3 py-2.5 font-bold text-right">Profit</th>
                    <th className="px-3 py-2.5 font-bold text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedRows.map((row) => (
                    <tr
                      key={row.year}
                      className="border-b border-zinc-200 last:border-b-0"
                    >
                      <td className="px-3 py-2.5 font-bold text-[#1F1F23]">
                        Thn {row.year}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-zinc-700">
                        {formatIDRCompact(row.totalPrincipal)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-[#1F5E4B]">
                        {formatIDRCompact(row.totalProfit)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums font-extrabold text-[#1F1F23]">
                        {formatIDR(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Kanan (5/12): Hasil Stress Test + Checklist Evaluasi Sesuai Jadwal */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Hasil Stress Test (Langkah 3 + 4) */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xl font-bold text-[#92400E]">
                <AlertTriangle className="h-5 w-5 text-[#92400E]" />
                Hasil Stress Test (Langkah 3)
              </h3>
              <span className="rounded-full border border-amber-200 bg-white px-3 py-1 text-base font-bold tabular-nums text-[#92400E]">
                Return {formatPercent(stressResult.stressedNetReturnPct, 2)} ·
                Inflasi {formatPercent(stressResult.stressedInflationPct, 1)}
              </span>
            </div>

            <div className="rounded-xl border border-amber-200 bg-white p-4 text-base space-y-2.5">
              <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-700">Target Dana Stres</span>
                <span className="font-extrabold tabular-nums text-[#1F1F23]">
                  {formatIDR(stressResult.stressedTargetFV)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-700">Selisih Kenaikan Target</span>
                <span className="font-bold tabular-nums text-[#92400E]">
                  +{formatIDR(Math.max(0, stressResult.stressedTargetFV - targetFV))}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-700">Waktu Tercapai</span>
                <span className="font-extrabold text-[#1F1F23]">
                  {stressResult.isUnreachableWithinCap
                    ? "> 100 tahun"
                    : formatDurationMonths(stressResult.reachedMonths)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-zinc-700">Dampak Keterlambatan</span>
                <span
                  className={`font-bold ${
                    stressResult.isUnreachableWithinCap ||
                    stressResult.delayMonths > 0
                      ? "text-[#92400E]"
                      : "text-[#1F5E4B]"
                  }`}
                >
                  {stressResult.isUnreachableWithinCap
                    ? "Perlu penyesuaian setoran"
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

            <div className="rounded-xl border border-[#A7F3D0] bg-[#F0FDF9] p-4 text-base">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#1F5E4B]">
                  Saran Mitigasi Setoran:
                </span>
                <span className="text-lg font-extrabold tabular-nums text-[#1F1F23]">
                  {stressResult.extraMonthlyNeeded > 0
                    ? `+${formatIDR(stressResult.extraMonthlyNeeded)} / bln`
                    : "Sudah Aman"}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-zinc-700">
                {stressResult.extraMonthlyNeeded > 0 ? (
                  <>
                    Naikkan setoran rutin menjadi{" "}
                    <strong className="tabular-nums text-[#335C67]">
                      {formatIDR(stressResult.requiredMonthlyOnTime)}
                    </strong>{" "}
                    agar target tetap tercapai dalam {safeYears} tahun.
                  </>
                ) : (
                  <>
                    Modal awal dan setoran Anda saat ini sudah mencukupi untuk
                    menghadapi skenario stres dalam {safeYears} tahun.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Panduan Checklist Evaluasi Berkala */}
          <div className="flex-1 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#1F1F23]">
                <CalendarCheck className="h-5 w-5 text-[#335C67]" />
                Checklist Evaluasi: {evaluationSchedule.label}
              </h3>
              <span className="rounded-full border border-zinc-200 bg-gray-50 px-3 py-1 text-base font-bold text-zinc-700">
                {evaluationSchedule.intervalLabel}
              </span>
            </div>
            <p className="text-base leading-relaxed text-zinc-700">
              {evaluationSchedule.description}
            </p>
            <div className="space-y-2.5">
              {evaluationSchedule.checklist.map((item, idx) => {
                const checkKey = `${evaluationSchedule.id}_${idx}`;
                const isChecked = Boolean(checkedChecklist[checkKey]);
                return (
                  <label
                    key={checkKey}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-base transition cursor-pointer ${
                      isChecked
                        ? "border-[#A7F3D0] bg-[#F0FDF9]"
                        : "border-zinc-200 bg-gray-50/80 hover:bg-gray-100/70"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleChecklist(checkKey)}
                      className="mt-1 h-5 w-5 shrink-0 accent-[#335C67] cursor-pointer"
                    />
                    <span
                      className={`leading-relaxed ${
                        isChecked
                          ? "line-through text-zinc-600"
                          : "font-medium text-zinc-700"
                      }`}
                    >
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan) */}
      <div className="w-full flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pt-6 border-t border-zinc-200">
        {/* Kiri: Kembali ke Pilih Produk */}
        <button
          type="button"
          onClick={onBackToRecommendation}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3.5 text-base font-semibold text-zinc-700 transition hover:bg-gray-100 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Pilih Produk
        </button>

        {/* Tengah: Finalisasi Rencana Akhir + Status Badge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={!allPriorFinalized}
            onClick={onFinalizeStep5}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold shadow-sm transition ${
              allPriorFinalized
                ? "bg-[#335C67] text-white hover:bg-[#274750] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30 cursor-pointer"
                : "border border-zinc-300 bg-zinc-100 text-zinc-600 cursor-not-allowed"
            }`}
          >
            <Lock className="h-4 w-4" />
            Finalisasi Rencana Akhir
          </button>
          <span
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-base font-bold ${
              isFullyLocked
                ? "border-[#A7F3D0] bg-[#F0FDF9] text-[#1F5E4B]"
                : "border-amber-200 bg-amber-50 text-[#92400E]"
            }`}
          >
            {isFullyLocked ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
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

        {/* Kanan: Simpan & Download Rencana (PDF) */}
        <button
          type="button"
          disabled={!isFullyLocked || isGeneratingPdf}
          onClick={handleDownloadPDF}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold transition ${
            isFullyLocked && !isGeneratingPdf
              ? "bg-[#1F1F23] text-white shadow-sm hover:bg-zinc-700 cursor-pointer"
              : "border border-zinc-300 bg-zinc-100 text-zinc-600 cursor-not-allowed"
          }`}
        >
          <FileDown className="h-5 w-5" />
          {isGeneratingPdf
            ? "Menyiapkan PDF..."
            : "Simpan & Download Rencana (PDF)"}
        </button>
      </div>
    </div>
  );
}
