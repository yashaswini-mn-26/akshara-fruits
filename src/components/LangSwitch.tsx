"use client";

import { useTransition } from "react";
import { setLocale } from "@/app/actions";
import type { Locale } from "@/lib/i18n";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "kn", label: "ಕನ್ನಡ" },
];

export default function LangSwitch({ locale }: { locale: Locale }) {
  const [pending, start] = useTransition();

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex rounded-full bg-black/5 p-1 text-sm font-semibold ${pending ? "opacity-60" : ""}`}
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={locale === o.value}
          disabled={pending}
          onClick={() => locale !== o.value && start(() => setLocale(o.value))}
          className={`rounded-full px-3.5 py-1.5 transition-colors ${
            locale === o.value ? "bg-leaf text-white shadow-sm" : "text-ink/70 hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
