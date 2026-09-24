import { randomUUID } from "node:crypto";
import { Storage } from "@google-cloud/storage";

const sidecar = "http://127.0.0.1:1106";
const storage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${sidecar}/token`,
    type: "external_account",
    credential_source: {
      url: `${sidecar}/credential`,
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});
function destination(id: string) {
  const privateDir = process.env.PRIVATE_OBJECT_DIR;
  if (!privateDir) throw new Error("NEXT image storage is not configured");
  const [bucket, ...prefix] = privateDir.replace(/^\/+/, "").split("/");
  if (!bucket) throw new Error("Invalid object storage path");
  return { bucket, name: [...prefix, "next-products", id].filter(Boolean).join("/") };
}
export async function signNextImage() {
  const id = randomUUID();
  const { bucket, name } = destination(id);
  const response = await fetch(`${sidecar}/object-storage/signed-object-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bucket_name: bucket, object_name: name, method: "PUT",
      expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("Could not create image upload URL");
  const body = await response.json() as { signed_url: string };
  return { uploadUrl: body.signed_url, imageUrl: `/api/next/media/${id}` };
}
export async function nextImage(id: string) {
  const { bucket, name } = destination(id);
  const file = storage.bucket(bucket).file(name);
  const [exists] = await file.exists();
  if (!exists) return null;
  const [meta] = await file.getMetadata();
  if (!["image/jpeg", "image/png", "image/webp"].includes(String(meta.contentType)) || Number(meta.size) > 5_000_000) return null;
  return { file, contentType: String(meta.contentType) };
}