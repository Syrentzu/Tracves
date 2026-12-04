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
    <div className="mx-auto max-w-2xl py-6 sm:py-10">
      <div className="rounded-3xl border border-amber-200 bg-white p-5 sm:p-10 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-[#FFFBEB] text-[#B45309]">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-[#FFFBEB] px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#B45309]">
            Gangguan Sementara Halaman
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B] break-words">
            Terjadi Kesalahan Saat Memuat Tampilan
          </h1>
          <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
            Jangan khawatir, data rencana investasi Anda tetap tersimpan aman di{" "}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 text-[#18181B]">
              localStorage
            </code>{" "}
            browser. Silakan muat ulang bagian ini atau kembali ke beranda.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset?.()}
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#143326] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Coba Muat Ulang</span>
          </button>
          <Link
            href="/home"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3.5 text-[15px] sm:text-base font-semibold text-zinc-700 transition hover:bg-[#F6F7F5]"
          >
            <Home className="h-4 w-4 shrink-0 text-[#1B4332]" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
