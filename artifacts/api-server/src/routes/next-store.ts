import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db, nextProducts, nextCustomers, nextOrders, nextOrderItems, nextSettings, type NextLine } from "@workspace/db";
import { and, eq, ilike, or, gte, lte, desc, sql, inArray } from "drizzle-orm";
import {
  ListNextProductsQueryParams, QuoteNextCartBody, PlaceNextOrderBody,
  CreateNextProductBody, UpdateNextProductBody, UpdateNextOrderStatusBody,
  UpdateNextSettingsBody,
  SignNextImageUploadBody,
  LoginNextAdminBody,
} from "@workspace/api-zod";
import { nextImage, signNextImage } from "../lib/nextImages";

const router: IRouter = Router();
type Product = typeof nextProducts.$inferSelect;
type Item = { productId: number; quantity: number; ram?: string; storage?: string };
type FulfillmentMethod = "branch_pickup" | "delivery";
const DELIVERY_FEE = 300;
const ADMIN_SESSION_COOKIE = "next_admin_session";
const ADMIN_DISPLAY_NAME = "طارق جلال";
const DEFAULT_STORE_SETTINGS = {
  businessName: "NEXT",
  phone: "01112556677",
  phoneSecondary: "01000075465",
  email: "",
  address: "عين شمس - أول شارع مؤسسة الزكاة — مول الاسناوي",
  branchName: "فرع عين شمس",
  mapsUrl: "https://maps.app.goo.gl/sFT44XbBdk7DjQ7m6",
  hours: "",
  whatsapp: "01112556677",
  whatsappMessage: "مرحبًا، أريد الاستفسار عن أجهزة اللابتوب.",
  facebook: "",
  instagram: "",
};
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;
type AdminSession = { username: string; role: "owner"; expiresAt: number };
const activeAdminSessions = new Map<string, AdminSession>();
const failedAdminLogins = new Map<string, { failures: number; expiresAt: number }>();

function problem(res: Response, status: number, error: string) {
  return res.status(status).json({ error });
}
function safeTextEquals(candidate: string, expected: string) {
  const candidateHash = createHash("sha256").update(candidate).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return candidate.length === expected.length && timingSafeEqual(candidateHash, expectedHash);
}
function safePasswordEquals(candidate: string, expected: string, sessionSecret: string) {
  const salt = createHmac("sha256", sessionSecret).update("NEXT_ADMIN_PASSWORD").digest();
  const candidateHash = scryptSync(candidate, salt, 64);
  const expectedHash = scryptSync(expected, salt, 64);
  return timingSafeEqual(candidateHash, expectedHash);
}
function sessionStoreKey(token: string, sessionSecret: string) {
  return createHmac("sha256", sessionSecret).update(token).digest("hex");
}
function adminCookieOptions(req: Request, includeMaxAge = true) {
  const forwardedProtocol = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || req.secure || forwardedProtocol === "https",
    sameSite: "strict" as const,
    path: "/api/next/admin",
  };
  return includeMaxAge ? { ...options, maxAge: ADMIN_SESSION_TTL_MS } : options;
}
function getLoginThrottle(req: Request) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const current = failedAdminLogins.get(key);
  if (!current || current.expiresAt <= Date.now()) {
    failedAdminLogins.delete(key);
    return { key, failures: 0, expiresAt: Date.now() + LOGIN_WINDOW_MS };
  }
  return { key, ...current };
}
function recordFailedLogin(key: string) {
  const now = Date.now();
  const current = failedAdminLogins.get(key);
  if (!current || current.expiresAt <= now) {
    if (failedAdminLogins.size >= 1000) {
      for (const [ip, attempts] of failedAdminLogins) {
        if (attempts.expiresAt <= now) failedAdminLogins.delete(ip);
      }
      if (failedAdminLogins.size >= 1000) {
        const oldestIp = failedAdminLogins.keys().next().value;
        if (oldestIp) failedAdminLogins.delete(oldestIp);
      }
    }
    failedAdminLogins.set(key, { failures: 1, expiresAt: now + LOGIN_WINDOW_MS });
    return;
  }
  failedAdminLogins.set(key, { ...current, failures: current.failures + 1 });
}
const VALID_RAM_TYPES = new Set(["DDR3", "DDR4", "DDR5", "Other"]);
const VALID_STORAGE_TYPES = new Set(["HDD", "SSD", "Other"]);

function validProduct(body: Omit<Product, "id" | "createdAt">, previous?: Product) {
  const keys = new Set<string>();
  if (!Number.isSafeInteger(body.price) || body.price < 1 || !Number.isSafeInteger(body.stock) || body.stock < 0) throw new Error("السعر أو المخزون غير صالح");
  if (body.images.some((url) => !/^https:\/\//.test(url) && !/^\/(?!\/)[\w/.-]+$/.test(url))) throw new Error("رابط صورة غير صالح");
  const validType = (value: string, fixed: Set<string>, oldValue?: string) =>
    value === "" || fixed.has(value) || (Boolean(oldValue) && value === oldValue);
  if (!validType(body.ramType, VALID_RAM_TYPES, previous?.ramType) ||
      !validType(body.storageType, VALID_STORAGE_TYPES, previous?.storageType) ||
      body.ramTypeOther.length > 80 || body.storageTypeOther.length > 80 ||
      (body.ramTypeOther.trim() && body.ramType !== "Other") ||
      (body.storageTypeOther.trim() && body.storageType !== "Other")) {
    throw new Error("نوع RAM أو التخزين غير صالح");
  }
  for (const group of body.optionGroups) {
    if (!["ram", "storage"].includes(group.id) || keys.has(group.id)) throw new Error("مجموعات الخيارات يجب أن تكون RAM والتخزين فقط");
    keys.add(group.id);
    const ids = new Set<string>();
    for (const choice of group.choices) {
      if (!choice.id.trim() || ids.has(choice.id) || !Number.isSafeInteger(choice.priceDelta) || choice.priceDelta < 0 || !Number.isSafeInteger(choice.stock) || choice.stock < 0) throw new Error("خيارات مكررة أو غير صالحة");
      ids.add(choice.id);
    }
  }
  const combinations = new Set<string>();
  for (const variant of body.variants) {
    if (!Number.isSafeInteger(variant.stock) || variant.stock < 0) throw new Error("مخزون التكوين غير صالح");
    const key = JSON.stringify([variant.ram, variant.storage]);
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
    businessName: data?.businessName?.trim() || DEFAULT_STORE_SETTINGS.businessName,
    phone: data?.phone?.trim() || DEFAULT_STORE_SETTINGS.phone,
    phoneSecondary: data?.phoneSecondary?.trim() || DEFAULT_STORE_SETTINGS.phoneSecondary,
    email: data?.email ?? DEFAULT_STORE_SETTINGS.email,
    address: data?.address?.trim() || DEFAULT_STORE_SETTINGS.address,
    branchName: data?.branchName?.trim() || DEFAULT_STORE_SETTINGS.branchName,
    mapsUrl: data?.mapsUrl?.trim() || DEFAULT_STORE_SETTINGS.mapsUrl,
    hours: data?.hours ?? DEFAULT_STORE_SETTINGS.hours,
    whatsapp: data?.whatsapp?.trim() || DEFAULT_STORE_SETTINGS.whatsapp,
    whatsappMessage: data?.whatsappMessage ?? DEFAULT_STORE_SETTINGS.whatsappMessage,
    facebook: data?.facebook ?? DEFAULT_STORE_SETTINGS.facebook,
    instagram: data?.instagram ?? DEFAULT_STORE_SETTINGS.instagram,
  };
}

function isValidOptionalUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
function calculate(products: Product[], items: Item[], fulfillmentMethod: FulfillmentMethod = "branch_pickup") {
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
      ramType: p.ramType ?? "", ramTypeOther: p.ramTypeOther ?? "",
      storageType: p.storageType ?? "", storageTypeOther: p.storageTypeOther ?? "",
      unitPrice, total: unitPrice * item.quantity,
    });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  if (!Number.isSafeInteger(subtotal)) throw new Error("إجمالي غير صالح");
  const deliveryFee = fulfillmentMethod === "delivery" ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;
  if (!Number.isSafeInteger(total)) throw new Error("إجمالي غير صالح");
  return { items: lines, subtotal, deliveryFee, total };
}
function ids(items: Item[]) { return [...new Set(items.map((i) => i.productId))]; }
async function requireNextAdmin(req: Request, res: Response, next: NextFunction) {
  const username = process.env.NEXT_ADMIN_USERNAME?.trim();
  const sessionSecret = process.env.SESSION_SECRET;
  const token = req.cookies?.[ADMIN_SESSION_COOKIE];
  if (!username || !sessionSecret || typeof token !== "string") {
    problem(res, 401, "يلزم تسجيل الدخول");
    return;
  }
  const key = sessionStoreKey(token, sessionSecret);
  const session = activeAdminSessions.get(key);
  if (!session || session.expiresAt <= Date.now() || session.username !== username) {
    activeAdminSessions.delete(key);
    problem(res, 401, "يلزم تسجيل الدخول");
    return;
  }
  res.locals.nextAdmin = { id: session.username, role: session.role, displayName: ADMIN_DISPLAY_NAME };
  next();
}
function requireSameOrigin(req: Request, res: Response, next: NextFunction) {
  const origin = req.get("origin");
  if (!origin) {
    next();
    return;
  }
  try {
    const expectedOrigin = `${req.protocol}://${req.get("host")}`;
    if (new URL(origin).origin === expectedOrigin) {
      next();
      return;
    }
  } catch {
    // Treat malformed Origin values as cross-origin.
  }
  problem(res, 403, "الطلب غير مسموح");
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
    res.json(calculate(products, parsed.data.items, parsed.data.fulfillmentMethod));
  } catch (error) { problem(res, 409, (error as Error).message); }
});
router.post("/next/orders", async (req, res) => {
  const parsed = PlaceNextOrderBody.safeParse(req.body);
  if (!parsed.success) return void problem(res, 400, "تحقق من بيانات الطلب والاتصال");
  const input = parsed.data;
  const address = input.fulfillmentMethod === "delivery" ? input.address?.trim() ?? "" : "";
  if (input.fulfillmentMethod === "delivery" && !address) {
    problem(res, 400, "أدخل عنوان التوصيل");
    return;
  }
  try {
    const receipt = await db.transaction(async (tx) => {
      // Lock product rows before re-reading option data and decrementing stock.
      const productIds = ids(input.items).sort((a, b) => a - b);
      await tx.execute(sql`SELECT id FROM next_products WHERE ${inArray(nextProducts.id, productIds)} FOR UPDATE`);
      const products = await tx.select().from(nextProducts).where(inArray(nextProducts.id, productIds));
      const quote = calculate(products, input.items, input.fulfillmentMethod);
      const [customer] = await tx.insert(nextCustomers).values({ name: input.name.trim(), phone: input.phone.trim() })
        .onConflictDoUpdate({ target: nextCustomers.phone, set: { name: input.name.trim() } }).returning();
      const [order] = await tx.insert(nextOrders).values({
        customerId: customer.id, name: input.name.trim(), phone: input.phone.trim(), address,
        note: input.note?.trim() ?? "", subtotal: quote.subtotal, deliveryFee: quote.deliveryFee, total: quote.total,
        fulfillmentMethod: input.fulfillmentMethod,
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
router.post("/next/admin/login", requireSameOrigin, async (req, res): Promise<void> => {
  const parsed = LoginNextAdminBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات الدخول غير صالحة" });
    return;
  }

  const username = process.env.NEXT_ADMIN_USERNAME?.trim();
  const configuredPassword = process.env.NEXT_ADMIN_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;
  if (!username || !configuredPassword || !sessionSecret) {
    res.status(503).json({ error: "إعدادات دخول الإدارة غير مكتملة" });
    return;
  }

  const throttle = getLoginThrottle(req);
  if (throttle.failures >= LOGIN_MAX_FAILURES) {
    res.setHeader("Retry-After", Math.max(1, Math.ceil((throttle.expiresAt - Date.now()) / 1000)));
    res.status(429).json({ error: "محاولات كثيرة. حاول مرة أخرى لاحقاً." });
    return;
  }

  const providedUsername = parsed.data.username.trim();
  const usernameMatches = safeTextEquals(providedUsername, username);
  const passwordMatches = safePasswordEquals(parsed.data.password, configuredPassword, sessionSecret);
  if (!usernameMatches || !passwordMatches) {
    recordFailedLogin(throttle.key);
    res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    return;
  }

  failedAdminLogins.delete(throttle.key);
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + ADMIN_SESSION_TTL_MS;
  activeAdminSessions.set(sessionStoreKey(token, sessionSecret), {
    username,
    role: "owner",
    expiresAt,
  });
  res.setHeader("Cache-Control", "no-store");
  res.cookie(ADMIN_SESSION_COOKIE, token, adminCookieOptions(req));
  res.json({ id: username, role: "owner", displayName: ADMIN_DISPLAY_NAME });
});

router.post("/next/admin/logout", requireSameOrigin, (req, res): void => {
  const token = req.cookies?.[ADMIN_SESSION_COOKIE];
  const sessionSecret = process.env.SESSION_SECRET;
  if (typeof token === "string" && sessionSecret) {
    activeAdminSessions.delete(sessionStoreKey(token, sessionSecret));
  }
  res.clearCookie(ADMIN_SESSION_COOKIE, adminCookieOptions(req, false));
  res.setHeader("Cache-Control", "no-store");
  res.sendStatus(204);
});

router.use("/next/admin", requireNextAdmin);
router.use("/next/admin", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
router.use("/next/admin", (req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    requireSameOrigin(req, res, next);
    return;
  }
  next();
});
router.get("/next/admin/me", (_req, res) => {
  res.json(res.locals.nextAdmin);
});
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
    const [existing] = await db.select().from(nextProducts).where(eq(nextProducts.id, Number(req.params.id)));
    if (!existing) return void problem(res, 404, "المنتج غير موجود");
    validProduct(parsed.data as Omit<Product, "id" | "createdAt">, existing);
    const [updated] = await db.update(nextProducts).set(parsed.data).where(eq(nextProducts.id, Number(req.params.id))).returning();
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
    fulfillmentMethod: order.fulfillmentMethod ?? null,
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
  if (!parsed.success) return void problem(res, 400, "الإعدادات غير صالحة");
  const data = Object.fromEntries(
    Object.entries(parsed.data).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]),
  ) as typeof parsed.data;
  const digits = (value: string) => value.replace(/\D/g, "").length;
  if (data.businessName.length < 2 || digits(data.phone) < 7 || digits(data.phone) > 15 ||
      digits(data.phoneSecondary) < 7 || digits(data.phoneSecondary) > 15 ||
      data.address.length < 5 || data.branchName.length < 2 || !isValidOptionalUrl(data.mapsUrl) ||
      (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) ||
      digits(data.whatsapp) < 7 || digits(data.whatsapp) > 15 ||
      data.whatsappMessage.length > 200 ||
      !isValidOptionalUrl(data.facebook) || !isValidOptionalUrl(data.instagram)) {
    return void problem(res, 400, "تحقق من الاسم وأرقام التواصل والبريد والروابط");
  }
  await db.insert(nextSettings).values({ id: 1, ...data })
    .onConflictDoUpdate({ target: nextSettings.id, set: data });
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