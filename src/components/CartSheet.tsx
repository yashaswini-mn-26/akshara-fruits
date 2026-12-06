"use client";

import { Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { placeOrder } from "@/app/actions";
import type { Product } from "@/db/schema";
import { formatGrams, formatINR, tpl } from "@/lib/format";
import type { Dict, Locale } from "@/lib/i18n";
import FruitImage from "./FruitImage";
import Stepper from "./Stepper";

export type CartLine = { product: Product; grams: number; total: number };

const CUSTOMER_KEY = "afc_customer_v1";
const inputCls =
  "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-base placeholder:text-ink/40 focus:border-leaf focus:outline-none";

export default function CartSheet({
  lines,
  total,
  t,
  locale,
  onClose,
  onChange,
  onPlaced,
}: {
  lines: CartLine[];
  total: number;
  t: Dict;
  locale: Locale;
  onClose: () => void;
  onChange: (id: number, delta: number) => void;
  onPlaced: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [error, setError] = useState<keyof Dict["errors"] | null>(null);

  // Rupees saved versus the old (struck-out) prices.
  const savings = lines.reduce(
    (s, l) => (l.product.mrpPerKg && l.product.mrpPerKg > l.product.pricePerKg
      ? s + Math.round(((l.product.mrpPerKg - l.product.pricePerKg) * l.grams) / 1000)
      : s),
    0,
  );

  // Remember repeat customers on this device.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "null");
      if (saved) setForm((f) => ({ ...f, ...saved }));
    } catch {}
  }, []);

  // Lock page scroll + close on Escape while open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await placeOrder({
        ...form,
        locale,
        items: lines.map((l) => ({ productId: l.product.id, grams: l.grams })),
      });
      if (!res.ok) return setError(res.error);
      try {
        localStorage.setItem(CUSTOMER_KEY, JSON.stringify(form));
      } catch {}
      onPlaced();
      router.push(`/order/${res.id}`);
    });
  }

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label={t.cart}>
      <button type="button" aria-label={t.close} onClick={onClose} className="absolute inset-0 bg-ink/45" />
      <form
        onSubmit={submit}
        className="sheet-in absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-3xl bg-paper shadow-2xl sm:bottom-6 sm:rounded-3xl"
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="font-display text-2xl font-bold text-leaf">{t.cart}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="grid size-9 place-items-center rounded-full bg-black/5"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <p className="py-6 text-center text-ink/60">{t.emptyCart}</p>
          ) : (
            <ul className="divide-y divide-black/5">
              {lines.map(({ product: p, grams, total: lt }) => {
                const name = locale === "kn" ? p.nameKn : p.nameEn;
                return (
                  <li key={p.id} className="flex items-center gap-3 py-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-leaf-soft">
                      <FruitImage imageUrl={p.imageUrl} emoji={p.emoji} alt="" emojiClass="text-3xl" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{name}</p>
                      <p className="text-sm text-ink/60">
                        {formatGrams(grams)} × {formatINR(p.pricePerKg)}
                        {t.perKg}
                      </p>
                      <div className="mt-1.5 w-32">
                        <Stepper grams={grams} step={p.stepGrams} label={name} onChange={(d) => onChange(p.id, d)} />
                      </div>
                    </div>
                    <p className="w-16 text-right font-bold tabular-nums">{formatINR(lt)}</p>
                  </li>
                );
              })}
            </ul>
          )}

          {lines.length > 0 && (
            <div className="space-y-3">
              <input
                className={inputCls}
                placeholder={t.yourName}
                value={form.name}
                onChange={set("name")}
                autoComplete="name"
                required
                maxLength={80}
              />
              <input
                className={inputCls}
                placeholder={t.yourPhone}
                value={form.phone}
                onChange={set("phone")}
                autoComplete="tel"
                inputMode="tel"
                required
                maxLength={20}
              />
              <textarea
                className={`${inputCls} min-h-24 resize-none`}
                placeholder={t.yourAddress}
                value={form.address}
                onChange={set("address")}
                autoComplete="street-address"
                required
                maxLength={400}
              />
              <p className="text-xs leading-relaxed text-ink/55">{t.priceNote}</p>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-black/5 bg-white/60 px-5 pb-5 pt-4">
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800">
              {t.errors[error]}
            </p>
          )}
          {savings > 0 && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
              🎉 {tpl(t.youSave, { n: formatINR(savings) })}
            </p>
          )}
          <div className="flex items-baseline justify-between">
            <span className="text-ink/70">{t.total}</span>
            <span className="font-display text-3xl font-bold text-leaf tabular-nums">{formatINR(total)}</span>
          </div>
          <button
            type="submit"
            disabled={pending || lines.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-leaf py-3.5 text-base font-bold text-white transition-opacity disabled:opacity-50"
          >
            {pending && <Loader2 className="size-5 animate-spin" />}
            {pending ? t.placing : t.placeOrder}
          </button>
        </div>
      </form>
    </div>
  );
}
