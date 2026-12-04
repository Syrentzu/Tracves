"use client";

import { useState, useEffect } from "react";

const DEFAULT_PHRASES = [
  "mau invest, pelajari dan hitung di tracvest",
  "tracvest adalah perencana investasi client-side yang masih dalam tahap pengembangan.",
  "simulasikan target inflasi, profil risiko, dan stress test secara gratis & privat.",
];

export default function TypewriterAnimation({
  phrases = DEFAULT_PHRASES,
  typingSpeed = 48,
  deletingSpeed = 24,
  pauseDuration = 2100,
  restartDelay = 360,
}) {
  const safePhrases =
    Array.isArray(phrases) && phrases.length > 0 ? phrases : DEFAULT_PHRASES;

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const activeIndex = phraseIndex % safePhrases.length;
    const currentPhrase = safePhrases[activeIndex] || "";
    let timeoutId;

    if (!isDeleting && charIndex < currentPhrase.length) {
      timeoutId = setTimeout(() => {
        setCharIndex((prev) => prev + 1);
      }, typingSpeed);
    } else if (!isDeleting && charIndex >= currentPhrase.length) {
      timeoutId = setTimeout(() => {
        setIsDeleting(true);
      }, pauseDuration);
    } else if (isDeleting && charIndex > 0) {
      timeoutId = setTimeout(() => {
        setCharIndex((prev) => prev - 1);
      }, deletingSpeed);
    } else if (isDeleting && charIndex === 0) {
      timeoutId = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % safePhrases.length);
      }, restartDelay);
    }

    return () => clearTimeout(timeoutId);
  }, [
    charIndex,
    isDeleting,
    phraseIndex,
    safePhrases,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
    restartDelay,
  ]);

  const currentPhrase = safePhrases[phraseIndex % safePhrases.length] || "";
  const typedText = currentPhrase.slice(0, charIndex);

  return (
    <div
      className="w-full min-h-[100px] sm:min-h-[82px] flex items-center rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_2px_12px_-4px_rgba(13,115,119,0.06)]"
      aria-live="polite"
    >
      <p className="w-full break-words text-[15px] sm:text-xl font-bold leading-relaxed text-[#1E293B]">
        <span className="text-[#0D7377] mr-2">&gt;</span>
        <span>{typedText}</span>
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-5 sm:h-6 w-[3px] align-middle bg-[#E06D53] animate-pulse"
        />
      </p>
    </div>
  );
}
