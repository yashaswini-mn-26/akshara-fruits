import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const ORDER_STATUSES = ["pending", "accepted", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const BADGES = ["bestseller", "seasonal", "new", "fresh"] as const;
export type Badge = (typeof BADGES)[number];

/** Snapshot of what was ordered, so later price/name edits never change old orders. */
export type OrderItem = {
  productId: number;
  nameEn: string;
  nameKn: string;
  emoji: string;
  grams: number;
  pricePerKg: number;
  lineTotal: number;
};

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nameEn: text("name_en").notNull(),
  nameKn: text("name_kn").notNull(),
  emoji: text("emoji").notNull().default("🍎"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nameEn: text("name_en").notNull(),
  nameKn: text("name_kn").notNull(),
  emoji: text("emoji").notNull().default("🍎"),
  imageUrl: text("image_url"),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  badge: text("badge").$type<Badge>(),
  pricePerKg: integer("price_per_kg").notNull(),
  /** Original price shown struck-out. Only used when higher than pricePerKg. */
  mrpPerKg: integer("mrp_per_kg"),
  stepGrams: integer("step_grams").notNull().default(1000),
  inStock: boolean("in_stock").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNo: integer("order_no").generatedAlwaysAsIdentity(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  total: integer("total").notNull(),
  status: text("status").$type<OrderStatus>().notNull().default("pending"),
  locale: text("locale").notNull().default("en"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
