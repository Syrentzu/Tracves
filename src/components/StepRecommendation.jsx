"use client";

import { useState } from "react";
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Search,
  ExternalLink,
  ShieldCheck,
  Layers,
  Scale,
  Building2,
  Info,
} from "lucide-react";
import {
  ALL_INSTRUMENTS,
  getInstrumentsForProfile,
  OJK_VERIFICATION_NOTE,
} from "@/utils/riskScoring";
import { formatIDR, formatPercent, toSafeNumber } from "@/utils/investmentMath";

export default function StepRecommendation({
  liveSyncedState,
  draftPortfolioConfig,
  finalizedPortfolioConfig,
  isFinalized,
  onDraftInstrumentChange,
  onFinalize,
  onBack,
  onNext,
}) {
  const { riskSummary, portfolioResolution, activeInstrument } = liveSyncedState;

  const [searchQuery, setSearchQuery] = useState("");
  const [profileFilter, setProfileFilter] = useState("all");
  const [capitalFilter, setCapitalFilter] = useState("all");
  const [liquidityFilter, setLiquidityFilter] = useState("all");

  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [compareIds, setCompareIds] = useState(["rdpu", "sbn-ritel"]);

  const selectionMode = draftPortfolioConfig?.selectionMode || "single";
  const selectedInstrumentId =
    draftPortfolioConfig?.selectedInstrumentId || activeInstrument.id;
  const portfolioMix = draftPortfolioConfig?.portfolioMix || [
    { instrumentId: "rdpu", weightPct: 50 },
    { instrumentId: "rdpt", weightPct: 50 },
  ];

  // Filter instrumen berdasarkan pencarian & filter UI
  const filteredInstruments = ALL_INSTRUMENTS.filter((inst) => {
    const matchQuery =
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.exampleProducts.some((p) =>
        p.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchProfile =
      profileFilter === "all" ||
      inst.recommendedProfiles.includes(profileFilter);

    const matchCapital =
      capitalFilter === "all" ||
      (capitalFilter === "100k" && inst.minInvestmentAmount <= 100000) ||
      (capitalFilter === "1jt" && inst.minInvestmentAmount <= 1000000);

    const matchLiquidity =
      liquidityFilter === "all" || inst.liquidityTier === liquidityFilter;

    return matchQuery && matchProfile && matchCapital && matchLiquidity;
  });

  const handleSelectSingle = (instId) => {
    onDraftInstrumentChange({
      selectionMode: "single",
      selectedInstrumentId: instId,
      portfolioMix,
    });
  };

  const handleModeSwitch = (mode) => {
    onDraftInstrumentChange({
      selectionMode: mode,
      selectedInstrumentId,
      portfolioMix,
    });
  };

  const handleMixWeightChange = (index, nextWeight) => {
    const updated = [...portfolioMix];
    updated[index] = {
      ...updated[index],
      weightPct: Math.max(0, Math.min(100, Number(nextWeight) || 0)),
    };
    onDraftInstrumentChange({
      selectionMode: "mix",
      selectedInstrumentId,
      portfolioMix: updated,
    });
  };

  const handleAddMixItem = (instId) => {
    if (portfolioMix.length >= 3) return;
    if (portfolioMix.some((m) => m.instrumentId === instId)) return;
    const updated = [...portfolioMix, { instrumentId: instId, weightPct: 20 }];
    const total = updated.reduce((s, m) => s + m.weightPct, 0);
    const normalized = updated.map((m) => ({
      ...m,
      weightPct: Math.round((m.weightPct / total) * 100),
    }));
    onDraftInstrumentChange({
      selectionMode: "mix",
      selectedInstrumentId,
      portfolioMix: normalized,
    });
  };

  const handleRemoveMixItem = (index) => {
    if (portfolioMix.length <= 1) return;
    const updated = portfolioMix.filter((_, idx) => idx !== index);
    const total = updated.reduce((s, m) => s + m.weightPct, 0);
    const normalized = updated.map((m) => ({
      ...m,
      weightPct: Math.round((m.weightPct / total) * 100),
    }));
    onDraftInstrumentChange({
      selectionMode: "mix",
      selectedInstrumentId,
      portfolioMix: normalized,
    });
  };

  const handleFinalizeClick = (e) => {
    e.preventDefault();
    onFinalize({
      selectionMode,
      selectedInstrumentId,
      portfolioMix,
    });
  };

  return (
    <form onSubmit={handleFinalizeClick} className="space-y-6" noValidate>
      {/* Header Section + Status Badge */}
      <div className="flex flex-col gap-3.5 border-b border-[#D5E5E5] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#0D7377]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Langkah 4 dari 5 — Katalog &amp; Saran Produk OJK</span>
          </div>

          {isFinalized ? (
            <span className="min-h-[40px] inline-flex items-center gap-2 rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-1.5 text-[14px] font-bold text-[#0D7377]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />
              <span>Terkunci</span>
            </span>
          ) : (
            <span className="min-h-[40px] inline-flex items-center gap-2 rounded-full border border-[#FAD2C8] bg-[#FFF5F2] px-4 py-1.5 text-[14px] font-bold text-[#C24B31]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#E06D53]" />
              <span>Belum Terkunci</span>
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold text-[#1E293B] sm:text-3xl break-words">
            Pilih Instrumen atau Portofolio Resmi OJK
          </h2>
          <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Pilih 1 produk utama atau buat kombinasi portofolio campuran (1–3 instrumen).
            Tekan <strong className="text-[#1E293B]">Finalisasi Pilihan Produk</strong> untuk mengunci.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={() => setCompareModalOpen(true)}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-4 py-2.5 text-[14px] sm:text-base font-bold text-[#0D7377] transition hover:bg-[#E6F4F4] cursor-pointer"
          >
            <Scale className="h-4 w-4 shrink-0" />
            <span>Bandingkan 2 Produk</span>
          </button>
        </div>
      </div>

      {/* Mode Selector (Single vs Mix Portofolio) */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4">
        <span className="text-[15px] font-bold text-[#1E293B]">Mode Pilihan:</span>
        <button
          type="button"
          onClick={() => handleModeSwitch("single")}
          className={`min-h-[44px] rounded-xl px-4 py-2.5 text-[14px] sm:text-base font-bold transition cursor-pointer ${
            selectionMode === "single"
              ? "bg-[#0D7377] text-white shadow-xs"
              : "bg-white text-[#475569] border border-[#D5E5E5] hover:bg-[#F4F9F9]"
          }`}
        >
          Pilih 1 Produk Utama
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch("mix")}
          className={`min-h-[44px] rounded-xl px-4 py-2.5 text-[14px] sm:text-base font-bold transition cursor-pointer ${
            selectionMode === "mix"
              ? "bg-[#0D7377] text-white shadow-xs"
              : "bg-white text-[#475569] border border-[#D5E5E5] hover:bg-[#F4F9F9]"
          }`}
        >
          Simulasi Mix Portofolio (1–3 Instrumen)
        </button>
      </div>

      {/* Jika Mode Mix Portofolio Aktif */}
      {selectionMode === "mix" && (
        <div className="space-y-4 rounded-2xl border border-[#B8DFDF] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-[#1E293B]">
              Komposisi Portofolio Campuran (Total Bobot: 100%)
            </h3>
            <span className="rounded-full bg-[#E6F4F4] px-3 py-1 text-sm font-bold text-[#0D7377]">
              {portfolioMix.length} / 3 Instrumen
            </span>
          </div>

          <div className="space-y-3">
            {portfolioMix.map((mixEntry, idx) => {
              const inst = ALL_INSTRUMENTS.find(
                (i) => i.id === mixEntry.instrumentId
              );
              return (
                <div
                  key={mixEntry.instrumentId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-4"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#1E293B] text-base truncate">
                      {inst?.name || mixEntry.instrumentId}
                    </div>
                    <div className="text-sm text-[#475569]">
                      Return Kotor: {inst?.grossReturnPct}%/thn · Pajak: {inst?.taxLabel}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={mixEntry.weightPct}
                        onChange={(e) =>
                          handleMixWeightChange(idx, e.target.value)
                        }
                        className="w-16 rounded-lg border border-[#D5E5E5] bg-white px-2.5 py-1.5 text-center font-bold text-[#1E293B]"
                      />
                      <span className="font-bold text-[#1E293B]">%</span>
                    </div>
                    {portfolioMix.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMixItem(idx)}
                        className="rounded-lg border border-[#FAD2C8] bg-[#FFF5F2] px-3 py-1.5 text-sm font-bold text-[#C24B31] hover:bg-[#FAD2C8]"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 text-[#0D7377]">
            <div className="text-sm font-semibold">
              Kombinasi Tertimbang Aktif: Return Kotor Rata-rata{" "}
              <strong>{portfolioResolution.effectiveInstrument.grossReturnPct}%/thn</strong>
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[#475569]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk, kategori, atau contoh manajer investasi..."
            className="min-h-[44px] w-full rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] pl-10 pr-4 py-3 text-[15px] font-medium text-[#1E293B] placeholder:text-[#475569] focus:outline-none focus:ring-2 focus:ring-[#0D7377]/20"
          />
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <select
            value={profileFilter}
            onChange={(e) => setProfileFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-2 text-[14px] font-semibold text-[#1E293B]"
          >
            <option value="all">Semua Profil Risiko</option>
            <option value="sangat-konservatif">Sangat Konservatif</option>
            <option value="konservatif">Konservatif</option>
            <option value="moderat">Moderat</option>
            <option value="moderat-agresif">Moderat-Agresif</option>
            <option value="agresif">Agresif</option>
          </select>

          <select
            value={capitalFilter}
            onChange={(e) => setCapitalFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] px-3.5 py-2 text-[14px] font-semibold text-[#1E293B]"
          >
            <option value="all">Semua Modal</option>
            <option value="100k">&lt;= Rp 100 rb</option>
            <option value="1jt">&lt;= Rp 1 jt</option>
          </select>
        </div>
      </div>

      {/* Grid Katalog Produk OJK */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredInstruments.map((inst) => {
          const isSelected =
            selectionMode === "single" && selectedInstrumentId === inst.id;
          const isInMix = portfolioMix.some(
            (m) => m.instrumentId === inst.id
          );

          return (
            <div
              key={inst.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                isSelected
                  ? "border-[#0D7377] bg-[#E6F4F4]/80 ring-2 ring-[#B8DFDF] shadow-sm"
                  : "border-[#D5E5E5] bg-[#F4F9F9] hover:border-[#B8DFDF]"
              }`}
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-white border border-[#D5E5E5] px-2.5 py-1 text-xs font-bold text-[#0D7377]">
                    {inst.badge}
                  </span>
                  <span className="text-xs font-bold text-[#475569]">
                    {inst.riskLevel}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-[#1E293B] break-words">
                    {inst.name}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#475569] line-clamp-2">
                    {inst.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-white border border-[#D5E5E5] p-3 text-xs">
                  <div>
                    <span className="text-[#475569]">Return Kotor:</span>
                    <div className="font-extrabold text-[#0D7377] text-sm">
                      {inst.grossReturnPct}% /thn
                    </div>
                  </div>
                  <div>
                    <span className="text-[#475569]">Pajak PPh:</span>
                    <div className="font-extrabold text-[#1E293B] text-sm">
                      {inst.taxLabel}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[#475569]">
                  <div>
                    <strong>Min Modal:</strong> {inst.minInvestment}
                  </div>
                  <div>
                    <strong>Likuiditas:</strong> {inst.liquidity}
                  </div>
                  <div className="truncate">
                    <strong>Contoh Platform Resmi:</strong> {inst.platforms?.[0]}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#D5E5E5] flex items-center justify-between gap-2">
                {selectionMode === "single" ? (
                  <button
                    type="button"
                    onClick={() => handleSelectSingle(inst.id)}
                    className={`min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                      isSelected
                        ? "bg-[#0D7377] text-white"
                        : "bg-white border border-[#D5E5E5] text-[#1E293B] hover:bg-[#E6F4F4]"
                    }`}
                  >
                    {isSelected ? "Terpilih Sebagai Utama" : "Pilih Produk Ini"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isInMix || portfolioMix.length >= 3}
                    onClick={() => handleAddMixItem(inst.id)}
                    className={`min-h-[44px] w-full rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      isInMix
                        ? "bg-[#E6F4F4] text-[#0D7377] border border-[#B8DFDF] cursor-default"
                        : "bg-[#0D7377] text-white hover:bg-[#095255] cursor-pointer"
                    }`}
                  >
                    {isInMix ? "Sudah di Mix" : "+ Tambahkan ke Mix"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* OJK Legal Notice Footer */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 text-[13px] sm:text-base text-[#1E293B]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7377]" />
        <span>{OJK_VERIFICATION_NOTE}</span>
      </div>

      {/* Status Finalisasi */}
      {isFinalized ? (
        <div className="flex items-center gap-3 rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-4 text-[#0D7377]">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#14B8A6]" />
          <span className="font-bold text-sm sm:text-base">
            Pilihan produk / portofolio langkah ini telah difinalisasi &amp; terkunci.
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-[#FAD2C8] bg-[#FFF5F2] p-4 text-[#C24B31]">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#E06D53]" />
          <span className="font-bold text-sm sm:text-base">
            Perubahan belum difinalisasi. Tekan tombol Finalisasi di bawah untuk mengunci pilihan.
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
            <span>Finalisasi Pilihan Produk</span>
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

      {/* Head-to-Head Compare Modal */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="text-xl font-extrabold text-[#1E293B]">
                Bandingkan 2 Produk Head-to-Head
              </h3>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-bold text-gray-700 hover:bg-gray-200"
              >
                Tutup
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              {[0, 1].map((compareIdx) => (
                <div key={compareIdx} className="space-y-3">
                  <select
                    value={compareIds[compareIdx]}
                    onChange={(e) => {
                      const updated = [...compareIds];
                      updated[compareIdx] = e.target.value;
                      setCompareIds(updated);
                    }}
                    className="w-full rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-2.5 text-sm font-bold text-[#1E293B]"
                  >
                    {ALL_INSTRUMENTS.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>

                  {(() => {
                    const inst =
                      ALL_INSTRUMENTS.find(
                        (i) => i.id === compareIds[compareIdx]
                      ) || ALL_INSTRUMENTS[0];
                    return (
                      <div className="rounded-xl border border-[#D5E5E5] bg-[#F4F9F9] p-4 space-y-2 text-xs sm:text-sm">
                        <div>
                          <strong>Kategori:</strong> {inst.category}
                        </div>
                        <div>
                          <strong>Return Kotor:</strong> {inst.grossReturnPct}%/thn
                        </div>
                        <div>
                          <strong>Pajak:</strong> {inst.taxLabel}
                        </div>
                        <div>
                          <strong>Risiko Utama:</strong> {inst.mainRisk}
                        </div>
                        <div>
                          <strong>Likuiditas:</strong> {inst.liquidity}
                        </div>
                        <div>
                          <strong>Min Modal:</strong> {inst.minInvestment}
                        </div>
                        <div>
                          <strong>Platform Resmi:</strong> {inst.platforms?.[0]}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
