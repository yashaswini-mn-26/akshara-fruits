import type { Order } from "@/db/schema";
import { formatGrams, formatINR } from "./format";

/** Link that opens WhatsApp to the shop with the order pre-filled. */
export function orderToShopUrl(order: Order) {
  const lines = [
    `🍎 New order #${order.orderNo} — Akshara Fruits Cart`,
    "",
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`,
    "",
    "Items:",
    ...order.items.map(
      (i) => `• ${i.nameEn} — ${formatGrams(i.grams)} × ${formatINR(i.pricePerKg)}/kg = ${formatINR(i.lineTotal)}`,
    ),
    "",
    `Total: ${formatINR(order.total)}`,
  ];
  const number = (process.env.WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** Link for the admin to message a customer. */
export const customerUrl = (phone: string) => `https://wa.me/91${phone}`;
