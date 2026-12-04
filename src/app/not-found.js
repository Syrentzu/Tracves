import Link from "next/link";
import { Compass, Home, Calculator, BookOpen } from "lucide-react";

export const metadata = {
  title: "404 — Halaman Tidak Ditemukan",
  description:
    "Halaman yang Anda cari tidak tersedia di tracves. Kembali ke beranda, kalkulator 5 langkah, atau pusat edukasi investasi.",
};

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl py-10">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#CCFBF1] bg-[#F0FDF9] text-[#335C67]">
          <Compass className="h-7 w-7" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-[#A7F3D0] bg-[#F0FDF9] px-3.5 py-1 text-base font-bold text-[#1F5E4B]">
            HTTP 404 · Halaman Tidak Ditemukan
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1F23]">
            Tautan Tidak Tersedia di tracves
          </h1>
          <p className="text-base leading-relaxed text-zinc-700">
            Alamat halaman yang Anda buka mungkin telah berubah atau salah ketik.
            Silakan pilih salah satu menu utama di bawah ini untuk melanjutkan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/home"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#335C67] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#274750]"
          >
            <Home className="h-4 w-4" />
            Ke Beranda
          </Link>
          <Link
            href="/kalkulator/tujuan"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-[#1F1F23] bg-[#1F1F23] px-6 py-3.5 text-base font-bold text-white transition hover:bg-zinc-700"
          >
            <Calculator className="h-4 w-4 text-[#A7F3D0]" />
            Kalkulator 5 Langkah
          </Link>
          <Link
            href="/edukasi"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3.5 text-base font-semibold text-zinc-700 transition hover:bg-gray-50"
          >
            <BookOpen className="h-4 w-4 text-[#335C67]" />
            Edukasi Investasi
          </Link>
        </div>
      </div>
    </div>
  );
}
