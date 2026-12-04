"use client";

/**
 * BrandLogo — Wordmark tipografi murni "tracves"
 * Warna Monochrome Slate (#1E293B) untuk "trac" & Ruby/Soft Crimson (#BE123C) untuk "ves".
 * Ringan tanpa gambar eksternal (Pure Typography + CSS).
 */
export default function BrandLogo({
  size = "md",
  showSublabel = false,
  className = "",
}) {
  const sizeStyles = {
    sm: {
      text: "text-2xl",
      dot: "h-2 w-2",
      bar: "h-0.5 w-7",
      sub: "text-xs",
    },
    md: {
      text: "text-3xl sm:text-[32px]",
      dot: "h-2.5 w-2.5",
      bar: "h-[3px] w-9",
      sub: "text-sm",
    },
    lg: {
      text: "text-4xl sm:text-5xl",
      dot: "h-3 w-3",
      bar: "h-1 w-12",
      sub: "text-base",
    },
  };

  const current = sizeStyles[size] || sizeStyles.md;

  return (
    <div className={`inline-flex flex-col select-none ${className}`}>
      <div className="inline-flex items-baseline gap-1">
        <span
          className={`font-extrabold tracking-tight leading-none ${current.text}`}
          aria-label="tracves"
        >
          <span className="text-slate-800">trac</span>
          <span className="text-rose-700">ves</span>
        </span>
        {/* Titik aksen kecil Ruby (#BE123C) sebagai penegas karakter modern */}
        <span
          aria-hidden="true"
          className={`inline-block rounded-full bg-rose-700 ${current.dot}`}
        />
      </div>

      {/* Garis aksen tipografi dua warna yang tegas namun lembut */}
      <div aria-hidden="true" className="mt-1.5 flex items-center gap-1">
        <span className="h-[3px] w-8 rounded-full bg-slate-800" />
        <span className={`${current.bar} rounded-full bg-rose-700`} />
      </div>

      {showSublabel && (
        <span
          className={`mt-1.5 font-semibold tracking-wide text-slate-600 ${current.sub}`}
        >
          Perencana Investasi Pintar
        </span>
      )}
    </div>
  );
}
