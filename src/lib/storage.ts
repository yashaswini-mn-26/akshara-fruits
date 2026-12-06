import "server-only";

// Supabase Storage over plain REST — no extra SDK needed.
const BUCKET = "fruit-images";
const MAX_BYTES = 2 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}

export const storageEnabled = () => config() !== null;

let bucketReady = false;
async function ensureBucket(c: { url: string; key: string }) {
  if (bucketReady) return;
  // Creates a public bucket on first use. If it already exists Supabase just answers with an error we ignore.
  await fetch(`${c.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { apikey: c.key, Authorization: `Bearer ${c.key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
  }).catch(() => {});
  bucketReady = true;
}

/** Uploads a fruit photo and returns its public URL. */
export async function uploadFruitImage(file: File): Promise<string> {
  const c = config();
  if (!c) throw new Error("Storage is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");

  const ext = TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG or WebP images are allowed.");
  if (file.size > MAX_BYTES) throw new Error("Image is larger than 2 MB.");

  await ensureBucket(c);
  const path = `${crypto.randomUUID()}.${ext}`;
  const res = await fetch(`${c.url}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: { apikey: c.key, Authorization: `Bearer ${c.key}`, "Content-Type": file.type, "Cache-Control": "max-age=31536000" },
    body: Buffer.from(await file.arrayBuffer()),
  });
  if (!res.ok) throw new Error(`Upload failed (${res.status}): ${await res.text()}`);

  return `${c.url}/storage/v1/object/public/${BUCKET}/${path}`;
}
