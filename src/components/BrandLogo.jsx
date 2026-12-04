"use client";

/**
 * BrandLogo — Wordmark tipografi murni "tracves"
 * Palet Earth-Tone: Cokelat Espresso (#292524 / stone-800) untuk "trac"
 * & Warm Ochre (#A16207 / amber-700) untuk "ves" serta aksen Pasir (#CA8A04 / yellow-600).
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
      sub: "text-sm",
    },
    md: {
      text: "text-3xl sm:text-[32px]",
      dot: "h-2.5 w-2.5",
      bar: "h-[3px] w-9",
      sub: "text-base",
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
          <span className="text-stone-800">trac</span>
          <span className="text-amber-700">ves</span>
        </span>
        <span
          aria-hidden="true"
          className={`inline-block rounded-full bg-yellow-600 ${current.dot}`}
        />
      </div>

      {/* Garis aksen tipografi dua warna Espresso & Warm Ochre */}
      <div aria-hidden="true" className="mt-1.5 flex items-center gap-1">
        <span className="h-[3px] w-8 rounded-full bg-stone-800" />
        <span className={`${current.bar} rounded-full bg-amber-700`} />
      </div>

      {showSublabel && (
        <span
          className={`mt-1.5 font-semibold tracking-wide text-stone-600 ${current.sub}`}
        >
          Perencana Investasi Pintar
        </span>
      )}
    </div>
  );
}
