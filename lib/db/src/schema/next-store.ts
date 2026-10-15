import { boolean, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export type NextChoice = { id: string; label: string; priceDelta: number; stock: number; enabled: boolean; sortOrder: number };
export type NextGroup = { id: string; label: string; enabled: boolean; sortOrder: number; choices: NextChoice[] };
export type NextVariant = { ram: string; storage: string; stock: number; enabled: boolean };
export type NextLine = {
  productId: number; slug: string; name: string; image: string; quantity: number;
  ram: string; storage: string; ramType?: string; ramTypeOther?: string;
  storageType?: string; storageTypeOther?: string; unitPrice: number; total: number;
};

export const nextProducts = pgTable("next_products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  sku: text("sku").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default(""),
  cpu: text("cpu").notNull().default(""),
  ram: text("ram").notNull().default(""),
  ramType: text("ram_type").notNull().default(""),
  ramTypeOther: text("ram_type_other").notNull().default(""),
  storage: text("storage").notNull().default(""),
  storageType: text("storage_type").notNull().default(""),
  storageTypeOther: text("storage_type_other").notNull().default(""),
  gpu: text("gpu").notNull().default(""),
  display: text("display").notNull().default(""),
  price: integer("price").notNull(),
  stock: integer("stock").notNull(),
  available: boolean("available").notNull().default(true),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  specs: jsonb("specs").$type<Record<string,string>>().notNull().default({}),
  optionGroups: jsonb("option_groups").$type<NextGroup[]>().notNull().default([]),
  variants: jsonb("variants").$type<NextVariant[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("next_products_slug_unique").on(t.slug), uniqueIndex("next_products_sku_unique").on(t.sku)]);

export const nextCustomers = pgTable("next_customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const nextOrders = pgTable("next_orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => nextCustomers.id),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  note: text("note").notNull().default(""),
  status: text("status").notNull().default("new"),
  subtotal: integer("subtotal").notNull(),
  deliveryFee: integer("delivery_fee").notNull(),
  total: integer("total").notNull(),
  fulfillmentMethod: text("fulfillment_method"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const nextOrderItems = pgTable("next_order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => nextOrders.id),
  productId: integer("product_id").references(() => nextProducts.id, { onDelete: "set null" }),
  snapshot: jsonb("snapshot").$type<NextLine>().notNull(),
});

export const nextSettings = pgTable("next_settings", {
  id: integer("id").primaryKey(),
  businessName: text("business_name").notNull().default("NEXT"),
  phone: text("phone").notNull().default(""),
    phoneSecondary: text("phone_secondary").notNull().default("01000075465"),
  email: text("email").notNull().default(""),
  address: text("address").notNull().default(""),
    branchName: text("branch_name").notNull().default("فرع عين شمس"),
    mapsUrl: text("maps_url").notNull().default("https://maps.app.goo.gl/sFT44XbBdk7DjQ7m6"),
  hours: text("hours").notNull().default(""),
  whatsapp: text("whatsapp").notNull().default(""),
    whatsappMessage: text("whatsapp_message").notNull().default("مرحبًا، أريد الاستفسار عن أجهزة اللابتوب."),
  facebook: text("facebook").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  deliveryNote: text("delivery_note").notNull().default("تُحدَّد تفاصيل التوصيل عند تأكيد الطلب"),
  deliveryFee: integer("delivery_fee").notNull().default(0),
});

export const nextAdmins = pgTable("next_admins", {
  clerkUserId: text("clerk_user_id").primaryKey(),
  role: text("role").notNull().default("owner"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});