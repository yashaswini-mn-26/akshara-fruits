import LangSwitch from "@/components/LangSwitch";
import LoginForm from "@/components/admin/LoginForm";
import { getDict, getLocale } from "@/lib/i18n";

export default async function LoginPage() {
  const locale = await getLocale();
  const t = getDict(locale);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <div className="mb-4 flex justify-end">
        <LangSwitch locale={locale} />
      </div>
      <div className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
        <span className="grid size-12 place-items-center rounded-2xl bg-mango text-2xl" aria-hidden>
          🍎
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-leaf">{t.brand}</h1>
        <p className="text-ink/60">{t.admin.login}</p>
        <LoginForm t={t.admin} />
      </div>
    </main>
  );
}
