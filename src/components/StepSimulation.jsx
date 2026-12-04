"use client";

import { useState } from "react";
import {
  Sliders,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Lock,
  TrendingUp,
  ShieldAlert,
  PauseCircle,
  Zap,
  Info,
} from "lucide-react";
import {
  formatIDR,
  formatPercent,
  formatDurationMonths,
  toSafeNumber,
} from "@/utils/investmentMath";

export default function StepSimulation({
  liveSyncedState,
  draftStressConfig,
  finalizedStressConfig,
  isFinalized,
  onDraftChange,
  onFinalize,
  onBack,
  onNext,
}) {
  const { stressResult, riskSummary, plan, targetFV, activeInstrument } =
    liveSyncedState;

  const draftReturnDelta = toSafeNumber(draftStressConfig.returnDeltaPct, -2);
  const draftInflationDelta = toSafeNumber(draftStressConfig.inflationDeltaPct, 1.5);
  const draftCrashPct = toSafeNumber(draftStressConfig.marketCrashPct, 0);
  const draftCrashTiming = draftStressConfig.crashTiming || "year2";
  const draftPauseMonths = toSafeNumber(draftStressConfig.pauseMonths, 0);

  const finalizedStress = finalizedStressConfig
    ? finalizedStressConfig
    : draftStressConfig;

  const handleFieldChange = (field, value) => {
    onDraftChange({
      ...draftStressConfig,
      [field]: value,
    });
  };

  const handleFinalizeClick = (e) => {
    e.preventDefault();
    onFinalize({
      returnDeltaPct: draftReturnDelta,
      inflationDeltaPct: draftInflationDelta,
      marketCrashPct: draftCrashPct,
      crashTiming: draftCrashTiming,
      pauseMonths: draftPauseMonths,
    });
  };

  return (
    <form onSubmit={handleFinalizeClick} className="space-y-6" noValidate>
      {/* Header Section + Status Badge */}
      <div className="flex flex-col gap-4 border-b border-[#D5E5E5] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#0D7377]">
            <Sliders className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Langkah 3 dari 5 — Simulasi &amp; Stress Test</span>
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1E293B] sm:text-3xl lg:text-4xl break-words">
            Simulasi Multi-Skenario &amp; Ketahanan Stres
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Uji ketahanan portofolio Anda terhadap penurunan imbal hasil, lonjakan
            inflasi, guncangan pasar, dan jeda setoran bulanan. Tekan{" "}
            <strong className="text-[#1E293B]">Finalisasi Skenario Stress Test</strong>{" "}
            untuk mengunci parameter.
          </p>
        </div>

        <div className="shrink-0">
          {isFinalized ? (
            <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-2 text-[14px] sm:text-base font-bold text-[#0D7377]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>Sudah Difinalisasi</span>
            </span>
          ) : (
            <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#FAD2C8] bg-[#FFF5F2] px-4 py-2 text-[14px] sm:text-base font-bold text-[#C24B31]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E06D53]" />
              <span>Belum Difinalisasi</span>
            </span>
          )}
        </div>
      </div>

      {/* Live Sync Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 sm:p-5 text-[#1E293B]">
        <div className="min-w-0">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Profil &amp; Instrumen Aktif
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold text-[#0D7377] truncate">
            {riskSummary.profile.name} · {activeInstrument.shortName}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Target Dana (FV / Inflasi)
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold tabular-nums text-[#1E293B] truncate">
            {formatIDR(targetFV)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[13px] sm:text-base font-semibold text-[#475569]">
            Setoran Rutin Awal (Tahun 1)
          </div>
          <div className="mt-1 text-base sm:text-lg font-extrabold tabular-nums text-[#0D7377] truncate">
            {formatIDR(plan.monthlyContribution)} / bln
          </div>
        </div>
      </div>

      {/* 3 Skenario Utama Comparison Cards */}
      <div className="space-y-3">
        <h3 className="text-lg sm:text-xl font-bold text-[#1E293B]">
          Perbandingan 3 Skenario Ekonomi
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Skenario Optimis */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#B8DFDF] bg-white p-5 shadow-xs">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6F4F4] px-3 py-1 text-[13px] sm:text-base font-bold text-[#0D7377]">
                <TrendingUp className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                <span>Skenario Optimis</span>
              </div>
              <div className="mt-3 text-xs sm:text-sm text-[#475569]">
                Return +2% di atas baseline ({stressResult.optimisticNetReturnPct.toFixed(1)}%/thn), tanpa guncangan.
              </div>
            </div>
            <div className="mt-4 border-t border-[#D5E5E5] pt-3">
              <div className="text-[13px] sm:text-base text-[#475569]">Estimasi Saldo Akhir</div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#0D7377] mt-0.5 break-words">
                {formatIDR(stressResult.optimisticFinalBalance)}
              </div>
            </div>
          </div>

          {/* Skenario Normal (Baseline) */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#0D7377] bg-[#E6F4F4]/70 p-5 shadow-sm ring-2 ring-[#B8DFDF]">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D7377] px-3 py-1 text-[13px] sm:text-base font-bold text-white">
                <Zap className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                <span>Skenario Normal (Baseline)</span>
              </div>
              <div className="mt-3 text-xs sm:text-sm text-[#475569]">
                Sesuai asumsi awal rencana &amp; instrumen terpilih.
              </div>
            </div>
            <div className="mt-4 border-t border-[#B8DFDF] pt-3">
              <div className="text-[13px] sm:text-base text-[#475569]">Estimasi Saldo Akhir</div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#1E293B] mt-0.5 break-words">
                {formatIDR(plan.projectedFinalBalance)}
              </div>
            </div>
          </div>

          {/* Skenario Pesimis (Stress Test) */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-5 shadow-xs">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF5F2] border border-[#FAD2C8] px-3 py-1 text-[13px] sm:text-base font-bold text-[#C24B31]">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#E06D53]" />
                <span>Skenario Pesimis (Stres)</span>
              </div>
              <div className="mt-3 text-xs sm:text-sm text-[#475569]">
                Return tertekan ({stressResult.stressedNetReturnPct.toFixed(1)}%), inflasi {stressResult.stressedInflationPct.toFixed(1)}% + guncangan.
              </div>
            </div>
            <div className="mt-4 border-t border-[#FAD2C8] pt-3">
              <div className="text-[13px] sm:text-base text-[#475569]">Saldo Akhir / Defisit</div>
              <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-[#C24B31] mt-0.5 break-words">
                {formatIDR(stressResult.balanceAtTargetYear)}
              </div>
              {stressResult.shortfallAtTargetYear > 0 && (
                <div className="mt-1 text-[13px] font-bold text-[#C24B31]">
                  Defisit: {formatIDR(stressResult.shortfallAtTargetYear)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Stress Test Sliders & Shock Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kolom Kiri: Sliders Return & Inflasi */}
        <div className="space-y-5 rounded-2xl border border-[#D5E5E5] bg-[#F4F9F9] p-5">
          <h3 className="text-lg font-bold text-[#1E293B]">
            Pengaturan Parameter Stres Lanjutan
          </h3>

          {/* Slider Return Delta */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[15px] font-bold text-[#1E293B]">
              <span>Penurunan Return Tahunan</span>
              <span className="rounded-md bg-[#FFF5F2] border border-[#FAD2C8] px-2.5 py-0.5 text-sm font-extrabold text-[#C24B31]">
                {draftReturnDelta}%
              </span>
            </div>
            <input
              type="range"
              min={-10}
              max={0}
              step={1}
              value={draftReturnDelta}
              onChange={(e) =>
                handleFieldChange("returnDeltaPct", Number(e.target.value))
              }
              className="h-2.5 w-full cursor-pointer accent-[#E06D53]"
            />
            <p className="text-[14px] text-[#475569]">
              Simulasi penurunan imbal hasil portofolio dari asumsi normal (hingga -10%).
            </p>
          </div>

          {/* Slider Inflasi Delta */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[15px] font-bold text-[#1E293B]">
              <span>Lonjakan Inflasi Ekstrem</span>
              <span className="rounded-md bg-[#FFF5F2] border border-[#FAD2C8] px-2.5 py-0.5 text-sm font-extrabold text-[#C24B31]">
                +{draftInflationDelta}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={draftInflationDelta}
              onChange={(e) =>
                handleFieldChange("inflationDeltaPct", Number(e.target.value))
              }
              className="h-2.5 w-full cursor-pointer accent-[#E06D53]"
            />
            <p className="text-[14px] text-[#475569]">
              Simulasi kenaikan inflasi tambahan di atas asumsi dasar (hingga +6%).
            </p>
          </div>
        </div>

        {/* Kolom Kanan: Market Crash Shock & Contribution Pause */}
        <div className="space-y-5 rounded-2xl border border-[#D5E5E5] bg-[#F4F9F9] p-5">
          <h3 className="text-lg font-bold text-[#1E293B]">
            Guncangan Pasar &amp; Jeda Setoran
          </h3>

          {/* Market Crash Shock */}
          <div className="space-y-2.5">
            <label className="block text-[15px] font-bold text-[#1E293B]">
              Guncangan Market Crash Mendadak
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Tanpa Crash (0%)", val: 0 },
                { label: "Koreksi Sedang (-15%)", val: -15 },
                { label: "Koreksi Berat (-30%)", val: -30 },
              ].map((item) => {
                const isSelected = draftCrashPct === item.val;
                return (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => handleFieldChange("marketCrashPct", item.val)}
                    className={`min-h-[44px] rounded-xl border p-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                      isSelected
                        ? "border-[#E06D53] bg-[#FFF5F2] text-[#C24B31] ring-1 ring-[#FAD2C8]"
                        : "border-[#D5E5E5] bg-white text-[#475569] hover:bg-[#E6F4F4]/50"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {draftCrashPct < 0 && (
              <div className="pt-2 flex items-center gap-2">
                <span className="text-sm font-semibold text-[#475569]">Timing Crash:</span>
                <select
                  value={draftCrashTiming}
                  onChange={(e) => handleFieldChange("crashTiming", e.target.value)}
                  className="rounded-lg border border-[#D5E5E5] bg-white px-3 py-1.5 text-sm font-semibold text-[#1E293B]"
                >
                  <option value="year2">Tahun ke-2 (Bulan ke-24)</option>
                  <option value="midpoint">Pertengahan Periode Investasi</option>
                </select>
              </div>
            )}
          </div>

          {/* Contribution Pause */}
          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2 text-[15px] font-bold text-[#1E293B]">
              <PauseCircle className="h-4 w-4 shrink-0 text-[#0D7377]" />
              <span>Jeda Setoran Rutin (Darurat)</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "0 Bln", val: 0 },
                { label: "3 Bln", val: 3 },
                { label: "6 Bln", val: 6 },
                { label: "12 Bln", val: 12 },
              ].map((item) => {
                const isSelected = draftPauseMonths === item.val;
                return (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => handleFieldChange("pauseMonths", item.val)}
                    className={`min-h-[44px] rounded-xl border p-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                      isSelected
                        ? "border-[#0D7377] bg-[#E6F4F4] text-[#0D7377] ring-1 ring-[#B8DFDF]"
                        : "border-[#D5E5E5] bg-white text-[#475569] hover:bg-[#E6F4F4]/50"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Automated Mitigation Box */}
      <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-5 text-[#1E293B]">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7377]" />
          <div className="space-y-2 min-w-0">
            <h4 className="font-bold text-base text-[#1E293B]">
              Rekomendasi Mitigasi Otomatis Under Stress
            </h4>
            <p className="text-sm sm:text-base leading-relaxed text-[#475569] break-words">
              Di bawah skenario stres di atas, untuk memastikan target dana tetap
              tercapai tepat waktu tanpa kekurangan, Anda disarankan menambah setoran
              bulanan sebesar{" "}
              <strong className="text-[#0D7377] tabular-nums font-bold">
                {formatIDR(stressResult.extraMonthlyNeeded)} / bulan
              </strong>{" "}
              (total setoran awal yang disarankan:{" "}
              <strong className="text-[#1E293B] tabular-nums font-bold">
                {formatIDR(stressResult.requiredMonthlyOnTime)} / bulan
              </strong>
              ) atau memperpanjang jangka waktu selama{" "}
              <strong className="text-[#1E293B] font-bold">
                {stressResult.delayMonths !== null
                  ? formatDurationMonths(stressResult.delayMonths)
                  : "Lebih dari 40 tahun (butuh penyesuaian target)"}
              </strong>
              .
            </p>
          </div>
        </div>
      </div>

      {/* Status Finalisasi */}
      {isFinalized && finalizedStressConfig ? (
        <div className="flex items-center gap-3 rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 text-[#0D7377]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#14B8A6]" />
          <span className="font-bold text-sm sm:text-base">
            Parameter Stress Test langkah ini telah difinalisasi &amp; terkunci.
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-4 text-[#C24B31]">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#E06D53]" />
          <span className="font-bold text-sm sm:text-base">
            Perubahan belum difinalisasi. Tekan tombol Finalisasi di bawah untuk mengunci data.
          </span>
        </div>
      )}

      {/* Action Footer 3 Posisi */}
      <div className="w-full flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-6 border-t border-[#D5E5E5]">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali</span>
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="submit"
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255] focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span>Finalisasi Parameter Menu Ini</span>
          </button>
          <span
            className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-[14px] sm:text-base font-bold ${
              isFinalized
                ? "border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377]"
                : "border-[#FAD2C8] bg-[#FFF5F2] text-[#C24B31]"
            }`}
          >
            {isFinalized ? (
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

        <button
          type="button"
          disabled={!isFinalized}
          onClick={onNext}
          className={`min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold transition ${
            isFinalized
              ? "bg-[#1E293B] text-white shadow-sm hover:bg-slate-800 cursor-pointer"
              : "border border-[#D5E5E5] bg-[#F4F9F9] text-[#475569] cursor-not-allowed"
          }`}
        >
          <span>Lanjut ke Langkah Berikutnya</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </form>
  );
}
