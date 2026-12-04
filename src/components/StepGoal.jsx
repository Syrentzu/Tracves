"use client";

import { useState } from "react";
import {
  Target,
  Wallet,
  Clock,
  TrendingUp,
  CalendarCheck,
  ArrowRight,
  Info,
  Sparkles,
  AlertCircle,
  Lock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { getEvaluationSchedule, EVALUATION_SCHEDULES } from "@/utils/riskScoring";
import {
  calculateFutureValueInflation,
  formatIDR,
  formatPercent,
  toSafeNumber,
} from "@/utils/investmentMath";

const GOAL_PRESETS = [
  "Dana Darurat",
  "DP / Beli Rumah",
  "Dana Pensiun",
  "Dana Pendidikan Anak",
  "Modal Usaha",
];

function formatNumberInputDisplay(numValue) {
  if (numValue === "" || numValue === null || numValue === undefined) return "";
  const numeric = Number(String(numValue).replace(/[^\d]/g, ""));
  if (!Number.isFinite(numeric)) return "";
  return numeric.toLocaleString("id-ID");
}

function parseDigitsOnly(raw) {
  const cleaned = String(raw || "").replace(/[^\d]/g, "");
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? Math.min(parsed, 1_000_000_000_000_000) : 0;
}

export default function StepGoal({
  draftGoalData,
  finalizedGoalData,
  isFinalized,
  onDraftChange,
  onFinalize,
  onReset,
  onNext,
}) {
  const [errors, setErrors] = useState({});

  const draftTarget = toSafeNumber(draftGoalData.targetAmount, 0, 0);
  const draftInitial = toSafeNumber(draftGoalData.initialCapital, 0, 0);
  const draftYears = toSafeNumber(draftGoalData.years, 5, 1, 40);

  // Kalkulasi resmi HANYA dihitung dari finalizedGoalData
  const finalizedTarget = finalizedGoalData
    ? toSafeNumber(finalizedGoalData.targetAmount, 0, 0)
    : 0;
  const finalizedYears = finalizedGoalData
    ? toSafeNumber(finalizedGoalData.years, 5, 1, 40)
    : 5;
  const finalizedInflation = finalizedGoalData
    ? toSafeNumber(finalizedGoalData.inflationRate, 4, 0, 30)
    : 4;
  const finalizedFV = finalizedGoalData
    ? calculateFutureValueInflation(
        finalizedTarget,
        finalizedInflation,
        finalizedYears
      )
    : 0;
  const finalizedSchedule = finalizedGoalData
    ? getEvaluationSchedule(finalizedGoalData.evaluationSchedule)
    : null;

  const handleFieldChange = (field, value) => {
    onDraftChange({
      ...draftGoalData,
      [field]: value,
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFinalizeClick = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!draftGoalData.goalName || !draftGoalData.goalName.trim()) {
      newErrors.goalName = "Nama tujuan investasi wajib diisi.";
    }
    if (draftTarget <= 0) {
      newErrors.targetAmount = "Target dana harus lebih dari Rp 0.";
    }
    if (draftInitial < 0) {
      newErrors.initialCapital = "Modal awal tidak boleh bernilai negatif.";
    }
    if (
      draftGoalData.years === "" ||
      Number.isNaN(Number(draftGoalData.years)) ||
      Number(draftGoalData.years) < 1 ||
      Number(draftGoalData.years) > 40
    ) {
      newErrors.years = "Jangka waktu harus antara 1 hingga 40 tahun.";
    }
    if (
      draftGoalData.inflationRate === "" ||
      Number.isNaN(Number(draftGoalData.inflationRate)) ||
      Number(draftGoalData.inflationRate) < 0 ||
      Number(draftGoalData.inflationRate) > 30
    ) {
      newErrors.inflationRate = "Asumsi inflasi harus antara 0% hingga 30%.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onFinalize({
      ...draftGoalData,
      goalName: draftGoalData.goalName.trim(),
      targetAmount: draftTarget,
      initialCapital: draftInitial,
      years: Math.round(toSafeNumber(draftGoalData.years, 5, 1, 40)),
      inflationRate: toSafeNumber(draftGoalData.inflationRate, 4, 0, 30),
    });
  };

  return (
    <form onSubmit={handleFinalizeClick} className="space-y-6" noValidate>
      {/* Header Section + Finalization Status Badge */}
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1.5 text-base font-semibold text-[#1F5E4B]">
            <Target className="h-4 w-4 text-[#335C67]" />
            Langkah 1 dari 5 — Tujuan Keuangan
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1F1F23] sm:text-3xl">
            Tentukan Target Investasi Anda
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-zinc-700">
            Isi parameter tujuan di bawah ini, lalu tekan{" "}
            <strong className="text-[#1F1F23]">Finalisasi Data Langkah Ini</strong>{" "}
            untuk mengunci input dan menghitung target masa depan.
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

      {/* Form CSS Grid Responsif Full-Viewport */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Nama Tujuan Investasi */}
        <div className="space-y-3 md:col-span-2 lg:col-span-3">
          <label
            htmlFor="goalName"
            className="block text-base font-bold text-[#1F1F23]"
          >
            1. Nama Tujuan Investasi
          </label>
          <input
            id="goalName"
            type="text"
            maxLength={60}
            value={draftGoalData.goalName}
            onChange={(e) => handleFieldChange("goalName", e.target.value)}
            placeholder="Contoh: Dana Darurat, Beli Rumah, Dana Pensiun"
            className={`w-full rounded-xl border px-4 py-3.5 text-base font-medium text-[#1F1F23] placeholder:text-zinc-600 focus:outline-none focus:ring-2 transition ${
              errors.goalName
                ? "border-amber-300 bg-amber-50/70 focus:border-[#92400E] focus:ring-amber-100"
                : "border-zinc-300 bg-gray-50 focus:border-[#335C67] focus:bg-white focus:ring-[#335C67]/20"
            }`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-medium text-zinc-700">
              Pilih cepat:
            </span>
            {GOAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleFieldChange("goalName", preset)}
                className={`rounded-lg border px-3.5 py-2 text-base font-semibold transition cursor-pointer ${
                  draftGoalData.goalName === preset
                    ? "border-[#257A61] bg-[#F0FDF9] text-[#1F5E4B]"
                    : "border-zinc-200 bg-gray-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          {errors.goalName && (
            <p className="flex items-center gap-1.5 text-base font-semibold text-[#92400E]">
              <AlertCircle className="h-4 w-4" />
              {errors.goalName}
            </p>
          )}
        </div>

        {/* 2. Target Dana */}
        <div className="space-y-2.5">
          <label
            htmlFor="targetAmount"
            className="flex items-center justify-between gap-2 text-base font-bold text-[#1F1F23]"
          >
            <span className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#335C67]" />
              2. Target Dana (Harga Kini)
            </span>
            <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 text-base font-semibold text-zinc-700">
              IDR
            </span>
          </label>
          <div
            className={`flex items-center overflow-hidden rounded-xl border transition focus-within:ring-2 ${
              errors.targetAmount
                ? "border-amber-300 bg-amber-50/70 focus-within:border-[#92400E] focus-within:ring-amber-100"
                : "border-zinc-300 bg-gray-50 focus-within:border-[#335C67] focus-within:bg-white focus-within:ring-[#335C67]/20"
            }`}
          >
            <span className="border-r border-zinc-200 bg-zinc-100 px-4 py-3.5 text-base font-bold text-zinc-700">
              Rp
            </span>
            <input
              id="targetAmount"
              type="text"
              inputMode="numeric"
              value={formatNumberInputDisplay(draftGoalData.targetAmount)}
              onChange={(e) =>
                handleFieldChange("targetAmount", parseDigitsOnly(e.target.value))
              }
              placeholder="100.000.000"
              className="w-full bg-transparent px-4 py-3.5 text-base font-semibold tabular-nums text-[#1F1F23] placeholder:font-normal placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between text-base text-zinc-700">
            <span>Input sementara:</span>
            <span className="font-bold tabular-nums text-[#1F1F23]">
              {formatIDR(draftTarget)}
            </span>
          </div>
          {errors.targetAmount && (
            <p className="flex items-center gap-1.5 text-base font-semibold text-[#92400E]">
              <AlertCircle className="h-4 w-4" />
              {errors.targetAmount}
            </p>
          )}
        </div>

        {/* 3. Modal Awal */}
        <div className="space-y-2.5">
          <label
            htmlFor="initialCapital"
            className="flex items-center justify-between gap-2 text-base font-bold text-[#1F1F23]"
          >
            <span className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#335C67]" />
              3. Modal Awal Tersedia
            </span>
            <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 text-base font-semibold text-zinc-700">
              IDR
            </span>
          </label>
          <div
            className={`flex items-center overflow-hidden rounded-xl border transition focus-within:ring-2 ${
              errors.initialCapital
                ? "border-amber-300 bg-amber-50/70 focus-within:border-[#92400E] focus-within:ring-amber-100"
                : "border-zinc-300 bg-gray-50 focus-within:border-[#335C67] focus-within:bg-white focus-within:ring-[#335C67]/20"
            }`}
          >
            <span className="border-r border-zinc-200 bg-zinc-100 px-4 py-3.5 text-base font-bold text-zinc-700">
              Rp
            </span>
            <input
              id="initialCapital"
              type="text"
              inputMode="numeric"
              value={formatNumberInputDisplay(draftGoalData.initialCapital)}
              onChange={(e) =>
                handleFieldChange(
                  "initialCapital",
                  parseDigitsOnly(e.target.value)
                )
              }
              placeholder="0"
              className="w-full bg-transparent px-4 py-3.5 text-base font-semibold tabular-nums text-[#1F1F23] placeholder:font-normal placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between text-base text-zinc-700">
            <span>Input sementara:</span>
            <span className="font-bold tabular-nums text-[#1F1F23]">
              {formatIDR(draftInitial)}
            </span>
          </div>
          {errors.initialCapital && (
            <p className="flex items-center gap-1.5 text-base font-semibold text-[#92400E]">
              <AlertCircle className="h-4 w-4" />
              {errors.initialCapital}
            </p>
          )}
        </div>

        {/* 4. Jangka Waktu Investasi */}
        <div className="space-y-2.5">
          <label
            htmlFor="years"
            className="flex items-center justify-between gap-2 text-base font-bold text-[#1F1F23]"
          >
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#335C67]" />
              4. Jangka Waktu
            </span>
            <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 text-base font-bold text-zinc-700">
              1 – 40 Tahun
            </span>
          </label>
          <div className="flex items-center gap-3">
            <input
              id="years"
              type="number"
              min={1}
              max={40}
              step={1}
              value={draftGoalData.years}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === "") {
                  handleFieldChange("years", "");
                  return;
                }
                const num = Math.round(Number(raw));
                handleFieldChange("years", Number.isFinite(num) ? num : "");
              }}
              onBlur={() => {
                const clamped = Math.round(
                  toSafeNumber(draftGoalData.years, 5, 1, 40)
                );
                if (clamped !== draftGoalData.years) {
                  handleFieldChange("years", clamped);
                }
              }}
              className={`w-24 rounded-xl border px-3 py-3 text-center text-base font-bold tabular-nums text-[#1F1F23] focus:outline-none focus:ring-2 ${
                errors.years
                  ? "border-amber-300 bg-amber-50/70 focus:border-[#92400E] focus:ring-amber-100"
                  : "border-zinc-300 bg-gray-50 focus:border-[#335C67] focus:bg-white focus:ring-[#335C67]/20"
              }`}
            />
            <input
              type="range"
              aria-label="Slider jangka waktu investasi"
              min={1}
              max={40}
              step={1}
              value={draftYears}
              onChange={(e) =>
                handleFieldChange("years", Number(e.target.value))
              }
              className="h-2.5 w-full cursor-pointer accent-[#335C67]"
            />
          </div>
          <p className="text-base text-zinc-700">
            Durasi terkumpul:{" "}
            <strong className="text-[#1F1F23]">
              {draftYears} tahun ({draftYears * 12} bulan)
            </strong>
          </p>
          {errors.years && (
            <p className="flex items-center gap-1.5 text-base font-semibold text-[#92400E]">
              <AlertCircle className="h-4 w-4" />
              {errors.years}
            </p>
          )}
        </div>

        {/* 5. Asumsi Inflasi Tahunan */}
        <div className="space-y-2.5 md:col-span-2 lg:col-span-3">
          <label
            htmlFor="inflationRate"
            className="flex flex-wrap items-center justify-between gap-2 text-base font-bold text-[#1F1F23]"
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#335C67]" />
              5. Asumsi Inflasi Tahunan
            </span>
            <span className="rounded-md bg-zinc-100 px-3 py-0.5 text-base font-semibold text-zinc-700">
              Default: 4,0% / tahun
            </span>
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div
              className={`flex w-36 shrink-0 items-center overflow-hidden rounded-xl border transition focus-within:ring-2 ${
                errors.inflationRate
                  ? "border-amber-300 bg-amber-50/70 focus-within:border-[#92400E] focus-within:ring-amber-100"
                  : "border-zinc-300 bg-gray-50 focus-within:border-[#335C67] focus-within:bg-white focus-within:ring-[#335C67]/20"
              }`}
            >
              <input
                id="inflationRate"
                type="number"
                min={0}
                max={30}
                step={0.1}
                value={draftGoalData.inflationRate}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === "") {
                    handleFieldChange("inflationRate", "");
                    return;
                  }
                  const num = Number(raw);
                  handleFieldChange(
                    "inflationRate",
                    Number.isFinite(num) ? num : ""
                  );
                }}
                onBlur={() => {
                  const clamped = toSafeNumber(
                    draftGoalData.inflationRate,
                    4,
                    0,
                    30
                  );
                  if (clamped !== draftGoalData.inflationRate) {
                    handleFieldChange("inflationRate", clamped);
                  }
                }}
                className="w-full bg-transparent px-3 py-3 text-center text-base font-bold tabular-nums text-[#1F1F23] focus:outline-none"
              />
              <span className="border-l border-zinc-200 bg-zinc-100 px-3 py-3 text-base font-bold text-zinc-700">
                %
              </span>
            </div>
            <p className="text-base leading-relaxed text-zinc-700">
              Rata-rata inflasi Indonesia berkisar 3%–4% per tahun. Angka ini
              menentukan kenaikan Target Dana Masa Depan (FV).
            </p>
          </div>
          {errors.inflationRate && (
            <p className="flex items-center gap-1.5 text-base font-semibold text-[#92400E]">
              <AlertCircle className="h-4 w-4" />
              {errors.inflationRate}
            </p>
          )}
        </div>

        {/* 6. Jadwal Evaluasi Berkala (7 Opsi: Mingguan hingga Tahunan) */}
        <div className="space-y-3 md:col-span-2 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-base font-bold text-[#1F1F23]">
              <CalendarCheck className="h-4 w-4 text-[#335C67]" />
              6. Jadwal Evaluasi Berkala yang Diinginkan
            </label>
            <span className="rounded-md bg-zinc-100 px-3 py-1 text-base font-semibold text-zinc-700">
              7 Pilihan Frekuensi (Mingguan – Tahunan)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {EVALUATION_SCHEDULES.map((schedule) => {
              const isSelected = draftGoalData.evaluationSchedule === schedule.id;
              return (
                <button
                  key={schedule.id}
                  type="button"
                  onClick={() =>
                    handleFieldChange("evaluationSchedule", schedule.id)
                  }
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-[#257A61] bg-[#F0FDF9] ring-2 ring-[#A7F3D0]"
                      : "border-zinc-200 bg-gray-50 hover:border-zinc-300 hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-base font-extrabold ${
                          isSelected ? "text-[#1F5E4B]" : "text-[#1F1F23]"
                        }`}
                      >
                        {schedule.label}
                      </span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          isSelected
                            ? "border-[#335C67] bg-[#335C67]"
                            : "border-zinc-400"
                        }`}
                      >
                        {isSelected && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </span>
                    </div>
                    <p className="mt-2 text-base leading-relaxed text-zinc-700">
                      {schedule.description}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-zinc-200 pt-2 text-base font-semibold text-zinc-700">
                    {schedule.intervalLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Status Finalisasi & Hasil Resmi Target Masa Depan */}
      {isFinalized && finalizedGoalData ? (
        <div className="rounded-2xl border border-[#A7F3D0] bg-[#F0FDF9] p-5 sm:p-6 text-[#1F1F23] shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[#1F5E4B]">
                <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
                Data langkah ini telah difinalisasi &amp; terkunci
              </div>
              <p className="text-base leading-relaxed text-zinc-700">
                Target{" "}
                <span className="font-bold text-[#1F1F23]">
                  {finalizedGoalData.goalName}
                </span>{" "}
                dengan inflasi{" "}
                <span className="font-bold text-[#1F1F23]">
                  {formatPercent(finalizedInflation, 1)}/tahun
                </span>{" "}
                selama{" "}
                <span className="font-bold text-[#1F1F23]">
                  {finalizedYears} tahun
                </span>{" "}
                (evaluasi:{" "}
                <span className="font-bold text-[#1F1F23]">
                  {finalizedSchedule?.label}
                </span>
                ) membuat{" "}
                <span className="font-bold tabular-nums text-[#1F1F23]">
                  {formatIDR(finalizedTarget)}
                </span>{" "}
                setara dengan:
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-[#CCFBF1] bg-white px-5 py-3.5 shadow-xs">
              <div className="text-base font-semibold uppercase tracking-wider text-zinc-700">
                Target Dana Masa Depan (FV)
              </div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-[#335C67] sm:text-3xl">
                {formatIDR(finalizedFV)}
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-2.5 border-t border-[#CCFBF1] pt-3.5 text-base leading-relaxed text-zinc-700">
            <Info className="mt-1 h-4 w-4 shrink-0 text-[#257A61]" />
            <span>
              Rumus: FV = Target Saat Ini × (1 + Inflasi)^Tahun. Silakan klik
              tombol <strong className="text-[#1F1F23]">Lanjut ke Langkah Berikutnya</strong> di sebelah
              kanan bawah.
            </span>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5 text-base text-[#92400E]">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E]" />
          <div className="space-y-1">
            <div className="font-bold">
              Perubahan belum difinalisasi — Kalkulasi belum dikunci
            </div>
            <p className="text-base leading-relaxed">
              Perhitungan Target Dana Masa Depan (FV) tidak berjalan otomatis saat
              mengetik untuk mencegah kesalahan input. Tekan tombol{" "}
              <strong>&ldquo;Finalisasi Data Langkah Ini&rdquo;</strong> di bagian
              tengah bawah untuk memvalidasi dan mengunci data langkah ini.
            </p>
          </div>
        </div>
      )}

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan dengan justify-between) */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t border-zinc-200">
        {/* Posisi Kiri: Reset Data */}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3.5 text-base font-semibold text-zinc-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-[#92400E] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Data
        </button>

        {/* Posisi Tengah: Tombol Finalisasi + Badge Status */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            Finalisasi Data Langkah Ini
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

        {/* Posisi Kanan: Lanjut ke Langkah Berikutnya */}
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
