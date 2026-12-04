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

  const width = 560;
  const height = 280;
  const padLeft = 74;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 38;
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

  const xStep = years <= 6 ? 1 : years <= 14 ? 2 : years <= 25 ? 5 : 10;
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
    <div className="space-y-4 w-full max-w-full">
      {/* Interactive Year Readout Bar */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-3 sm:p-4 sm:grid-cols-4">
        <div className="min-w-0">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Titik Pantau
          </div>
          <div className="mt-1 text-[14px] sm:text-base font-bold text-[#1E293B] break-words">
            Thn {activeYear}{" "}
            <span className="font-medium text-[#475569]">
              {hoveredYear === null ? "(Akhir)" : "(Dipilih)"}
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] sm:text-base font-semibold text-[#0D7377]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0D7377]" />
            <span>Normal</span>
          </div>
          <div className="mt-1 text-[14px] sm:text-base font-bold tabular-nums text-[#0D7377] break-words">
            {formatIDR(activeNormal?.balance || 0)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] sm:text-base font-semibold text-[#C24B31]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E06D53]" />
            <span>Stress Test</span>
          </div>
          <div className="mt-1 text-[14px] sm:text-base font-bold tabular-nums text-[#C24B31] break-words">
            {formatIDR(activeStress?.balance || 0)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] sm:text-base font-semibold text-[#475569]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#475569]" />
            <span>Total Pokok</span>
          </div>
          <div className="mt-1 text-[14px] sm:text-base font-bold tabular-nums text-[#1E293B] break-words">
            {formatIDR(activeNormal?.totalPrincipal || 0)}
          </div>
        </div>
      </div>

      {/* Responsive SVG Chart */}
      <div className="relative w-full h-[240px] sm:h-[320px] overflow-hidden flex items-center justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full select-none"
          role="img"
          aria-label="Grafik perbandingan pertumbuhan dana Skenario Normal vs Stress Test"
          onMouseLeave={() => setHoveredYear(null)}
        >
          <defs>
            <linearGradient id="normalAreaAqua" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D7377" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.03" />
            </linearGradient>
          </defs>

          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#D5E5E5"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[#475569] text-[13px] font-semibold"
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
            stroke="#14B8A6"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            opacity="0.95"
          />
          {Math.abs(targetStressFV - targetNormalFV) > 1 && (
            <line
              x1={padLeft}
              y1={getY(targetStressFV)}
              x2={width - padRight}
              y2={getY(targetStressFV)}
              stroke="#E06D53"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              opacity="0.9"
            />
          )}

          <path d={normalAreaPath} fill="url(#normalAreaAqua)" />

          <path
            d={principalPath}
            fill="none"
            stroke="#475569"
            strokeWidth="2.2"
            strokeDasharray="5 4"
          />

          <path
            d={stressPath}
            fill="none"
            stroke="#E06D53"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <path
            d={normalPath}
            fill="none"
            stroke="#0D7377"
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
              stroke="#475569"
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
                      fill="#E06D53"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x}
                      cy={yNorm}
                      r="6"
                      fill="#0D7377"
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
              y={height - 10}
              textAnchor="middle"
              className="fill-[#475569] text-[13px] font-semibold"
            >
              T{yearTick}
            </text>
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14px] sm:text-base font-medium text-[#475569]">
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-5 rounded bg-[#0D7377]" />
          <span>Skenario Normal</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-1 w-5 rounded bg-[#E06D53]" />
          <span>Skenario Stress Test</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-[#475569]" />
          <span>Total Pokok Disetor</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 border-t-2 border-dashed border-[#14B8A6]" />
          <span>Target Inflasi</span>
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
    <div className="space-y-6 sm:space-y-8 w-full max-w-full">
      {/* Header & Top Status Bar */}
      <div className="flex flex-col gap-4 border-b border-[#D5E5E5] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#0D7377]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Langkah 5 dari 5 — Hasil Lengkap Rencana Investasi &amp; Ekspor PDF</span>
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1E293B] sm:text-3xl lg:text-4xl break-words">
            Rencana Investasi: {finalizedGoalData?.goalName || "Tujuan Anda"}
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Ringkasan menyeluruh dari Langkah 1 sampai 4 telah siap. Tekan{" "}
            <strong className="text-[#1E293B]">Finalisasi Rencana Akhir</strong>{" "}
            untuk mengunci seluruh laporan dan mengaktifkan unduhan PDF 5 halaman.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isFullyLocked ? (
            <span className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-2 text-[14px] sm:text-base font-bold text-[#0D7377]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>Rencana Akhir Terkunci</span>
            </span>
          ) : (
            <span className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#FAD2C8] bg-[#FFF5F2] px-4 py-2 text-[14px] sm:text-base font-bold text-[#C24B31]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E06D53]" />
              <span>Menunggu Finalisasi Akhir</span>
            </span>
          )}
          <button
            type="button"
            onClick={onResetAll}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-4 py-2.5 text-[14px] sm:text-base font-semibold text-[#475569] transition hover:border-[#FAD2C8] hover:bg-[#FFF5F2] hover:text-[#C24B31] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Reset Semua</span>
          </button>
        </div>
      </div>

      {/* Warning jika pengguna lompat ke Langkah 5 lewat Hamburger Menu sebelum mengunci Langkah 1-4 */}
      {!allPriorFinalized && (
        <div className="rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-4 sm:p-5 text-[15px] sm:text-base text-[#C24B31] space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E06D53]" />
            <div className="min-w-0">
              <div className="font-extrabold text-[#1E293B]">
                Beberapa langkah sebelumnya masih berstatus Draft (Belum Difinalisasi)
              </div>
              <p className="mt-1 leading-relaxed text-[#C24B31] break-words">
                Pratinjau di bawah menggunakan data draft sementara. Untuk mengunci
                rencana akhir dan mengunduh PDF resmi, silakan finalisasi langkah
                berikut terlebih dahulu:
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {unfinalizedSteps.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => onGoToStep?.(step.id)}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#FAD2C8] bg-white px-3.5 py-2 text-[14px] sm:text-base font-bold text-[#C24B31] transition hover:bg-[#FFEBE5] cursor-pointer"
              >
                Kunci {step.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {lastSavedText && isFullyLocked && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-3 text-[14px] sm:text-base text-[#475569]">
          <span className="flex items-start sm:items-center gap-2 font-medium text-[#0D7377]">
            <CheckCircle2 className="mt-0.5 sm:mt-0 h-5 w-5 shrink-0 text-[#14B8A6]" />
            <span className="break-words">
              Seluruh data rencana akhir telah difinalisasi &amp; tersimpan aman
              di browser (LocalStorage).
            </span>
          </span>
          <span className="font-bold text-[#1E293B]">{lastSavedText}</span>
        </div>
      )}

      {pdfRateLimitedMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#FAD2C8] bg-[#FFF5F2] px-4 py-3.5 text-[15px] sm:text-base font-semibold text-[#C24B31]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E06D53]" />
          <span className="break-words">{pdfRateLimitedMsg}</span>
        </div>
      )}

      {pdfFeedback && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-3.5 text-[15px] sm:text-base font-semibold text-[#0D7377]">
          <FileDown className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7377]" />
          <span className="break-words">{pdfFeedback}</span>
        </div>
      )}

      {/* 1. RINGKASAN LANGKAH 1 (TUJUAN) & LANGKAH 2 (PROFIL RISIKO) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {/* Identitas Tujuan (Langkah 1) */}
        <div className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-4 min-w-0">
          <div className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-[#1E293B]">
            <Target className="h-5 w-5 shrink-0 text-[#0D7377]" />
            <span>Identitas Tujuan Keuangan (Langkah 1)</span>
          </div>
          <div className="space-y-2.5 text-[15px] sm:text-base">
            <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
              <span className="text-[#475569]">Nama Tujuan</span>
              <span className="font-bold text-[#1E293B] break-words">
                {finalizedGoalData?.goalName}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
              <span className="text-[#475569]">Target Dana (Harga Kini)</span>
              <span className="font-bold tabular-nums text-[#1E293B] break-words">
                {formatIDR(safeTargetPV)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
              <span className="text-[#475569]">Modal Awal Tersedia</span>
              <span className="font-bold tabular-nums text-[#1E293B] break-words">
                {formatIDR(safeInitial)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
              <span className="text-[#475569]">Jangka Waktu &amp; Inflasi</span>
              <span className="font-bold tabular-nums text-[#1E293B]">
                {safeYears} Tahun · {formatPercent(safeInflation, 1)}/thn
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2">
              <span className="text-[#475569]">Jadwal Evaluasi Dipilih</span>
              <span className="font-bold text-[#0D7377] break-words">
                {evaluationSchedule.label}
              </span>
            </div>
          </div>
        </div>

        {/* Profil Risiko & Alokasi Aset (Langkah 2) */}
        <div className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-lg sm:text-xl font-extrabold text-[#1E293B]">
              <Shield className="h-5 w-5 shrink-0 text-[#0D7377]" />
              <span>Profil Risiko Investor (Langkah 2)</span>
            </div>
            <span className="rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#0D7377]">
              {riskSummary.profile.name} ({riskSummary.totalScore}/
              {riskSummary.maxScore})
            </span>
          </div>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            {riskSummary.profile.description}
          </p>
          <div className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-3.5 sm:p-4 space-y-3">
            <div className="text-[15px] sm:text-base font-bold text-[#1E293B]">
              Saran Alokasi Aset Ideal:
            </div>
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#D5E5E5]">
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
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[14px] sm:text-base">
              {riskSummary.profile.allocation.map((alloc) => (
                <span
                  key={alloc.label}
                  className="inline-flex items-center gap-2 font-semibold text-[#475569]"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: alloc.color }}
                  />
                  <span>
                    {alloc.label}:{" "}
                    <strong className="text-[#1E293B]">{alloc.percentage}%</strong>
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. KPI METRIK UTAMA (4 KARTU) */}
      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] break-words">
          Ringkasan Angka Rencana Investasi ({officialInstrument.shortName})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="h-full flex flex-col justify-between rounded-2xl border border-[#095255] bg-[#0D7377] p-4 sm:p-6 text-white shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 text-[13px] sm:text-base font-bold uppercase tracking-wider text-[#B8DFDF]">
                <span>Setoran Rutin / Bln</span>
                <PiggyBank className="h-5 w-5 shrink-0 text-[#B8DFDF]" />
              </div>
              <div className="mt-2.5 text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums tracking-tight break-words">
                {formatIDR(plan.monthlyContribution)}
              </div>
            </div>
            <p className="mt-3 text-[14px] sm:text-base leading-relaxed text-[#E6F4F4] break-words">
              {plan.isCoveredByInitial
                ? "Modal awal sudah mencukupi tanpa setoran tambahan."
                : `Selama ${plan.months} bulan (${safeYears} thn).`}
            </p>
          </div>

          <div className="h-full flex flex-col justify-between rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] min-w-0">
            <div>
              <div className="text-[13px] sm:text-base font-bold uppercase tracking-wider text-[#475569]">
                Target Dana (FV)
              </div>
              <div className="mt-2.5 text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums text-[#1E293B] break-words">
                {formatIDR(targetFV)}
              </div>
            </div>
            <p className="mt-3 text-[14px] sm:text-base leading-relaxed text-[#475569] break-words">
              Harga kini {formatIDR(safeTargetPV)} + inflasi{" "}
              {formatPercent(safeInflation, 1)}/thn.
            </p>
          </div>

          <div className="h-full flex flex-col justify-between rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] min-w-0">
            <div>
              <div className="text-[13px] sm:text-base font-bold uppercase tracking-wider text-[#475569]">
                Return Bersih &amp; Riil
              </div>
              <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5">
                <span className="text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums text-[#0D7377]">
                  {formatPercent(returnBreakdown.netReturnPct, 2)}
                </span>
                <span className="text-[14px] sm:text-base font-semibold text-[#475569]">
                  /thn
                </span>
              </div>
            </div>
            <p className="mt-3 text-[14px] sm:text-base leading-relaxed text-[#475569]">
              Return Riil:{" "}
              <span
                className={`font-bold tabular-nums ${
                  realReturnPct >= 0 ? "text-[#0D7377]" : "text-[#C24B31]"
                }`}
              >
                {realReturnPct >= 0 ? "+" : ""}
                {formatPercent(realReturnPct, 2)}/thn
              </span>
            </p>
          </div>

          <div className="h-full flex flex-col justify-between rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] min-w-0">
            <div>
              <div className="text-[13px] sm:text-base font-bold uppercase tracking-wider text-[#475569]">
                Estimasi Profit Bersih
              </div>
              <div className="mt-2.5 text-xl sm:text-2xl lg:text-3xl font-extrabold tabular-nums text-[#0D7377] break-words">
                {formatIDR(plan.estimatedNetProfit)}
              </div>
            </div>
            <p className="mt-3 text-[14px] sm:text-base leading-relaxed text-[#475569] break-words">
              Dari total pokok{" "}
              <span className="font-bold tabular-nums text-[#1E293B]">
                {formatIDR(plan.totalPrincipal)}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 3. DETAIL PRODUK TERPILIH (LANGKAH 4) */}
      <section className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-5 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5E5E5] pb-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#0D7377]">
              Produk Investasi Terpilih (Langkah 4)
            </span>
            <h3 className="mt-2 text-xl sm:text-2xl font-extrabold text-[#1E293B] break-words">
              {officialInstrument.name}
            </h3>
            {officialInstrument.exampleProducts && (
              <p className="mt-1 text-[15px] sm:text-base text-[#475569] break-words">
                Contoh produk: {officialInstrument.exampleProducts.join(" · ")}
              </p>
            )}
          </div>
          <span className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-2 text-[14px] sm:text-base font-bold text-[#1E293B]">
            Risiko: {officialInstrument.riskLevel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 text-[14px] sm:text-base">
          <div className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-3.5 sm:p-4 min-w-0">
            <div className="flex items-center gap-2 font-bold text-[#475569]">
              <Building2 className="h-4 w-4 shrink-0 text-[#0D7377]" />
              <span>Aplikasi / Platform Resmi</span>
            </div>
            <div className="mt-1.5 font-semibold text-[#1E293B] break-words">
              {officialInstrument.platforms.join(" · ")}
            </div>
          </div>
          <div className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-3.5 sm:p-4 min-w-0">
            <div className="flex items-center gap-2 font-bold text-[#475569]">
              <Wallet className="h-4 w-4 shrink-0 text-[#0D7377]" />
              <span>Minimal Modal Investasi</span>
            </div>
            <div className="mt-1.5 font-extrabold text-[#1E293B] break-words">
              {officialInstrument.minInvestment}
            </div>
          </div>
          <div className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-3.5 sm:p-4 min-w-0">
            <div className="flex items-center gap-2 font-bold text-[#475569]">
              <Lock className="h-4 w-4 shrink-0 text-[#0D7377]" />
              <span>Masa Pencairan (Likuiditas)</span>
            </div>
            <div className="mt-1.5 font-extrabold text-[#1E293B] break-words">
              {officialInstrument.liquidity}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          <div className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-4 text-[14px] sm:text-base space-y-2 min-w-0">
            <div className="font-bold text-[#1E293B]">
              Rincian Imbal Hasil, Pajak &amp; Biaya:
            </div>
            <div className="flex flex-wrap justify-between gap-1.5 py-1.5 border-b border-[#D5E5E5]">
              <span className="text-[#475569]">Return Kotor Tahunan</span>
              <span className="font-bold tabular-nums text-[#1E293B]">
                {formatPercent(returnBreakdown.grossReturnPct, 2)}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-1.5 py-1.5 border-b border-[#D5E5E5]">
              <span className="text-[#475569] break-words">
                Pajak ({officialInstrument.taxLabel})
              </span>
              <span className="font-bold tabular-nums text-[#C24B31]">
                -{formatPercent(returnBreakdown.taxDragPct, 2)}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-1.5 py-1.5 border-b border-[#D5E5E5]">
              <span className="text-[#475569] break-words">
                Estimasi Biaya ({officialInstrument.feeLabel})
              </span>
              <span className="font-bold tabular-nums text-[#C24B31]">
                -{formatPercent(returnBreakdown.feeRatePct, 2)}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-1.5 pt-1.5">
              <span className="font-bold text-[#1E293B]">Return Bersih Tahunan</span>
              <span className="font-extrabold tabular-nums text-[#0D7377]">
                {formatPercent(returnBreakdown.netReturnPct, 2)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 text-[14px] sm:text-base min-w-0">
            <div className="flex items-center gap-2 font-bold text-[#1E293B]">
              <FileText className="h-4 w-4 shrink-0 text-[#0D7377]" />
              <span>Syarat &amp; Ketentuan Penting Investasi</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[#475569]">
              {(officialInstrument.requirements || officialInstrument.rules).map(
                (rule, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14B8A6]" />
                    <span className="leading-relaxed break-words">{rule}</span>
                  </li>
                )
              )}
            </ul>
            <div className="mt-3 flex items-start gap-2 border-t border-[#B8DFDF] pt-3 text-[14px] sm:text-base text-[#475569]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7377]" />
              <span className="leading-relaxed break-words">
                {OJK_VERIFICATION_NOTE}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AREA ANALISIS 12-KOLOM: GRAFIK + STRESS TEST + CHECKLIST */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Kiri (7/12): Grafik + Komposisi Saldo + Tabel Proyeksi */}
        <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 min-w-0">
          <div className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-4 min-w-0">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-[13px] sm:text-base font-bold uppercase tracking-wider text-[#475569]">
                  <LineChart className="h-4 w-4 shrink-0 text-[#0D7377]" />
                  <span>Visualisasi Pertumbuhan Portofolio</span>
                </div>
                <h3 className="mt-1 text-lg sm:text-xl font-bold text-[#1E293B]">
                  Normal vs Stress Test (Tahun 0 – {safeYears})
                </h3>
              </div>
              <p className="text-[14px] sm:text-base text-[#475569]">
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
          <div className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 space-y-4 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-lg sm:text-xl font-bold text-[#1E293B]">
                Komposisi Proyeksi Saldo Akhir ({safeYears} Tahun)
              </h4>
              <span className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#1E293B] break-words">
                {formatIDR(plan.projectedFinalBalance)}
              </span>
            </div>

            <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#D5E5E5]">
              <div
                className="bg-[#0D7377] transition-all duration-300"
                style={{ width: `${principalSharePct}%` }}
                title={`Total Pokok Disetor: ${principalSharePct.toFixed(1)}%`}
              />
              <div
                className="bg-[#14B8A6] transition-all duration-300"
                style={{ width: `${profitSharePct}%` }}
                title={`Estimasi Keuntungan Bersih: ${profitSharePct.toFixed(1)}%`}
              />
            </div>

            <div className="text-[15px] sm:text-base">
              <div className="flex flex-wrap items-center justify-between gap-1.5 py-2.5 border-b border-[#D5E5E5]">
                <span className="text-[#475569]">Modal Awal Tersedia</span>
                <span className="font-bold tabular-nums text-[#1E293B] break-words">
                  {formatIDR(safeInitial)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 py-2.5 border-b border-[#D5E5E5]">
                <span className="text-[#475569]">
                  Akumulasi Setoran Rutin ({plan.months} bln)
                </span>
                <span className="font-bold tabular-nums text-[#1E293B] break-words">
                  {formatIDR(plan.totalMonthlyDeposits)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2.5">
                <span className="font-semibold text-[#0D7377]">
                  Estimasi Keuntungan Bersih ({profitSharePct.toFixed(1)}%)
                </span>
                <span className="font-extrabold tabular-nums text-[#0D7377] break-words">
                  {formatIDR(plan.estimatedNetProfit)}
                </span>
              </div>
            </div>
          </div>

          {/* Tabel Proyeksi Tahunan */}
          <div className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <h4 className="text-lg sm:text-xl font-bold text-[#1E293B]">
                Proyeksi Saldo per Tahun (Skenario Normal)
              </h4>
              {yearlyRows.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowFullTable((prev) => !prev)}
                  className="min-h-[44px] rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-2 text-[14px] sm:text-base font-bold text-[#0D7377] hover:bg-[#E6F4F4] cursor-pointer"
                >
                  {showFullTable
                    ? "Tampilkan Ringkas"
                    : `Lihat Semua ${yearlyRows.length} Tahun`}
                </button>
              )}
            </div>
            <div className="w-full overflow-x-auto rounded-xl border border-[#D5E5E5]">
              <table className="w-full min-w-full text-left text-[14px] sm:text-base">
                <thead>
                  <tr className="border-b border-[#D5E5E5] bg-[#F4F9F9] text-[#1E293B]">
                    <th className="px-2.5 sm:px-3 py-2.5 font-bold whitespace-nowrap">
                      Tahun
                    </th>
                    <th className="px-2.5 sm:px-3 py-2.5 font-bold text-right whitespace-nowrap">
                      Pokok
                    </th>
                    <th className="px-2.5 sm:px-3 py-2.5 font-bold text-right whitespace-nowrap">
                      Profit
                    </th>
                    <th className="px-2.5 sm:px-3 py-2.5 font-bold text-right whitespace-nowrap">
                      Saldo
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayedRows.map((row) => (
                    <tr
                      key={row.year}
                      className="border-b border-[#D5E5E5] last:border-b-0"
                    >
                      <td className="px-2.5 sm:px-3 py-2.5 font-bold text-[#1E293B] whitespace-nowrap">
                        Thn {row.year}
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5 text-right tabular-nums text-[#475569] whitespace-nowrap">
                        {formatIDRCompact(row.totalPrincipal)}
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5 text-right tabular-nums font-semibold text-[#0D7377] whitespace-nowrap">
                        {formatIDRCompact(row.totalProfit)}
                      </td>
                      <td className="px-2.5 sm:px-3 py-2.5 text-right tabular-nums font-extrabold text-[#1E293B] whitespace-nowrap">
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
        <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6 min-w-0">
          {/* Hasil Stress Test (Langkah 3 + 4) */}
          <div className="rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-4 sm:p-6 space-y-4 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg sm:text-xl font-bold text-[#C24B31]">
                <AlertTriangle className="h-5 w-5 shrink-0 text-[#E06D53]" />
                <span>Hasil Stress Test (Langkah 3)</span>
              </h3>
              <span className="rounded-full border border-[#FAD2C8] bg-white px-3 py-1 text-[13px] sm:text-base font-bold tabular-nums text-[#C24B31]">
                Return {formatPercent(stressResult.stressedNetReturnPct, 2)} ·
                Inflasi {formatPercent(stressResult.stressedInflationPct, 1)}
              </span>
            </div>

            <div className="rounded-xl border border-[#FAD2C8] bg-white p-3.5 sm:p-4 text-[14px] sm:text-base space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                <span className="text-[#475569]">Target Dana Stres</span>
                <span className="font-extrabold tabular-nums text-[#1E293B] break-words">
                  {formatIDR(stressResult.stressedTargetFV)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                <span className="text-[#475569]">Selisih Kenaikan Target</span>
                <span className="font-bold tabular-nums text-[#C24B31] break-words">
                  +{formatIDR(Math.max(0, stressResult.stressedTargetFV - targetFV))}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                <span className="text-[#475569]">Waktu Tercapai</span>
                <span className="font-extrabold text-[#1E293B]">
                  {stressResult.isUnreachableWithinCap
                    ? "> 100 tahun"
                    : formatDurationMonths(stressResult.reachedMonths)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2">
                <span className="text-[#475569]">Dampak Keterlambatan</span>
                <span
                  className={`font-bold ${
                    stressResult.isUnreachableWithinCap ||
                    stressResult.delayMonths > 0
                      ? "text-[#C24B31]"
                      : "text-[#0D7377]"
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

            <div className="rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 text-[14px] sm:text-base">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#0D7377]">
                  Saran Mitigasi Setoran:
                </span>
                <span className="text-base sm:text-lg font-extrabold tabular-nums text-[#1E293B] break-words">
                  {stressResult.extraMonthlyNeeded > 0
                    ? `+${formatIDR(stressResult.extraMonthlyNeeded)} / bln`
                    : "Sudah Aman"}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[#475569] break-words">
                {stressResult.extraMonthlyNeeded > 0 ? (
                  <>
                    Naikkan setoran rutin menjadi{" "}
                    <strong className="tabular-nums text-[#0D7377]">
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
          <div className="flex-1 rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#1E293B]">
                <CalendarCheck className="h-5 w-5 shrink-0 text-[#0D7377]" />
                <span>Checklist Evaluasi: {evaluationSchedule.label}</span>
              </h3>
              <span className="rounded-full border border-[#D5E5E5] bg-[#F4F9F9] px-3 py-1 text-[13px] sm:text-base font-bold text-[#475569]">
                {evaluationSchedule.intervalLabel}
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
              {evaluationSchedule.description}
            </p>
            <div className="space-y-2.5">
              {evaluationSchedule.checklist.map((item, idx) => {
                const checkKey = `${evaluationSchedule.id}_${idx}`;
                const isChecked = Boolean(checkedChecklist[checkKey]);
                return (
                  <label
                    key={checkKey}
                    className={`min-h-[44px] flex items-start gap-3 rounded-xl border p-3.5 text-[14px] sm:text-base transition cursor-pointer ${
                      isChecked
                        ? "border-[#B8DFDF] bg-[#E6F4F4]"
                        : "border-[#D5E5E5] bg-[#F4F9F9] hover:bg-[#E6F4F4]/60"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleChecklist(checkKey)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#0D7377] cursor-pointer"
                    />
                    <span
                      className={`leading-relaxed break-words ${
                        isChecked
                          ? "line-through text-[#475569]"
                          : "font-medium text-[#1E293B]"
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
      <div className="w-full flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-6 border-t border-[#D5E5E5]">
        {/* Kiri: Kembali ke Pilih Produk */}
        <button
          type="button"
          onClick={onBackToRecommendation}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali ke Pilih Produk</span>
        </button>

        {/* Tengah: Finalisasi Rencana Akhir + Status Badge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            disabled={!allPriorFinalized}
            onClick={onFinalizeStep5}
            className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold shadow-sm transition ${
              allPriorFinalized
                ? "bg-[#0D7377] text-white hover:bg-[#095255] focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30 cursor-pointer"
                : "border border-[#D5E5E5] bg-[#F4F9F9] text-[#475569] cursor-not-allowed"
            }`}
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span>Finalisasi Rencana Akhir</span>
          </button>
          <span
            className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[14px] sm:text-base font-bold ${
              isFullyLocked
                ? "border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377]"
                : "border-[#FAD2C8] bg-[#FFF5F2] text-[#C24B31]"
            }`}
          >
            {isFullyLocked ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                <span>Terkunci</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#E06D53]" />
                <span>Belum Terkunci</span>
              </>
            )}
          </span>
        </div>

        {/* Kanan: Simpan & Download Rencana (PDF) */}
        <button
          type="button"
          disabled={!isFullyLocked || isGeneratingPdf}
          onClick={handleDownloadPDF}
          className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold transition ${
            isFullyLocked && !isGeneratingPdf
              ? "bg-[#1E293B] text-white shadow-sm hover:bg-slate-800 cursor-pointer"
              : "border border-[#D5E5E5] bg-[#F4F9F9] text-[#475569] cursor-not-allowed"
          }`}
        >
          <FileDown className="h-5 w-5 shrink-0" />
          <span>
            {isGeneratingPdf
              ? "Menyiapkan PDF..."
              : "Simpan & Download Rencana (PDF)"}
          </span>
        </button>
      </div>
    </div>
  );
}
