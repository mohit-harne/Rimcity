import fs from 'node:fs/promises';
import path from 'node:path';
import { Redis } from '@upstash/redis';
import { put, del, list, get } from '@vercel/blob';
import { SEED_PROPERTIES } from './seed';
import { getAdminPassword } from './auth';
import type { PropertyItem, StorageStatus } from './types';

const REDIS_KEY = 'rimcity:properties:v1';
const BLOB_DB_PREFIX = 'rimcity-db/properties-';
const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_DB_PATH = path.join(LOCAL_DATA_DIR, 'properties.json');
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

function getRedisConfig(): { url: string; token: string } | null {
  const directPairs: [string | undefined, string | undefined][] = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
    [process.env.STORAGE_KV_REST_API_URL, process.env.STORAGE_KV_REST_API_TOKEN],
    [process.env.STORAGE_UPSTASH_REDIS_REST_URL, process.env.STORAGE_UPSTASH_REDIS_REST_TOKEN],
  ];
  for (const [u, t] of directPairs) {
    if (u?.trim() && t?.trim()) {
      return { url: u.trim(), token: t.trim() };
    }
  }

  // Fallback for any custom Vercel Integration prefix (e.g., <PREFIX>_KV_REST_API_URL)
  for (const [key, val] of Object.entries(process.env)) {
    if (!val?.trim()) continue;
    if (key.endsWith('_KV_REST_API_URL')) {
      const tokenKey = key.replace(/_URL$/, '_TOKEN');
      const tokenVal = process.env[tokenKey]?.trim();
      if (tokenVal) return { url: val.trim(), token: tokenVal };
    }
    if (key.endsWith('_UPSTASH_REDIS_REST_URL')) {
      const tokenKey = key.replace(/_URL$/, '_TOKEN');
      const tokenVal = process.env[tokenKey]?.trim();
      if (tokenVal) return { url: val.trim(), token: tokenVal };
    }
  }
  return null;
}

function readAllEnv(): Record<string, string | undefined> {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  return { ...metaEnv, ...process.env };
}

export function getBlobToken(): string | null {
  const env = readAllEnv();
  if (env.BLOB_READ_WRITE_TOKEN?.trim()) {
    return env.BLOB_READ_WRITE_TOKEN.trim();
  }
  for (const [key, val] of Object.entries(env)) {
    if (!val?.trim()) continue;
    if (key.endsWith('_READ_WRITE_TOKEN') || key.endsWith('_BLOB_TOKEN') || key === 'BLOB_TOKEN') {
      return val.trim();
    }
  }
  return null;
}

export function getBlobAuth(): { configured: boolean; token?: string } {
  const token = getBlobToken();
  if (token) return { configured: true, token };
  const env = readAllEnv();
  if (env.BLOB_STORE_ID?.trim()) {
    return { configured: true };
  }
  return { configured: false };
}

async function putBlobSmart(
  pathname: string,
  body: File | string,
  contentType: string,
  token?: string
): Promise<{ url: string; pathname: string; isPrivate: boolean }> {
  const authOpt = token ? { token } : {};
  try {
    const res = await put(pathname, body, {
      access: 'public',
      addRandomSuffix: false,
      contentType,
      ...authOpt,
    });
    return { url: res.url, pathname: res.pathname, isPrivate: false };
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('private') || msg.includes('access')) {
      const res = await put(pathname, body, {
        access: 'private',
        addRandomSuffix: false,
        contentType,
        ...authOpt,
      });
      return { url: res.url, pathname: res.pathname, isPrivate: true };
    }
    throw err;
  }
}

export function getStorageStatus(): StorageStatus {
  const redis = getRedisConfig();
  const blob = getBlobAuth().configured;
  const isVercel = process.env.VERCEL === '1';
  const { isDefault } = getAdminPassword();

  if (redis && blob) {
    return { mode: 'redis+blob', persistent: true, usingDefaultPassword: isDefault };
  }
  if (redis) {
    return { mode: 'redis-only', persistent: true, usingDefaultPassword: isDefault };
  }
  if (blob) {
    return { mode: 'blob-only', persistent: true, usingDefaultPassword: isDefault };
  }
  if (!isVercel) {
    return { mode: 'local', persistent: true, usingDefaultPassword: isDefault };
  }
  return { mode: 'unconfigured', persistent: false, usingDefaultPassword: isDefault };
}

function sortProperties(items: PropertyItem[]): PropertyItem[] {
  return [...items].sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'available' ? -1 : 1;
    }
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

async function readLocalProperties(): Promise<PropertyItem[]> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return sortProperties(parsed);
  } catch {
    // Seed on first run
  }
  await writeLocalProperties(SEED_PROPERTIES);
  return sortProperties(SEED_PROPERTIES);
}

async function writeLocalProperties(items: PropertyItem[]): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(items, null, 2), 'utf8');
}

async function readRedisProperties(): Promise<PropertyItem[]> {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error('Redis is not configured.');
  const redis = new Redis({ url: cfg.url, token: cfg.token });
  const data = await redis.get<PropertyItem[]>(REDIS_KEY);
  if (Array.isArray(data) && data.length > 0) {
    return sortProperties(data);
  }
  if (data === null) {
    await redis.set(REDIS_KEY, SEED_PROPERTIES);
    return sortProperties(SEED_PROPERTIES);
  }
  return sortProperties(data);
}

async function writeRedisProperties(items: PropertyItem[]): Promise<void> {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error('Redis is not configured.');
  const redis = new Redis({ url: cfg.url, token: cfg.token });
  await redis.set(REDIS_KEY, items);
}

async function readBlobProperties(): Promise<PropertyItem[]> {
  const { configured, token } = getBlobAuth();
  if (!configured) throw new Error('Vercel Blob is not configured.');
  const authOpt = token ? { token } : {};
  const listed = await list({ prefix: BLOB_DB_PREFIX, ...authOpt });
  if (listed.blobs.length === 0) {
    await writeBlobProperties(SEED_PROPERTIES);
    return sortProperties(SEED_PROPERTIES);
  }
  const latest = [...listed.blobs].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )[0];
  try {
    const priv = await get(latest.pathname, { access: 'private', ...authOpt });
    if (priv?.stream) {
      const text = await new Response(priv.stream).text();
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? sortProperties(parsed) : sortProperties(SEED_PROPERTIES);
    }
  } catch {}
  const res = await fetch(latest.url, { cache: 'no-store' });
  if (!res.ok) return sortProperties(SEED_PROPERTIES);
  const parsed = await res.json();
  return Array.isArray(parsed) ? sortProperties(parsed) : sortProperties(SEED_PROPERTIES);
}

async function writeBlobProperties(items: PropertyItem[]): Promise<void> {
  const { configured, token } = getBlobAuth();
  if (!configured) throw new Error('Vercel Blob is not configured.');
  const authOpt = token ? { token } : {};
  const existing = await list({ prefix: BLOB_DB_PREFIX, ...authOpt });
  const key = `${BLOB_DB_PREFIX}${Date.now()}.json`;
  await putBlobSmart(key, JSON.stringify(items), 'application/json', token);
  if (existing.blobs.length > 0) {
    await Promise.allSettled(existing.blobs.map((b) => del(b.url, { ...authOpt })));
  }
}

export async function listProperties(): Promise<PropertyItem[]> {
  const status = getStorageStatus();
  try {
    if (status.mode === 'redis+blob' || status.mode === 'redis-only') {
      return await readRedisProperties();
    }
    if (status.mode === 'blob-only') {
      return await readBlobProperties();
    }
    if (status.mode === 'local') {
      return await readLocalProperties();
    }
  } catch (err) {
    console.error('[RIMCITY store] Read failed, serving fallback catalog:', err);
  }
  return sortProperties(SEED_PROPERTIES);
}

export async function getPropertyById(idOrSlug: string): Promise<PropertyItem | null> {
  const items = await listProperties();
  return items.find((item) => item.id === idOrSlug || item.slug === idOrSlug) ?? null;
}

async function saveAllProperties(items: PropertyItem[]): Promise<void> {
  const status = getStorageStatus();
  if (status.mode === 'redis+blob' || status.mode === 'redis-only') {
    await writeRedisProperties(items);
    return;
  }
  if (status.mode === 'blob-only') {
    await writeBlobProperties(items);
    return;
  }
  if (status.mode === 'local') {
    await writeLocalProperties(items);
    return;
  }
  throw new Error(
    'Persistent cloud storage is not configured on Vercel. Add BLOB_READ_WRITE_TOKEN (and optionally UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN) in your Vercel Project Settings.'
  );
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 60);
}

export async function createProperty(
  input: Omit<PropertyItem, 'id' | 'slug' | 'createdAt' | 'updatedAt'>
): Promise<PropertyItem> {
  const items = await listProperties();
  const now = new Date().toISOString();
  const baseSlug = slugify(input.title) || 'property';
  const uniqueSuffix = Math.random().toString(36).slice(2, 7);
  const newItem: PropertyItem = {
    ...input,
    id: `rim-${uniqueSuffix}-${Date.now().toString(36)}`,
    slug: `${baseSlug}-${uniqueSuffix}`,
    createdAt: now,
    updatedAt: now,
  };
  const updated = sortProperties([newItem, ...items]);
  await saveAllProperties(updated);
  return newItem;
}

export async function updateProperty(
  id: string,
  patch: Partial<Omit<PropertyItem, 'id' | 'createdAt'>>
): Promise<PropertyItem | null> {
  const items = await listProperties();
  const idx = items.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const updatedItem: PropertyItem = {
    ...items[idx],
    ...patch,
    id: items[idx].id,
    createdAt: items[idx].createdAt,
    updatedAt: new Date().toISOString(),
  };
  items[idx] = updatedItem;
  await saveAllProperties(sortProperties(items));
  return updatedItem;
}

export async function deleteProperty(id: string): Promise<boolean> {
  const items = await listProperties();
  const target = items.find((p) => p.id === id);
  if (!target) return false;

  const remaining = items.filter((p) => p.id !== id);
  await saveAllProperties(remaining);

  // Clean up uploaded images owned by this property (ignore seeded /images/*)
  const { configured: blobConfigured, token: blobToken } = getBlobAuth();
  const authOpt = blobToken ? { token: blobToken } : {};
  for (const imgUrl of target.images) {
    if (imgUrl.startsWith('https://') && imgUrl.includes('blob.vercel-storage.com') && blobConfigured) {
      await del(imgUrl, { ...authOpt }).catch(() => {});
    } else if (imgUrl.startsWith('/api/media/') && blobConfigured) {
      const pathname = imgUrl.replace(/^\/api\/media\//, '');
      await del(pathname, { ...authOpt }).catch(() => {});
    } else if (imgUrl.startsWith('/uploads/') && process.env.VERCEL !== '1') {
      const safeName = path.basename(imgUrl);
      await fs.unlink(path.join(LOCAL_UPLOAD_DIR, safeName)).catch(() => {});
    }
  }

  return true;
}

export async function uploadPropertyImage(file: File): Promise<string> {
  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('Image exceeds 8 MB maximum file size.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP, AVIF) are allowed.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeFileName = `rimcity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { configured: blobConfigured, token: blobToken } = getBlobAuth();

  if (blobConfigured) {
    const blob = await putBlobSmart(
      `properties/${safeFileName}`,
      file,
      file.type,
      blobToken
    );
    return blob.isPrivate ? `/api/media/${blob.pathname}` : blob.url;
  }

  if (process.env.VERCEL === '1') {
    throw new Error(
      'Vercel Blob is not configured. Connect Vercel Blob Storage (BLOB_READ_WRITE_TOKEN) in your Vercel project to upload images.'
    );
  }

  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, safeFileName), Buffer.from(arrayBuffer));
  return `/uploads/${safeFileName}`;
}
