"use server";

import { inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { orders, products, type OrderItem } from "@/db/schema";
import { lineTotal, normalizePhone } from "@/lib/format";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export async function setLocale(locale: Locale) {
  (await cookies()).set(LOCALE_COOKIE, locale === "kn" ? "kn" : "en", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}

const orderSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(20),
  address: z.string().trim().min(5).max(400),
  locale: z.enum(["en", "kn"]),
  items: z
    .array(z.object({ productId: z.number().int().positive(), grams: z.number().int().positive().max(20000) }))
    .min(1)
    .max(40),
});

export type PlaceOrderResult =
  | { ok: true; id: string }
  | { ok: false; error: "name" | "phone" | "address" | "empty" | "unavailable" | "generic" };

export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    if (field === "name" || field === "address") return { ok: false, error: field };
    if (field === "items") return { ok: false, error: "empty" };
    return { ok: false, error: "generic" };
  }
  const { name, address, locale, items } = parsed.data;

  const phone = normalizePhone(parsed.data.phone);
  if (!phone) return { ok: false, error: "phone" };

  try {
    // Prices always come from the database — never trust the browser.
    const rows = await db
      .select()
      .from(products)
      .where(inArray(products.id, [...new Set(items.map((i) => i.productId))]));
    const byId = new Map(rows.map((p) => [p.id, p]));

    const snapshot: OrderItem[] = [];
    for (const item of items) {
      const p = byId.get(item.productId);
      if (!p || !p.inStock || item.grams % p.stepGrams !== 0) return { ok: false, error: "unavailable" };
      snapshot.push({
        productId: p.id,
        nameEn: p.nameEn,
        nameKn: p.nameKn,
        emoji: p.emoji,
        grams: item.grams,
        pricePerKg: p.pricePerKg,
        lineTotal: lineTotal(p.pricePerKg, item.grams),
      });
    }

    const [created] = await db
      .insert(orders)
      .values({
        customerName: name,
        phone,
        address,
        items: snapshot,
        total: snapshot.reduce((sum, i) => sum + i.lineTotal, 0),
        locale,
      })
      .returning({ id: orders.id });

    revalidatePath("/admin");
    return { ok: true, id: created.id };
  } catch (e) {
    console.error("placeOrder failed", e);
    return { ok: false, error: "generic" };
  }
}
