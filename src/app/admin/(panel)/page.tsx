import { desc } from "drizzle-orm";
import { MessageCircle, Phone } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import AutoRefresh from "@/components/admin/AutoRefresh";
import { db } from "@/db";
import { ORDER_STATUSES, orders, type OrderStatus } from "@/db/schema";
import { formatDate, formatGrams, formatINR, istDay } from "@/lib/format";
import { getDict, getLocale } from "@/lib/i18n";
import { customerUrl } from "@/lib/whatsapp";
import { updateOrderStatus } from "../actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = ORDER_STATUSES.find((s) => s === status) as OrderStatus | undefined;

  const locale = await getLocale();
  const t = getDict(locale);
  const a = t.admin;

  const all = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(200);
  const rows = filter ? all.filter((o) => o.status === filter) : all;

  const today = istDay(new Date());
  const stats = [
    { label: a.today, value: all.filter((o) => istDay(o.createdAt) === today).length },
    { label: a.pending, value: all.filter((o) => o.status === "pending").length },
    { label: a.revenue, value: formatINR(all.filter((o) => o.status === "delivered").reduce((s, o) => s + o.total, 0)) },
  ];

  const tabs: { key: OrderStatus | undefined; label: string }[] = [
    { key: undefined, label: a.all },
    ...ORDER_STATUSES.map((s) => ({ key: s, label: t.status[s] })),
  ];

  return (
    <div className="space-y-6">
      <AutoRefresh />

      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <p className="font-display text-2xl font-extrabold text-leaf tabular-nums sm:text-3xl">{s.value}</p>
            <p className="mt-1 text-xs leading-snug text-ink/60 sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((tab) => (
          <Link
            key={tab.key ?? "all"}
            href={tab.key ? `/admin?status=${tab.key}` : "/admin"}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${
              filter === tab.key ? "bg-ink text-white" : "bg-white text-ink/80 ring-1 ring-black/10"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl bg-white py-12 text-center text-ink/60 ring-1 ring-black/5">{a.noOrders}</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((o) => (
            <li key={o.id} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-bold">#{o.orderNo}</p>
                  <p className="text-sm text-ink/60">{formatDate(o.createdAt, locale)}</p>
                </div>
                <StatusBadge status={o.status} label={t.status[o.status]} />
              </div>

              <div className="mt-3">
                <p className="font-semibold">{o.customerName}</p>
                <p className="text-sm text-ink/70">{o.phone}</p>
              </div>

              <ul className="mt-3 space-y-1 border-y border-black/5 py-3 text-sm">
                {o.items.map((i) => (
                  <li key={i.productId} className="flex justify-between gap-3">
                    <span>
                      {i.emoji} {locale === "kn" ? i.nameKn : i.nameEn} — {formatGrams(i.grams)} × {formatINR(i.pricePerKg)}
                    </span>
                    <span className="font-semibold tabular-nums">{formatINR(i.lineTotal)}</span>
                  </li>
                ))}
                <li className="flex justify-between pt-2 text-base font-extrabold text-leaf">
                  <span>{t.total}</span>
                  <span className="tabular-nums">{formatINR(o.total)}</span>
                </li>
              </ul>

              <p className="mt-3 text-sm">
                <span className="font-semibold">{a.address}: </span>
                {o.address}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:+91${o.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-bold"
                >
                  <Phone className="size-4" /> {a.call}
                </a>
                <a
                  href={customerUrl(o.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1fa855] px-4 py-2 text-sm font-bold text-white"
                >
                  <MessageCircle className="size-4" /> {a.whatsapp}
                </a>
              </div>

              <form action={updateOrderStatus} className="mt-4 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={o.id} />
                <span className="text-sm text-ink/60">{a.markAs}:</span>
                {ORDER_STATUSES.filter((s) => s !== o.status).map((s) => (
                  <button
                    key={s}
                    type="submit"
                    name="status"
                    value={s}
                    className="rounded-full border border-leaf/30 px-4 py-2 text-sm font-bold text-leaf hover:bg-leaf-soft"
                  >
                    {t.status[s]}
                  </button>
                ))}
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
