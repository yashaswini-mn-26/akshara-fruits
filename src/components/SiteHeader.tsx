import Link from "next/link";
import LangSwitch from "./LangSwitch";
import type { Dict, Locale } from "@/lib/i18n";

export default function SiteHeader({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-mango text-2xl shadow-sm" aria-hidden>
            🍎
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold text-leaf">{t.brand}</span>
            <span className="block text-xs text-ink/60">{t.tagline}</span>
          </span>
        </Link>
        <LangSwitch locale={locale} />
      </div>
    </header>
  );
}
