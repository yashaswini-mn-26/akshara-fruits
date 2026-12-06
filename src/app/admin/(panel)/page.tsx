import { desc } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import AutoRefresh from "@/components/admin/AutoRefresh";
import { db } from "@/db";
import { ORDER_STATUSES, orders, type OrderStatus } from "@/db/schema";
import { formatDate, formatGrams, formatINR, istDay } from "@/lib/format";
import { getDict, getLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: "#f59e0b",
  accepted: "#0ea5e9",
  delivered: "#16a34a",
  cancelled: "#e11d48",
};

export default async function DashboardPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  const a = t.admin;

  const all = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(500);
  const live = all.filter((o) => o.status !== "cancelled"); // cancelled orders don't count as sales

  /* greeting by India time */
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date()),
  );
  const greeting = hour < 12 ? a.greeting.morning : hour < 17 ? a.greeting.afternoon : a.greeting.evening;

  /* headline numbers */
  const todayKey = istDay(new Date());
  const todayOrders = all.filter((o) => istDay(o.createdAt) === todayKey);
  const stats = [
    { label: a.today, value: String(todayOrders.length), tone: "bg-leaf text-white", sub: "text-white/70" },
    {
      label: a.todayRevenue,
      value: formatINR(todayOrders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0)),
      tone: "bg-white text-leaf ring-1 ring-black/5",
      sub: "text-ink/60",
    },
    {
      label: a.pending,
      value: String(all.filter((o) => o.status === "pending").length),
      tone: "bg-mango/90 text-ink",
      sub: "text-ink/70",
    },
    {
      label: a.revenue,
      value: formatINR(all.filter((o) => o.status === "delivered").reduce((s, o) => s + o.total, 0)),
      tone: "bg-white text-leaf ring-1 ring-black/5",
      sub: "text-ink/60",
    },
  ];

  /* last 7 days (India time) */
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000);
    const key = istDay(d);
    return {
      key,
      label: new Intl.DateTimeFormat(locale === "kn" ? "kn-IN" : "en-IN", { weekday: "short", timeZone: "Asia/Kolkata" }).format(d),
      revenue: live.filter((o) => istDay(o.createdAt) === key).reduce((s, o) => s + o.total, 0),
    };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.revenue));

  /* top fruits */
  const byFruit = new Map<number, { name: string; emoji: string; grams: number; revenue: number }>();
  for (const o of live) {
    for (const i of o.items) {
      const row = byFruit.get(i.productId) ?? {
        name: locale === "kn" ? i.nameKn : i.nameEn,
        emoji: i.emoji,
        grams: 0,
        revenue: 0,
      };
      row.grams += i.grams;
      row.revenue += i.lineTotal;
      byFruit.set(i.productId, row);
    }
  }
  const top = [...byFruit.values()].sort((x, y) => y.revenue - x.revenue).slice(0, 5);
  const maxTop = Math.max(1, ...top.map((f) => f.revenue));

  /* status mix */
  const mix = ORDER_STATUSES.map((s) => ({ s, n: all.filter((o) => o.status === s).length }));
  const mixTotal = Math.max(1, all.length);

  return (
    <div className="space-y-6">
      <AutoRefresh />

      <div>
        <h1 className="font-display text-3xl font-extrabold text-leaf">{greeting} 👋</h1>
        <p className="text-ink/60">{a.greetingSub}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-3xl p-4 sm:p-5 ${s.tone}`}>
            <p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">{s.value}</p>
            <p className={`mt-1 text-sm leading-snug ${s.sub}`}>{s.label}</p>
          </div>
        ))}
      </div>

      {all.length === 0 ? (
        <p className="rounded-3xl bg-white py-14 text-center text-ink/60 ring-1 ring-black/5">{a.noData}</p>
      ) : (
        <>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <h2 className="font-display text-xl font-bold">{a.last7}</h2>
            <div className="mt-5 flex h-44 items-end gap-2 sm:gap-4">
              {days.map((d, i) => (
                <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[11px] font-bold tabular-nums text-ink/60">{d.revenue ? formatINR(d.revenue) : ""}</span>
                  <div
                    className={`w-full rounded-t-xl ${i === 6 ? "bg-leaf" : "bg-leaf/30"}`}
                    style={{ height: `${d.revenue ? Math.max(6, (d.revenue / maxDay) * 100) : 2}%`, minHeight: 4 }}
                    title={`${d.label}: ${formatINR(d.revenue)}`}
                  />
                  <span className="text-xs font-semibold text-ink/60">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <h2 className="font-display text-xl font-bold">{a.topFruits}</h2>
              <ul className="mt-4 space-y-3">
                {top.map((f) => (
                  <li key={f.name}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">
                        {f.emoji} {f.name}
                      </span>
                      <span className="tabular-nums text-ink/60">
                        {formatGrams(f.grams)} · <b className="text-ink">{formatINR(f.revenue)}</b>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/5">
                      <div className="h-full rounded-full bg-mango" style={{ width: `${(f.revenue / maxTop) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <h2 className="font-display text-xl font-bold">{a.statusMix}</h2>
              <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-black/5">
                {mix.map(({ s, n }) => (
                  <div key={s} style={{ width: `${(n / mixTotal) * 100}%`, background: STATUS_COLOR[s] }} title={`${t.status[s]}: ${n}`} />
                ))}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-3">
                {mix.map(({ s, n }) => (
                  <li key={s} className="flex items-center gap-2 text-sm">
                    <span className="size-3 rounded-full" style={{ background: STATUS_COLOR[s] }} />
                    <span className="flex-1 text-ink/70">{t.status[s]}</span>
                    <b className="tabular-nums">{n}</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">{a.recent}</h2>
              <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-bold text-leaf">
                {a.viewAll} <ArrowRight className="size-4" />
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-black/5">
              {all.slice(0, 5).map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-3">
                  <span className="w-12 font-display font-bold">#{o.orderNo}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{o.customerName}</span>
                    <span className="block text-xs text-ink/55">{formatDate(o.createdAt, locale)}</span>
                  </span>
                  <span className="font-bold tabular-nums">{formatINR(o.total)}</span>
                  <StatusBadge status={o.status} label={t.status[o.status]} />
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
