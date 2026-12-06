"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import type { Dict } from "@/lib/i18n";

export default function LoginForm({ t }: { t: Dict["admin"] }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: false });

  return (
    <form action={action} className="mt-5 space-y-3">
      <label className="block text-sm font-semibold" htmlFor="password">
        {t.password}
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoFocus
        autoComplete="current-password"
        className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-base focus:border-leaf focus:outline-none"
      />
      {state.error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800">
          {t.wrongPassword}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-leaf py-3.5 font-bold text-white disabled:opacity-60"
      >
        {pending && <Loader2 className="size-5 animate-spin" />}
        {t.signIn}
      </button>
    </form>
  );
}
