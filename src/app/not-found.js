import Link from "next/link";
import { Compass, Home, Calculator, BookOpen } from "lucide-react";

export const metadata = {
  title: "404 — Halaman Tidak Ditemukan",
  description:
    "Halaman yang Anda cari tidak tersedia di tracves. Kembali ke beranda, kalkulator 5 langkah, atau pusat edukasi investasi.",
};

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl py-6 sm:py-10">
      <div className="rounded-3xl border border-[#D5E5E5] bg-white p-5 sm:p-10 text-center shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)] space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] text-[#0D7377]">
          <Compass className="h-7 w-7" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-[#B8DFDF] bg-[#E6F4F4] px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#0D7377]">
            HTTP 404 · Halaman Tidak Ditemukan
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B] break-words">
            Tautan Tidak Tersedia di tracves
          </h1>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#475569] break-words">
            Alamat halaman yang Anda buka mungkin telah berubah atau salah ketik.
            Silakan pilih salah satu menu utama di bawah ini untuk melanjutkan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 pt-2">
          <Link
            href="/home"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#0D7377] px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#095255]"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Ke Beranda</span>
          </Link>
          <Link
            href="/kalkulator/tujuan"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#1E293B] bg-[#1E293B] px-6 py-3.5 text-[15px] sm:text-base font-bold text-white transition hover:bg-slate-800"
          >
            <Calculator className="h-4 w-4 shrink-0 text-[#14B8A6]" />
            <span>Kalkulator 5 Langkah</span>
          </Link>
          <Link
            href="/edukasi"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#D5E5E5] bg-white px-5 py-3.5 text-[15px] sm:text-base font-semibold text-[#475569] transition hover:bg-[#F4F9F9] hover:text-[#1E293B]"
          >
            <BookOpen className="h-4 w-4 shrink-0 text-[#0D7377]" />
            <span>Edukasi Investasi</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
