import type { OrderStatus } from "@/db/schema";

const STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  accepted: "bg-sky-100 text-sky-900",
  delivered: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-rose-100 text-rose-900",
};

export default function StatusBadge({ status, label }: { status: OrderStatus; label: string }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${STYLES[status]}`}>{label}</span>;
}
