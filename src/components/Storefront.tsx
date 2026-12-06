"use client";

import { Search, ShoppingBasket } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Product } from "@/db/schema";
import { formatGrams, formatINR, lineTotal, tpl } from "@/lib/format";
import type { Dict, Locale } from "@/lib/i18n";
import CartSheet, { type CartLine } from "./CartSheet";
import Stepper from "./Stepper";

const CART_KEY = "afc_cart_v1";
const MAX_GRAMS = 20000;
// Soft tile colours, cycled by position so the grid feels like a fruit stall.
const TINTS = ["#fde4df", "#fff0cf", "#e5f2d8", "#efe3f8", "#ffe6cf", "#dff0f2"];

export default function Storefront({ products, t, locale }: { products: Product[]; t: Dict; locale: Locale }) {
  const [cart, setCart] = useState<Record<number, number>>({}); // productId -> grams
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "{}");
      if (saved && typeof saved === "object") setCart(saved);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  const change = useCallback((id: number, delta: number) => {
    setCart((c) => {
      const next = Math.min(MAX_GRAMS, Math.max(0, (c[id] ?? 0) + delta));
      const copy = { ...c };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  }, []);

  // Only lines that still exist, are in stock and match the current step survive.
  const lines: CartLine[] = useMemo(
    () =>
      products
        .filter((p) => p.inStock && cart[p.id] > 0 && cart[p.id] % p.stepGrams === 0)
        .map((p) => ({ product: p, grams: cart[p.id], total: lineTotal(p.pricePerKg, cart[p.id]) })),
    [products, cart],
  );
  const total = lines.reduce((s, l) => s + l.total, 0);

  const q = query.trim().toLowerCase();
  const visible = products.filter((p) => !q || p.nameEn.toLowerCase().includes(q) || p.nameKn.includes(query.trim()));

  return (
    <>
      <section className="mx-auto max-w-5xl px-4 pb-2 pt-8">
        <h1 className="font-display text-4xl font-extrabold leading-tight text-leaf sm:text-5xl">{t.heroTitle}</h1>
        <p className="mt-2 max-w-xl text-lg text-ink/70">{t.heroSub}</p>

        <label className="relative mt-6 block">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            aria-label={t.search}
            className="w-full rounded-2xl border border-black/10 bg-white py-3.5 pl-12 pr-4 text-base placeholder:text-ink/40 focus:border-leaf focus:outline-none"
          />
        </label>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-32 pt-4">
        {visible.length === 0 ? (
          <p className="py-12 text-center text-ink/60">{t.noResults}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {visible.map((p, i) => {
              const grams = cart[p.id] ?? 0;
              const name = locale === "kn" ? p.nameKn : p.nameEn;
              return (
                <li
                  key={p.id}
                  className={`flex flex-col rounded-3xl bg-white p-3 ring-1 ring-black/5 ${p.inStock ? "" : "opacity-60"}`}
                >
                  <div
                    className="grid aspect-[4/3] place-items-center rounded-2xl text-6xl"
                    style={{ background: TINTS[i % TINTS.length] }}
                    aria-hidden
                  >
                    {p.emoji}
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold leading-snug">{name}</h3>
                  <p className="mt-0.5 flex items-baseline gap-1">
                    <span className="text-xl font-extrabold text-leaf">{formatINR(p.pricePerKg)}</span>
                    <span className="text-sm text-ink/60">{t.perKg}</span>
                  </p>
                  <p className="text-xs text-ink/50">{tpl(t.stepNote, { step: formatGrams(p.stepGrams) })}</p>

                  <div className="mt-auto pt-3">
                    {!p.inStock ? (
                      <p className="rounded-full bg-black/5 py-2 text-center text-sm font-semibold text-ink/60">
                        {t.outOfStock}
                      </p>
                    ) : grams > 0 ? (
                      <Stepper grams={grams} step={p.stepGrams} label={name} onChange={(d) => change(p.id, d)} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => change(p.id, p.stepGrams)}
                        className="w-full rounded-full bg-leaf py-2.5 text-sm font-bold text-white active:scale-[0.98]"
                      >
                        {t.add}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-10 text-center text-sm text-ink/50">© {t.brand}</p>
      </section>

      {lines.length > 0 && !open && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mx-auto flex w-full max-w-xl items-center justify-between rounded-2xl bg-leaf px-5 py-4 text-white shadow-xl"
          >
            <span className="flex items-center gap-3 font-semibold">
              <ShoppingBasket className="size-6" />
              {tpl(t.itemsCount, { n: lines.length })}
            </span>
            <span className="flex items-center gap-3">
              <span className="font-display text-xl font-bold tabular-nums">{formatINR(total)}</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold">{t.viewCart}</span>
            </span>
          </button>
        </div>
      )}

      {open && (
        <CartSheet
          lines={lines}
          total={total}
          t={t}
          locale={locale}
          onClose={() => setOpen(false)}
          onChange={change}
          onPlaced={() => {
            setCart({});
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
