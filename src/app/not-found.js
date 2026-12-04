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
      <div className="rounded-3xl border border-stone-200/80 bg-white p-5 sm:p-10 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] text-[#1B4332]">
          <Compass className="h-7 w-7" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1 text-[14px] sm:text-base font-bold text-[#1B4332]">
            HTTP 404 · Halaman Tidak Ditemukan
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B] break-words">
            Tautan Tidak Tersedia di tracves
          </h1>
          <p className="text-[15px] sm:text-base leading-relaxed text-zinc-700 break-words">
            Alamat halaman yang Anda buka mungkin telah berubah atau salah ketik.
            Silakan pilih salah satu menu utama di bawah ini untuk melanjutkan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 pt-2">
          <Link
            href="/home"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-6 py-3.5 text-[15px] sm:text-base font-bold text-white shadow-sm transition hover:bg-[#143326]"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>Ke Beranda</span>
          </Link>
          <Link
            href="/kalkulator/tujuan"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#18181B] bg-[#18181B] px-6 py-3.5 text-[15px] sm:text-base font-bold text-white transition hover:bg-zinc-800"
          >
            <Calculator className="h-4 w-4 shrink-0 text-[#A7F3D0]" />
            <span>Kalkulator 5 Langkah</span>
          </Link>
          <Link
            href="/edukasi"
            className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3.5 text-[15px] sm:text-base font-semibold text-zinc-700 transition hover:bg-[#F6F7F5]"
          >
            <BookOpen className="h-4 w-4 shrink-0 text-[#1B4332]" />
            <span>Edukasi Investasi</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
