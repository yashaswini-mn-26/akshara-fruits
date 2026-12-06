"use client";

import { Leaf, MessageCircle, Scale, Search, ShoppingBasket, Truck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Category, Product } from "@/db/schema";
import { formatGrams, formatINR, lineTotal, tpl } from "@/lib/format";
import type { Dict, Locale } from "@/lib/i18n";
import CartSheet, { type CartLine } from "./CartSheet";
import FruitImage from "./FruitImage";
import QuoteHero from "./QuoteHero";
import Stepper from "./Stepper";

const CART_KEY = "afc_cart_v1";
const MAX_GRAMS = 20000;
// Soft tile colours behind photos / emoji, picked by product id so they stay stable.
const TINTS = ["#fde4df", "#fff0cf", "#e5f2d8", "#efe3f8", "#ffe6cf", "#dff0f2"];
const TRUST_ICONS = [Leaf, Scale, Truck];
const BADGE_STYLE: Record<string, string> = {
  bestseller: "bg-mango text-ink",
  seasonal: "bg-orange-500 text-white",
  new: "bg-violet-600 text-white",
  fresh: "bg-emerald-600 text-white",
};

type Props = {
  products: Product[];
  categories: Category[];
  t: Dict;
  locale: Locale;
  whatsappNumber: string;
};

export default function Storefront({ products, categories, t, locale, whatsappNumber }: Props) {
  const [cart, setCart] = useState<Record<number, number>>({}); // productId -> grams
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<number | "all">("all");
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

  // Which categories actually have fruits
  const usedCats = categories.filter((c) => products.some((p) => p.categoryId === c.id));
  const hasLoose = products.some((p) => p.categoryId === null || !categories.some((c) => c.id === p.categoryId));

  const q = query.trim().toLowerCase();
  const matches = (p: Product) =>
    (!q || p.nameEn.toLowerCase().includes(q) || p.nameKn.includes(query.trim())) &&
    (cat === "all" || p.categoryId === cat);
  const visible = products.filter(matches);

  const sections: { key: string; title: string | null; emoji?: string; items: Product[] }[] =
    cat === "all" && !q
      ? [
          ...usedCats.map((c) => ({
            key: `c${c.id}`,
            title: locale === "kn" ? c.nameKn : c.nameEn,
            emoji: c.emoji,
            items: products.filter((p) => p.categoryId === c.id),
          })),
          ...(hasLoose
            ? [
                {
                  key: "other",
                  title: t.moreFruits,
                  emoji: "🧺",
                  items: products.filter((p) => !categories.some((c) => c.id === p.categoryId)),
                },
              ]
            : []),
        ]
      : [{ key: "flat", title: null, items: visible }];

  const thumbs = products.filter((p) => p.imageUrl).concat(products.filter((p) => !p.imageUrl)).slice(0, 3);

  function card(p: Product) {
    const grams = cart[p.id] ?? 0;
    const name = locale === "kn" ? p.nameKn : p.nameEn;
    const pct = p.mrpPerKg && p.mrpPerKg > p.pricePerKg ? Math.round(((p.mrpPerKg - p.pricePerKg) / p.mrpPerKg) * 100) : 0;

    return (
      <li key={p.id} className={`flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-black/5 ${p.inStock ? "" : "opacity-60"}`}>
        <div className="relative aspect-[4/3]" style={{ background: TINTS[p.id % TINTS.length] }}>
          <FruitImage imageUrl={p.imageUrl} emoji={p.emoji} alt={name} />
          {p.badge && (
            <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-sm ${BADGE_STYLE[p.badge]}`}>
              {t.badges[p.badge]}
            </span>
          )}
          {pct > 0 && (
            <span className="absolute right-2 top-2 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
              {tpl(t.off, { n: pct })}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3">
          <h3 className="font-display text-lg font-bold leading-snug">{name}</h3>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-xl font-extrabold text-leaf">{formatINR(p.pricePerKg)}</span>
            {pct > 0 && <span className="text-sm text-ink/45 line-through">{formatINR(p.mrpPerKg!)}</span>}
            <span className="text-sm text-ink/60">{t.perKg}</span>
          </p>
          <p className="text-xs text-ink/50">{tpl(t.stepNote, { step: formatGrams(p.stepGrams) })}</p>

          <div className="mt-auto pt-3">
            {!p.inStock ? (
              <p className="rounded-full bg-black/5 py-2 text-center text-sm font-semibold text-ink/60">{t.outOfStock}</p>
            ) : grams > 0 ? (
              <Stepper grams={grams} step={p.stepGrams} label={name} onChange={(d) => change(p.id, d)} />
            ) : (
              <button
                type="button"
                onClick={() => change(p.id, p.stepGrams)}
                className="w-full rounded-full border-2 border-leaf py-2 text-sm font-extrabold text-leaf transition-colors hover:bg-leaf hover:text-white active:scale-[0.98]"
              >
                {t.add}
              </button>
            )}
          </div>
        </div>
      </li>
    );
  }

  return (
    <>
      <QuoteHero t={t} thumbs={thumbs} />

      {/* trust strip */}
      <section className="mx-auto max-w-5xl px-4 pt-4">
        <ul className="grid gap-2 sm:grid-cols-3">
          {t.trust.map((item, n) => {
            const Icon = TRUST_ICONS[n] ?? Leaf;
            return (
              <li key={item.title} className="flex items-start gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-black/5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf-soft text-leaf">
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block font-display font-bold">{item.title}</span>
                  <span className="block text-sm leading-snug text-ink/60">{item.desc}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* search + category chips */}
      <section className="mx-auto max-w-5xl px-4 pt-5">
        <label className="relative block">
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

      {usedCats.length > 0 && (
        <div className="sticky top-[69px] z-20 mt-3 border-b border-black/5 bg-paper/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-2.5">
            {[{ id: "all" as const, label: t.allCategories, emoji: "🧺" }, ...usedCats.map((c) => ({
              id: c.id,
              label: locale === "kn" ? c.nameKn : c.nameEn,
              emoji: c.emoji,
            }))].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  cat === c.id ? "bg-leaf text-white" : "bg-white text-ink/80 ring-1 ring-black/10 hover:bg-leaf-soft"
                }`}
              >
                <span aria-hidden>{c.emoji}</span>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className="mx-auto max-w-5xl px-4 pb-32 pt-5">
        {visible.length === 0 ? (
          <p className="py-12 text-center text-ink/60">{t.noResults}</p>
        ) : (
          sections.map((s) => (
            <div key={s.key} className="mb-8">
              {s.title && (
                <h2 className="mb-3 flex items-baseline gap-2 font-display text-2xl font-extrabold text-leaf">
                  <span aria-hidden>{s.emoji}</span>
                  {s.title}
                  <span className="text-sm font-semibold text-ink/45">{tpl(t.fruitCount, { n: s.items.length })}</span>
                </h2>
              )}
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {s.items.map((p) => card(p))}
              </ul>
            </div>
          ))
        )}

        {whatsappNumber && (
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-[#1fa855] px-5 py-3 text-sm font-bold text-white shadow-md"
          >
            <MessageCircle className="size-5" />
            {t.help}
          </a>
        )}
        <p className="mt-8 text-center text-sm text-ink/50">© {t.brand}</p>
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
