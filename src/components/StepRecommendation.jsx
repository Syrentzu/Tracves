"use client";

import { useMemo } from "react";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Lock,
  Building2,
  Wallet,
  Clock,
  FileText,
  Sparkles,
  Info,
  ShieldCheck,
} from "lucide-react";
import {
  calculateRiskProfile,
  getInstrumentsForProfile,
  getInstrumentById,
  OJK_VERIFICATION_NOTE,
} from "@/utils/riskScoring";
import {
  calculateNetReturn,
  calculateRealReturn,
  formatIDR,
  formatPercent,
  toSafeNumber,
} from "@/utils/investmentMath";

export default function StepRecommendation({
  finalizedGoalData,
  finalizedQuizAnswers,
  draftInstrumentId,
  finalizedInstrumentId,
  isFinalized,
  onDraftInstrumentChange,
  onFinalize,
  onBack,
  onNext,
}) {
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

  const officialInstrument = useMemo(
    () =>
      getInstrumentById(
        riskSummary.profileKey,
        finalizedInstrumentId || draftInstrument.id
      ),
    [riskSummary.profileKey, finalizedInstrumentId, draftInstrument.id]
  );

  const safeInitial = toSafeNumber(finalizedGoalData?.initialCapital, 0, 0);
  const safeInflation = toSafeNumber(finalizedGoalData?.inflationRate, 4, 0, 30);

  const officialNet = useMemo(
    () => calculateNetReturn(officialInstrument),
    [officialInstrument]
  );
  const officialReal = useMemo(
    () => calculateRealReturn(officialNet.netReturnPct, safeInflation),
    [officialNet.netReturnPct, safeInflation]
  );

  const handleFinalizeSubmit = (e) => {
    e.preventDefault();
    onFinalize(draftInstrument.id);
  };

  return (
    <form onSubmit={handleFinalizeSubmit} className="space-y-6" noValidate>
      {/* Header Section */}
      <div className="flex flex-col gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1.5 text-base font-semibold text-[#1F5E4B]">
            <Sparkles className="h-4 w-4 text-[#335C67]" />
            Langkah 4 dari 5 — Saran &amp; Pemilihan Produk Investasi
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1F1F23] sm:text-3xl">
            Pilih Produk Investasi Sesuai Profil Risiko
          </h2>
          <p className="mt-1.5 text-base leading-relaxed text-zinc-700">
            Bandingkan aplikasi resmi, estimasi return bersih, minimal modal,
            masa pencairan, serta syarat &amp; ketentuan tiap produk, lalu tekan{" "}
            <strong className="text-[#1F1F23]">
              Finalisasi Pilihan Investasi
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

      {/* Kartu Profil Risiko & Saran Alokasi Aset */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 lg:max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-base font-bold ${riskSummary.profile.colorScheme.badgeBg} ${riskSummary.profile.colorScheme.badgeText} ${riskSummary.profile.colorScheme.badgeBorder}`}
              >
                <Shield className="h-4 w-4" />
                Profil Risiko: {riskSummary.profile.name}
              </span>
              <span className="rounded-full border border-zinc-200 bg-gray-50 px-3.5 py-1 text-base font-bold tabular-nums text-zinc-700">
                Skor: {riskSummary.totalScore} / {riskSummary.maxScore}
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-[#1F1F23]">
              {riskSummary.profile.tagline}
            </h3>
            <p className="text-base leading-relaxed text-zinc-700">
              {riskSummary.profile.description}
            </p>
          </div>

          <div className="w-full rounded-xl border border-zinc-200 bg-gray-50 p-4 sm:p-5 lg:max-w-md">
            <div className="text-base font-bold uppercase tracking-wider text-[#1F1F23]">
              Saran Alokasi Aset Ideal
            </div>
            <div className="mt-3 flex h-4 w-full overflow-hidden rounded-full bg-zinc-200">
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
                  className="flex items-center justify-between text-base"
                >
                  <span className="flex items-center gap-2 font-medium text-zinc-700">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: alloc.color }}
                    />
                    {alloc.label}
                  </span>
                  <span className="font-bold tabular-nums text-[#1F1F23]">
                    {alloc.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Kartu Pilihan Produk Investasi Lengkap */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-extrabold text-[#1F1F23]">
            Rekomendasi Produk untuk Profil {riskSummary.profile.name} (
            {instruments.length} Opsi)
          </h3>
          <span className="rounded-full border border-zinc-200 bg-gray-50 px-4 py-1.5 text-base font-bold text-zinc-700">
            Klik kartu untuk memilih produk
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {instruments.map((inst) => {
            const isSelected = draftInstrument.id === inst.id;
            const instNet = calculateNetReturn(inst);
            const isBelowMinInitial =
              safeInitial > 0 &&
              inst.minInvestmentAmount &&
              safeInitial < inst.minInvestmentAmount;
            const innerBoxClass = isSelected
              ? "border-[#CCFBF1] bg-white"
              : "border-zinc-200 bg-gray-50";

            return (
              <div
                key={inst.id}
                role="button"
                tabIndex={0}
                onClick={() => onDraftInstrumentChange(inst.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onDraftInstrumentChange(inst.id);
                  }
                }}
                className={`flex flex-col justify-between rounded-2xl border p-5 sm:p-6 text-left transition cursor-pointer ${
                  isSelected
                    ? "border-[#257A61] bg-[#F0FDF9] ring-2 ring-[#A7F3D0] shadow-sm"
                    : "border-zinc-200 bg-white hover:border-zinc-300 shadow-xs"
                }`}
              >
                <div className="space-y-4">
                  {/* 1. Nama & Kategori Produk + Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="rounded-lg bg-gray-100 px-3 py-1 text-base font-bold text-zinc-700">
                      {inst.category}
                    </span>
                    <span
                      className={`rounded-full px-3.5 py-1 text-base font-bold ${
                        isSelected
                          ? "bg-[#335C67] text-white"
                          : "bg-gray-100 text-zinc-700"
                      }`}
                    >
                      {isSelected ? "Dipilih (Draft)" : inst.badge}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xl font-extrabold text-[#1F1F23]">
                      {inst.name}
                    </h4>
                    <p className="mt-1.5 text-base leading-relaxed text-zinc-700">
                      {inst.description}
                    </p>
                  </div>

                  {/* Contoh Produk Nyata di Indonesia */}
                  {inst.exampleProducts && (
                    <div className={`rounded-xl border p-3.5 ${innerBoxClass}`}>
                      <div className="text-base font-bold text-[#1F1F23]">
                        Contoh Produk di Indonesia:
                      </div>
                      <div className="mt-1 text-base font-medium text-zinc-700">
                        {inst.exampleProducts.join(" · ")}
                      </div>
                    </div>
                  )}

                  {/* 3. Estimasi Return Kotor, Pajak, Biaya, & Tingkat Risiko */}
                  <div className={`rounded-xl border p-4 text-base ${innerBoxClass}`}>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                      <span className="text-zinc-700">Return Kotor / Thn</span>
                      <span className="font-bold tabular-nums text-[#1F1F23]">
                        {formatPercent(inst.grossReturnPct, 2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                      <span className="text-zinc-700">Tarif Pajak</span>
                      <span className="font-bold text-[#92400E] text-right">
                        {inst.taxLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                      <span className="text-zinc-700">Biaya &amp; Drag</span>
                      <span className="font-bold tabular-nums text-[#92400E]">
                        -{formatPercent(instNet.taxDragPct + instNet.feeRatePct, 2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-zinc-200">
                      <span className="font-bold text-[#1F1F23]">
                        Estimasi Return Bersih
                      </span>
                      <span className="text-lg font-extrabold tabular-nums text-[#335C67]">
                        {formatPercent(instNet.netReturnPct, 2)} / thn
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-zinc-700">Tingkat Risiko</span>
                      <span className="font-bold text-[#1F1F23]">
                        {inst.riskLevel}
                      </span>
                    </div>
                  </div>

                  {/* 2, 4, 5: Platform Resmi, Minimal Modal, & Masa Pencairan */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base">
                    <div className={`rounded-xl border p-3.5 ${innerBoxClass}`}>
                      <div className="flex items-center gap-1.5 font-bold text-zinc-700">
                        <Wallet className="h-4 w-4 text-[#335C67]" />
                        Minimal Modal Investasi
                      </div>
                      <div className="mt-1 font-extrabold text-[#1F1F23]">
                        {inst.minInvestment}
                      </div>
                    </div>
                    <div className={`rounded-xl border p-3.5 ${innerBoxClass}`}>
                      <div className="flex items-center gap-1.5 font-bold text-zinc-700">
                        <Clock className="h-4 w-4 text-[#335C67]" />
                        Masa Pencairan (Likuiditas)
                      </div>
                      <div className="mt-1 font-extrabold text-[#1F1F23]">
                        {inst.liquidity}
                      </div>
                    </div>
                  </div>

                  {isBelowMinInitial && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-base text-[#92400E]">
                      <Info className="mt-1 h-4 w-4 shrink-0" />
                      <span>
                        Catatan: Modal awal Anda ({formatIDR(safeInitial)}) di
                        bawah minimal standar produk ini ({inst.minInvestment}).
                      </span>
                    </div>
                  )}

                  <div className={`rounded-xl border p-3.5 text-base ${innerBoxClass}`}>
                    <div className="flex items-center gap-1.5 font-bold text-[#1F1F23]">
                      <Building2 className="h-4 w-4 text-[#335C67]" />
                      Aplikasi / Platform Resmi:
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inst.platforms.map((platform) => (
                        <span
                          key={platform}
                          className="rounded-lg border border-zinc-200 bg-gray-50 px-3 py-1 text-base font-semibold text-zinc-700"
                        >
                          {platform}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 6. Syarat & Ketentuan Penting Investasi */}
                  <div className={`rounded-xl border p-4 text-base ${innerBoxClass}`}>
                    <div className="flex items-center gap-1.5 font-bold text-[#1F1F23]">
                      <FileText className="h-4 w-4 text-[#335C67]" />
                      Syarat &amp; Ketentuan Penting:
                    </div>
                    <ul className="mt-2 space-y-1.5 text-zinc-700">
                      {(inst.requirements || inst.rules).map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#257A61]" />
                          <span className="leading-relaxed">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Catatan Resmi Verifikasi Legalitas OJK */}
        <div className="rounded-2xl border border-[#A7F3D0] bg-[#F0FDF9] p-4 sm:p-5 flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#257A61]" />
          <div className="space-y-1 text-base">
            <div className="font-extrabold text-[#1F1F23]">
              Verifikasi Legalitas Platform Resmi (OJK / Kemenkeu / LPS)
            </div>
            <p className="leading-relaxed text-zinc-700">
              {OJK_VERIFICATION_NOTE}
            </p>
          </div>
        </div>
      </section>

      {/* Banner Konfirmasi Setelah Finalisasi Pilihan Investasi */}
      {isFinalized && finalizedInstrumentId ? (
        <div className="rounded-2xl border border-[#A7F3D0] bg-[#F0FDF9] p-5 sm:p-6 text-[#1F1F23] shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[#1F5E4B]">
                <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
                Pilihan Investasi Telah Difinalisasi &amp; Terkunci
              </div>
              <h3 className="text-xl font-extrabold text-[#1F1F23]">
                {officialInstrument.name}
              </h3>
              <p className="text-base leading-relaxed text-zinc-700">
                Return Bersih:{" "}
                <strong className="text-[#1F1F23]">
                  {formatPercent(officialNet.netReturnPct, 2)}/thn
                </strong>{" "}
                · Return Riil setelah inflasi:{" "}
                <strong className="text-[#335C67]">
                  {officialReal >= 0 ? "+" : ""}
                  {formatPercent(officialReal, 2)}/thn
                </strong>
                . Klik <strong className="text-[#1F1F23]">Lanjut ke Langkah Berikutnya</strong> untuk
                melihat hasil komprehensif &amp; mengunduh PDF.
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-[#CCFBF1] bg-white px-5 py-3.5 text-right">
              <div className="text-base font-semibold text-zinc-700">
                Minimal Modal
              </div>
              <div className="mt-1 text-lg font-extrabold text-[#335C67]">
                {officialInstrument.minInvestment}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5 text-base text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E]" />
          <div className="space-y-1">
            <div className="font-bold">
              Pilihan produk belum difinalisasi
            </div>
            <p className="text-base leading-relaxed">
              Pilih salah satu kartu produk investasi di atas, lalu tekan tombol{" "}
              <strong>&ldquo;Finalisasi Pilihan Investasi&rdquo;</strong> di
              bagian tengah bawah sebelum melanjutkan ke Langkah 5.
            </p>
          </div>
        </div>
      )}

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

        {/* Tengah: Finalisasi Pilihan Investasi + Badge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            Finalisasi Pilihan Investasi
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
