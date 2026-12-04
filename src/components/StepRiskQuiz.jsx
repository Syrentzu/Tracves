"use client";

import { useState } from "react";
import {
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Gauge,
  Lock,
} from "lucide-react";
import { RISK_QUESTIONS, calculateRiskProfile } from "@/utils/riskScoring";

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
      <div className="border-b border-stone-200 pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-yellow-50 px-3.5 py-1.5 text-base font-semibold text-amber-800">
              <ShieldCheck className="h-4 w-4 text-amber-700" />
              Langkah 2 dari 5 — Profil Risiko Investor
            </div>
            <h2 className="mt-3 text-2xl font-extrabold text-stone-800 sm:text-3xl">
              Kuesioner Profil Risiko
            </h2>
            <p className="mt-1.5 text-base leading-relaxed text-stone-600">
              Pilih jawaban yang paling sesuai, lalu tekan{" "}
              <strong className="text-stone-800">
                Finalisasi Jawaban Kuesioner
              </strong>{" "}
              untuk menghitung skor dan mengunci profil risiko Anda.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2.5 shrink-0">
            {isFinalized ? (
              <span className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-base font-bold text-stone-800">
                <CheckCircle2 className="h-4 w-4 text-amber-700" />
                Sudah Difinalisasi
              </span>
            ) : (
              <span className="inline-flex items-center justify-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-base font-bold text-orange-800">
                <AlertTriangle className="h-4 w-4" />
                Belum Difinalisasi
              </span>
            )}

            <div className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 sm:text-right">
              <div className="text-base font-medium text-stone-600">
                Progres Draft:{" "}
                <strong className="tabular-nums text-stone-800">
                  {answeredCount} / {totalQuestions}
                </strong>{" "}
                Pertanyaan
              </div>
              <div className="mt-1.5 h-2 w-full sm:w-48 overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-amber-700 transition-all duration-300"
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

          return (
            <div
              key={q.id}
              className={`p-5 sm:p-6 rounded-2xl border shadow-xs transition ${
                isUnanswered
                  ? "border-orange-300 bg-orange-50/50"
                  : selectedScore
                  ? "border-stone-300 bg-stone-50 ring-1 ring-stone-200"
                  : "border-stone-200 bg-stone-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-200/70 px-3 py-1 text-base font-bold text-stone-700">
                  Pertanyaan {index + 1} · {q.category}
                </span>
                {selectedScore ? (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-stone-700">
                    <CheckCircle2 className="h-4 w-4 text-amber-700" />
                    Dipilih
                  </span>
                ) : isUnanswered ? (
                  <span className="inline-flex items-center gap-1.5 text-base font-bold text-orange-800">
                    <AlertCircle className="h-4 w-4" />
                    Wajib dipilih
                  </span>
                ) : null}
              </div>

              <h3 className="mt-3.5 text-lg font-bold leading-relaxed text-stone-800">
                {q.question}
              </h3>

              {/* Tata Letak Khusus Opsi A (Kiri Atas), B (Kiri Bawah), C (Kanan Atas), D (Kanan Bawah) */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-2 sm:grid-flow-col gap-3.5">
                {q.options.map((opt, optIndex) => {
                  const isSelected = selectedScore === opt.score;
                  const optionLetter = ["A", "B", "C", "D"][optIndex] || "";
                  return (
                    <button
                      key={opt.score}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.score)}
                      className={`flex items-start gap-3.5 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-amber-400 bg-yellow-50 ring-2 ring-amber-200"
                          : "border-stone-200 bg-stone-100/80 hover:border-stone-300 hover:bg-white"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-base font-extrabold transition ${
                          isSelected
                            ? "bg-amber-700 text-white"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {optionLetter}
                      </span>
                      <span
                        className={`text-base leading-relaxed ${
                          isSelected
                            ? "font-semibold text-stone-900"
                            : "font-medium text-stone-700"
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
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-yellow-50/90 border border-amber-200 p-5 sm:p-6 rounded-2xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-base font-bold uppercase tracking-wider text-amber-800">
              <Gauge className="h-4 w-4 text-amber-700" />
              Data langkah ini telah difinalisasi &amp; terkunci
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl font-extrabold text-stone-800">
                Profil Risiko: {finalizedRiskSummary.profile.name}
              </span>
              <span className="rounded-full border border-amber-200 bg-stone-50 px-3.5 py-1 text-base font-bold tabular-nums text-amber-800">
                Skor {finalizedRiskSummary.totalScore} /{" "}
                {finalizedRiskSummary.maxScore}
              </span>
            </div>
            <p className="text-base leading-relaxed text-stone-700">
              {finalizedRiskSummary.profile.tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
            {finalizedRiskSummary.profile.allocation.map((alloc) => (
              <div
                key={alloc.label}
                className="rounded-xl border border-amber-200 bg-stone-50 px-4 py-2.5 text-base shadow-xs"
              >
                <div className="text-lg font-extrabold tabular-nums text-amber-700">
                  {alloc.percentage}%
                </div>
                <div className="font-semibold text-stone-700">{alloc.label}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 sm:p-5 text-base text-orange-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-800" />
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
        <div className="flex items-center gap-2.5 rounded-xl border border-orange-300 bg-orange-50 px-4 py-3.5 text-base font-semibold text-orange-800">
          <AlertCircle className="h-5 w-5 shrink-0" />
          Mohon lengkapi seluruh {totalQuestions} pertanyaan terlebih dahulu
          sebelum melakukan finalisasi.
        </div>
      )}

      {/* Action Footer 3 Posisi (Kiri - Tengah - Kanan dengan justify-between) */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t border-stone-200">
        {/* Posisi Kiri: Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-5 py-3.5 text-base font-semibold text-stone-700 transition hover:bg-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>

        {/* Posisi Tengah: Finalisasi Jawaban Kuesioner + Badge Status */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-700 px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-amber-800 focus:outline-none focus:ring-2 focus:ring-amber-200 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            Finalisasi Jawaban Kuesioner
          </button>
          <span
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-base font-bold ${
              isFinalized
                ? "border-stone-300 bg-stone-50 text-stone-800"
                : "border-orange-200 bg-orange-50 text-orange-800"
            }`}
          >
            {isFinalized ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-amber-700" />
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
              ? "bg-stone-800 text-stone-50 shadow-sm hover:bg-stone-700 cursor-pointer"
              : "border border-stone-200 bg-stone-200/70 text-stone-400 cursor-not-allowed"
          }`}
        >
          Lanjut ke Langkah Berikutnya
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
