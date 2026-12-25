import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

export function getSupabaseStorageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'gloves bucket';
}

export function isSupabaseStorageUploadConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() &&
      getSupabaseStorageBucket()
  );
}

/**
 * Returns a server-only Supabase admin client when SUPABASE_SERVICE_ROLE_KEY is set.
 * Never expose this client or key to browser bundles.
 */
function getAdminClient(): SupabaseClient | null {
  if (!isSupabaseStorageUploadConfigured()) return null;
  if (client) return client;
  client = createClient(
    process.env.SUPABASE_URL!.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  return client;
}

export async function uploadBufferToSupabaseStorage(params: {
  objectPath: string;
  buffer: Buffer;
  contentType: string;
}): Promise<string | null> {
  const supabase = getAdminClient();
  if (!supabase) return null;

  const bucket = getSupabaseStorageBucket();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(params.objectPath, params.buffer, {
      contentType: params.contentType,
      upsert: true,
    });

  if (error) {
    throw new Error(`Supabase Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(params.objectPath);
  return data.publicUrl;
}

export function extractOwnSupabaseStoragePath(publicUrl: string): string | null {
  const baseUrl = process.env.SUPABASE_URL?.trim()?.replace(/\/$/, '');
  if (!baseUrl || !publicUrl || !publicUrl.startsWith(baseUrl + '/')) return null;

  const bucket = getSupabaseStorageBucket();
  const encodedBucket = encodeURIComponent(bucket);
  const marker = `/storage/v1/object/public/${encodedBucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;

  const clean = publicUrl.slice(idx + marker.length).split('?')[0];
  if (!clean) return null;
  const decoded = decodeURIComponent(clean);
  if (decoded.includes('..') || decoded.includes('\0')) return null;
  return decoded;
}

export async function downloadOwnSupabaseStorageObject(
  publicUrl: string
): Promise<{ buffer: Buffer; objectPath: string } | null> {
  const supabase = getAdminClient();
  const objectPath = extractOwnSupabaseStoragePath(publicUrl);
  if (!supabase || !objectPath) return null;

  const bucket = getSupabaseStorageBucket();
  const { data, error } = await supabase.storage.from(bucket).download(objectPath);
  if (error || !data) {
    throw new Error(`Supabase Storage download failed: ${error?.message || 'Empty object'}`);
  }
  const arrayBuf = await data.arrayBuffer();
  return { buffer: Buffer.from(arrayBuf), objectPath };
}

export async function deleteUrlFromSupabaseStorage(publicUrl: string): Promise<void> {
  const supabase = getAdminClient();
  if (!supabase || !publicUrl) return;

  const objectPath = extractOwnSupabaseStoragePath(publicUrl);
  if (!objectPath) return;

  const bucket = getSupabaseStorageBucket();
  const { error } = await supabase.storage.from(bucket).remove([objectPath]);
  if (error) {
    throw new Error(`Supabase Storage delete failed: ${error.message}`);
  }
}

