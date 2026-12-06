"use client";

import { useEffect, useState } from "react";
import type { Dict } from "@/lib/i18n";

type Thumb = { imageUrl: string | null; emoji: string };

export default function QuoteHero({ t, thumbs }: { t: Dict; thumbs: Thumb[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || paused) return;
    const id = setInterval(() => setI((n) => (n + 1) % t.quotes.length), 5500);
    return () => clearInterval(id);
  }, [paused, t.quotes.length]);

  return (
    <section className="mx-auto max-w-5xl px-4 pt-5">
      <div className="relative overflow-hidden rounded-[2rem] bg-leaf px-6 py-8 text-white sm:px-10 sm:py-12">
        {/* soft shapes */}
        <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-mango/25 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden />

        <div className="relative grid items-center gap-8 sm:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] sm:text-6xl">{t.heroTitle}</h1>
            <p className="mt-3 max-w-md text-base text-white/80 sm:text-lg">{t.heroSub}</p>

            <figure
              className="mt-7 border-l-4 border-mango pl-4"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <blockquote key={i} className="quote-in min-h-[4.5rem] font-display text-xl font-semibold leading-snug sm:min-h-[5rem] sm:text-2xl">
                “{t.quotes[i]}”
              </blockquote>
              <div className="mt-3 flex gap-2" role="tablist" aria-label="Quotes">
                {t.quotes.map((_, n) => (
                  <button
                    key={n}
                    type="button"
                    role="tab"
                    aria-selected={n === i}
                    aria-label={`${n + 1}`}
                    onClick={() => setI(n)}
                    className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-mango" : "w-2 bg-white/40"}`}
                  />
                ))}
              </div>
            </figure>
          </div>

          {/* fanned fruit photos */}
          <div className="relative mx-auto hidden h-56 w-full max-w-xs sm:block" aria-hidden>
            {thumbs.slice(0, 3).map((th, n) => (
              <div
                key={n}
                className="absolute grid size-36 place-items-center overflow-hidden rounded-[1.75rem] bg-white text-6xl shadow-xl ring-4 ring-white/80"
                style={{
                  left: `${n * 28}%`,
                  top: `${[4, 38, 0][n]}%`,
                  transform: `rotate(${[-8, 6, 12][n]}deg)`,
                  zIndex: n,
                }}
              >
                {th.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={th.imageUrl} alt="" className="size-full object-cover" />
                ) : (
                  th.emoji
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
