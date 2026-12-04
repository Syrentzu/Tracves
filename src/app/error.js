"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    if (error && process.env.NODE_ENV !== "production") {
      console.error("tracves error boundary:", error);
    }
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl py-10">
      <div className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-10 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-[#92400E]">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-base font-bold text-[#92400E]">
            Gangguan Sementara Halaman
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1F23]">
            Terjadi Kesalahan Saat Memuat Tampilan
          </h1>
          <p className="text-base leading-relaxed text-zinc-700">
            Jangan khawatir, data rencana investasi Anda tetap tersimpan aman di{" "}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[#1F1F23]">
              localStorage
            </code>{" "}
            browser. Silakan muat ulang bagian ini atau kembali ke beranda.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset?.()}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Coba Muat Ulang
          </button>
          <Link
            href="/home"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-3.5 text-base font-semibold text-zinc-700 transition hover:bg-gray-50"
          >
            <Home className="h-4 w-4 text-[#335C67]" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
