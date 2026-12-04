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
      <div className="border-b border-zinc-200 pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#CCFBF1] bg-[#F0FDF9] px-3.5 py-1.5 text-base font-semibold text-[#1F5E4B]">
              <ShieldCheck className="h-4 w-4 text-[#335C67]" />
              Langkah 2 dari 5 — Profil Risiko Investor
            </div>
            <h2 className="mt-3 text-2xl font-extrabold text-[#1F1F23] sm:text-3xl">
              Kuesioner Profil Risiko
            </h2>
            <p className="mt-1.5 text-base leading-relaxed text-zinc-700">
              Urutan pilihan A–D diacak secara objektif tiap sesi. Pilih jawaban
              yang paling sesuai, lalu tekan{" "}
              <strong className="text-[#1F1F23]">
                Finalisasi Jawaban Kuesioner
              </strong>{" "}
              untuk menghitung skor dan mengunci profil risiko Anda.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {isFinalized ? (
                <span className="inline-flex items-center justify-center gap-2 rounded-full border border-[#A7F3D0] bg-[#F0FDF9] px-4 py-2 text-base font-bold text-[#1F5E4B]">
                  <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
                  Sudah Difinalisasi
                </span>
              ) : (
                <span className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-base font-bold text-[#92400E]">
                  <AlertTriangle className="h-4 w-4" />
                  Belum Difinalisasi
                </span>
              )}

              <button
                type="button"
                onClick={handleResetAndShuffle}
                title="Reset jawaban kuesioner dan acak ulang posisi pilihan"
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-base font-semibold text-zinc-700 transition hover:border-[#335C67] hover:bg-[#F0FDF9] hover:text-[#1F1F23] cursor-pointer"
              >
                <Shuffle className="h-4 w-4 text-[#335C67]" />
                Reset Kuesioner
              </button>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-gray-50 px-4 py-2.5 sm:text-right">
              <div className="text-base font-medium text-zinc-700">
                Progres Draft:{" "}
                <strong className="tabular-nums text-[#1F1F23]">
                  {answeredCount} / {totalQuestions}
                </strong>{" "}
                Pertanyaan
              </div>
              <div className="mt-1.5 h-2 w-full sm:w-48 overflow-hidden rounded-full bg-zinc-200">
                <div
                  className="h-full rounded-full bg-[#257A61] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {RISK_QUESTIONS.map((q, index) => {
          const selectedScore = draftAnswers[q.id];
          const isUnanswered = showValidationError && !selectedScore;
          const orderedOptions = getOrderedOptionsForQuestion(q, optionOrderMap);

          return (
            <div
              key={q.id}
              className={`p-5 sm:p-6 rounded-2xl border shadow-xs transition ${
                isUnanswered
                  ? "border-amber-300 bg-amber-50/50"
                  : selectedScore
                  ? "border-zinc-300 bg-gray-50 ring-1 ring-zinc-200"
                  : "border-zinc-200 bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-200/70 px-3 py-1 text-base font-bold text-[#1F1F23]">
                  Pertanyaan {index + 1} · {q.category}
                </span>
                {selectedScore ? (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#1F5E4B]">
                    <CheckCircle2 className="h-4 w-4 text-[#257A61]" />
                    Dipilih
                  </span>
                ) : isUnanswered ? (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#92400E]">
                    <AlertCircle className="h-4 w-4" />
                    Wajib dipilih
                  </span>
                ) : null}
              </div>

              <h3 className="mt-3.5 text-lg font-bold leading-relaxed text-[#1F1F23]">
                {q.question}
              </h3>

              {/* Tata Letak Khusus Opsi A (Kiri Atas), B (Kiri Bawah), C (Kanan Atas), D (Kanan Bawah) */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-2 sm:grid-flow-col gap-3.5">
                {orderedOptions.map((opt, optIndex) => {
                  const isSelected = Number(selectedScore) === opt.score;
                  const optionLetter = ["A", "B", "C", "D"][optIndex] || "";
                  return (
                    <button
                      key={`${q.id}-${opt.score}`}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.score)}
                      className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#257A61] bg-[#F0FDF9] ring-2 ring-[#A7F3D0]"
                          : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base font-extrabold transition ${
                          isSelected
                            ? "bg-[#335C67] text-white"
                            : "bg-zinc-200 text-[#1F1F23]"
                        }`}
                      >
                        {optionLetter}
                      </span>
                      <span
                        className={`text-base leading-relaxed ${
                          isSelected
                            ? "font-semibold text-[#1F1F23]"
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
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#F0FDF9] border border-[#A7F3D0] p-5 sm:p-6 rounded-2xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[#1F5E4B]">
              <Gauge className="h-4 w-4 text-[#257A61]" />
              Data langkah ini telah difinalisasi &amp; terkunci
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl font-extrabold text-[#1F1F23]">
                Profil Risiko: {finalizedRiskSummary.profile.name}
              </span>
              <span className="rounded-full border border-[#CCFBF1] bg-white px-3.5 py-1 text-base font-bold tabular-nums text-[#335C67]">
                Skor {finalizedRiskSummary.totalScore} /{" "}
                {finalizedRiskSummary.maxScore}
              </span>
            </div>
            <p className="text-base leading-relaxed text-zinc-700">
              {finalizedRiskSummary.profile.tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
            {finalizedRiskSummary.profile.allocation.map((alloc) => (
              <div
                key={alloc.label}
                className="rounded-xl border border-[#CCFBF1] bg-white px-4 py-2.5 text-base shadow-xs"
              >
                <div className="text-lg font-extrabold tabular-nums text-[#335C67]">
                  {alloc.percentage}%
                </div>
                <div className="font-semibold text-zinc-700">{alloc.label}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5 text-base text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E]" />
          <div className="space-y-1">
            <div className="font-bold">
              Perubahan belum difinalisasi — Skor profil risiko belum dikunci
            </div>
            <p className="text-base leading-relaxed">
              Setelah menjawab seluruh {totalQuestions} pertanyaan, tekan tombol{" "}
              <strong>&ldquo;Finalisasi Jawaban Kuesioner&rdquo;</strong> di
              tengah bawah untuk mengunci jawaban dan menghitung profil risiko
              Anda.
            </p>
          </div>
        </div>
      )}

      {showValidationError && !isDraftComplete && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-base font-semibold text-[#92400E]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          Mohon lengkapi seluruh {totalQuestions} pertanyaan terlebih dahulu
          sebelum melakukan finalisasi.
        </div>
      )}

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan dengan justify-between) */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t border-zinc-200">
        {/* Posisi Kiri: Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3.5 text-base font-semibold text-zinc-700 transition hover:bg-gray-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>

        {/* Posisi Tengah: Finalisasi Jawaban Kuesioner + Badge Status */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750] focus:outline-none focus:ring-2 focus:ring-[#335C67]/30 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            Finalisasi Jawaban Kuesioner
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
