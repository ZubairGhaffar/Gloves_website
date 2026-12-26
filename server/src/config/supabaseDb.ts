import pg from 'pg';
import type {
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
import type { DatabaseSchema, StoredAdminUser } from './database';

const { Pool } = pg;

const isServerlessRuntime = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

let pool: pg.Pool | null = null;

export function isSupabasePgConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL?.trim() ||
      (process.env.SUPABASE_DB_HOST?.trim() && process.env.SUPABASE_DB_PASSWORD)
  );
}

function getPool(): pg.Pool {
  if (pool) return pool;

  const poolConfig = {
    ssl: { rejectUnauthorized: false },
    // Keep serverless pool tiny so concurrent cold starts never exhaust Supabase Session Pooler (limit: 15).
    max: isServerlessRuntime ? 1 : 4,
    idleTimeoutMillis: isServerlessRuntime ? 5_000 : 30_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: isServerlessRuntime,
  };

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    pool = new Pool({
      connectionString: databaseUrl,
      ...poolConfig,
    });
    return pool;
  }

  pool = new Pool({
    host: process.env.SUPABASE_DB_HOST?.trim(),
    port: Number(process.env.SUPABASE_DB_PORT || 5432),
    database: process.env.SUPABASE_DB_NAME?.trim() || 'postgres',
    user: process.env.SUPABASE_DB_USER?.trim() || 'postgres',
    password: process.env.SUPABASE_DB_PASSWORD,
    ...poolConfig,
  });

  return pool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS public.admin_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_login_at TEXT,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  showcase JSONB,
  parent_id TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sku TEXT NOT NULL,
  category_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.hero_slides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.custom_inquiries (
  id TEXT PRIMARY KEY,
  reference_number TEXT,
  status TEXT,
  created_at TEXT,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id TEXT PRIMARY KEY,
  status TEXT,
  created_at TEXT,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.exhibitions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  status TEXT,
  start_date TEXT,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.certificates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.catalogs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  year INTEGER NOT NULL DEFAULT 0,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.subscribers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  subscribed_at TEXT,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.media (
  id TEXT PRIMARY KEY,
  filename TEXT,
  original_name TEXT,
  url TEXT,
  mime_type TEXT,
  size_bytes BIGINT,
  alt_text TEXT,
  bucket TEXT,
  storage_path TEXT,
  uploaded_by TEXT,
  created_at TEXT,
  data JSONB NOT NULL
);

ALTER TABLE public.media ADD COLUMN IF NOT EXISTS original_name TEXT;
ALTER TABLE public.media ADD COLUMN IF NOT EXISTS size_bytes BIGINT;
ALTER TABLE public.media ADD COLUMN IF NOT EXISTS alt_text TEXT;
ALTER TABLE public.media ADD COLUMN IF NOT EXISTS bucket TEXT;
ALTER TABLE public.media ADD COLUMN IF NOT EXISTS storage_path TEXT;
ALTER TABLE public.media ADD COLUMN IF NOT EXISTS uploaded_by TEXT;

CREATE TABLE IF NOT EXISTS public.outbox_emails (
  id TEXT PRIMARY KEY,
  to_email TEXT,
  subject TEXT,
  created_at TEXT,
  data JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.app_counters (
  id TEXT PRIMARY KEY,
  quote INTEGER NOT NULL DEFAULT 1000,
  custom_inquiry INTEGER NOT NULL DEFAULT 500,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security on all application tables so anon/publishable keys
-- cannot read private admin users, inquiries, or messages directly.
-- The Express server connects with server-side PostgreSQL credentials.
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbox_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_counters ENABLE ROW LEVEL SECURITY;
`;

export async function ensureSupabaseSchema(): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query(SCHEMA_SQL);
  } finally {
    client.release();
  }
}

export async function isSupabasePopulated(): Promise<boolean> {
  try {
    const { rows } = await getPool().query<{ cnt: string }>(
      'SELECT (SELECT COUNT(*) FROM public.categories) + (SELECT COUNT(*) FROM public.site_settings) AS cnt'
    );
    return Number(rows[0]?.cnt || 0) > 0;
  } catch (err) {
    // Missing table (undefined_table = 42P01) means schema hasn't been created yet.
    const pgCode = (err as { code?: string })?.code;
    if (pgCode === '42P01') return false;
    throw err;
  }
}

export async function loadDatabaseFromSupabase(): Promise<DatabaseSchema> {
  // Single round-trip JSON aggregation using 1 pooled connection instead of 14 parallel queries.
  const { rows } = await getPool().query<{
    payload: {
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
      settings: SiteSettings | null;
      counters: { quote: number; customInquiry: number } | null;
    };
  }>(`
    SELECT json_build_object(
      'adminUsers', COALESCE((SELECT json_agg(data ORDER BY created_at ASC) FROM public.admin_users), '[]'::json),
      'categories', COALESCE((SELECT json_agg(data ORDER BY display_order ASC, name ASC) FROM public.categories), '[]'::json),
      'products', COALESCE((SELECT json_agg(data ORDER BY created_at DESC) FROM public.products), '[]'::json),
      'heroSlides', COALESCE((SELECT json_agg(data ORDER BY display_order ASC) FROM public.hero_slides), '[]'::json),
      'customInquiries', COALESCE((SELECT json_agg(data ORDER BY created_at DESC) FROM public.custom_inquiries), '[]'::json),
      'messages', COALESCE((SELECT json_agg(data ORDER BY created_at DESC) FROM public.contact_messages), '[]'::json),
      'exhibitions', COALESCE((SELECT json_agg(data ORDER BY start_date DESC NULLS LAST) FROM public.exhibitions), '[]'::json),
      'certificates', COALESCE((SELECT json_agg(data ORDER BY display_order ASC) FROM public.certificates), '[]'::json),
      'catalogs', COALESCE((SELECT json_agg(data ORDER BY is_current DESC, year DESC) FROM public.catalogs), '[]'::json),
      'subscribers', COALESCE((SELECT json_agg(data ORDER BY subscribed_at DESC) FROM public.subscribers), '[]'::json),
      'media', COALESCE((SELECT json_agg(data ORDER BY created_at DESC) FROM public.media), '[]'::json),
      'outbox', COALESCE((SELECT json_agg(data ORDER BY created_at DESC) FROM public.outbox_emails), '[]'::json),
      'settings', (SELECT data FROM public.site_settings WHERE id = 'main'),
      'counters', (SELECT json_build_object('quote', quote, 'customInquiry', custom_inquiry) FROM public.app_counters WHERE id = 'main')
    ) AS payload
  `);

  const payload = rows[0]?.payload;
  if (!payload?.settings) {
    throw new Error('Supabase site_settings row is missing.');
  }

  return {
    adminUsers: payload.adminUsers || [],
    categories: payload.categories || [],
    products: payload.products || [],
    heroSlides: payload.heroSlides || [],
    customInquiries: payload.customInquiries || [],
    messages: payload.messages || [],
    exhibitions: payload.exhibitions || [],
    certificates: payload.certificates || [],
    catalogs: payload.catalogs || [],
    subscribers: payload.subscribers || [],
    media: payload.media || [],
    outbox: payload.outbox || [],
    settings: payload.settings,
    counters: {
      quote: payload.counters?.quote ?? 1000,
      customInquiry: payload.counters?.customInquiry ?? 500,
    },
  };
}

async function deleteMissingIds(client: pg.PoolClient, table: string, ids: string[]): Promise<void> {
  if (ids.length === 0) {
    await client.query(`DELETE FROM public.${table}`);
    return;
  }
  await client.query(`DELETE FROM public.${table} WHERE NOT (id = ANY($1::text[]))`, [ids]);
}

export async function saveDatabaseToSupabase(db: DatabaseSchema): Promise<void> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');

    // Admin Users
    await deleteMissingIds(client, 'admin_users', db.adminUsers.map((x) => x.id));
    for (const u of db.adminUsers) {
      await client.query(
        `INSERT INTO public.admin_users (id, name, email, role, active, password_hash, created_at, last_login_at, data)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, email=EXCLUDED.email, role=EXCLUDED.role, active=EXCLUDED.active,
           password_hash=EXCLUDED.password_hash, last_login_at=EXCLUDED.last_login_at, data=EXCLUDED.data`,
        [u.id, u.name, u.email, u.role, Boolean(u.active), u.passwordHash, u.createdAt || '', u.lastLoginAt || null, JSON.stringify(u)]
      );
    }

    // Categories
    await deleteMissingIds(client, 'categories', db.categories.map((x) => x.id));
    for (const c of db.categories) {
      await client.query(
        `INSERT INTO public.categories (id, name, slug, description, image, showcase, parent_id, display_order, active, archived, created_at, updated_at, data)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,$13::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, slug=EXCLUDED.slug, description=EXCLUDED.description, image=EXCLUDED.image,
           showcase=EXCLUDED.showcase, parent_id=EXCLUDED.parent_id, display_order=EXCLUDED.display_order,
           active=EXCLUDED.active, archived=EXCLUDED.archived, updated_at=EXCLUDED.updated_at, data=EXCLUDED.data`,
        [
          c.id,
          c.name,
          c.slug,
          c.description || '',
          c.image || '',
          c.showcase ? JSON.stringify(c.showcase) : null,
          c.parentId || null,
          c.displayOrder ?? 0,
          Boolean(c.active),
          Boolean(c.archived),
          c.createdAt || '',
          c.updatedAt || '',
          JSON.stringify(c),
        ]
      );
    }

    // Products
    await deleteMissingIds(client, 'products', db.products.map((x) => x.id));
    for (const pr of db.products) {
      await client.query(
        `INSERT INTO public.products (id, name, slug, sku, category_id, status, featured, created_at, updated_at, data)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, slug=EXCLUDED.slug, sku=EXCLUDED.sku, category_id=EXCLUDED.category_id,
           status=EXCLUDED.status, featured=EXCLUDED.featured, updated_at=EXCLUDED.updated_at, data=EXCLUDED.data`,
        [pr.id, pr.name, pr.slug, pr.sku, pr.categoryId, pr.status, Boolean(pr.featured), pr.createdAt || '', pr.updatedAt || '', JSON.stringify(pr)]
      );
    }

    // Hero Slides
    await deleteMissingIds(client, 'hero_slides', db.heroSlides.map((x) => x.id));
    for (const h of db.heroSlides) {
      await client.query(
        `INSERT INTO public.hero_slides (id, title, active, display_order, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, active=EXCLUDED.active, display_order=EXCLUDED.display_order, data=EXCLUDED.data`,
        [h.id, h.title, Boolean(h.active), h.displayOrder ?? 0, JSON.stringify(h)]
      );
    }

    // Custom Inquiries
    await deleteMissingIds(client, 'custom_inquiries', db.customInquiries.map((x) => x.id));
    for (const ci of db.customInquiries) {
      await client.query(
        `INSERT INTO public.custom_inquiries (id, reference_number, status, created_at, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           reference_number=EXCLUDED.reference_number, status=EXCLUDED.status, data=EXCLUDED.data`,
        [ci.id, ci.referenceNumber || null, ci.status || null, ci.createdAt || null, JSON.stringify(ci)]
      );
    }

    // Contact Messages
    await deleteMissingIds(client, 'contact_messages', db.messages.map((x) => x.id));
    for (const m of db.messages) {
      await client.query(
        `INSERT INTO public.contact_messages (id, status, created_at, data)
         VALUES ($1,$2,$3,$4::jsonb)
         ON CONFLICT (id) DO UPDATE SET status=EXCLUDED.status, data=EXCLUDED.data`,
        [m.id, m.status || null, m.createdAt || null, JSON.stringify(m)]
      );
    }

    // Exhibitions
    await deleteMissingIds(client, 'exhibitions', db.exhibitions.map((x) => x.id));
    for (const e of db.exhibitions) {
      await client.query(
        `INSERT INTO public.exhibitions (id, title, status, start_date, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, status=EXCLUDED.status, start_date=EXCLUDED.start_date, data=EXCLUDED.data`,
        [e.id, e.title, e.status || null, e.startDate || null, JSON.stringify(e)]
      );
    }

    // Certificates
    await deleteMissingIds(client, 'certificates', db.certificates.map((x) => x.id));
    for (const cert of db.certificates) {
      await client.query(
        `INSERT INTO public.certificates (id, name, display_order, active, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, display_order=EXCLUDED.display_order, active=EXCLUDED.active, data=EXCLUDED.data`,
        [cert.id, cert.name, cert.displayOrder ?? 0, Boolean(cert.active), JSON.stringify(cert)]
      );
    }

    // Catalogs
    await deleteMissingIds(client, 'catalogs', db.catalogs.map((x) => x.id));
    for (const cat of db.catalogs) {
      await client.query(
        `INSERT INTO public.catalogs (id, title, year, is_current, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, year=EXCLUDED.year, is_current=EXCLUDED.is_current, data=EXCLUDED.data`,
        [cat.id, cat.title, cat.year ?? 0, Boolean(cat.isCurrent), JSON.stringify(cat)]
      );
    }

    // Subscribers
    await deleteMissingIds(client, 'subscribers', db.subscribers.map((x) => x.id));
    for (const s of db.subscribers) {
      await client.query(
        `INSERT INTO public.subscribers (id, email, active, subscribed_at, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET email=EXCLUDED.email, active=EXCLUDED.active, data=EXCLUDED.data`,
        [s.id, s.email, Boolean(s.active), s.subscribedAt || null, JSON.stringify(s)]
      );
    }

    // Media
    await deleteMissingIds(client, 'media', db.media.map((x) => x.id));
    for (const md of db.media) {
      await client.query(
        `INSERT INTO public.media (id, filename, original_name, url, mime_type, size_bytes, alt_text, bucket, storage_path, uploaded_by, created_at, data)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           filename=EXCLUDED.filename, original_name=EXCLUDED.original_name, url=EXCLUDED.url,
           mime_type=EXCLUDED.mime_type, size_bytes=EXCLUDED.size_bytes, alt_text=EXCLUDED.alt_text,
           bucket=EXCLUDED.bucket, storage_path=EXCLUDED.storage_path, uploaded_by=EXCLUDED.uploaded_by,
           data=EXCLUDED.data`,
        [
          md.id,
          md.filename || null,
          md.originalName || null,
          md.url || null,
          md.mimeType || null,
          Number.isFinite(md.size) ? md.size : null,
          md.altText || null,
          md.bucket || null,
          md.storagePath || null,
          md.uploadedBy || null,
          md.createdAt || null,
          JSON.stringify(md),
        ]
      );
    }

    // Outbox Emails
    await deleteMissingIds(client, 'outbox_emails', db.outbox.map((x) => x.id));
    for (const o of db.outbox) {
      await client.query(
        `INSERT INTO public.outbox_emails (id, to_email, subject, created_at, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET to_email=EXCLUDED.to_email, subject=EXCLUDED.subject, data=EXCLUDED.data`,
        [o.id, o.to || null, o.subject || null, o.createdAt || null, JSON.stringify(o)]
      );
    }

    // Site Settings
    await client.query(
      `INSERT INTO public.site_settings (id, data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      ['main', JSON.stringify(db.settings)]
    );

    // Counters
    await client.query(
      `INSERT INTO public.app_counters (id, quote, custom_inquiry, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (id) DO UPDATE SET quote = EXCLUDED.quote, custom_inquiry = EXCLUDED.custom_inquiry, updated_at = NOW()`,
      ['main', db.counters?.quote ?? 1000, db.counters?.customInquiry ?? 500]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getSupabaseCounts(): Promise<Record<string, number>> {
  const tables = [
    'admin_users',
    'categories',
    'products',
    'hero_slides',
    'custom_inquiries',
    'contact_messages',
    'exhibitions',
    'certificates',
    'catalogs',
    'subscribers',
    'media',
    'outbox_emails',
  ];
  const entries = await Promise.all(
    tables.map(async (t) => {
      const { rows } = await getPool().query<{ cnt: string }>(`SELECT COUNT(*) AS cnt FROM public.${t}`);
      return [t, Number(rows[0]?.cnt || 0)] as const;
    })
  );
  return Object.fromEntries(entries);
}
