import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const ORDER_STATUSES = ["pending", "accepted", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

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

export const products = pgTable("products", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nameEn: text("name_en").notNull(),
  nameKn: text("name_kn").notNull(),
  emoji: text("emoji").notNull().default("🍎"),
  pricePerKg: integer("price_per_kg").notNull(),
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

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
