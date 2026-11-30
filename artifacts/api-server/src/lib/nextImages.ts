import { randomUUID } from "node:crypto";

const allowedContentTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function storageConfig() {
  const baseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "next-products";
  if (!baseUrl || !serviceKey) throw new Error("NEXT image storage is not configured");
  return { baseUrl, serviceKey, bucket };
}

export async function signNextImage(contentType: string) {
  if (!allowedContentTypes.has(contentType)) throw new Error("Unsupported image content type");
  const { baseUrl, serviceKey, bucket } = storageConfig();
  const id = randomUUID();
  const objectPath = `next-products/${id}`;
  const endpoint = `${baseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${objectPath}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("Could not create Supabase signed upload URL");
  const body = await response.json() as { token?: string };
  if (!body.token) throw new Error("Supabase did not return an upload token");
  const uploadUrl = `${baseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${objectPath}?token=${encodeURIComponent(body.token)}`;
  const imageUrl = `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
  return { uploadUrl, imageUrl };
}

export async function nextImage(id: string) {
  const { baseUrl, bucket } = storageConfig();
  const url = `${baseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/next-products/${id}`;
  const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15000) });
  if (!response.ok) return null;
  const contentType = response.headers.get("content-type") || "";
  const size = Number(response.headers.get("content-length") || 0);
  if (!allowedContentTypes.has(contentType) || (size > 0 && size > 5_000_000)) return null;
  return { url, contentType };
}
