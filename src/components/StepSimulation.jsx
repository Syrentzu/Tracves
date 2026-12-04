"use client";

import { useMemo } from "react";
import {
  SlidersHorizontal,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Lock,
  Clock,
  Shield,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { calculateRiskProfile } from "@/utils/riskScoring";
import {
  calculateFutureValueInflation,
  calculateInvestmentPlan,
  simulateStressTest,
  formatIDR,
  formatPercent,
  formatDurationMonths,
  toSafeNumber,
} from "@/utils/investmentMath";

const STRESS_PRESETS = [
  {
    id: "ringan",
    label: "Ringan (-1% / +0,5%)",
    returnDeltaPct: -1,
    inflationDeltaPct: 0.5,
  },
  {
    id: "standar",
    label: "Standar (-2% / +1,5%)",
    returnDeltaPct: -2,
    inflationDeltaPct: 1.5,
  },
  {
    id: "krisis",
    label: "Krisis Pasar (-4% / +3%)",
    returnDeltaPct: -4,
    inflationDeltaPct: 3,
  },
];

export default function StepSimulation({
  finalizedGoalData,
  finalizedQuizAnswers,
  draftStressConfig,
  finalizedStressConfig,
  isFinalized,
  onDraftChange,
  onFinalize,
  onBack,
  onNext,
}) {
  const riskSummary = useMemo(
    () => calculateRiskProfile(finalizedQuizAnswers || {}),
    [finalizedQuizAnswers]
  );

  const safeTargetPV = toSafeNumber(finalizedGoalData?.targetAmount, 0, 0);
  const safeInitial = toSafeNumber(finalizedGoalData?.initialCapital, 0, 0);
  const safeYears = Math.round(toSafeNumber(finalizedGoalData?.years, 5, 1, 40));
  const safeInflation = toSafeNumber(finalizedGoalData?.inflationRate, 4, 0, 30);

  const benchmarkNetReturnPct = toSafeNumber(
    riskSummary.profile.benchmarkNetReturnPct,
    7.5,
    0,
    30
  );

  const draftReturnDelta = toSafeNumber(
    draftStressConfig?.returnDeltaPct,
    -2,
    -10,
    0
  );
  const draftInflationDelta = toSafeNumber(
    draftStressConfig?.inflationDeltaPct,
    1.5,
    0,
    10
  );

  // Kalkulasi resmi HANYA dihitung dari finalizedStressConfig setelah finalisasi langkah 3
  const officialStress = finalizedStressConfig || draftStressConfig;
  const officialReturnDelta = toSafeNumber(
    officialStress?.returnDeltaPct,
    -2,
    -10,
    0
  );
  const officialInflationDelta = toSafeNumber(
    officialStress?.inflationDeltaPct,
    1.5,
    0,
    10
  );

  const normalTargetFV = useMemo(
    () => calculateFutureValueInflation(safeTargetPV, safeInflation, safeYears),
    [safeTargetPV, safeInflation, safeYears]
  );

  const benchmarkPlan = useMemo(
    () =>
      calculateInvestmentPlan({
        targetFV: normalTargetFV,
        initialCapital: safeInitial,
        annualNetReturnPct: benchmarkNetReturnPct,
        years: safeYears,
      }),
    [normalTargetFV, safeInitial, benchmarkNetReturnPct, safeYears]
  );

  const officialStressResult = useMemo(
    () =>
      simulateStressTest({
        presentValue: safeTargetPV,
        initialCapital: safeInitial,
        baseInflationPct: safeInflation,
        baseNetReturnPct: benchmarkNetReturnPct,
        years: safeYears,
        normalMonthlyContribution: benchmarkPlan.monthlyContribution,
        returnDeltaPct: officialReturnDelta,
        inflationDeltaPct: officialInflationDelta,
      }),
    [
      safeTargetPV,
      safeInitial,
      safeInflation,
      benchmarkNetReturnPct,
      safeYears,
      benchmarkPlan.monthlyContribution,
      officialReturnDelta,
      officialInflationDelta,
    ]
  );

  const handleFinalizeSubmit = (e) => {
    e.preventDefault();
    onFinalize({
      returnDeltaPct: draftReturnDelta,
      inflationDeltaPct: draftInflationDelta,
    });
  };

  return (
    <form onSubmit={handleFinalizeSubmit} className="space-y-6" noValidate>
      {/* Header Section */}
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1.5 text-base font-semibold text-[#1F5E4B]">
            <SlidersHorizontal className="h-4 w-4 text-[#335C67]" />
            Langkah 3 dari 5 — Simulasi &amp; Parameter Stress Test
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1F1F23] sm:text-3xl">
            Uji Ketahanan Rencana (Normal vs Skenario Pesimis)
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-zinc-700">
            Atur skenario penurunan imbal hasil dan lonjakan inflasi sebelum
            memilih produk investasi, lalu tekan{" "}
            <strong className="text-[#1F1F23]">
              Finalisasi Parameter Simulasi
            </strong>
            .
          </p>
        </div>

        <div className="shrink-0">
          {isFinalized ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-2 text-base font-bold text-[#1F5E4B]">
              <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
              Sudah Difinalisasi
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-base font-bold text-[#92400E]">
              <AlertTriangle className="h-4 w-4" />
              Belum Difinalisasi
            </span>
          )}
        </div>
      </div>

      {/* Ringkasan Input Terkunci dari Langkah 1 & 2 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 rounded-2xl border border-zinc-200 bg-gray-50 p-4 sm:p-5">
        <div>
          <div className="text-base font-semibold text-zinc-700">
            Tujuan &amp; Jangka Waktu
          </div>
          <div className="mt-1 text-base font-extrabold text-[#1F1F23]">
            {finalizedGoalData?.goalName || "Tujuan Anda"} ({safeYears} thn)
          </div>
        </div>
        <div>
          <div className="text-base font-semibold text-zinc-700">
            Target FV Normal (Inflasi {formatPercent(safeInflation, 1)})
          </div>
          <div className="mt-1 text-base font-extrabold tabular-nums text-[#335C67]">
            {formatIDR(normalTargetFV)}
          </div>
        </div>
        <div>
          <div className="text-base font-semibold text-zinc-700">
            Profil Risiko (Langkah 2)
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 text-base font-extrabold text-[#1F1F23]">
            <Shield className="h-4 w-4 text-[#257A61]" />
            {riskSummary.profile.name}
          </div>
        </div>
        <div>
          <div className="text-base font-semibold text-zinc-700">
            Return Acuan Profil
          </div>
          <div className="mt-1 text-base font-extrabold tabular-nums text-[#1F1F23]">
            {formatPercent(benchmarkNetReturnPct, 1)} bersih / thn
          </div>
        </div>
      </div>

      {/* Panel 2 Kolom: Kiri Kontrol Slider Stress Test, Kanan Hasil Simulasi Terkunci */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Kiri: Kontrol Pengaturan Stress Test (Draft) */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-amber-50/75 p-5 sm:p-6 space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3.5 py-1 text-base font-bold text-[#92400E]">
                <AlertTriangle className="h-4 w-4" />
                Pengaturan Parameter Uji (Draft)
              </span>
              <button
                type="button"
                onClick={() =>
                  onDraftChange({
                    returnDeltaPct: -2,
                    inflationDeltaPct: 1.5,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-base font-semibold text-[#92400E] transition hover:bg-amber-100/60 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Default
              </button>
            </div>

            {/* Preset Skenario Cepat */}
            <div className="space-y-2">
              <div className="text-base font-bold text-[#1F1F23]">
                Pilih Preset Skenario Cepat:
              </div>
              <div className="flex flex-wrap gap-2">
                {STRESS_PRESETS.map((preset) => {
                  const isActive =
                    draftReturnDelta === preset.returnDeltaPct &&
                    draftInflationDelta === preset.inflationDeltaPct;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onDraftChange({
                          returnDeltaPct: preset.returnDeltaPct,
                          inflationDeltaPct: preset.inflationDeltaPct,
                        })
                      }
                      className={`rounded-xl border px-3.5 py-2 text-base font-semibold transition cursor-pointer ${
                        isActive
                          ? "border-[#335C67] bg-[#335C67] text-white"
                          : "border-amber-200 bg-white text-zinc-700 hover:bg-gray-50"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slider 1: Penurunan Return */}
            <div className="space-y-2.5 rounded-xl border border-amber-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                <span className="flex items-center gap-2 font-bold text-[#1F1F23]">
                  <SlidersHorizontal className="h-4 w-4 text-[#92400E]" />
                  Penurunan Return Bersih
                </span>
                <span className="rounded-md border border-amber-200 bg-amber-50 px-3 py-1 font-extrabold tabular-nums text-[#92400E]">
                  {formatPercent(draftReturnDelta, 1)}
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
                  onDraftChange({
                    ...draftStressConfig,
                    returnDeltaPct: Number(e.target.value),
                  })
                }
                className="h-2.5 w-full cursor-pointer accent-[#92400E]"
              />
              <div className="flex justify-between text-base text-zinc-700">
                <span>-6,0% (Pesimis)</span>
                <span>-2,0%</span>
                <span>0% (Normal)</span>
              </div>
            </div>

            {/* Slider 2: Kenaikan Inflasi */}
            <div className="space-y-2.5 rounded-xl border border-amber-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-base">
                <span className="flex items-center gap-2 font-bold text-[#1F1F23]">
                  <TrendingUp className="h-4 w-4 text-[#335C67]" />
                  Kenaikan Inflasi Tahunan
                </span>
                <span className="rounded-md border border-[#CCFBF1] bg-[#F0FDF9] px-3 py-1 font-extrabold tabular-nums text-[#1F5E4B]">
                  +{formatPercent(draftInflationDelta, 1)}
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
                  onDraftChange({
                    ...draftStressConfig,
                    inflationDeltaPct: Number(e.target.value),
                  })
                }
                className="h-2.5 w-full cursor-pointer accent-[#335C67]"
              />
              <div className="flex justify-between text-base text-zinc-700">
                <span>+0% (Normal)</span>
                <span>+1,5%</span>
                <span>+5,0% (Tinggi)</span>
              </div>
            </div>

            {/* Ringkasan Asumsi Draft */}
            <div className="rounded-xl border border-amber-200 bg-white p-4 text-base">
              <div className="font-bold text-[#1F1F23]">
                Pratinjau Parameter Asumsi (Draft):
              </div>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-base text-zinc-700">
                <div>
                  Return Stres:{" "}
                  <strong className="tabular-nums text-[#92400E]">
                    {formatPercent(
                      Math.max(-20, benchmarkNetReturnPct + draftReturnDelta),
                      1
                    )}
                    /thn
                  </strong>
                </div>
                <div>
                  Inflasi Stres:{" "}
                  <strong className="tabular-nums text-[#335C67]">
                    {formatPercent(safeInflation + draftInflationDelta, 1)}/thn
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Kanan: Hasil Resmi Simulasi Normal vs Stress Test (Setelah Finalisasi) */}
        {isFinalized && finalizedStressConfig ? (
          <div className="flex flex-col justify-between rounded-2xl border border-[#A7F3D0] bg-[#F0FDF9] p-5 sm:p-6 text-[#1F1F23] space-y-5 shadow-xs">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[#1F5E4B]">
                  <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
                  Simulasi Terkunci (Acuan {riskSummary.profile.name})
                </div>
                <span className="rounded-full border border-[#CCFBF1] bg-white px-3 py-1 text-base font-bold tabular-nums text-[#335C67]">
                  {formatPercent(officialStressResult.stressedNetReturnPct, 1)}{" "}
                  · Inflasi{" "}
                  {formatPercent(officialStressResult.stressedInflationPct, 1)}
                </span>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3 text-base">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2.5">
                  <span className="text-zinc-700">Target Normal (FV)</span>
                  <span className="font-bold tabular-nums text-[#1F1F23]">
                    {formatIDR(normalTargetFV)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2.5">
                  <span className="text-zinc-700">Target Stress Test</span>
                  <span className="text-lg font-extrabold tabular-nums text-[#92400E]">
                    {formatIDR(officialStressResult.stressedTargetFV)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2.5">
                  <span className="text-zinc-700">
                    Setoran Acuan Normal / Bln
                  </span>
                  <span className="font-bold tabular-nums text-[#1F1F23]">
                    {formatIDR(benchmarkPlan.monthlyContribution)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-2.5">
                  <span className="flex items-center gap-1.5 text-zinc-700">
                    <Clock className="h-4 w-4 text-[#335C67]" />
                    Waktu Tercapai Saat Stres
                  </span>
                  <span className="font-extrabold text-[#1F1F23]">
                    {officialStressResult.isUnreachableWithinCap
                      ? "> 100 tahun"
                      : formatDurationMonths(officialStressResult.reachedMonths)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-700">Dampak Keterlambatan</span>
                  <span
                    className={`font-bold ${
                      officialStressResult.isUnreachableWithinCap ||
                      officialStressResult.delayMonths > 0
                        ? "text-[#92400E]"
                        : "text-[#1F5E4B]"
                    }`}
                  >
                    {officialStressResult.isUnreachableWithinCap
                      ? "Butuh penyesuaian setoran"
                      : officialStressResult.delayMonths > 0
                      ? `Terlambat ${formatDurationMonths(
                          officialStressResult.delayMonths
                        )}`
                      : "Tetap tepat waktu"}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#274750] bg-[#335C67] p-4 text-base text-white">
              <div className="font-bold text-white">
                {officialStressResult.extraMonthlyNeeded > 0
                  ? `Buffer Keamanan Acuan: +${formatIDR(
                      officialStressResult.extraMonthlyNeeded
                    )} / bulan`
                  : "Modal Awal & Setoran Acuan Cukup Tangguh"}
              </div>
              <p className="mt-1.5 text-base leading-relaxed text-[#F0FDF9]">
                Parameter ini telah terkunci dan akan diterapkan secara presisi
                pada produk investasi pilihan Anda di Langkah 4.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#CCFBF1] bg-[#F0FDF9] p-6 sm:p-8 text-center">
            <Sparkles className="h-10 w-10 text-[#335C67]" />
            <h3 className="mt-3 text-xl font-bold text-[#1F1F23]">
              Parameter Simulasi Belum Difinalisasi
            </h3>
            <p className="mt-2 max-w-md text-base leading-relaxed text-zinc-700">
              Geser slider atau pilih preset skenario di sebelah kiri, lalu
              tekan{" "}
              <strong className="text-[#1F1F23]">
                &ldquo;Finalisasi Parameter Simulasi&rdquo;
              </strong>{" "}
              di bagian tengah bawah untuk mengunci asumsi Stress Test sebelum
              memilih produk di Langkah 4.
            </p>
          </div>
        )}
      </div>

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan) */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t border-zinc-200">
        {/* Kiri: Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3.5 text-base font-semibold text-zinc-700 transition hover:bg-gray-100 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>

        {/* Tengah: Finalisasi Parameter Simulasi + Badge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            Finalisasi Parameter Simulasi
          </button>
          <span
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-base font-bold ${
              isFinalized
                ? "border-[#A7F3D0] bg-[#F0FDF9] text-[#1F5E4B]"
                : "border-amber-200 bg-amber-50 text-[#92400E]"
            }`}
          >
            {isFinalized ? (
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

        {/* Kanan: Lanjut */}
        <button
          type="button"
          disabled={!isFinalized}
          onClick={onNext}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold transition ${
            isFinalized
              ? "bg-[#1F1F23] text-white shadow-sm hover:bg-zinc-700 cursor-pointer"
              : "border border-zinc-300 bg-zinc-100 text-zinc-600 cursor-not-allowed"
          }`}
        >
          Lanjut ke Langkah Berikutnya
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
