import fs from 'fs';
import os from 'os';
import path from 'path';
import type {
  AdminUser,
  Catalog,
  Category,
  Certificate,
  ContactMessage,
  CustomManufacturingRequest,
  Exhibition,
  HeroSlide,
  MediaItem,
  NewsletterSubscriber,
  OutboxEmail,
  Product,
  SiteSettings,
} from '../../../src/lib/types';
import { DEFAULT_SHOWCASE_BY_SLUG } from '../../../src/lib/categoryShowcase';
import {
  ensureSupabaseSchema,
  isSupabasePgConfigured,
  isSupabasePopulated,
  loadDatabaseFromSupabase,
  saveDatabaseToSupabase,
} from './supabaseDb';

export interface StoredAdminUser extends AdminUser {
  passwordHash: string;
}

export interface DatabaseSchema {
  adminUsers: StoredAdminUser[];
  categories: Category[];
  products: Product[];
  heroSlides: HeroSlide[];
  customInquiries: CustomManufacturingRequest[];
  messages: ContactMessage[];
  exhibitions: Exhibition[];
  certificates: Certificate[];
  catalogs: Catalog[];
  subscribers: NewsletterSubscriber[];
  media: MediaItem[];
  outbox: OutboxEmail[];
  settings: SiteSettings;
  counters: {
    quote: number;
    customInquiry: number;
  };
}

export const isServerlessRuntime = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

const BUNDLED_DB_PATH = path.resolve(process.cwd(), 'server', 'data', 'database.json');
const DATA_DIR = isServerlessRuntime
  ? path.join(os.tmpdir(), 'wgm-data')
  : path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'database.json');
export const UPLOADS_DIR = isServerlessRuntime
  ? path.join(os.tmpdir(), 'wgm-uploads')
  : path.resolve(process.cwd(), 'server', 'uploads');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function enrichShowcaseDefaults(db: DatabaseSchema): boolean {
  let mutated = false;
  db.categories.forEach((cat) => {
    if (!cat.showcase && DEFAULT_SHOWCASE_BY_SLUG[cat.slug]) {
      cat.showcase = { ...DEFAULT_SHOWCASE_BY_SLUG[cat.slug] };
      mutated = true;
    }
  });
  return mutated;
}

function readLocalJsonDb(): DatabaseSchema | null {
  const candidates = isServerlessRuntime ? [DB_PATH, BUNDLED_DB_PATH] : [DB_PATH];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const raw = fs.readFileSync(candidate, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.categories)) {
        return parsed;
      }
    } catch {
      // Ignore corrupt local file so caller can fall back safely
    }
  }
  return null;
}

function writeLocalJsonDb(target: DatabaseSchema): void {
  ensureDirectories();
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(target, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

let cachedDb: DatabaseSchema | null = null;
let supabaseActive = false;
let syncChain: Promise<void> = Promise.resolve();
let lastSyncError: string | null = null;
let lastHydratedAt = 0;
let refreshPromise: Promise<void> | null = null;

export function getDbMode(): 'supabase-postgres' | 'local-json' {
  return supabaseActive ? 'supabase-postgres' : 'local-json';
}

export function getLastSyncError(): string | null {
  return lastSyncError;
}

/**
 * On serverless runtimes, ensures warm containers stay in sync with updates
 * written by other containers (and retries once if cold start hit EMAXCONNSESSION).
 */
export async function ensureFreshDb(force = false): Promise<void> {
  if (!isServerlessRuntime || !isSupabasePgConfigured()) return;

  if (!supabaseActive) {
    try {
      const remote = await loadDatabaseFromSupabase();
      enrichShowcaseDefaults(remote);
      cachedDb = remote;
      supabaseActive = true;
      lastSyncError = null;
      lastHydratedAt = Date.now();
    } catch (err) {
      lastSyncError = err instanceof Error ? err.message : String(err);
    }
    return;
  }

  const maxAgeMs = force ? 0 : 1_500;
  if (Date.now() - lastHydratedAt < maxAgeMs) return;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        await flushDbSync();
        const remote = await loadDatabaseFromSupabase();
        enrichShowcaseDefaults(remote);
        cachedDb = remote;
        lastHydratedAt = Date.now();
        lastSyncError = null;
      } catch (err) {
        lastSyncError = err instanceof Error ? err.message : String(err);
        console.error('[supabase-refresh] failed to refresh database snapshot:', lastSyncError);
      } finally {
        refreshPromise = null;
      }
    })();
  }
  await refreshPromise;
}

function queueSupabaseSync(snapshot: DatabaseSchema): void {
  if (!supabaseActive) return;
  syncChain = syncChain
    .then(async () => {
      await saveDatabaseToSupabase(snapshot);
      lastSyncError = null;
    })
    .catch((err) => {
      lastSyncError = err instanceof Error ? err.message : String(err);
      console.error('[supabase-sync] failed to persist changes:', lastSyncError);
    });
}

export async function flushDbSync(): Promise<void> {
  await syncChain;
}

/**
 * Initializes the database at server startup.
 * - When Supabase PostgreSQL env vars are configured, ensures normalized tables
 *   exist, migrates existing local data on first run, and hydrates from Supabase
 *   as the source of truth thereafter.
 * - Falls back cleanly to local atomic JSON storage if Supabase env vars are absent.
 */
export async function initDatabase(initialFactory: () => DatabaseSchema): Promise<DatabaseSchema> {
  ensureDirectories();

  if (isSupabasePgConfigured()) {
    const maxAttempts = isServerlessRuntime ? 3 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const populated = await isSupabasePopulated();
        if (populated) {
          const remote = await loadDatabaseFromSupabase();
          const enriched = enrichShowcaseDefaults(remote);
          cachedDb = remote;
          supabaseActive = true;
          lastHydratedAt = Date.now();
          lastSyncError = null;
          writeLocalJsonDb(remote);
          if (enriched) {
            await saveDatabaseToSupabase(remote);
          }
          console.log('[database] Connected to Supabase PostgreSQL (hydrated from online tables).');
          return cachedDb;
        }

        // First-time migration: ensure schema exists, then migrate existing local JSON database.
        await ensureSupabaseSchema();
        const seed = readLocalJsonDb() ?? initialFactory();
        enrichShowcaseDefaults(seed);
        await saveDatabaseToSupabase(seed);
        cachedDb = seed;
        supabaseActive = true;
        lastHydratedAt = Date.now();
        lastSyncError = null;
        writeLocalJsonDb(seed);
        console.log('[database] Connected to Supabase PostgreSQL (initial data migrated).');
        return cachedDb;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        lastSyncError = msg;
        const isTransientPool =
          msg.includes('EMAXCONNSESSION') || msg.includes('max clients') || msg.includes('timeout');
        if (isTransientPool && attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 250 * attempt + Math.floor(Math.random() * 250)));
          continue;
        }
        console.error('[database] Supabase PostgreSQL init failed, falling back to local JSON:', msg);
        supabaseActive = false;
        break;
      }
    }
  }

  return getDb(initialFactory);
}

export function getDb(initialFactory?: () => DatabaseSchema): DatabaseSchema {
  ensureDirectories();
  if (cachedDb) return cachedDb;

  const parsed = readLocalJsonDb();
  if (parsed) {
    const mutated = enrichShowcaseDefaults(parsed);
    cachedDb = parsed;
    if (mutated) writeLocalJsonDb(cachedDb);
    return cachedDb;
  }

  if (!initialFactory) {
    throw new Error('Database not initialized and no seed factory provided.');
  }

  cachedDb = initialFactory();
  writeLocalJsonDb(cachedDb);
  return cachedDb;
}

export function persistDb(db?: DatabaseSchema): void {
  ensureDirectories();
  const target = db ?? cachedDb;
  if (!target) return;
  writeLocalJsonDb(target);
  if (supabaseActive) {
    const snapshot = structuredClone(target);
    queueSupabaseSync(snapshot);
  }
}

export function updateDb<T>(mutator: (db: DatabaseSchema) => T): T {
  const db = getDb();
  const result = mutator(db);
  persistDb(db);
  return result;
}
