const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const SESSION_KEY = "next-supabase-session";
const ADMIN_NAME = "طارق جلال";

type SupabaseSession = { access_token: string; refresh_token?: string; expires_at?: number; user: { id: string; email?: string } };
export type NextAdmin = { id: string; role: string; displayName: string; email: string };

function config() {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("إعدادات Supabase غير متوفرة في نسخة الموقع المنشورة.");
  return { url: SUPABASE_URL.replace(/\/+$/, ""), key: SUPABASE_KEY };
}
function readSession(): SupabaseSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as SupabaseSession;
    if (!session.access_token || !session.user?.id) return null;
    return session;
  } catch { return null; }
}
export function getCachedNextAdmin(): NextAdmin | null {
  const session = readSession();
  if (!session) return null;
  return { id: session.user.id, role: "owner", displayName: ADMIN_NAME, email: session.user.email ?? "" };
}
async function refreshSession(session: SupabaseSession): Promise<SupabaseSession> {
  if (!session.refresh_token) return session;
  if (session.expires_at && session.expires_at * 1000 > Date.now() + 60_000) return session;
  const refreshed = await supabaseRequest("/auth/v1/token?grant_type=refresh_token", {
    method: "POST", body: JSON.stringify({ refresh_token: session.refresh_token }),
  }) as SupabaseSession;
  localStorage.setItem(SESSION_KEY, JSON.stringify(refreshed));
  return refreshed;
}
async function supabaseRequest(path: string, init: RequestInit = {}, token?: string) {
  const { url, key } = config();
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${url}${path}`, { ...init, headers });
  const body = await response.text();
  let data: any = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = body; }
  if (!response.ok) {
    const error = new Error(data?.msg || data?.message || data?.error_description || data?.error || "تعذر الاتصال بخدمة Supabase.") as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return data;
}
export async function signInNextAdmin(email: string, password: string): Promise<NextAdmin> {
  const session = await supabaseRequest("/auth/v1/token?grant_type=password", {
    method: "POST", body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  }) as SupabaseSession;
  if (!session?.access_token || !session.user?.id) throw new Error("لم يتم إنشاء جلسة دخول صالحة.");
  const rows = await supabaseRequest(
    `/rest/v1/next_admins?user_id=eq.${encodeURIComponent(session.user.id)}&select=user_id,role`,
    { method: "GET" }, session.access_token,
  ) as Array<{ user_id: string; role: string }>;
  const admin = rows?.[0];
  if (!admin || !["owner", "admin", "staff", "sales_staff"].includes(admin.role)) {
    await supabaseRequest("/auth/v1/logout", { method: "POST" }, session.access_token).catch(() => undefined);
    throw new Error("هذا الحساب غير مضاف إلى قائمة مستخدمي الإدارة.");
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { id: admin.user_id, role: admin.role, displayName: ADMIN_NAME, email: session.user.email ?? email };
}
export async function getCurrentNextAdmin(): Promise<NextAdmin | null> {
  let session = readSession();
  if (!session) return null;
  try {
    session = await refreshSession(session);
    const user = await supabaseRequest("/auth/v1/user", { method: "GET" }, session.access_token);
    const rows = await supabaseRequest(
      `/rest/v1/next_admins?user_id=eq.${encodeURIComponent(user.id)}&select=user_id,role`,
      { method: "GET" }, session.access_token,
    ) as Array<{ user_id: string; role: string }>;
    const admin = rows?.[0];
    if (!admin || !["owner", "admin", "staff", "sales_staff"].includes(admin.role)) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return { id: admin.user_id, role: admin.role, displayName: ADMIN_NAME, email: user.email ?? "" };
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}
export async function signOutNextAdmin() {
  const session = readSession();
  localStorage.removeItem(SESSION_KEY);
  if (session?.access_token) {
    await supabaseRequest("/auth/v1/logout", { method: "POST" }, session.access_token).catch(() => undefined);
  }
}


export type NextAdminProduct = {
  id: number; name: string; slug: string; sku: string; description: string; category: string;
  cpu: string; ram: string; ramType: string; ramTypeOther: string; storage: string;
  storageType: string; storageTypeOther: string; gpu: string; display: string;
  price: number; stock: number; available: boolean; images: string[];
  specs: Record<string, string>;
  optionGroups: Array<{ id: string; label: string; enabled: boolean; sortOrder: number; choices: Array<{ id: string; label: string; priceDelta: number; stock: number; enabled: boolean; sortOrder: number }> }>;
  variants: Array<{ ram: string; storage: string; stock: number; enabled: boolean }>;
};

export async function getNextAdminProducts(): Promise<NextAdminProduct[]> {
  let session = readSession();
  if (!session) throw new Error("سجّل الدخول إلى الإدارة أولاً.");
  session = await refreshSession(session);
  const rows = await supabaseRequest(
    "/rest/v1/next_products?select=*&order=id.desc",
    { method: "GET" },
    session.access_token,
  ) as Array<Record<string, any>>;
  return rows.map((row) => ({
    id: Number(row.id), name: row.name ?? "", slug: row.slug ?? "", sku: row.sku ?? "",
    description: row.description ?? "", category: row.category ?? "", cpu: row.cpu ?? "",
    ram: row.ram ?? "", ramType: row.ram_type ?? "", ramTypeOther: row.ram_type_other ?? "",
    storage: row.storage ?? "", storageType: row.storage_type ?? "",
    storageTypeOther: row.storage_type_other ?? "", gpu: row.gpu ?? "", display: row.display ?? "",
    price: Number(row.price ?? 0), stock: Number(row.stock ?? 0), available: Boolean(row.available),
    images: Array.isArray(row.images) ? row.images : [], specs: row.specs ?? {},
    optionGroups: row.option_groups ?? [], variants: row.variants ?? [],
  }));
}


function mapNextProductRow(row: Record<string, any>): NextAdminProduct {
  return {
    id: Number(row.id), name: row.name ?? "", slug: row.slug ?? "", sku: row.sku ?? "",
    description: row.description ?? "", category: row.category ?? "", cpu: row.cpu ?? "",
    ram: row.ram ?? "", ramType: row.ram_type ?? "", ramTypeOther: row.ram_type_other ?? "",
    storage: row.storage ?? "", storageType: row.storage_type ?? "",
    storageTypeOther: row.storage_type_other ?? "", gpu: row.gpu ?? "", display: row.display ?? "",
    price: Number(row.price ?? 0), stock: Number(row.stock ?? 0), available: Boolean(row.available),
    images: Array.isArray(row.images) ? row.images : [], specs: row.specs ?? {},
    optionGroups: row.option_groups ?? [], variants: row.variants ?? [],
  };
}

function toNextProductDatabasePayload(payload: Record<string, unknown>) {
  const mapped: Record<string, unknown> = {};
  const columns: Record<string, string> = {
    ramType: "ram_type",
    ramTypeOther: "ram_type_other",
    storageType: "storage_type",
    storageTypeOther: "storage_type_other",
    optionGroups: "option_groups",
  };
  for (const [key, value] of Object.entries(payload)) mapped[columns[key] ?? key] = value;
  return mapped;
}

async function saveNextAdminProduct(
  method: "POST" | "PATCH",
  payload: Record<string, unknown>,
  id?: number,
): Promise<NextAdminProduct> {
  let session = readSession();
  if (!session) throw new Error("انتهت جلسة الإدارة. سجّل الدخول مرة أخرى.");
  session = await refreshSession(session);
  const adminRows = await supabaseRequest(
    `/rest/v1/next_admins?user_id=eq.${encodeURIComponent(session.user.id)}&select=role`,
    { method: "GET" },
    session.access_token,
  ) as Array<{ role: string }>;
  if (!adminRows[0] || !["owner", "admin"].includes(adminRows[0].role)) {
    throw new Error("ليس لديك صلاحية إضافة المنتجات أو تعديلها.");
  }
  const endpoint = method === "POST"
    ? "/rest/v1/next_products"
    : `/rest/v1/next_products?id=eq.${encodeURIComponent(String(id))}`;
  const rows = await supabaseRequest(endpoint, {
    method,
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(toNextProductDatabasePayload(payload)),
  }, session.access_token) as Array<Record<string, any>>;
  if (!Array.isArray(rows) || rows.length !== 1) {
    throw new Error(method === "POST"
      ? "لم تُرجع قاعدة البيانات المنتج الجديد. تحقق من صلاحيات الإضافة."
      : "لم يتم تعديل المنتج. ربما لم يعد موجودًا أو لا تملك صلاحية تعديله.");
  }
  return mapNextProductRow(rows[0]);
}

export function createNextAdminProduct(payload: Record<string, unknown>) {
  return saveNextAdminProduct("POST", payload);
}

export function updateNextAdminProduct(id: number, payload: Record<string, unknown>) {
  return saveNextAdminProduct("PATCH", payload, id);
}


export async function getNextPublicProduct(slug: string): Promise<NextAdminProduct | null> {
  const { url, key } = config();
  const response = await fetch(`${url}/rest/v1/next_products?slug=eq.${encodeURIComponent(slug)}&available=eq.true&select=*&limit=1`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!response.ok) throw new Error("تعذر الاتصال بقاعدة بيانات المنتجات.");
  const rows = await response.json() as Array<Record<string, any>>;
  const row = rows[0];
  if (!row) return null;
  return {
    id: Number(row.id), name: row.name ?? "", slug: row.slug ?? "", sku: row.sku ?? "",
    description: row.description ?? "", category: row.category ?? "", cpu: row.cpu ?? "",
    ram: row.ram ?? "", ramType: row.ram_type ?? "", ramTypeOther: row.ram_type_other ?? "",
    storage: row.storage ?? "", storageType: row.storage_type ?? "",
    storageTypeOther: row.storage_type_other ?? "", gpu: row.gpu ?? "", display: row.display ?? "",
    price: Number(row.price ?? 0), stock: Number(row.stock ?? 0), available: Boolean(row.available),
    images: Array.isArray(row.images) ? row.images : [], specs: row.specs ?? {},
    optionGroups: row.option_groups ?? [], variants: row.variants ?? [],
  };
}


export async function getNextPublicProducts(options: { inStock?: boolean } = {}): Promise<NextAdminProduct[]> {
  const { url, key } = config();
  const response = await fetch(url + "/rest/v1/next_products?available=eq.true&select=*&order=id.desc", {
    headers: { apikey: key, Authorization: "Bearer " + key },
  });
  if (!response.ok) throw new Error("تعذر تحميل قائمة المنتجات من قاعدة البيانات.");
  const rows = await response.json() as Array<Record<string, any>>;
  const products = rows.map((row) => ({
    id: Number(row.id), name: row.name ?? "", slug: row.slug ?? "", sku: row.sku ?? "",
    description: row.description ?? "", category: row.category ?? "", cpu: row.cpu ?? "",
    ram: row.ram ?? "", ramType: row.ram_type ?? "", ramTypeOther: row.ram_type_other ?? "",
    storage: row.storage ?? "", storageType: row.storage_type ?? "",
    storageTypeOther: row.storage_type_other ?? "", gpu: row.gpu ?? "", display: row.display ?? "",
    price: Number(row.price ?? 0), stock: Number(row.stock ?? 0), available: Boolean(row.available),
    images: Array.isArray(row.images) ? row.images : [], specs: row.specs ?? {},
    optionGroups: row.option_groups ?? [], variants: row.variants ?? [],
  }));
  return options.inStock ? products.filter((product) =>
    product.stock > 0 || product.variants.some((variant) => variant.enabled && variant.stock > 0)
  ) : products;
}
