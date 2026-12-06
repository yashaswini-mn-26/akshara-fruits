"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { BADGES, categories, ORDER_STATUSES, orders, products } from "@/db/schema";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { uploadFruitImage } from "@/lib/storage";

export type LoginState = { error: boolean };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 700)); // slows down password guessing
    return { error: true };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────────── orders ───────────── */

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  const status = z.enum(ORDER_STATUSES).safeParse(formData.get("status"));
  if (!id.success || !status.success) return;

  await db.update(orders).set({ status: status.data, updatedAt: new Date() }).where(eq(orders.id, id.data));
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/order/${id.data}`);
}

/* ───────────── fruits ───────────── */

const optionalInt = (min: number, max: number) =>
  z
    .string()
    .transform((v) => (v.trim() === "" ? null : Number(v)))
    .pipe(z.number().int().min(min).max(max).nullable());

const productSchema = z
  .object({
    nameEn: z.string().trim().min(1).max(60),
    nameKn: z.string().trim().min(1).max(60),
    emoji: z.string().trim().min(1).max(8),
    pricePerKg: z.coerce.number().int().min(1).max(10000),
    mrpPerKg: optionalInt(1, 10000),
    stepGrams: z.coerce.number().pipe(z.union([z.literal(250), z.literal(500), z.literal(1000)])),
    categoryId: optionalInt(1, 1_000_000),
    badge: z
      .enum(["", ...BADGES])
      .transform((v) => (v === "" ? null : v)),
  })
  // an "old price" only makes sense if it is higher than the selling price
  .transform((d) => ({ ...d, mrpPerKg: d.mrpPerKg !== null && d.mrpPerKg > d.pricePerKg ? d.mrpPerKg : null }));

const parseProduct = (fd: FormData) => productSchema.safeParse(Object.fromEntries(fd));

/** Uploads the chosen photo (if any). A failed upload never blocks saving the fruit. */
async function readImage(fd: FormData): Promise<string | undefined> {
  const file = fd.get("image");
  if (!(file instanceof File) || file.size === 0) return undefined;
  try {
    return await uploadFruitImage(file);
  } catch (e) {
    console.error("image upload failed:", e);
    return undefined;
  }
}

function refreshShop() {
  revalidatePath("/");
  revalidatePath("/admin/products");
  revalidatePath("/admin/categories");
}

export async function createProduct(formData: FormData) {
  await requireAdmin();
  const data = parseProduct(formData);
  if (!data.success) return;

  const imageUrl = (await readImage(formData)) ?? null;
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${products.sortOrder}), 0)` }).from(products);
  await db.insert(products).values({ ...data.data, imageUrl, sortOrder: max + 1 });
  refreshShop();
}

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().safeParse(formData.get("id"));
  const data = parseProduct(formData);
  if (!id.success || !data.success) return;

  const newImage = await readImage(formData);
  const removeImage = formData.get("removeImage") === "on";

  await db
    .update(products)
    .set({
      ...data.data,
      inStock: formData.get("inStock") === "on",
      ...(newImage ? { imageUrl: newImage } : removeImage ? { imageUrl: null } : {}),
    })
    .where(eq(products.id, id.data));
  refreshShop();
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().safeParse(formData.get("id"));
  if (!id.success) return;

  await db.delete(products).where(eq(products.id, id.data));
  refreshShop();
}

/* ───────────── categories ───────────── */

const categorySchema = z.object({
  nameEn: z.string().trim().min(1).max(40),
  nameKn: z.string().trim().min(1).max(40),
  emoji: z.string().trim().min(1).max(8),
});

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const data = categorySchema.safeParse(Object.fromEntries(formData));
  if (!data.success) return;

  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${categories.sortOrder}), 0)` }).from(categories);
  await db.insert(categories).values({ ...data.data, sortOrder: max + 1 });
  refreshShop();
}

export async function saveCategory(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().safeParse(formData.get("id"));
  const data = categorySchema.safeParse(Object.fromEntries(formData));
  if (!id.success || !data.success) return;

  await db.update(categories).set(data.data).where(eq(categories.id, id.data));
  refreshShop();
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = z.coerce.number().int().safeParse(formData.get("id"));
  if (!id.success) return;

  await db.delete(categories).where(eq(categories.id, id.data)); // fruits keep existing (category set to null)
  refreshShop();
}
