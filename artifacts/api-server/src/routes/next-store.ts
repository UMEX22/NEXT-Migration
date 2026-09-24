import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import { db, nextProducts, nextCustomers, nextOrders, nextOrderItems, nextSettings, nextAdmins, type NextLine } from "@workspace/db";
import { and, eq, ilike, or, gte, lte, desc, sql, inArray } from "drizzle-orm";
import {
  ListNextProductsQueryParams, QuoteNextCartBody, PlaceNextOrderBody,
  CreateNextProductBody, UpdateNextProductBody, UpdateNextOrderStatusBody,
  UpdateNextSettingsBody,
  SignNextImageUploadBody,
} from "@workspace/api-zod";
import { nextImage, signNextImage } from "../lib/nextImages";

const router: IRouter = Router();
type Product = typeof nextProducts.$inferSelect;
type Item = { productId: number; quantity: number; ram?: string; storage?: string };

function problem(res: Response, status: number, error: string) {
  return res.status(status).json({ error });
}
function validProduct(body: Omit<Product, "id" | "createdAt">) {
  const keys = new Set<string>();
  if (!Number.isSafeInteger(body.price) || !Number.isSafeInteger(body.stock)) throw new Error("السعر أو المخزون غير صالح");
  if (body.images.some((url) => !/^https:\/\//.test(url) && !/^\/(?!\/)[\w/.-]+$/.test(url))) throw new Error("رابط صورة غير صالح");
  for (const group of body.optionGroups) {
    if (!["ram", "storage"].includes(group.id) || keys.has(group.id)) throw new Error("مجموعات الخيارات يجب أن تكون RAM والتخزين فقط");
    keys.add(group.id);
    const ids = new Set<string>();
    for (const choice of group.choices) {
      if (!choice.id.trim() || ids.has(choice.id) || !Number.isSafeInteger(choice.priceDelta) || !Number.isSafeInteger(choice.stock)) throw new Error("خيارات مكررة أو غير صالحة");
      ids.add(choice.id);
    }
  }
  const combinations = new Set<string>();
  for (const variant of body.variants) {
    const key = `${variant.ram}:${variant.storage}`;
    if (combinations.has(key)) throw new Error("تركيبة خيارات مكررة");
    combinations.add(key);
    const ram = body.optionGroups.find((g) => g.id === "ram")?.choices.find((c) => c.id === variant.ram);
    const storage = body.optionGroups.find((g) => g.id === "storage")?.choices.find((c) => c.id === variant.storage);
    if (!ram || !storage) throw new Error("تركيبة خيارات غير موجودة");
  }
  if (body.optionGroups.some((g) => g.enabled) && !body.variants.length && keys.has("ram") && keys.has("storage")) throw new Error("حدد تركيبات المخزون للذاكرة والتخزين");
}
function productResponse(p: Product) {
  const { createdAt: _createdAt, ...product } = p;
  return product;
}
async function settings() {
  const rows = await db.select().from(nextSettings).where(eq(nextSettings.id, 1));
  const data = rows[0];
  return {
    businessName: data?.businessName ?? "NEXT", phone: data?.phone ?? "", email: data?.email ?? "",
    address: data?.address ?? "", hours: data?.hours ?? "", whatsapp: data?.whatsapp ?? "",
    facebook: data?.facebook ?? "", instagram: data?.instagram ?? "",
    deliveryNote: data?.deliveryNote ?? "تُحدَّد تفاصيل التوصيل عند تأكيد الطلب",
    deliveryFee: data?.deliveryFee ?? 0,
  };
}
function calculate(products: Product[], items: Item[], deliveryFee: number) {
  if (!items.length || items.length > 30) throw new Error("السلة غير صالحة");
  const usage = new Map<string, number>();
  const productUsage = new Map<number, number>();
  const choicesUsage = new Map<string, number>();
  const lines: NextLine[] = [];
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) throw new Error("الكمية غير صالحة");
    const p = products.find((v) => v.id === item.productId);
    if (!p || !p.available || p.stock < 1) throw new Error("هذا المنتج غير متاح");
    let unitPrice = p.price;
    let allowedStock = p.stock;
    for (const group of p.optionGroups.filter((g) => g.enabled)) {
      const selected = group.id === "ram" ? item.ram : item.storage;
      const choice = group.choices.find((c) => c.id === selected && c.enabled);
      if (!choice) throw new Error(`اختر ${group.label} متاحاً للمنتج ${p.name}`);
      unitPrice += choice.priceDelta;
      allowedStock = Math.min(allowedStock, choice.stock);
      const choiceKey = `${p.id}:${group.id}:${choice.id}`;
      choicesUsage.set(choiceKey, (choicesUsage.get(choiceKey) ?? 0) + item.quantity);
      if (choicesUsage.get(choiceKey)! > choice.stock) throw new Error("المخزون غير كافٍ للخيار المحدد");
    }
    if (p.variants.length) {
      const variant = p.variants.find((v) => v.ram === (item.ram ?? "") && v.storage === (item.storage ?? "") && v.enabled);
      if (!variant) throw new Error("تركيبة الذاكرة والتخزين غير متاحة");
      allowedStock = Math.min(allowedStock, variant.stock);
    }
    if (!Number.isSafeInteger(unitPrice) || unitPrice < 1) throw new Error("سعر المنتج غير صالح");
    const key = `${p.id}:${item.ram ?? ""}:${item.storage ?? ""}`;
    usage.set(key, (usage.get(key) ?? 0) + item.quantity);
    productUsage.set(p.id, (productUsage.get(p.id) ?? 0) + item.quantity);
    if (usage.get(key)! > allowedStock || productUsage.get(p.id)! > p.stock) throw new Error("المخزون غير كافٍ");
    lines.push({
      productId: p.id, slug: p.slug, name: p.name, image: p.images[0] ?? "",
      quantity: item.quantity, ram: item.ram ?? "", storage: item.storage ?? "",
      unitPrice, total: unitPrice * item.quantity,
    });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  if (!Number.isSafeInteger(subtotal + deliveryFee)) throw new Error("إجمالي غير صالح");
  return { items: lines, subtotal, deliveryFee, total: subtotal + deliveryFee };
}
function ids(items: Item[]) { return [...new Set(items.map((i) => i.productId))]; }
async function requireNextAdmin(req: Request, res: Response, next: NextFunction) {
  const id = getAuth(req).userId;
  if (!id) return void problem(res, 401, "يلزم تسجيل الدخول");
  try {
    // A fresh NEXT installation has no administrators. The owner explicitly
    // approves one Clerk user ID in this app's own environment before access.
    if (process.env.NEXT_ADMIN_CLERK_USER_ID === id) {
      await db.insert(nextAdmins).values({ clerkUserId: id, role: "owner" })
        .onConflictDoNothing();
    }
    const match = await db.select().from(nextAdmins).where(eq(nextAdmins.clerkUserId, id));
    if (!match.length) return void problem(res, 403, "ليس لديك صلاحية إدارة NEXT");
    res.locals.nextAdmin = match[0];
    next();
  } catch (error) { next(error); }
}
router.get("/next/products", async (req, res) => {
  const parsed = ListNextProductsQueryParams.safeParse(req.query);
  if (!parsed.success) return void problem(res, 400, "مرشحات البحث غير صالحة");
  const { q, category, minPrice, maxPrice, inStock } = parsed.data;
  const filters = [eq(nextProducts.available, true)];
  if (q) filters.push(or(ilike(nextProducts.name, `%${q}%`), ilike(nextProducts.cpu, `%${q}%`), ilike(nextProducts.sku, `%${q}%`))!);
  if (category) filters.push(eq(nextProducts.category, category));
  if (minPrice !== undefined) filters.push(gte(nextProducts.price, minPrice));
  if (maxPrice !== undefined) filters.push(lte(nextProducts.price, maxPrice));
  if (inStock) filters.push(gte(nextProducts.stock, 1));
  res.json((await db.select().from(nextProducts).where(and(...filters)).orderBy(desc(nextProducts.id))).map(productResponse));
});
router.get("/next/products/:slug", async (req, res) => {
  const [product] = await db.select().from(nextProducts).where(and(eq(nextProducts.slug, String(req.params.slug)), eq(nextProducts.available, true)));
  if (!product) return void problem(res, 404, "المنتج غير موجود");
  res.json(productResponse(product));
});
router.get("/next/settings", async (_req, res) => res.json(await settings()));
router.get("/next/media/:id", async (req, res) => {
  const id = String(req.params.id);
  if (!/^[0-9a-f-]{36}$/.test(id)) return void problem(res, 404, "الصورة غير موجودة");
  const image = await nextImage(id);
  if (!image) return void problem(res, 404, "الصورة غير موجودة");
  res.setHeader("Content-Type", image.contentType);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "public, max-age=86400");
  image.file.createReadStream().on("error", (error) => req.log.error({ err: error }, "NEXT image stream failed")).pipe(res);
});
router.post("/next/quote", async (req, res) => {
  const parsed = QuoteNextCartBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "بيانات السلة غير صالحة");
  try {
    const products = await db.select().from(nextProducts).where(inArray(nextProducts.id, ids(parsed.data.items)));
    res.json(calculate(products, parsed.data.items, (await settings()).deliveryFee));
  } catch (error) { problem(res, 409, (error as Error).message); }
});
router.post("/next/orders", async (req, res) => {
  const parsed = PlaceNextOrderBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "تحقق من بيانات الطلب والاتصال");
  const input = parsed.data;
  try {
    const receipt = await db.transaction(async (tx) => {
      // Lock product rows before re-reading option data and decrementing stock.
      const productIds = ids(input.items).sort((a, b) => a - b);
      await tx.execute(sql`SELECT id FROM next_products WHERE ${inArray(nextProducts.id, productIds)} FOR UPDATE`);
      const products = await tx.select().from(nextProducts).where(inArray(nextProducts.id, productIds));
      const [setting] = await tx.select().from(nextSettings).where(eq(nextSettings.id, 1));
      const quote = calculate(products, input.items, setting?.deliveryFee ?? 0);
      const [customer] = await tx.insert(nextCustomers).values({ name: input.name.trim(), phone: input.phone.trim() })
        .onConflictDoUpdate({ target: nextCustomers.phone, set: { name: input.name.trim() } }).returning();
      const [order] = await tx.insert(nextOrders).values({
        customerId: customer.id, name: input.name.trim(), phone: input.phone.trim(), address: input.address.trim(),
        note: input.note?.trim() ?? "", subtotal: quote.subtotal, deliveryFee: quote.deliveryFee, total: quote.total,
      }).returning();
      await tx.insert(nextOrderItems).values(quote.items.map((item) => ({ orderId: order.id, productId: item.productId, snapshot: item })));
      const quantities = new Map<number, number>();
      for (const item of quote.items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
      for (const product of products) {
        const selected = quote.items.filter((item) => item.productId === product.id);
        let groups = product.optionGroups;
        let variants = product.variants;
        for (const line of selected) {
          groups = groups.map((group) => ({
            ...group, choices: group.choices.map((choice) => ({
              ...choice, stock: choice.id === (group.id === "ram" ? line.ram : line.storage) && group.enabled ? choice.stock - line.quantity : choice.stock,
            })),
          }));
          variants = variants.map((variant) => ({
            ...variant, stock: variant.ram === line.ram && variant.storage === line.storage ? variant.stock - line.quantity : variant.stock,
          }));
        }
        await tx.update(nextProducts).set({ stock: product.stock - (quantities.get(product.id) ?? 0), optionGroups: groups, variants })
          .where(eq(nextProducts.id, product.id));
      }
      return { id: order.id, status: order.status, total: order.total };
    });
    res.status(201).json(receipt);
  } catch (error) {
    req.log.warn({ err: error }, "NEXT order rejected");
    problem(res, 409, error instanceof Error && /مخزون|خيار|متاح|سعر|سلة|تركيبة|إجمالي/.test(error.message) ? error.message : "تعذر إنشاء الطلب، حاول مجدداً");
  }
});
router.use("/next/admin", requireNextAdmin);
router.get("/next/admin/me", (_req, res) => res.json({ id: res.locals.nextAdmin.clerkUserId, role: res.locals.nextAdmin.role }));
router.post("/next/admin/images/sign", async (req, res) => {
  const parsed = SignNextImageUploadBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "الملف يجب أن يكون PNG أو JPEG أو WebP وبحجم لا يتجاوز 5 ميغابايت");
  res.json(await signNextImage());
});
router.get("/next/admin/products", async (_req, res) => res.json((await db.select().from(nextProducts).orderBy(desc(nextProducts.id))).map(productResponse)));
router.post("/next/admin/products", async (req, res) => {
  const parsed = CreateNextProductBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "بيانات المنتج غير صالحة");
  try {
    validProduct(parsed.data as Omit<Product, "id" | "createdAt">);
    const [created] = await db.insert(nextProducts).values(parsed.data).returning();
    res.status(201).json(productResponse(created));
  } catch (error) { problem(res, 400, error instanceof Error && /duplicate key/.test(error.message) ? "الرابط أو SKU مستخدم بالفعل" : (error as Error).message); }
});
router.put("/next/admin/products/:id", async (req, res) => {
  const parsed = UpdateNextProductBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "بيانات المنتج غير صالحة");
  try {
    validProduct(parsed.data as Omit<Product, "id" | "createdAt">);
    const [updated] = await db.update(nextProducts).set(parsed.data).where(eq(nextProducts.id, Number(req.params.id))).returning();
    if (!updated) return void problem(res, 404, "المنتج غير موجود");
    res.json(productResponse(updated));
  } catch (error) { problem(res, 400, error instanceof Error && /duplicate key/.test(error.message) ? "الرابط أو SKU مستخدم بالفعل" : (error as Error).message); }
});
router.delete("/next/admin/products/:id", async (req, res) => {
  const [deleted] = await db.delete(nextProducts).where(eq(nextProducts.id, Number(req.params.id))).returning();
  res.json({ deleted: Boolean(deleted) });
});
async function orders() {
  const rows = await db.select().from(nextOrders).orderBy(desc(nextOrders.id));
  const items = rows.length ? await db.select().from(nextOrderItems).where(inArray(nextOrderItems.orderId, rows.map((o) => o.id))) : [];
  return rows.map((order) => ({
    id: order.id, name: order.name, phone: order.phone, address: order.address, note: order.note,
    status: order.status, subtotal: order.subtotal, deliveryFee: order.deliveryFee, total: order.total,
    createdAt: order.createdAt.toISOString(), items: items.filter((i) => i.orderId === order.id).map((i) => i.snapshot),
  }));
}
router.get("/next/admin/orders", async (_req, res) => res.json(await orders()));
router.get("/next/admin/orders/:id", async (req, res) => {
  const order = (await orders()).find((o) => o.id === Number(req.params.id));
  if (!order) return void problem(res, 404, "الطلب غير موجود");
  res.json(order);
});
router.patch("/next/admin/orders/:id", async (req, res) => {
  const parsed = UpdateNextOrderStatusBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "حالة غير صالحة");
  const [updated] = await db.update(nextOrders).set({ status: parsed.data.status }).where(eq(nextOrders.id, Number(req.params.id))).returning();
  if (!updated) return void problem(res, 404, "الطلب غير موجود");
  res.json((await orders()).find((o) => o.id === updated.id));
});
router.get("/next/admin/customers", async (_req, res) => {
  const result = await db.select({
    id: nextCustomers.id, name: nextCustomers.name, phone: nextCustomers.phone,
    orderCount: sql<number>`count(${nextOrders.id})::int`,
    totalSpent: sql<number>`coalesce(sum(case when ${nextOrders.status} <> 'cancelled' then ${nextOrders.total} else 0 end), 0)::int`,
  }).from(nextCustomers).leftJoin(nextOrders, eq(nextCustomers.id, nextOrders.customerId))
    .groupBy(nextCustomers.id).orderBy(desc(nextCustomers.id));
  res.json(result);
});
router.get("/next/admin/settings", async (_req, res) => res.json(await settings()));
router.put("/next/admin/settings", async (req, res) => {
  const parsed = UpdateNextSettingsBody.safeParse(req.body);
  if (!parsed.success || !Number.isSafeInteger(parsed.data.deliveryFee)) return void problem(res, 400, "الإعدادات غير صالحة");
  await db.insert(nextSettings).values({ id: 1, ...parsed.data })
    .onConflictDoUpdate({ target: nextSettings.id, set: parsed.data });
  res.json(await settings());
});
router.get("/next/admin/summary", async (_req, res) => {
  const products = await db.select().from(nextProducts);
  const allOrders = await orders();
  res.json({
    products: products.length, activeProducts: products.filter((p) => p.available).length,
    lowStock: products.filter((p) => p.stock <= 3).length, orders: allOrders.length,
    newOrders: allOrders.filter((o) => o.status === "new").length,
    revenue: allOrders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0),
    recentOrders: allOrders.slice(0, 5),
  });
});
export default router;