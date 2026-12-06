import { CheckCircle2, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import SiteHeader from "@/components/SiteHeader";
import StatusBadge from "@/components/StatusBadge";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { formatGrams, formatINR, tpl } from "@/lib/format";
import { getDict, getLocale } from "@/lib/i18n";
import { orderToShopUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) notFound();

  const locale = await getLocale();
  const t = getDict(locale);

  return (
    <>
      <SiteHeader t={t} locale={locale} />
      <main className="mx-auto max-w-xl px-4 py-8">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
          <CheckCircle2 className="size-12 text-leaf" aria-hidden />
          <h1 className="mt-3 font-display text-3xl font-extrabold text-leaf">{t.success.title}</h1>
          <p className="mt-1 text-ink/70">{tpl(t.success.sub, { no: order.orderNo ?? "" })}</p>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm text-ink/60">{t.success.status}</span>
            <StatusBadge status={order.status} label={t.status[order.status]} />
          </div>

          <ul className="mt-4 divide-y divide-black/5 border-y border-black/5">
            {order.items.map((i) => (
              <li key={i.productId} className="flex items-center gap-3 py-3">
                <span className="text-2xl" aria-hidden>
                  {i.emoji}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{locale === "kn" ? i.nameKn : i.nameEn}</span>
                  <span className="text-sm text-ink/60">{formatGrams(i.grams)}</span>
                </span>
                <span className="font-bold tabular-nums">{formatINR(i.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-ink/70">{t.total}</span>
            <span className="font-display text-3xl font-bold text-leaf tabular-nums">{formatINR(order.total)}</span>
          </div>

          <a
            href={orderToShopUrl(order)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1fa855] py-4 text-base font-bold text-white"
          >
            <MessageCircle className="size-5" />
            {t.success.send}
          </a>
          <Link href="/" className="mt-3 block py-2 text-center text-sm font-semibold text-leaf">
            {t.success.again}
          </Link>
        </div>
      </main>
    </>
  );
}
