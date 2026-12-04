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
      <div className="flex flex-col gap-3 border-b border-[#D5E5E5] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#0D7377]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Langkah 4 dari 5 — Saran &amp; Pemilihan Produk Investasi</span>
          </div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#1E293B] sm:text-3xl lg:text-4xl break-words">
            Pilih Produk Investasi Sesuai Profil Risiko
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Bandingkan aplikasi resmi, estimasi return bersih, minimal modal,
            masa pencairan, serta syarat &amp; ketentuan tiap produk, lalu tekan{" "}
            <strong className="text-[#1E293B]">
              Finalisasi Pilihan Investasi
            </strong>
            .
          </p>
        </div>

        <div className="shrink-0">
          {isFinalized ? (
            <span className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-2 text-[14px] sm:text-base font-bold text-[#0D7377]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>Sudah Difinalisasi</span>
            </span>
          ) : (
            <span className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#FAD2C8] bg-[#FFF5F2] px-4 py-2 text-[14px] sm:text-base font-bold text-[#C24B31]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E06D53]" />
              <span>Belum Difinalisasi</span>
            </span>
          )}
        </div>
      </div>

      {/* Kartu Profil Risiko & Saran Alokasi Aset */}
      <section className="rounded-2xl border border-[#D5E5E5] bg-white p-4 sm:p-6 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 lg:max-w-2xl min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[14px] sm:text-base font-bold ${riskSummary.profile.colorScheme.badgeBg} ${riskSummary.profile.colorScheme.badgeText} ${riskSummary.profile.colorScheme.badgeBorder}`}
              >
                <Shield className="h-4 w-4 shrink-0" />
                <span>Profil Risiko: {riskSummary.profile.name}</span>
              </span>
              <span className="rounded-full border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-1 text-[14px] sm:text-base font-bold tabular-nums text-[#475569]">
                Skor: {riskSummary.totalScore} / {riskSummary.maxScore}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] break-words">
              {riskSummary.profile.tagline}
            </h3>
            <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
              {riskSummary.profile.description}
            </p>
          </div>

          <div className="w-full rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-4 sm:p-5 lg:max-w-md min-w-0">
            <div className="text-[14px] sm:text-base font-bold uppercase tracking-wider text-[#1E293B]">
              Saran Alokasi Aset Ideal
            </div>
            <div className="mt-3 flex h-4 w-full overflow-hidden rounded-full bg-[#D5E5E5]">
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
                  className="flex items-center justify-between gap-2 text-[14px] sm:text-base"
                >
                  <span className="flex items-center gap-2 font-medium text-[#475569] min-w-0 break-words">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: alloc.color }}
                    />
                    <span>{alloc.label}</span>
                  </span>
                  <span className="font-bold tabular-nums text-[#1E293B] shrink-0">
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
          <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] break-words">
            Rekomendasi Produk untuk Profil {riskSummary.profile.name} (
            {instruments.length} Opsi)
          </h3>
          <span className="rounded-full border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-1.5 text-[14px] sm:text-base font-bold text-[#475569]">
            Klik kartu untuk memilih produk
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-6">
          {instruments.map((inst) => {
            const isSelected = draftInstrument.id === inst.id;
            const instNet = calculateNetReturn(inst);
            const isBelowMinInitial =
              safeInitial > 0 &&
              inst.minInvestmentAmount &&
              safeInitial < inst.minInvestmentAmount;
            const innerBoxClass = isSelected
              ? "border-[#B8DFDF] bg-white"
              : "border-[#D5E5E5] bg-[#F4F9F9]";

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
                className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-6 text-left transition cursor-pointer min-w-0 ${
                  isSelected
                    ? "border-[#0D7377] bg-[#E6F4F4] ring-2 ring-[#B8DFDF] shadow-[0_2px_12px_-4px_rgba(13,115,119,0.12)]"
                    : "border-[#D5E5E5] bg-white hover:border-[#B8DFDF] shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)]"
                }`}
              >
                <div className="space-y-4 min-w-0">
                  {/* 1. Nama & Kategori Produk + Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="rounded-lg bg-[#E6F4F4] px-3 py-1 text-[14px] sm:text-base font-bold text-[#0D7377]">
                      {inst.category}
                    </span>
                    <span
                      className={`rounded-full px-3.5 py-1 text-[14px] sm:text-base font-bold ${
                        isSelected
                          ? "bg-[#0D7377] text-white"
                          : "bg-[#F4F9F9] text-[#475569] border border-[#D5E5E5]"
                      }`}
                    >
                      {isSelected ? "Dipilih (Draft)" : inst.badge}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg sm:text-xl font-extrabold text-[#1E293B] break-words">
                      {inst.name}
                    </h4>
                    <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
                      {inst.description}
                    </p>
                  </div>

                  {/* Contoh Produk Nyata di Indonesia */}
                  {inst.exampleProducts && (
                    <div className={`rounded-xl border p-3.5 ${innerBoxClass}`}>
                      <div className="text-[14px] sm:text-base font-bold text-[#1E293B]">
                        Contoh Produk di Indonesia:
                      </div>
                      <div className="mt-1 text-[14px] sm:text-base font-medium text-[#475569] break-words">
                        {inst.exampleProducts.join(" · ")}
                      </div>
                    </div>
                  )}

                  {/* 3. Estimasi Return Kotor, Pajak, Biaya, & Tingkat Risiko */}
                  <div className={`rounded-xl border p-3.5 sm:p-4 text-[14px] sm:text-base ${innerBoxClass}`}>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                      <span className="text-[#475569]">Return Kotor / Thn</span>
                      <span className="font-bold tabular-nums text-[#1E293B]">
                        {formatPercent(inst.grossReturnPct, 2)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                      <span className="text-[#475569]">Tarif Pajak</span>
                      <span className="font-bold text-[#C24B31] sm:text-right break-words">
                        {inst.taxLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                      <span className="text-[#475569]">Biaya &amp; Drag</span>
                      <span className="font-bold tabular-nums text-[#C24B31]">
                        -{formatPercent(instNet.taxDragPct + instNet.feeRatePct, 2)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 py-2 border-b border-[#D5E5E5]">
                      <span className="font-bold text-[#1E293B]">
                        Estimasi Return Bersih
                      </span>
                      <span className="text-base sm:text-lg font-extrabold tabular-nums text-[#0D7377]">
                        {formatPercent(instNet.netReturnPct, 2)} / thn
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2">
                      <span className="text-[#475569]">Tingkat Risiko</span>
                      <span className="font-bold text-[#1E293B]">
                        {inst.riskLevel}
                      </span>
                    </div>
                  </div>

                  {/* 2, 4, 5: Platform Resmi, Minimal Modal, & Masa Pencairan */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px] sm:text-base">
                    <div className={`rounded-xl border p-3.5 ${innerBoxClass}`}>
                      <div className="flex items-center gap-1.5 font-bold text-[#475569]">
                        <Wallet className="h-4 w-4 shrink-0 text-[#0D7377]" />
                        <span>Minimal Modal Investasi</span>
                      </div>
                      <div className="mt-1 font-extrabold text-[#1E293B] break-words">
                        {inst.minInvestment}
                      </div>
                    </div>
                    <div className={`rounded-xl border p-3.5 ${innerBoxClass}`}>
                      <div className="flex items-center gap-1.5 font-bold text-[#475569]">
                        <Clock className="h-4 w-4 shrink-0 text-[#0D7377]" />
                        <span>Masa Pencairan (Likuiditas)</span>
                      </div>
                      <div className="mt-1 font-extrabold text-[#1E293B] break-words">
                        {inst.liquidity}
                      </div>
                    </div>
                  </div>

                  {isBelowMinInitial && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#FAD2C8] bg-[#FFF5F2] p-3 text-[14px] sm:text-base text-[#C24B31]">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#E06D53]" />
                      <span className="break-words">
                        Catatan: Modal awal Anda ({formatIDR(safeInitial)}) di
                        bawah minimal standar produk ini ({inst.minInvestment}).
                      </span>
                    </div>
                  )}

                  <div className={`rounded-xl border p-3.5 text-[14px] sm:text-base ${innerBoxClass}`}>
                    <div className="flex items-center gap-1.5 font-bold text-[#1E293B]">
                      <Building2 className="h-4 w-4 shrink-0 text-[#0D7377]" />
                      <span>Aplikasi / Platform Resmi:</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {inst.platforms.map((platform) => (
                        <span
                          key={platform}
                          className="rounded-lg border border-[#D5E5E5] bg-[#F4F9F9] px-3 py-1.5 text-[13px] sm:text-base font-semibold text-[#475569] break-words"
                        >
                          {platform}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 6. Syarat & Ketentuan Penting Investasi */}
                  <div className={`rounded-xl border p-3.5 sm:p-4 text-[14px] sm:text-base ${innerBoxClass}`}>
                    <div className="flex items-center gap-1.5 font-bold text-[#1E293B]">
                      <FileText className="h-4 w-4 shrink-0 text-[#0D7377]" />
                      <span>Syarat &amp; Ketentuan Penting:</span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[#475569]">
                      {(inst.requirements || inst.rules).map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14B8A6]" />
                          <span className="leading-relaxed break-words">{req}</span>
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
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 sm:p-5 flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7377]" />
          <div className="space-y-1 text-[14px] sm:text-base min-w-0">
            <div className="font-extrabold text-[#1E293B]">
              Verifikasi Legalitas Platform Resmi (OJK / Kemenkeu / LPS)
            </div>
            <p className="leading-relaxed text-[#475569] break-words">
              {OJK_VERIFICATION_NOTE}
            </p>
          </div>
        </div>
      </section>

      {/* Banner Konfirmasi Setelah Finalisasi Pilihan Investasi */}
      {isFinalized && finalizedInstrumentId ? (
        <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 sm:p-6 text-[#1E293B] shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex flex-wrap items-center gap-2 text-[14px] sm:text-base font-bold uppercase tracking-wider text-[#0D7377]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
                <span>Pilihan Investasi Telah Difinalisasi &amp; Terkunci</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] break-words">
                {officialInstrument.name}
              </h3>
              <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
                Return Bersih:{" "}
                <strong className="text-[#1E293B]">
                  {formatPercent(officialNet.netReturnPct, 2)}/thn
                </strong>{" "}
                · Return Riil setelah inflasi:{" "}
                <strong className="text-[#0D7377]">
                  {officialReal >= 0 ? "+" : ""}
                  {formatPercent(officialReal, 2)}/thn
                </strong>
                . Klik <strong className="text-[#1E293B]">Lanjut ke Langkah Berikutnya</strong> untuk
                melihat hasil komprehensif &amp; mengunduh PDF.
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-[#B8DFDF] bg-white px-4 py-3 sm:px-5 sm:py-3.5 sm:text-right">
              <div className="text-[14px] sm:text-base font-semibold text-[#475569]">
                Minimal Modal
              </div>
              <div className="mt-1 text-base sm:text-lg font-extrabold text-[#0D7377] break-words">
                {officialInstrument.minInvestment}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-4 sm:p-5 text-[15px] sm:text-base text-[#C24B31]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E06D53]" />
          <div className="space-y-1 min-w-0">
            <div className="font-bold text-[#1E293B]">
              Pilihan produk belum difinalisasi
            </div>
            <p className="text-[14px] sm:text-base leading-relaxed text-[#475569] break-words">
              Pilih salah satu kartu produk investasi di atas, lalu tekan tombol{" "}
              <strong className="text-[#1E293B]">&ldquo;Finalisasi Pilihan Investasi&rdquo;</strong>{" "}
              sebelum melanjutkan ke Langkah 5.
            </p>
          </div>
        </div>
      )}

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan) */}
      <div className="w-full flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-6 border-t border-[#D5E5E5]">
        {/* Kiri: Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali</span>
        </button>

        {/* Tengah: Finalisasi Pilihan Investasi + Badge */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="submit"
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255] focus:outline-none focus:ring-2 focus:ring-[#0D7377]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span>Finalisasi Pilihan Investasi</span>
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

        {/* Kanan: Lanjut */}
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
