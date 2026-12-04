"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Gauge,
  Lock,
  Shuffle,
} from "lucide-react";
import {
  RISK_QUESTIONS,
  calculateRiskProfile,
  generateShuffledQuestionOrder,
  isValidQuestionOrderMap,
  getOrderedOptionsForQuestion,
} from "@/utils/riskScoring";
import { QUIZ_ORDER_STORAGE_KEY } from "@/context/InvestmentContext";

const QUIZ_ORDER_EVENT = "tracves_quiz_order_change_v5";

let cachedQuizOrderRaw = null;
let cachedQuizOrderParsed = null;

function getClientQuizOrderSnapshot() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(QUIZ_ORDER_STORAGE_KEY);
    if (!raw) return null;
    if (raw === cachedQuizOrderRaw) return cachedQuizOrderParsed;
    const parsed = JSON.parse(raw);
    if (!isValidQuestionOrderMap(parsed, RISK_QUESTIONS)) return null;
    cachedQuizOrderRaw = raw;
    cachedQuizOrderParsed = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function getServerQuizOrderSnapshot() {
  return null;
}

function subscribeQuizOrder(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e || !e.key || e.key === QUIZ_ORDER_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(QUIZ_ORDER_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(QUIZ_ORDER_EVENT, callback);
  };
}

function writeQuizOrder(orderMap) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(orderMap);
    cachedQuizOrderRaw = serialized;
    cachedQuizOrderParsed = orderMap;
    window.localStorage.setItem(QUIZ_ORDER_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(QUIZ_ORDER_EVENT));
  } catch {
    // Abaikan error kuota penyimpanan browser
  }
}

export default function StepRiskQuiz({
  draftAnswers,
  finalizedAnswers,
  isFinalized,
  onDraftChange,
  onFinalize,
  onBack,
  onNext,
}) {
  const [showValidationError, setShowValidationError] = useState(false);

  const optionOrderMap = useSyncExternalStore(
    subscribeQuizOrder,
    getClientQuizOrderSnapshot,
    getServerQuizOrderSnapshot
  );

  // Acak urutan opsi dengan Fisher-Yates hanya di sisi klien setelah mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const existing = getClientQuizOrderSnapshot();
    if (!existing) {
      const freshOrder = generateShuffledQuestionOrder(RISK_QUESTIONS);
      writeQuizOrder(freshOrder);
    }
  }, []);

  const answeredCount = RISK_QUESTIONS.filter(
    (q) =>
      Number.isFinite(Number(draftAnswers[q.id])) &&
      Number(draftAnswers[q.id]) >= 1 &&
      Number(draftAnswers[q.id]) <= 4
  ).length;
  const totalQuestions = RISK_QUESTIONS.length;
  const isDraftComplete = answeredCount === totalQuestions;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  // Skoring resmi HANYA dihitung dari finalizedAnswers saat sudah difinalisasi
  const finalizedRiskSummary =
    isFinalized && finalizedAnswers
      ? calculateRiskProfile(finalizedAnswers)
      : null;

  const handleSelectOption = (questionId, score) => {
    onDraftChange({
      ...draftAnswers,
      [questionId]: score,
    });
    if (showValidationError) {
      setShowValidationError(false);
    }
  };

  const handleResetAndShuffle = () => {
    onDraftChange({});
    setShowValidationError(false);
    const freshOrder = generateShuffledQuestionOrder(RISK_QUESTIONS);
    writeQuizOrder(freshOrder);
  };

  const handleFinalizeClick = (e) => {
    e.preventDefault();
    if (!isDraftComplete) {
      setShowValidationError(true);
      return;
    }
    setShowValidationError(false);
    onFinalize({ ...draftAnswers });
  };

  return (
    <form onSubmit={handleFinalizeClick} className="space-y-6" noValidate>
      {/* Header Section + Finalization Status Badge */}
      <div className="border-b border-stone-200/80 pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1.5 text-[14px] sm:text-base font-semibold text-[#1B4332]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1B4332]" />
              <span>Langkah 2 dari 5 — Profil Risiko Investor</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold text-[#18181B] sm:text-3xl lg:text-4xl break-words">
              Kuesioner Profil Risiko
            </h2>
            <p className="mt-1.5 text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
              Urutan pilihan A–D diacak secara objektif tiap sesi. Pilih jawaban
              yang paling sesuai, lalu tekan{" "}
              <strong className="text-[#18181B]">
                Finalisasi Jawaban Kuesioner
              </strong>{" "}
              untuk menghitung skor dan mengunci profil risiko Anda.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0 w-full sm:w-auto">
            <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
              {isFinalized ? (
                <span className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2 text-[14px] sm:text-base font-bold text-[#1B4332]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />
                  <span>Sudah Difinalisasi</span>
                </span>
              ) : (
                <span className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-amber-200 bg-[#FFFBEB] px-4 py-2 text-[14px] sm:text-base font-bold text-[#B45309]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Belum Difinalisasi</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleResetAndShuffle}
                title="Reset jawaban kuesioner dan acak ulang posisi pilihan"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-[14px] sm:text-base font-semibold text-zinc-700 transition hover:border-[#1B4332] hover:bg-[#ECFDF5] hover:text-[#18181B] cursor-pointer"
              >
                <Shuffle className="h-4 w-4 shrink-0 text-[#1B4332]" />
                <span>Reset Kuesioner</span>
              </button>
            </div>

            <div className="rounded-xl border border-stone-200/80 bg-[#F6F7F5] px-4 py-2.5 sm:text-right">
              <div className="text-[14px] sm:text-base font-medium text-zinc-700">
                Progres Draft:{" "}
                <strong className="tabular-nums text-[#18181B]">
                  {answeredCount} / {totalQuestions}
                </strong>{" "}
                Pertanyaan
              </div>
              <div className="mt-1.5 h-2 w-full sm:w-48 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-[#1B4332] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4 sm:space-y-5">
        {RISK_QUESTIONS.map((q, index) => {
          const selectedScore = draftAnswers[q.id];
          const isUnanswered = showValidationError && !selectedScore;
          const orderedOptions = getOrderedOptionsForQuestion(q, optionOrderMap);

          return (
            <div
              key={q.id}
              className={`p-4 sm:p-6 rounded-2xl border shadow-xs transition ${
                isUnanswered
                  ? "border-amber-300 bg-[#FFFBEB]/60"
                  : selectedScore
                  ? "border-stone-300 bg-[#F6F7F5] ring-1 ring-stone-200"
                  : "border-stone-200/80 bg-[#F6F7F5]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-200/75 px-3 py-1 text-[13px] sm:text-base font-bold text-[#18181B]">
                  Pertanyaan {index + 1} · {q.category}
                </span>
                {selectedScore ? (
                  <span className="inline-flex items-center gap-1.5 text-[14px] sm:text-base font-bold text-[#1B4332]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B4332]" />
                    <span>Dipilih</span>
                  </span>
                ) : isUnanswered ? (
                  <span className="inline-flex items-center gap-1.5 text-[14px] sm:text-base font-bold text-[#B45309]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Wajib dipilih</span>
                  </span>
                ) : null}
              </div>

              <h3 className="mt-3 text-lg sm:text-xl font-bold leading-relaxed text-[#18181B] break-words">
                {q.question}
              </h3>

              {/* Mobile: 1 kolom bersih; sm+: Tata letak 2x2 vertikal A (kiri atas), B (kiri bawah), C (kanan atas), D (kanan bawah) */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-2 sm:grid-flow-col gap-2.5 sm:gap-3.5">
                {orderedOptions.map((opt, optIndex) => {
                  const isSelected = Number(selectedScore) === opt.score;
                  const optionLetter = ["A", "B", "C", "D"][optIndex] || "";
                  return (
                    <button
                      key={`${q.id}-${opt.score}`}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.score)}
                      className={`min-h-[44px] flex items-start gap-3 p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#1B4332] bg-[#ECFDF5] ring-2 ring-[#A7F3D0]"
                          : "border-stone-200/80 bg-white hover:border-stone-300 hover:bg-[#F6F7F5]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm sm:text-base font-extrabold transition ${
                          isSelected
                            ? "bg-[#1B4332] text-white"
                            : "bg-stone-200 text-[#18181B]"
                        }`}
                      >
                        {optionLetter}
                      </span>
                      <span
                        className={`text-[15px] sm:text-base leading-relaxed break-words ${
                          isSelected
                            ? "font-semibold text-[#18181B]"
                            : "font-medium text-zinc-700"
                        }`}
                      >
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Hasil Resmi Profil Risiko (Hanya muncul setelah difinalisasi) */}
      {isFinalized && finalizedRiskSummary ? (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#ECFDF5] border border-[#A7F3D0] p-4 sm:p-6 rounded-2xl">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 text-[14px] sm:text-base font-bold uppercase tracking-wider text-[#1B4332]">
              <Gauge className="h-4 w-4 shrink-0 text-[#1B4332]" />
              <span>Data langkah ini telah difinalisasi &amp; terkunci</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="text-xl sm:text-2xl font-extrabold text-[#18181B]">
                Profil Risiko: {finalizedRiskSummary.profile.name}
              </span>
              <span className="rounded-full border border-[#A7F3D0] bg-white px-3.5 py-1 text-[14px] sm:text-base font-bold tabular-nums text-[#1B4332]">
                Skor {finalizedRiskSummary.totalScore} /{" "}
                {finalizedRiskSummary.maxScore}
              </span>
            </div>
            <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
              {finalizedRiskSummary.profile.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 w-full md:w-auto">
            {finalizedRiskSummary.profile.allocation.map((alloc) => (
              <div
                key={alloc.label}
                className="rounded-xl border border-[#A7F3D0] bg-white px-3.5 py-2.5 text-[14px] sm:text-base shadow-xs min-w-0"
              >
                <div className="text-lg font-extrabold tabular-nums text-[#1B4332]">
                  {alloc.percentage}%
                </div>
                <div className="font-semibold text-zinc-700 break-words">
                  {alloc.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-[#FFFBEB] p-4 sm:p-5 text-[15px] sm:text-base text-[#B45309]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
          <div className="space-y-1 min-w-0">
            <div className="font-bold">
              Perubahan belum difinalisasi — Skor profil risiko belum dikunci
            </div>
            <p className="text-[14px] sm:text-base leading-relaxed break-words">
              Setelah menjawab seluruh {totalQuestions} pertanyaan, tekan tombol{" "}
              <strong>&ldquo;Finalisasi Jawaban Kuesioner&rdquo;</strong> untuk
              mengunci jawaban dan menghitung profil risiko Anda.
            </p>
          </div>
        </div>
      )}

      {showValidationError && !isDraftComplete && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-300 bg-[#FFFBEB] px-4 py-3.5 text-[15px] sm:text-base font-semibold text-[#B45309]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>
            Mohon lengkapi seluruh {totalQuestions} pertanyaan terlebih dahulu
            sebelum melakukan finalisasi.
          </span>
        </div>
      )}

      {/* Action Footer 3 Posisi */}
      <div className="w-full flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pt-6 border-t border-stone-200/80">
        {/* Posisi Kiri: Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-[15px] sm:text-base font-semibold text-zinc-700 transition hover:bg-[#F6F7F5] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Kembali</span>
        </button>

        {/* Posisi Tengah: Finalisasi Jawaban Kuesioner + Badge Status */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="submit"
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 sm:px-6 py-3 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#143326] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span>Finalisasi Jawaban Kuesioner</span>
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

        {/* Posisi Kanan: Lanjut ke Langkah Berikutnya */}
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
