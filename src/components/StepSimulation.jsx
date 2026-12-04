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
      <div className="flex flex-col gap-3 border-b border-stone-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#1B4332]">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#1B4332]" />
            <span>Langkah 3 dari 5 — Simulasi &amp; Parameter Stress Test</span>
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#18181B] sm:text-3xl lg:text-4xl break-words">
            Uji Ketahanan Rencana (Normal vs Skenario Pesimis)
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
            Atur skenario penurunan imbal hasil dan lonjakan inflasi sebelum
            memilih produk investasi, lalu tekan{" "}
            <strong className="text-[#18181B]">
              Finalisasi Parameter Simulasi
            </strong>
            .
          </p>
        </div>

        <div className="shrink-0">
          {isFinalized ? (
            <span className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2 text-[14px] sm:text-base font-bold text-[#1B4332]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />
              <span>Sudah Difinalisasi</span>
            </span>
          ) : (
            <span className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-amber-200 bg-[#FFFBEB] px-4 py-2 text-[14px] sm:text-base font-bold text-[#B45309]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Belum Difinalisasi</span>
            </span>
          )}
        </div>
      </div>

      {/* Ringkasan Input Terkunci dari Langkah 1 & 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 rounded-2xl border border-stone-200/80 bg-[#F6F7F5] p-4 sm:p-5">
        <div className="min-w-0">
          <div className="text-[14px] sm:text-base font-semibold text-zinc-700">
            Tujuan &amp; Jangka Waktu
          </div>
          <div className="mt-1 text-[15px] sm:text-base font-extrabold text-[#18181B] break-words">
            {finalizedGoalData?.goalName || "Tujuan Anda"} ({safeYears} thn)
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[14px] sm:text-base font-semibold text-zinc-700">
            Target FV Normal (Inflasi {formatPercent(safeInflation, 1)})
          </div>
          <div className="mt-1 text-[15px] sm:text-base font-extrabold tabular-nums text-[#1B4332] break-words">
            {formatIDR(normalTargetFV)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[14px] sm:text-base font-semibold text-zinc-700">
            Profil Risiko (Langkah 2)
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 text-[15px] sm:text-base font-extrabold text-[#18181B]">
            <Shield className="h-4 w-4 shrink-0 text-[#1B4332]" />
            <span>{riskSummary.profile.name}</span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[14px] sm:text-base font-semibold text-zinc-700">
            Return Acuan Profil
          </div>
          <div className="mt-1 text-[15px] sm:text-base font-extrabold tabular-nums text-[#18181B]">
            {formatPercent(benchmarkNetReturnPct, 1)} bersih / thn
          </div>
        </div>
      </div>

      {/* Panel 2 Kolom: Kiri Kontrol Slider Stress Test, Kanan Hasil Simulasi Terkunci */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        {/* Kiri: Kontrol Pengaturan Stress Test (Draft) */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-[#FFFBEB]/85 p-4 sm:p-6 space-y-4 sm:space-y-5 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#B45309]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Pengaturan Parameter Uji (Draft)</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onDraftChange({
                    returnDeltaPct: -2,
                    inflationDeltaPct: 1.5,
                  })
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-[14px] sm:text-base font-semibold text-[#B45309] transition hover:bg-amber-100/60 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>Reset Default</span>
              </button>
            </div>

            {/* Preset Skenario Cepat */}
            <div className="space-y-2">
              <div className="text-[15px] sm:text-base font-bold text-[#18181B]">
                Pilih Preset Skenario Cepat:
              </div>
              <div className="flex flex-wrap gap-2.5">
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
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-[14px] sm:text-base font-semibold transition cursor-pointer ${
                        isActive
                          ? "border-[#1B4332] bg-[#1B4332] text-white"
                          : "border-amber-200 bg-white text-zinc-700 hover:bg-[#F6F7F5]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slider 1: Penurunan Return */}
            <div className="space-y-2.5 rounded-xl border border-amber-200 bg-white p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[15px] sm:text-base">
                <span className="flex items-center gap-2 font-bold text-[#18181B]">
                  <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#B45309]" />
                  <span>Penurunan Return Bersih</span>
                </span>
                <span className="rounded-md border border-amber-200 bg-[#FFFBEB] px-3 py-1 font-extrabold tabular-nums text-[#B45309]">
                  {formatPercent(draftReturnDelta, 1)}
                </span>
              </div>
              <div className="min-h-[44px] flex items-center">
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
                  className="h-2.5 w-full cursor-pointer accent-[#B45309]"
                />
              </div>
              <div className="flex justify-between text-[13px] sm:text-base text-zinc-700">
                <span>-6,0% (Pesimis)</span>
                <span>-2,0%</span>
                <span>0% (Normal)</span>
              </div>
            </div>

            {/* Slider 2: Kenaikan Inflasi */}
            <div className="space-y-2.5 rounded-xl border border-amber-200 bg-white p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[15px] sm:text-base">
                <span className="flex items-center gap-2 font-bold text-[#18181B]">
                  <TrendingUp className="h-4 w-4 shrink-0 text-[#1B4332]" />
                  <span>Kenaikan Inflasi Tahunan</span>
                </span>
                <span className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-extrabold tabular-nums text-[#1B4332]">
                  +{formatPercent(draftInflationDelta, 1)}
                </span>
              </div>
              <div className="min-h-[44px] flex items-center">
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
                  className="h-2.5 w-full cursor-pointer accent-[#1B4332]"
                />
              </div>
              <div className="flex justify-between text-[13px] sm:text-base text-zinc-700">
                <span>+0% (Normal)</span>
                <span>+1,5%</span>
                <span>+5,0% (Tinggi)</span>
              </div>
            </div>

            {/* Ringkasan Asumsi Draft */}
            <div className="rounded-xl border border-amber-200 bg-white p-3.5 sm:p-4 text-[15px] sm:text-base">
              <div className="font-bold text-[#18181B]">
                Pratinjau Parameter Asumsi (Draft):
              </div>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[15px] sm:text-base text-zinc-700">
                <div>
                  Return Stres:{" "}
                  <strong className="tabular-nums text-[#B45309]">
                    {formatPercent(
                      Math.max(-20, benchmarkNetReturnPct + draftReturnDelta),
                      1
                    )}
                    /thn
                  </strong>
                </div>
                <div>
                  Inflasi Stres:{" "}
                  <strong className="tabular-nums text-[#1B4332]">
                    {formatPercent(safeInflation + draftInflationDelta, 1)}/thn
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Kanan: Hasil Resmi Simulasi Normal vs Stress Test (Setelah Finalisasi) */}
        {isFinalized && finalizedStressConfig ? (
          <div className="flex flex-col justify-between rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 sm:p-6 text-[#18181B] space-y-5 shadow-xs min-w-0">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-[14px] sm:text-base font-bold uppercase tracking-wider text-[#1B4332]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />
                  <span>Simulasi Terkunci (Acuan {riskSummary.profile.name})</span>
                </div>
                <span className="rounded-full border border-[#A7F3D0] bg-white px-3 py-1 text-[13px] sm:text-base font-bold tabular-nums text-[#1B4332]">
                  {formatPercent(officialStressResult.stressedNetReturnPct, 1)}{" "}
                  · Inflasi{" "}
                  {formatPercent(officialStressResult.stressedInflationPct, 1)}
                </span>
              </div>

              <div className="rounded-xl border border-stone-200/80 bg-white p-3.5 sm:p-4 space-y-3 text-[15px] sm:text-base">
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-stone-200/80 pb-2.5">
                  <span className="text-zinc-700">Target Normal (FV)</span>
                  <span className="font-bold tabular-nums text-[#18181B] break-words">
                    {formatIDR(normalTargetFV)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-stone-200/80 pb-2.5">
                  <span className="text-zinc-700">Target Stress Test</span>
                  <span className="text-base sm:text-lg font-extrabold tabular-nums text-[#B45309] break-words">
                    {formatIDR(officialStressResult.stressedTargetFV)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-stone-200/80 pb-2.5">
                  <span className="text-zinc-700">
                    Setoran Acuan Normal / Bln
                  </span>
                  <span className="font-bold tabular-nums text-[#18181B] break-words">
                    {formatIDR(benchmarkPlan.monthlyContribution)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-stone-200/80 pb-2.5">
                  <span className="flex items-center gap-1.5 text-zinc-700">
                    <Clock className="h-4 w-4 shrink-0 text-[#1B4332]" />
                    <span>Waktu Tercapai Saat Stres</span>
                  </span>
                  <span className="font-extrabold text-[#18181B]">
                    {officialStressResult.isUnreachableWithinCap
                      ? "> 100 tahun"
                      : formatDurationMonths(officialStressResult.reachedMonths)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-zinc-700">Dampak Keterlambatan</span>
                  <span
                    className={`font-bold ${
                      officialStressResult.isUnreachableWithinCap ||
                      officialStressResult.delayMonths > 0
                        ? "text-[#B45309]"
                        : "text-[#1B4332]"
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

            <div className="rounded-xl border border-[#143326] bg-[#1B4332] p-4 text-[15px] sm:text-base text-white">
              <div className="font-bold text-white break-words">
                {officialStressResult.extraMonthlyNeeded > 0
                  ? `Buffer Keamanan Acuan: +${formatIDR(
                      officialStressResult.extraMonthlyNeeded
                    )} / bulan`
                  : "Modal Awal & Setoran Acuan Cukup Tangguh"}
              </div>
              <p className="mt-1.5 text-[14px] sm:text-base leading-relaxed text-[#ECFDF5] break-words">
                Parameter ini telah terkunci dan akan diterapkan secara presisi
                pada produk investasi pilihan Anda di Langkah 4.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 sm:p-8 text-center">
            <Sparkles className="h-10 w-10 text-[#1B4332]" />
            <h3 className="mt-3 text-lg sm:text-xl font-bold text-[#18181B]">
              Parameter Simulasi Belum Difinalisasi
            </h3>
            <p className="mt-2 max-w-md text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
              Geser slider atau pilih preset skenario, lalu tekan{" "}
              <strong className="text-[#18181B]">
                &ldquo;Finalisasi Parameter Simulasi&rdquo;
              </strong>{" "}
              untuk mengunci asumsi Stress Test sebelum memilih produk di Langkah 4.
            </p>
          </div>
        )}
      </div>

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan) */}
      <div className="w-full flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-6 border-t border-stone-200/80">
        {/* Kiri: Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-zinc-700 transition hover:bg-[#F6F7F5] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali</span>
        </button>

        {/* Tengah: Finalisasi Parameter Simulasi + Badge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="submit"
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#143326] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span>Finalisasi Parameter Simulasi</span>
          </button>
          <span
            className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[14px] sm:text-base font-bold ${
              isFinalized
                ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#1B4332]"
                : "border-amber-200 bg-[#FFFBEB] text-[#B45309]"
            }`}
          >
            {isFinalized ? (
              <>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />
                <span>Terkunci</span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Belum Terkunci</span>
              </>
            )}
          </span>
        </div>

        {/* Kanan: Lanjut */}
        <button
          type="button"
          disabled={!isFinalized}
          onClick={onNext}
          className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold transition ${
            isFinalized
              ? "bg-[#18181B] text-white shadow-sm hover:bg-zinc-800 cursor-pointer"
              : "border border-stone-300 bg-stone-100 text-zinc-600 cursor-not-allowed"
          }`}
        >
          <span>Lanjut ke Langkah Berikutnya</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </form>
  );
}
