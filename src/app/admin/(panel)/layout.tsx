import Link from "next/link";
import { LogOut } from "lucide-react";
import LangSwitch from "@/components/LangSwitch";
import AdminNav from "@/components/admin/AdminNav";
import { getDict, getLocale } from "@/lib/i18n";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const t = getDict(locale);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-black/5 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-mango text-xl" aria-hidden>
              🍎
            </span>
            <div className="leading-tight">
              <p className="font-display font-bold text-leaf">{t.brand}</p>
              <p className="text-xs text-ink/60">{t.admin.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LangSwitch locale={locale} />
            <form action={logout}>
              <button
                type="submit"
                aria-label={t.admin.logout}
                title={t.admin.logout}
                className="grid size-10 place-items-center rounded-full bg-black/5 hover:bg-black/10"
              >
                <LogOut className="size-5" />
              </button>
            </form>
          </div>
        </div>
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 pb-3">
          <AdminNav t={t.admin} />
          <Link href="/" target="_blank" className="text-sm font-semibold text-leaf underline-offset-4 hover:underline">
            {t.admin.viewShop}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
    </>
  );
}
