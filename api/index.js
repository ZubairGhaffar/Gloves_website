// server/src/app.ts
import "dotenv/config";
import fs7 from "fs";
import path6 from "path";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";

// server/src/config/database.ts
import fs from "fs";
import os from "os";
import path from "path";

// src/lib/categoryShowcase.ts
var DEFAULT_SHOWCASE_BY_SLUG = {
  "assembly-gloves": {
    productImage: "/src/assets/images/cutouts/assembly-glove.png",
    originalProductImage: "/src/assets/images/cutout_assembly_glove_1798195662198.jpg",
    isTransparentCutout: true,
    iconKey: "wrench",
    accentColor: "#F5B820",
    stageVariant: "diagonal-charcoal",
    imageScale: 1.06,
    imageOffsetX: 12,
    imageOffsetY: -6,
    overflowAmount: 22,
    imageRotation: -5,
    shortLabel: "Precision & Dexterity",
    showInShowcase: true
  },
  "welding-gloves": {
    productImage: "/src/assets/images/cutouts/welding-glove.png",
    originalProductImage: "/src/assets/images/cutout_welding_glove_1798195664513.jpg",
    isTransparentCutout: true,
    iconKey: "flame",
    accentColor: "#D97706",
    stageVariant: "split-angle",
    imageScale: 1.12,
    imageOffsetX: 12,
    imageOffsetY: -5,
    overflowAmount: 24,
    imageRotation: -8,
    shortLabel: "Heat & Fabrication",
    showInShowcase: true
  },
  "driving-gloves": {
    productImage: "/src/assets/images/cutouts/driving-glove.png",
    originalProductImage: "/src/assets/images/cutout_driving_glove_1798195663244.jpg",
    isTransparentCutout: true,
    iconKey: "truck",
    accentColor: "#B45309",
    stageVariant: "architectural-light",
    imageScale: 1.06,
    imageOffsetX: 11,
    imageOffsetY: -6,
    overflowAmount: 22,
    imageRotation: 4,
    shortLabel: "Full-Grain Utility",
    showInShowcase: true
  },
  "canadian-gloves": {
    productImage: "",
    originalProductImage: "",
    isTransparentCutout: false,
    iconKey: "hard-hat",
    accentColor: "#F5B820",
    stageVariant: "chevron-graphite",
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: -5,
    shortLabel: "Heavy Rigger Line",
    showInShowcase: false
  },
  "gardening-gloves": {
    productImage: "",
    originalProductImage: "",
    isTransparentCutout: false,
    iconKey: "leaf",
    accentColor: "#174D82",
    stageVariant: "architectural-light",
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: 3,
    shortLabel: "Landscape & Utility",
    showInShowcase: false
  },
  "high-performance-gloves": {
    productImage: "/src/assets/images/cutouts/hi-perf-glove.png",
    originalProductImage: "/src/assets/images/cutout_hi_perf_glove_1798195665061.jpg",
    isTransparentCutout: true,
    iconKey: "zap",
    accentColor: "#174D82",
    stageVariant: "industrial-slate",
    imageScale: 1.06,
    imageOffsetX: 14,
    imageOffsetY: -6,
    overflowAmount: 22,
    imageRotation: 5,
    shortLabel: "Technical Mechanics",
    showInShowcase: true
  },
  "oil-gas-gloves": {
    productImage: "/src/assets/images/cutouts/oil-gas-glove.png",
    originalProductImage: "/src/assets/images/cutout_oil_gas_glove_1798195664936.jpg",
    isTransparentCutout: true,
    iconKey: "droplets",
    accentColor: "#EA580C",
    stageVariant: "chevron-graphite",
    imageScale: 1.08,
    imageOffsetX: 14,
    imageOffsetY: -5,
    overflowAmount: 22,
    imageRotation: -4,
    shortLabel: "Rig & Impact Armor",
    showInShowcase: true
  },
  "winter-gloves": {
    productImage: "",
    originalProductImage: "",
    isTransparentCutout: false,
    iconKey: "snowflake",
    accentColor: "#174D82",
    stageVariant: "industrial-slate",
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: -4,
    shortLabel: "Thermal Cold Sites",
    showInShowcase: false
  },
  "high-impact-cut-resistant-gloves": {
    productImage: "/src/assets/images/cutouts/cut-resistant-glove.png",
    originalProductImage: "/src/assets/images/cutout_cut_resistant_glove_1798195665745.jpg",
    isTransparentCutout: true,
    iconKey: "shield",
    accentColor: "#F5B820",
    stageVariant: "frame-grid",
    imageScale: 1.04,
    imageOffsetX: 15,
    imageOffsetY: -8,
    overflowAmount: 22,
    imageRotation: 5,
    shortLabel: "HPPE & Cut Protection",
    showInShowcase: true
  },
  "cotton-gloves": {
    productImage: "",
    originalProductImage: "",
    isTransparentCutout: false,
    iconKey: "layers",
    accentColor: "#64748B",
    stageVariant: "frame-grid",
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: 2,
    shortLabel: "Breathable Liners",
    showInShowcase: false
  }
};

// server/src/config/supabaseDb.ts
import pg from "pg";
var { Pool } = pg;
var isServerlessRuntime = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
var pool = null;
function isSupabasePgConfigured() {
  return Boolean(
    process.env.DATABASE_URL?.trim() || process.env.SUPABASE_DB_HOST?.trim() && process.env.SUPABASE_DB_PASSWORD
  );
}
function getPool() {
  if (pool) return pool;
  const poolConfig = {
    ssl: { rejectUnauthorized: false },
    // Keep serverless pool tiny so concurrent cold starts never exhaust Supabase Session Pooler (limit: 15).
    max: isServerlessRuntime ? 1 : 4,
    idleTimeoutMillis: isServerlessRuntime ? 5e3 : 3e4,
    connectionTimeoutMillis: 1e4,
    allowExitOnIdle: isServerlessRuntime
  };
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    pool = new Pool({
      connectionString: databaseUrl,
      ...poolConfig
    });
    return pool;
  }
  pool = new Pool({
    host: process.env.SUPABASE_DB_HOST?.trim(),
    port: Number(process.env.SUPABASE_DB_PORT || 5432),
    database: process.env.SUPABASE_DB_NAME?.trim() || "postgres",
    user: process.env.SUPABASE_DB_USER?.trim() || "postgres",
    password: process.env.SUPABASE_DB_PASSWORD,
    ...poolConfig
  });
  return pool;
}
var SCHEMA_SQL = `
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
async function ensureSupabaseSchema() {
  const client2 = await getPool().connect();
  try {
    await client2.query(SCHEMA_SQL);
  } finally {
    client2.release();
  }
}
async function isSupabasePopulated() {
  try {
    const { rows } = await getPool().query(
      "SELECT (SELECT COUNT(*) FROM public.categories) + (SELECT COUNT(*) FROM public.site_settings) AS cnt"
    );
    return Number(rows[0]?.cnt || 0) > 0;
  } catch (err) {
    const pgCode = err?.code;
    if (pgCode === "42P01") return false;
    throw err;
  }
}
async function loadDatabaseFromSupabase() {
  const { rows } = await getPool().query(`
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
    throw new Error("Supabase site_settings row is missing.");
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
      quote: payload.counters?.quote ?? 1e3,
      customInquiry: payload.counters?.customInquiry ?? 500
    }
  };
}
async function deleteMissingIds(client2, table, ids) {
  if (ids.length === 0) {
    await client2.query(`DELETE FROM public.${table}`);
    return;
  }
  await client2.query(`DELETE FROM public.${table} WHERE NOT (id = ANY($1::text[]))`, [ids]);
}
async function saveDatabaseToSupabase(db) {
  const client2 = await getPool().connect();
  try {
    await client2.query("BEGIN");
    await deleteMissingIds(client2, "admin_users", db.adminUsers.map((x) => x.id));
    for (const u of db.adminUsers) {
      await client2.query(
        `INSERT INTO public.admin_users (id, name, email, role, active, password_hash, created_at, last_login_at, data)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, email=EXCLUDED.email, role=EXCLUDED.role, active=EXCLUDED.active,
           password_hash=EXCLUDED.password_hash, last_login_at=EXCLUDED.last_login_at, data=EXCLUDED.data`,
        [u.id, u.name, u.email, u.role, Boolean(u.active), u.passwordHash, u.createdAt || "", u.lastLoginAt || null, JSON.stringify(u)]
      );
    }
    await deleteMissingIds(client2, "categories", db.categories.map((x) => x.id));
    for (const c of db.categories) {
      await client2.query(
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
          c.description || "",
          c.image || "",
          c.showcase ? JSON.stringify(c.showcase) : null,
          c.parentId || null,
          c.displayOrder ?? 0,
          Boolean(c.active),
          Boolean(c.archived),
          c.createdAt || "",
          c.updatedAt || "",
          JSON.stringify(c)
        ]
      );
    }
    await deleteMissingIds(client2, "products", db.products.map((x) => x.id));
    for (const pr of db.products) {
      await client2.query(
        `INSERT INTO public.products (id, name, slug, sku, category_id, status, featured, created_at, updated_at, data)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, slug=EXCLUDED.slug, sku=EXCLUDED.sku, category_id=EXCLUDED.category_id,
           status=EXCLUDED.status, featured=EXCLUDED.featured, updated_at=EXCLUDED.updated_at, data=EXCLUDED.data`,
        [pr.id, pr.name, pr.slug, pr.sku, pr.categoryId, pr.status, Boolean(pr.featured), pr.createdAt || "", pr.updatedAt || "", JSON.stringify(pr)]
      );
    }
    await deleteMissingIds(client2, "hero_slides", db.heroSlides.map((x) => x.id));
    for (const h of db.heroSlides) {
      await client2.query(
        `INSERT INTO public.hero_slides (id, title, active, display_order, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, active=EXCLUDED.active, display_order=EXCLUDED.display_order, data=EXCLUDED.data`,
        [h.id, h.title, Boolean(h.active), h.displayOrder ?? 0, JSON.stringify(h)]
      );
    }
    await deleteMissingIds(client2, "custom_inquiries", db.customInquiries.map((x) => x.id));
    for (const ci of db.customInquiries) {
      await client2.query(
        `INSERT INTO public.custom_inquiries (id, reference_number, status, created_at, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           reference_number=EXCLUDED.reference_number, status=EXCLUDED.status, data=EXCLUDED.data`,
        [ci.id, ci.referenceNumber || null, ci.status || null, ci.createdAt || null, JSON.stringify(ci)]
      );
    }
    await deleteMissingIds(client2, "contact_messages", db.messages.map((x) => x.id));
    for (const m of db.messages) {
      await client2.query(
        `INSERT INTO public.contact_messages (id, status, created_at, data)
         VALUES ($1,$2,$3,$4::jsonb)
         ON CONFLICT (id) DO UPDATE SET status=EXCLUDED.status, data=EXCLUDED.data`,
        [m.id, m.status || null, m.createdAt || null, JSON.stringify(m)]
      );
    }
    await deleteMissingIds(client2, "exhibitions", db.exhibitions.map((x) => x.id));
    for (const e of db.exhibitions) {
      await client2.query(
        `INSERT INTO public.exhibitions (id, title, status, start_date, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, status=EXCLUDED.status, start_date=EXCLUDED.start_date, data=EXCLUDED.data`,
        [e.id, e.title, e.status || null, e.startDate || null, JSON.stringify(e)]
      );
    }
    await deleteMissingIds(client2, "certificates", db.certificates.map((x) => x.id));
    for (const cert of db.certificates) {
      await client2.query(
        `INSERT INTO public.certificates (id, name, display_order, active, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, display_order=EXCLUDED.display_order, active=EXCLUDED.active, data=EXCLUDED.data`,
        [cert.id, cert.name, cert.displayOrder ?? 0, Boolean(cert.active), JSON.stringify(cert)]
      );
    }
    await deleteMissingIds(client2, "catalogs", db.catalogs.map((x) => x.id));
    for (const cat of db.catalogs) {
      await client2.query(
        `INSERT INTO public.catalogs (id, title, year, is_current, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, year=EXCLUDED.year, is_current=EXCLUDED.is_current, data=EXCLUDED.data`,
        [cat.id, cat.title, cat.year ?? 0, Boolean(cat.isCurrent), JSON.stringify(cat)]
      );
    }
    await deleteMissingIds(client2, "subscribers", db.subscribers.map((x) => x.id));
    for (const s of db.subscribers) {
      await client2.query(
        `INSERT INTO public.subscribers (id, email, active, subscribed_at, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET email=EXCLUDED.email, active=EXCLUDED.active, data=EXCLUDED.data`,
        [s.id, s.email, Boolean(s.active), s.subscribedAt || null, JSON.stringify(s)]
      );
    }
    await deleteMissingIds(client2, "media", db.media.map((x) => x.id));
    for (const md of db.media) {
      await client2.query(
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
          JSON.stringify(md)
        ]
      );
    }
    await deleteMissingIds(client2, "outbox_emails", db.outbox.map((x) => x.id));
    for (const o of db.outbox) {
      await client2.query(
        `INSERT INTO public.outbox_emails (id, to_email, subject, created_at, data)
         VALUES ($1,$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO UPDATE SET to_email=EXCLUDED.to_email, subject=EXCLUDED.subject, data=EXCLUDED.data`,
        [o.id, o.to || null, o.subject || null, o.createdAt || null, JSON.stringify(o)]
      );
    }
    await client2.query(
      `INSERT INTO public.site_settings (id, data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      ["main", JSON.stringify(db.settings)]
    );
    await client2.query(
      `INSERT INTO public.app_counters (id, quote, custom_inquiry, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (id) DO UPDATE SET quote = EXCLUDED.quote, custom_inquiry = EXCLUDED.custom_inquiry, updated_at = NOW()`,
      ["main", db.counters?.quote ?? 1e3, db.counters?.customInquiry ?? 500]
    );
    await client2.query("COMMIT");
  } catch (err) {
    await client2.query("ROLLBACK");
    throw err;
  } finally {
    client2.release();
  }
}

// server/src/config/database.ts
var isServerlessRuntime2 = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
var BUNDLED_DB_PATH = path.resolve(process.cwd(), "server", "data", "database.json");
var DATA_DIR = isServerlessRuntime2 ? path.join(os.tmpdir(), "wgm-data") : path.resolve(process.cwd(), "server", "data");
var DB_PATH = path.join(DATA_DIR, "database.json");
var UPLOADS_DIR = isServerlessRuntime2 ? path.join(os.tmpdir(), "wgm-uploads") : path.resolve(process.cwd(), "server", "uploads");
function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
function enrichShowcaseDefaults(db) {
  let mutated = false;
  db.categories.forEach((cat) => {
    if (!cat.showcase && DEFAULT_SHOWCASE_BY_SLUG[cat.slug]) {
      cat.showcase = { ...DEFAULT_SHOWCASE_BY_SLUG[cat.slug] };
      mutated = true;
    }
  });
  return mutated;
}
function readLocalJsonDb() {
  const candidates = isServerlessRuntime2 ? [DB_PATH, BUNDLED_DB_PATH] : [DB_PATH];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const raw = fs.readFileSync(candidate, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && Array.isArray(parsed.categories)) {
        return parsed;
      }
    } catch {
    }
  }
  return null;
}
function writeLocalJsonDb(target) {
  ensureDirectories();
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(target, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}
var cachedDb = null;
var supabaseActive = false;
var syncChain = Promise.resolve();
var lastSyncError = null;
var lastHydratedAt = 0;
var refreshPromise = null;
function getDbMode() {
  return supabaseActive ? "supabase-postgres" : "local-json";
}
async function ensureFreshDb(force = false) {
  if (!isServerlessRuntime2 || !isSupabasePgConfigured()) return;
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
  const maxAgeMs = force ? 0 : 1500;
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
        console.error("[supabase-refresh] failed to refresh database snapshot:", lastSyncError);
      } finally {
        refreshPromise = null;
      }
    })();
  }
  await refreshPromise;
}
function queueSupabaseSync(snapshot) {
  if (!supabaseActive) return;
  syncChain = syncChain.then(async () => {
    await saveDatabaseToSupabase(snapshot);
    lastSyncError = null;
  }).catch((err) => {
    lastSyncError = err instanceof Error ? err.message : String(err);
    console.error("[supabase-sync] failed to persist changes:", lastSyncError);
  });
}
async function flushDbSync() {
  await syncChain;
}
async function initDatabase(initialFactory) {
  ensureDirectories();
  if (isSupabasePgConfigured()) {
    const maxAttempts = isServerlessRuntime2 ? 3 : 1;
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
          console.log("[database] Connected to Supabase PostgreSQL (hydrated from online tables).");
          return cachedDb;
        }
        await ensureSupabaseSchema();
        const seed = readLocalJsonDb() ?? initialFactory();
        enrichShowcaseDefaults(seed);
        await saveDatabaseToSupabase(seed);
        cachedDb = seed;
        supabaseActive = true;
        lastHydratedAt = Date.now();
        lastSyncError = null;
        writeLocalJsonDb(seed);
        console.log("[database] Connected to Supabase PostgreSQL (initial data migrated).");
        return cachedDb;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        lastSyncError = msg;
        const isTransientPool = msg.includes("EMAXCONNSESSION") || msg.includes("max clients") || msg.includes("timeout");
        if (isTransientPool && attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 250 * attempt + Math.floor(Math.random() * 250)));
          continue;
        }
        console.error("[database] Supabase PostgreSQL init failed, falling back to local JSON:", msg);
        supabaseActive = false;
        break;
      }
    }
  }
  return getDb(initialFactory);
}
function getDb(initialFactory) {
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
    throw new Error("Database not initialized and no seed factory provided.");
  }
  cachedDb = initialFactory();
  writeLocalJsonDb(cachedDb);
  return cachedDb;
}
function persistDb(db) {
  ensureDirectories();
  const target = db ?? cachedDb;
  if (!target) return;
  writeLocalJsonDb(target);
  if (supabaseActive) {
    const snapshot = structuredClone(target);
    queueSupabaseSync(snapshot);
  }
}
function updateDb(mutator) {
  const db = getDb();
  const result = mutator(db);
  persistDb(db);
  return result;
}

// server/src/seed.ts
import path3 from "path";

// server/src/utils/pdfGenerator.ts
import fs2 from "fs";
import path2 from "path";
function escapePdfText(input) {
  return input.replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
function writeSimplePdf(filePath, title, subtitle, lines) {
  const dir = path2.dirname(filePath);
  if (!fs2.existsSync(dir)) fs2.mkdirSync(dir, { recursive: true });
  const streamParts = [
    // Deep charcoal header bar
    "0.063 0.094 0.125 rg",
    "0 742 612 50 re f",
    // Safety gold accent line
    "0.961 0.722 0.125 rg",
    "0 736 612 6 re f",
    // Header text
    "BT",
    "/F2 18 Tf",
    "1 1 1 rg",
    "48 760 Td",
    `(${escapePdfText("WGM SAFETY SUPPLIES")}) Tj`,
    "ET",
    // Main title
    "BT",
    "/F2 22 Tf",
    "0.063 0.094 0.125 rg",
    "48 688 Td",
    `(${escapePdfText(title)}) Tj`,
    "ET",
    // Subtitle
    "BT",
    "/F1 12 Tf",
    "0.090 0.302 0.510 rg",
    "48 664 Td",
    `(${escapePdfText(subtitle)}) Tj`,
    "ET",
    // Horizontal rule
    "0.82 0.84 0.87 RG",
    "0.75 w",
    "48 648 m 564 648 l S"
  ];
  let y = 620;
  for (const line of lines) {
    if (y < 72) break;
    streamParts.push(
      "BT",
      "/F1 10.5 Tf",
      "0.16 0.20 0.25 rg",
      `48 ${y} Td`,
      `(${escapePdfText(line)}) Tj`,
      "ET"
    );
    y -= 20;
  }
  streamParts.push(
    "0.82 0.84 0.87 RG",
    "48 56 m 564 56 l S",
    "BT",
    "/F1 8.5 Tf",
    "0.42 0.46 0.50 rg",
    "48 38 Td",
    `(${escapePdfText("WGM Safety Supplies | 13 KM Wazirabad Road, Sialkot, Pakistan | info@zenthent.com | Sample document pending client-verified upload")}) Tj`,
    "ET"
  );
  const streamContent = streamParts.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
    `4 0 obj
<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>
stream
${streamContent}
endstream
endobj
`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, "utf8");
  pdf += `xref
0 ${objects.length + 1}
`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n 
`;
  }
  pdf += `trailer
<< /Size ${objects.length + 1} /Root 1 0 R >>
startxref
${xrefStart}
%%EOF
`;
  fs2.writeFileSync(filePath, Buffer.from(pdf, "utf8"));
}

// server/src/seed.ts
var IMG_ASSEMBLY = "/src/assets/images/hero_assembly_gloves_1798190449855.jpg";
var IMG_WELDING = "/src/assets/images/hero_welding_gloves_1798190449518.jpg";
var IMG_OIL_GAS = "/src/assets/images/hero_oil_gas_gloves_1798190450717.jpg";
var IMG_IMPACT = "/src/assets/images/hero_impact_cut_gloves_1798190451280.jpg";
var IMG_FACTORY = "/src/assets/images/hero_custom_manufacturing_1798190451797.jpg";
var IMG_HIGH_PERF = "/src/assets/images/cat_high_performance_gloves_1798190452649.jpg";
function ensureSeededPdfs() {
  const catalog2026 = path3.join(UPLOADS_DIR, "zenth-catalog-2026-sample.pdf");
  const catalog2025 = path3.join(UPLOADS_DIR, "zenth-catalog-2025-sample.pdf");
  const certScci = path3.join(UPLOADS_DIR, "zenth-membership-scci-sample.pdf");
  const certPgmea = path3.join(UPLOADS_DIR, "zenth-membership-pgmea-sample.pdf");
  const certQms = path3.join(UPLOADS_DIR, "zenth-quality-manual-sample.pdf");
  const datasheetSample = path3.join(UPLOADS_DIR, "zenth-product-datasheet-sample.pdf");
  writeSimplePdf(
    catalog2026,
    "Industrial Safety Gloves Catalog",
    "2026 Edition \u2014 Sample Export Preview (Replace with Client Master PDF)",
    [
      "Prepared for international wholesale distributors, PPE importers, and industrial buyers.",
      "",
      "Product Families Included:",
      "01. Assembly Gloves \u2014 Precision leather & grip-palmed assembly lines",
      "02. Welding Gloves \u2014 Split cowhide MIG/STICK & grain goatskin TIG series",
      "03. Driving Gloves \u2014 Full-grain leather fleet & utility workwear",
      "04. Canadian Gloves \u2014 Heavy-duty split palm riggers and construction gloves",
      "05. Gardening Gloves \u2014 Thorn-resistant & landscape maintenance gloves",
      "06. High-Performance Gloves \u2014 Mechanics & synthetic-palm technical lines",
      "07. Oil & Gas Gloves \u2014 TPR dorsal impact & water-repellent grip series",
      "08. Winter Gloves \u2014 Insulated thermal-lined cold-environment gloves",
      "09. High-Impact & Cut-Resistant Gloves \u2014 Engineered HPPE & TPR protection",
      "10. Cotton Gloves \u2014 Breathable knitted, dotted, and inspection liners",
      "",
      "Note: Specific test ratings, EN/ANSI compliance numbers, and unit prices are",
      "supplied solely upon client verification and quotation review.",
      "To request custom OEM manufacturing or bulk pricing, email info@zenthent.com."
    ]
  );
  writeSimplePdf(
    catalog2025,
    "Industrial Gloves Archive Catalog",
    "2025 Edition \u2014 Sample Archive Document",
    [
      "Previous edition overview covering core leather workwear and safety glove lines.",
      "Contact sales for current SKU availability, leather thickness options, and packing details.",
      "",
      "Standard Export Packaging Options:",
      "- Polybag per pair or dozen bundle",
      "- Custom hangtags, header cards, and barcode labeling",
      "- Master export cartons with moisture-barrier inner liners"
    ]
  );
  writeSimplePdf(
    certScci,
    "SCCI Trade Body Membership Summary",
    "Sialkot Chamber of Commerce & Industry (Reference Record)",
    [
      "Organization: WGM Safety Supplies, Sialkot, Punjab, Pakistan",
      "Registry Body: Sialkot Chamber of Commerce & Industry (SCCI)",
      "Address: 13 KM, Wazirabad Road, Near Sialkot-Lahore Motorway Interchange",
      "Business Scope: Manufacturing & international export of industrial safety gloves & PPE",
      "",
      "Notice: This is a placeholder summary PDF. Upload the official scanned membership",
      "certificate from the Admin Dashboard -> Certificates module."
    ]
  );
  writeSimplePdf(
    certPgmea,
    "PGMEA Association Membership Summary",
    "Pakistan Gloves Manufacturers & Exporters Association (Reference Record)",
    [
      "Organization: WGM Safety Supplies, Sialkot, Punjab, Pakistan",
      "Association: Pakistan Gloves Manufacturers & Exporters Association (PGMEA)",
      "Category: Industrial Safety Gloves & Working Gloves Exporter",
      "",
      "Notice: Replace this placeholder document with the official issued certificate scan",
      "inside the Admin Dashboard before public launch."
    ]
  );
  writeSimplePdf(
    certQms,
    "Quality Control Procedure Summary",
    "Internal Manufacturing & Inspection Overview (Sample)",
    [
      "1. Raw Leather & Material Grading \u2014 Visual and thickness inspection prior to cutting.",
      "2. Pattern Cutting & Die Precision \u2014 Sizing tolerance checks across XS to 3XL.",
      "3. Stitching & Seam Integrity \u2014 Double-lock stitching review and reinforcement checks.",
      "4. Final Pairing & Metal/Defect Screening \u2014 Pre-packing inspection per export order.",
      "",
      "Notice: No third-party certification numbers are claimed in this sample file.",
      "Upload verified ISO/EN/CE test reports via the Admin Dashboard."
    ]
  );
  writeSimplePdf(
    datasheetSample,
    "Sample Technical Datasheet",
    "Product Specification Template \u2014 Client Verification Required",
    [
      "This downloadable technical sheet demonstrates the product datasheet workflow.",
      "Administrators can upload SKU-specific PDF datasheets for each product in",
      "Admin Dashboard -> Products -> Technical Datasheet.",
      "",
      "Recommended Client Fields to Supply:",
      "- Leather grade / shell gauge & GSM weight",
      "- Seam thread composition & cuff construction",
      "- Verified third-party test report numbers (if applicable)",
      "- Carton dimensions, pairs per carton, and MOQ"
    ]
  );
}
function createSeedDatabase() {
  ensureSeededPdfs();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const categories = [
    {
      id: "cat-assembly",
      name: "Assembly Gloves",
      slug: "assembly-gloves",
      description: "Precision-fit leather and breathable back gloves built for light manufacturing, electronics handling, and assembly lines.",
      image: IMG_ASSEMBLY,
      parentId: null,
      displayOrder: 1,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-welding",
      name: "Welding Gloves",
      slug: "welding-gloves",
      description: "Split cowhide and grain goatskin welding gauntlets constructed for fabrication, MIG, STICK, and TIG workshops.",
      image: IMG_WELDING,
      parentId: null,
      displayOrder: 2,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-driving",
      name: "Driving Gloves",
      slug: "driving-gloves",
      description: "Full-grain cowhide and goatskin driver styles offering flexible dexterity for logistics, fleet, and utility work.",
      image: IMG_FACTORY,
      parentId: null,
      displayOrder: 3,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-canadian",
      name: "Canadian Gloves",
      slug: "canadian-gloves",
      description: "Reinforced split-leather rigger gloves with safety cuffs designed for heavy construction, timber, and material handling.",
      image: IMG_ASSEMBLY,
      parentId: null,
      displayOrder: 4,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-gardening",
      name: "Gardening Gloves",
      slug: "gardening-gloves",
      description: "Supple goatskin and durable split leather gloves tailored for landscaping, agriculture, and municipal groundskeeping.",
      image: IMG_FACTORY,
      parentId: null,
      displayOrder: 5,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-high-performance",
      name: "High-Performance Gloves",
      slug: "high-performance-gloves",
      description: "Ergonomic mechanics gloves combining synthetic palms, breathable stretch backs, and reinforced pinch points.",
      image: IMG_HIGH_PERF,
      parentId: null,
      displayOrder: 6,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-oil-gas",
      name: "Oil & Gas Gloves",
      slug: "oil-gas-gloves",
      description: "Heavy-duty impact-protected work gloves with high-visibility dorsal TPR panels and textured grip palms.",
      image: IMG_OIL_GAS,
      parentId: null,
      displayOrder: 7,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-winter",
      name: "Winter Gloves",
      slug: "winter-gloves",
      description: "Thermal-lined leather and mechanics gloves engineered to maintain dexterity and warmth in cold-storage and outdoor sites.",
      image: IMG_WELDING,
      parentId: null,
      displayOrder: 8,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-impact-cut",
      name: "High-Impact & Cut-Resistant Gloves",
      slug: "high-impact-cut-resistant-gloves",
      description: "HPPE knit shells paired with molded TPR impact protection and coated palms for demanding industrial tasks.",
      image: IMG_IMPACT,
      parentId: null,
      displayOrder: 9,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cat-cotton",
      name: "Cotton Gloves",
      slug: "cotton-gloves",
      description: "Breathable cotton jersey, canvas, and inspection liner gloves for warehousing, packaging, and multi-layer use.",
      image: IMG_HIGH_PERF,
      parentId: null,
      displayOrder: 10,
      active: true,
      createdAt: now,
      updatedAt: now
    }
  ].map((cat) => ({
    ...cat,
    showcase: DEFAULT_SHOWCASE_BY_SLUG[cat.slug] ? { ...DEFAULT_SHOWCASE_BY_SLUG[cat.slug] } : void 0
  }));
  const products = [
    {
      id: "prod-1",
      name: "Precision Grain Goatskin Assembly Glove",
      slug: "precision-grain-goatskin-assembly-glove",
      sku: "ZE-ASM-101",
      categoryId: "cat-assembly",
      subcategoryId: null,
      shortDescription: "Supple grain goatskin palm with breathable cotton/spandex back for fine industrial assembly.",
      description: "Sample catalog entry demonstrating an assembly-line leather work glove. Constructed with a smooth grain goatskin palm, keystone thumb pattern, and adjustable hook-and-loop wrist closure. Exact hide thickness, lining options, and compliance documentation are finalized upon client verification.",
      materials: ["Grain Goatskin", "Stretch Spandex Back", "Neoprene Cuff"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Gray / Safety Gold", "Black / White"],
      industries: ["Automotive Assembly", "Light Manufacturing", "Warehousing"],
      features: ["High Dexterity", "Adjustable Cuff", "Breathable Back"],
      specifications: [
        { label: "Palm Material", value: "Selected grain goatskin (spec pending client confirmation)" },
        { label: "Thumb Style", value: "Keystone thumb" },
        { label: "Closure", value: "Hook-and-loop wrist strap" }
      ],
      certifications: [],
      images: [IMG_ASSEMBLY, IMG_HIGH_PERF],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      priceNote: "FOB / CIF bulk pricing available on quote request",
      featured: true,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-2",
      name: "Lightweight Mechanics Fit Assembly Glove",
      slug: "lightweight-mechanics-fit-assembly-glove",
      sku: "ZE-ASM-104",
      categoryId: "cat-assembly",
      subcategoryId: null,
      shortDescription: "Contoured synthetic palm assembly glove designed for repetitive fastening and tool control.",
      description: "Sample catalog entry for precision tool handling and light component assembly. Features pre-curved fingers, double-stitched stress seams, and soft terry thumb wipe.",
      materials: ["Synthetic Leather", "Four-Way Stretch Mesh"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)"],
      colors: ["Charcoal / Gold"],
      industries: ["Electronics Handling", "Logistics", "Maintenance"],
      features: ["Pre-Curved Fit", "Double-Stitched Seams", "Breathable Back"],
      specifications: [
        { label: "Palm Construction", value: "Single-layer synthetic leather" },
        { label: "Cuff Style", value: "Elasticated slip-on" }
      ],
      certifications: [],
      images: [IMG_HIGH_PERF, IMG_ASSEMBLY],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: false,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-3",
      name: "Heavy Split Cowhide MIG/STICK Welding Gauntlet",
      slug: "heavy-split-cowhide-mig-stick-welding-gauntlet",
      sku: "ZE-WLD-201",
      categoryId: "cat-welding",
      subcategoryId: null,
      shortDescription: "Full-lined split cowhide welding gauntlet with extended forearm cuff and reinforced seams.",
      description: "Sample catalog entry showcasing a classic heavy fabrication welding glove. Built with select shoulder split cowhide leather, soft cotton jersey interior lining, and welted seam construction. Verified heat/flame test reports must be uploaded by the administrator before listing standard ratings.",
      materials: ["Split Cowhide Leather", "Cotton Jersey Lining", "Heat-Resistant Thread"],
      sizes: ["M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Chestnut Brown", "Industrial Red", "Gold / Natural"],
      industries: ["Metal Fabrication", "Shipbuilding", "Steel Construction"],
      features: ["Extended Cuff", "Welted Seams", "Full Lining"],
      specifications: [
        { label: "Gauntlet Length", value: "14 inch (custom lengths available)" },
        { label: "Palm Pattern", value: "Gunn cut with wing thumb" },
        { label: "Lining", value: "Soft cotton fleece / jersey" }
      ],
      certifications: [],
      images: [IMG_WELDING, IMG_FACTORY],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: true,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-4",
      name: "Grain Goatskin TIG Precision Welder",
      slug: "grain-goatskin-tig-precision-welder",
      sku: "ZE-WLD-208",
      categoryId: "cat-welding",
      subcategoryId: null,
      shortDescription: "Unlined supple grain palm paired with split cowhide cuff for precise TIG filler control.",
      description: "Sample catalog entry engineered for fine TIG welding operations where tactile control matters. Straight thumb orientation helps maintain rod grip.",
      materials: ["Grain Goatskin", "Split Cowhide Cuff"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Pearl White / Natural", "Gold / Brown"],
      industries: ["Stainless Fabrication", "Aerospace Tooling", "HVAC"],
      features: ["High Dexterity", "Extended Cuff", "Lightweight Control"],
      specifications: [
        { label: "Lining", value: "Unlined for tactile feel" },
        { label: "Cuff Length", value: "4 to 6 inch split cuff options" }
      ],
      certifications: [],
      images: [IMG_FACTORY, IMG_WELDING],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: false,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-5",
      name: "Full-Grain Cowhide Fleet Driver Glove",
      slug: "full-grain-cowhide-fleet-driver-glove",
      sku: "ZE-DRV-301",
      categoryId: "cat-driving",
      subcategoryId: null,
      shortDescription: "Durable full-grain cowhide utility driver with shirred elastic wrist and keystone thumb.",
      description: "Sample driver glove entry suited for heavy transport, warehousing, and equipment operators seeking abrasion resistance with natural leather break-in comfort.",
      materials: ["Full-Grain Cowhide"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Natural Cream", "Safety Gold"],
      industries: ["Logistics & Transport", "Agriculture", "General Contracting"],
      features: ["Shirred Elastic Wrist", "Abrasion Resistant Leather", "Unlined Comfort"],
      specifications: [
        { label: "Thumb Type", value: "Keystone thumb" },
        { label: "Hemmed Cuff", value: "Color-coded bias binding by size" }
      ],
      certifications: [],
      images: [IMG_FACTORY, IMG_ASSEMBLY],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: false,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-6",
      name: "Split Leather Canadian Rigger Glove",
      slug: "split-leather-canadian-rigger-glove",
      sku: "ZE-CAN-401",
      categoryId: "cat-canadian",
      subcategoryId: null,
      shortDescription: "Heavy-duty split cowhide palm and knuckle strap paired with striped cotton canvas back.",
      description: "Sample Canadian rigger style built for demanding timber, masonry, and general construction handling. Includes rubberized safety cuff and cotton-lined palm.",
      materials: ["Split Cowhide Leather", "Cotton Canvas Back", "Rubberized Cuff"],
      sizes: ["L (9)", "XL (10)", "2XL (11)"],
      colors: ["Natural / Striped Blue", "Gray / Red Stripe"],
      industries: ["Construction", "Scaffolding", "Timber & Forestry"],
      features: ["Reinforced Knuckle Strap", "Rubberized Safety Cuff", "Palm Lining"],
      specifications: [
        { label: "Back Material", value: "Heavyweight cotton drill / canvas" },
        { label: "Cuff", value: "Starched or rubberized safety cuff" }
      ],
      certifications: [],
      images: [IMG_ASSEMBLY, IMG_FACTORY],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: true,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-7",
      name: "Landscape & Utility Leather Gardening Glove",
      slug: "landscape-utility-leather-gardening-glove",
      sku: "ZE-GRD-502",
      categoryId: "cat-gardening",
      subcategoryId: null,
      shortDescription: "Soft goatskin leather palm with extended protective cuff for pruning and groundskeeping.",
      description: "Sample gardening and horticulture work glove combining flexible grip on hand tools with forearm protection against brush and abrasion.",
      materials: ["Grain Goatskin", "Split Cowhide Cuff"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)"],
      colors: ["Tan / Olive", "Natural / Gold"],
      industries: ["Landscaping", "Agriculture", "Municipal Grounds"],
      features: ["Supple Grip", "Extended Cuff", "Breathable"],
      specifications: [
        { label: "Construction", value: "Gunn cut, reinforced palm patches" }
      ],
      certifications: [],
      images: [IMG_FACTORY, IMG_HIGH_PERF],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: false,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-8",
      name: "Pro Series Mechanics Work Glove",
      slug: "pro-series-mechanics-work-glove",
      sku: "ZE-HPF-601",
      categoryId: "cat-high-performance",
      subcategoryId: null,
      shortDescription: "Reinforced palm padding, articulated knuckle flex panels, and secure hook-and-loop cuff.",
      description: "Sample high-performance mechanics glove designed for automotive service bays, industrial maintenance crews, and equipment assembly. Features double-layer wear zones in the thumb saddle and palm.",
      materials: ["Synthetic Leather", "Four-Way Stretch Back", "Neoprene Wrist"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Charcoal / Safety Gold", "All Black"],
      industries: ["Automotive Service", "Plant Maintenance", "Heavy Equipment"],
      features: ["Reinforced Palm", "High Dexterity", "Adjustable Cuff"],
      specifications: [
        { label: "Palm Layering", value: "Dual-layer padded wear zones" },
        { label: "Closure", value: "TPR-tabbed hook-and-loop wrist strap" }
      ],
      certifications: [],
      images: [IMG_HIGH_PERF, IMG_IMPACT],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: true,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-9",
      name: "Offshore Rig TPR Impact Safety Glove",
      slug: "offshore-rig-tpr-impact-safety-glove",
      sku: "ZE-OGS-701",
      categoryId: "cat-oil-gas",
      subcategoryId: null,
      shortDescription: "High-visibility dorsal TPR impact protection with wet-oil grip palm for demanding energy sites.",
      description: "Sample oil and gas glove entry illustrating dorsal thermoplastic rubber (TPR) knuckle and finger impact guards with oil-channeling palm grip. Specific ANSI/ISEA or EN impact classifications will be added strictly once client lab reports are verified.",
      materials: ["Engineered Knit Shell", "TPR Impact Guards", "Sandy Nitrile Coating"],
      sizes: ["M (8)", "L (9)", "XL (10)", "2XL (11)", "3XL (12)"],
      colors: ["High-Vis Gold / Charcoal"],
      industries: ["Oil & Gas", "Mining", "Heavy Rigging"],
      features: ["TPR Impact Protection", "High-Visibility Back", "Oil-Grip Palm"],
      specifications: [
        { label: "Dorsal Protection", value: "Molded full-finger TPR impact ribs" },
        { label: "Cuff", value: "Extended ribbed knit cuff with pull tab" },
        { label: "Grip Finish", value: "Micro-sandy nitrile palm coating" }
      ],
      certifications: [],
      images: [IMG_OIL_GAS, IMG_IMPACT],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: true,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-10",
      name: "Insulated Thermal Leather Winter Work Glove",
      slug: "insulated-thermal-leather-winter-work-glove",
      sku: "ZE-WNT-801",
      categoryId: "cat-winter",
      subcategoryId: null,
      shortDescription: "Cold-weather leather driver with thermal fleece lining and wind-blocking knit wrist.",
      description: "Sample winter safety glove entry designed for cold-chain warehousing, snow clearance, and outdoor winter utilities. Internal thermal lining options include fleece or branded insulation pending customer specification.",
      materials: ["Grain Cowhide Leather", "Thermal Fleece Lining"],
      sizes: ["M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Gold / Charcoal", "Brown"],
      industries: ["Cold Storage", "Outdoor Utilities", "Winter Construction"],
      features: ["Thermal Lined", "Wind Resistant", "Reinforced Thumb"],
      specifications: [
        { label: "Interior Lining", value: "Thermal fleece (grammage customizable)" },
        { label: "Wrist Style", value: "Snug elastic or knit storm cuff" }
      ],
      certifications: [],
      images: [IMG_WELDING, IMG_OIL_GAS],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: false,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-11",
      name: "HPPE Shell Impact & Cut-Resistant Work Glove",
      slug: "hppe-shell-impact-cut-resistant-work-glove",
      sku: "ZE-IMP-901",
      categoryId: "cat-impact-cut",
      subcategoryId: null,
      shortDescription: "Engineered HPPE knit liner integrated with dorsal TPR armor and sandy nitrile grip palm.",
      description: "Sample high-impact and cut-resistant glove catalog entry. Engineered for sharp-edge handling, pipe fitting, and demolition workflows. Actual cut-level test results (EN 388 / ANSI) are deliberately omitted until client-verified lab certificates are supplied.",
      materials: ["HPPE Engineered Knit", "TPR Impact Guards", "Sandy Nitrile Coating"],
      sizes: ["S (7)", "M (8)", "L (9)", "XL (10)", "2XL (11)"],
      colors: ["Charcoal / Safety Gold"],
      industries: ["Oil & Gas", "Glass & Metal Handling", "Demolition"],
      features: ["TPR Impact Protection", "Oil-Grip Palm", "High-Visibility Back"],
      specifications: [
        { label: "Shell Gauge", value: "13-gauge seamless knit" },
        { label: "Thumb Crotch", value: "Reinforced nitrile saddle" },
        { label: "Palm Finish", value: "Textured sandy nitrile" }
      ],
      certifications: [],
      images: [IMG_IMPACT, IMG_OIL_GAS],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: true,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "prod-12",
      name: "Heavyweight Knitted Cotton Inspection Glove",
      slug: "heavyweight-knitted-cotton-inspection-glove",
      sku: "ZE-CTN-1001",
      categoryId: "cat-cotton",
      subcategoryId: null,
      shortDescription: "Breathable seamless-feel cotton liner available in natural finish or optional PVC dot palm.",
      description: "Sample cotton work glove entry for light handling, packaging, quality inspection, and thermal under-glove layering. Available in customizable GSM weights and cuff colors.",
      materials: ["100% Cotton Jersey", "Optional PVC Dots"],
      sizes: ["M (8)", "L (9)", "XL (10)"],
      colors: ["Natural White", "Navy Blue"],
      industries: ["Packaging", "Quality Inspection", "Warehousing"],
      features: ["Breathable Back", "Lightweight Control", "Bulk Pack Ready"],
      specifications: [
        { label: "Fabric Options", value: "Interlock, jersey, or string-knit cotton" },
        { label: "Packing", value: "12 pairs per polybag (customizable)" }
      ],
      certifications: [],
      images: [IMG_HIGH_PERF, IMG_ASSEMBLY],
      datasheetUrl: "/uploads/zenth-product-datasheet-sample.pdf",
      moq: "Confirmed on quotation",
      featured: false,
      status: "published",
      isSampleData: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  const heroSlides = [
    {
      id: "slide-1",
      title: "Protection Without Compromise",
      subtitle: "Industrial Assembly Series",
      description: "Precision-stitched assembly gloves manufactured in Sialkot for dependable dexterity across high-volume industrial lines.",
      desktopImage: IMG_ASSEMBLY,
      mobileImage: IMG_ASSEMBLY,
      categorySlug: "assembly-gloves",
      primaryCtaLabel: "Explore Assembly Gloves",
      primaryCtaHref: "/products?category=assembly-gloves",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
      textAlignment: "left",
      overlayOpacity: 0.65,
      displayOrder: 1,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "slide-2",
      title: "Built for Demanding Industries",
      subtitle: "Welding Gloves",
      description: "Split cowhide and grain goatskin gauntlets crafted for fabrication shops, structural steel welding, and heavy metalwork.",
      desktopImage: IMG_WELDING,
      mobileImage: IMG_WELDING,
      categorySlug: "welding-gloves",
      primaryCtaLabel: "View Welding Range",
      primaryCtaHref: "/products?category=welding-gloves",
      secondaryCtaLabel: "Download Catalog",
      secondaryCtaHref: "/catalog",
      textAlignment: "left",
      overlayOpacity: 0.62,
      displayOrder: 2,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "slide-3",
      title: "Precision in Every Pair",
      subtitle: "High-Performance Gloves",
      description: "Ergonomic mechanics gloves with reinforced palm geometry and breathable backs engineered for all-shift comfort.",
      desktopImage: IMG_HIGH_PERF,
      mobileImage: IMG_HIGH_PERF,
      categorySlug: "high-performance-gloves",
      primaryCtaLabel: "Explore High-Performance",
      primaryCtaHref: "/products?category=high-performance-gloves",
      secondaryCtaLabel: "Request Samples",
      secondaryCtaHref: "/contact",
      textAlignment: "left",
      overlayOpacity: 0.58,
      displayOrder: 3,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "slide-4",
      title: "Engineered for Extreme Performance",
      subtitle: "Oil & Gas Gloves",
      description: "Impact-shielded rig gloves featuring dorsal TPR knuckle guards and textured wet-oil grip palms for energy operations.",
      desktopImage: IMG_OIL_GAS,
      mobileImage: IMG_OIL_GAS,
      categorySlug: "oil-gas-gloves",
      primaryCtaLabel: "Explore Oil & Gas",
      primaryCtaHref: "/products?category=oil-gas-gloves",
      secondaryCtaLabel: "Custom OEM Build",
      secondaryCtaHref: "/custom-manufacturing",
      textAlignment: "left",
      overlayOpacity: 0.65,
      displayOrder: 4,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "slide-5",
      title: "Impact and Cut-Resistant Lines",
      subtitle: "High-Impact & Cut-Resistant",
      description: "Engineered knit shells combined with molded dorsal protection for high-hazard industrial handling environments.",
      desktopImage: IMG_IMPACT,
      mobileImage: IMG_IMPACT,
      categorySlug: "high-impact-cut-resistant-gloves",
      primaryCtaLabel: "View Impact Series",
      primaryCtaHref: "/products?category=high-impact-cut-resistant-gloves",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
      textAlignment: "left",
      overlayOpacity: 0.6,
      displayOrder: 5,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "slide-6",
      title: "Your Safety. Our Commitment.",
      subtitle: "Custom OEM Manufacturing",
      description: "Private-label glove manufacturing from leather tanning and custom stitching to branded export packaging built to your spec.",
      desktopImage: IMG_FACTORY,
      mobileImage: IMG_FACTORY,
      categorySlug: "",
      primaryCtaLabel: "Configure Custom Order",
      primaryCtaHref: "/custom-manufacturing",
      secondaryCtaLabel: "About Our Facility",
      secondaryCtaHref: "/about",
      textAlignment: "left",
      overlayOpacity: 0.68,
      displayOrder: 6,
      active: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  const exhibitions = [
    {
      id: "ex-1",
      title: "A+A International Safety & Health Trade Fair",
      country: "Germany",
      location: "D\xFCsseldorf",
      venue: "Messe D\xFCsseldorf",
      hallBooth: "Hall / Booth confirmation pending",
      startDate: "2027-10-26",
      endDate: "2027-10-29",
      description: "Sample upcoming trade fair entry. Administrators can update booth numbers, confirmed dates, external links, and event photography directly from the Admin Dashboard.",
      image: IMG_FACTORY,
      gallery: [IMG_FACTORY, IMG_IMPACT],
      externalLink: "https://www.aplusa-online.com",
      isFeaturedAnnouncement: true,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "ex-2",
      title: "Intersec International Safety Exhibition",
      country: "United Arab Emirates",
      location: "Dubai",
      venue: "Dubai World Trade Centre",
      hallBooth: "Booth details pending update",
      startDate: "2027-01-12",
      endDate: "2027-01-14",
      description: "Sample upcoming exhibition slot serving Middle East, African, and European industrial safety distributors.",
      image: IMG_OIL_GAS,
      gallery: [IMG_OIL_GAS, IMG_ASSEMBLY],
      externalLink: "https://intersec.ae.messefrankfurt.com",
      isFeaturedAnnouncement: false,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "ex-3",
      title: "International Safety & PPE Showcase (Archive)",
      country: "Germany",
      location: "D\xFCsseldorf",
      venue: "Exhibition Hall",
      hallBooth: "Archive Record",
      startDate: "2025-11-04",
      endDate: "2025-11-07",
      description: "Sample past exhibition record demonstrating automatic Upcoming vs. Past classification based on event dates.",
      image: IMG_WELDING,
      gallery: [IMG_WELDING, IMG_FACTORY],
      externalLink: "",
      isFeaturedAnnouncement: false,
      active: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  const certificates = [
    {
      id: "cert-1",
      name: "SCCI Trade Body Membership (Reference Record)",
      issuingOrganization: "Sialkot Chamber of Commerce & Industry",
      scope: "Registered industrial safety glove manufacturer & exporter",
      issueDate: "",
      expiryDate: "",
      thumbnail: IMG_FACTORY,
      pdfUrl: "/uploads/zenth-membership-scci-sample.pdf",
      verifiedLabel: "Public registry verified \u2014 upload official scan",
      isSampleData: true,
      active: true,
      displayOrder: 1,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cert-2",
      name: "PGMEA Association Membership (Reference Record)",
      issuingOrganization: "Pakistan Gloves Manufacturers & Exporters Association",
      scope: "Gloves manufacturing & international export trade membership",
      issueDate: "",
      expiryDate: "",
      thumbnail: IMG_ASSEMBLY,
      pdfUrl: "/uploads/zenth-membership-pgmea-sample.pdf",
      verifiedLabel: "Public registry verified \u2014 upload official scan",
      isSampleData: true,
      active: true,
      displayOrder: 2,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cert-3",
      name: "Internal Quality Control Overview (Sample Template)",
      issuingOrganization: "WGM Safety Supplies QA Department",
      scope: "Incoming leather grading, cutting tolerance, stitching & pre-shipment inspection",
      issueDate: "",
      expiryDate: "",
      thumbnail: IMG_HIGH_PERF,
      pdfUrl: "/uploads/zenth-quality-manual-sample.pdf",
      verifiedLabel: "Sample template \u2014 replace with client QMS docs",
      isSampleData: true,
      active: true,
      displayOrder: 3,
      createdAt: now,
      updatedAt: now
    }
  ];
  const catalogs = [
    {
      id: "catlog-1",
      title: "WGM Safety Supplies Industrial Safety Gloves Catalog",
      edition: "2026 Export Edition (Sample PDF)",
      year: 2026,
      description: "Overview edition covering all 10 industrial glove categories, customization options, and export packing standards. Replace with the master print PDF from the admin panel.",
      coverImage: IMG_IMPACT,
      pdfUrl: "/uploads/zenth-catalog-2026-sample.pdf",
      isCurrent: true,
      pageCount: 1,
      active: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "catlog-2",
      title: "WGM Safety Supplies Workwear & Glove Archive",
      edition: "2025 Archive Edition (Sample PDF)",
      year: 2025,
      description: "Previous edition catalog kept accessible for returning distributors referencing legacy article families.",
      coverImage: IMG_WELDING,
      pdfUrl: "/uploads/zenth-catalog-2025-sample.pdf",
      isCurrent: false,
      pageCount: 1,
      active: true,
      createdAt: now,
      updatedAt: now
    }
  ];
  const media = [
    {
      id: "med-1",
      filename: "hero_assembly_gloves_1798190449855.jpg",
      originalName: "Assembly Gloves Hero Banner.jpg",
      url: IMG_ASSEMBLY,
      mimeType: "image/jpeg",
      size: 482e3,
      altText: "Technician wearing precision industrial assembly gloves",
      uploadedBy: "Seed System",
      createdAt: now
    },
    {
      id: "med-2",
      filename: "hero_welding_gloves_1798190449518.jpg",
      originalName: "Welding Gloves Hero Banner.jpg",
      url: IMG_WELDING,
      mimeType: "image/jpeg",
      size: 514e3,
      altText: "Split cowhide welding gloves in fabrication workshop",
      uploadedBy: "Seed System",
      createdAt: now
    },
    {
      id: "med-3",
      filename: "hero_oil_gas_gloves_1798190450717.jpg",
      originalName: "Oil & Gas Impact Gloves.jpg",
      url: IMG_OIL_GAS,
      mimeType: "image/jpeg",
      size: 498e3,
      altText: "Oil and gas TPR impact safety gloves gripping steel valve",
      uploadedBy: "Seed System",
      createdAt: now
    },
    {
      id: "med-4",
      filename: "hero_impact_cut_gloves_1798190451280.jpg",
      originalName: "High-Impact Cut-Resistant Gloves.jpg",
      url: IMG_IMPACT,
      mimeType: "image/jpeg",
      size: 465e3,
      altText: "High-impact cut-resistant safety gloves on brushed steel",
      uploadedBy: "Seed System",
      createdAt: now
    },
    {
      id: "med-5",
      filename: "hero_custom_manufacturing_1798190451797.jpg",
      originalName: "Manufacturing Facility Floor.jpg",
      url: IMG_FACTORY,
      mimeType: "image/jpeg",
      size: 538e3,
      altText: "Industrial safety glove stitching line and leather grading tables",
      uploadedBy: "Seed System",
      createdAt: now
    },
    {
      id: "med-6",
      filename: "cat_high_performance_gloves_1798190452649.jpg",
      originalName: "High-Performance Mechanics Gloves.jpg",
      url: IMG_HIGH_PERF,
      mimeType: "image/jpeg",
      size: 389e3,
      altText: "Studio view of charcoal and gold high-performance mechanics gloves",
      uploadedBy: "Seed System",
      createdAt: now
    }
  ];
  return {
    adminUsers: [],
    categories,
    products,
    heroSlides,
    customInquiries: [],
    messages: [],
    exhibitions,
    certificates,
    catalogs,
    subscribers: [],
    media,
    outbox: [],
    settings: {
      id: "site-settings",
      companyName: "WGM Safety Supplies",
      tagline: "Industrial Safety Gloves & Personal Protective Equipment",
      intro: "WGM Safety Supplies is a Sialkot-based manufacturer and international exporter of industrial safety gloves, leather work gloves, and personal protective equipment built for global wholesale distributors and industrial buyers.",
      address: "13 KM, Wazirabad Road, Near Sialkot-Lahore Motorway Interchange, Zenth Street, Mundair Khurd",
      city: "Sialkot, Punjab",
      country: "Pakistan",
      email: "info@zenthent.com",
      salesEmail: "info@zenthent.com",
      phone: "Update via Admin Dashboard",
      whatsapp: "",
      businessHours: "Mon \u2013 Sat \xB7 09:00 \u2013 18:00 PKT (Export Desk)",
      mapEmbedQuery: "Wazirabad Road, Mundair Khurd, Sialkot, Pakistan",
      socialLinks: {
        linkedin: "",
        facebook: "",
        instagram: "",
        youtube: ""
      },
      sliderSettings: {
        autoplayMs: 3e3,
        showIndicators: true,
        pauseOnHover: true
      },
      homepageSections: {
        showCategories: true,
        showFeatured: true,
        showCapabilities: true,
        showCertifications: true,
        showExhibitions: true
      },
      memberships: [
        {
          name: "Sialkot Chamber of Commerce & Industry (SCCI)",
          description: "Registered trade and industrial manufacturing member in Sialkot, Pakistan."
        },
        {
          name: "Pakistan Gloves Manufacturers & Exporters Association (PGMEA)",
          description: "Recognized member representing Pakistan industrial and leather glove exporters."
        }
      ],
      announcement: {
        enabled: false,
        text: "Planning bulk OEM safety glove procurement for 2027? Request our latest export catalog or book an exhibition meeting.",
        href: "/exhibitions",
        linkLabel: "View Exhibitions"
      },
      seo: {
        defaultTitle: "WGM Safety Supplies \u2013 Industrial Safety Gloves & PPE Exporter",
        defaultDescription: "Manufacturer and exporter of assembly, welding, driving, Canadian, gardening, high-performance, oil & gas, winter, impact, and cotton gloves."
      },
      updatedAt: now
    },
    counters: {
      quote: 0,
      customInquiry: 0
    }
  };
}

// server/src/routes/public.ts
import crypto4 from "crypto";
import fs4 from "fs";
import { Router } from "express";

// server/src/validators/schemas.ts
import { z } from "zod";
var safeUrlSchema = z.string().trim().refine(
  (val) => val === "" || val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://") || val.startsWith("mailto:") || val.startsWith("tel:"),
  "URL must be relative or use http(s), mailto, or tel."
);
var loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.")
});
var setupAdminSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for the admin password.").max(120)
});
var createAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(120),
  role: z.enum(["super_admin", "admin", "editor"]).default("editor"),
  active: z.boolean().default(true)
});
var updateAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: z.enum(["super_admin", "admin", "editor"]).optional(),
  active: z.boolean().optional(),
  password: z.string().min(8).max(120).optional()
});
var categoryShowcaseSchema = z.object({
  productImage: safeUrlSchema.optional(),
  originalProductImage: safeUrlSchema.optional(),
  isTransparentCutout: z.boolean().optional(),
  iconUrl: safeUrlSchema.optional(),
  iconKey: z.enum([
    "wrench",
    "flame",
    "truck",
    "hard-hat",
    "leaf",
    "zap",
    "droplets",
    "snowflake",
    "shield",
    "layers",
    "wallet",
    "briefcase",
    "package",
    "globe",
    "shopping-bag"
  ]).optional(),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color like #F5B820.").optional(),
  stageVariant: z.enum([
    "diagonal-charcoal",
    "architectural-light",
    "industrial-slate",
    "split-angle",
    "chevron-graphite",
    "frame-grid"
  ]).optional(),
  imageScale: z.coerce.number().min(0.7).max(1.65).optional(),
  imageOffsetX: z.coerce.number().min(-40).max(40).optional(),
  imageOffsetY: z.coerce.number().min(-45).max(35).optional(),
  overflowAmount: z.coerce.number().min(0).max(50).optional(),
  imageRotation: z.coerce.number().min(-25).max(25).optional(),
  shortLabel: z.string().trim().max(80).optional(),
  showInShowcase: z.boolean().optional()
});
var removeBackgroundSchema = z.object({
  imageUrl: z.string().trim().min(1, "Image URL is required."),
  fuzzPercent: z.coerce.number().min(2).max(28).default(10),
  trim: z.boolean().default(true),
  featherEdges: z.boolean().default(true)
});
var categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(100),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().max(600).default(""),
  image: safeUrlSchema.default(""),
  showcase: categoryShowcaseSchema.optional(),
  parentId: z.string().trim().nullable().optional(),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  active: z.boolean().default(true),
  archived: z.boolean().optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional()
});
var productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(160),
  slug: z.string().trim().max(180).optional(),
  sku: z.string().trim().min(2, "SKU / Article number is required.").max(60),
  categoryId: z.string().trim().min(1, "Category is required."),
  subcategoryId: z.string().trim().nullable().optional(),
  description: z.string().trim().min(10, "Description should be at least 10 characters.").max(5e3),
  shortDescription: z.string().trim().max(300).optional(),
  materials: z.array(z.string().trim().min(1).max(80)).default([]),
  sizes: z.array(z.string().trim().min(1).max(40)).default([]),
  colors: z.array(z.string().trim().min(1).max(40)).default([]),
  industries: z.array(z.string().trim().min(1).max(80)).default([]),
  features: z.array(z.string().trim().min(1).max(100)).default([]),
  specifications: z.array(
    z.object({
      label: z.string().trim().min(1).max(80),
      value: z.string().trim().min(1).max(200)
    })
  ).default([]),
  certifications: z.array(z.string().trim().min(1).max(100)).default([]),
  images: z.array(safeUrlSchema).default([]),
  datasheetUrl: safeUrlSchema.optional(),
  moq: z.string().trim().max(80).optional(),
  priceNote: z.string().trim().max(100).optional(),
  featured: z.boolean().default(false),
  status: z.enum(["published", "draft", "archived"]).default("published"),
  isSampleData: z.boolean().optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional()
});
var heroSlideSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(100).optional(),
  description: z.string().trim().max(400).default(""),
  desktopImage: safeUrlSchema.refine((v) => v.length > 0, "Desktop banner image is required."),
  mobileImage: safeUrlSchema.optional(),
  categorySlug: z.string().trim().max(120).optional(),
  primaryCtaLabel: z.string().trim().min(1).max(50).default("Explore Range"),
  primaryCtaHref: safeUrlSchema.default("/products"),
  secondaryCtaLabel: z.string().trim().max(50).optional(),
  secondaryCtaHref: safeUrlSchema.optional(),
  textAlignment: z.enum(["left", "center"]).default("left"),
  overlayOpacity: z.coerce.number().min(0.1).max(0.9).default(0.6),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  active: z.boolean().default(true),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional()
});
var quoteRequestSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().trim().min(1),
      name: z.string().trim().min(1).max(160),
      sku: z.string().trim().min(1).max(60),
      image: safeUrlSchema.optional(),
      size: z.string().trim().max(40).optional(),
      color: z.string().trim().max(40).optional(),
      quantity: z.coerce.number().int().min(1).max(1e7)
    })
  ).min(1, "Add at least one product to your quotation request."),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  companyName: z.string().trim().min(2, "Company name is required.").max(160),
  email: z.string().trim().email("Valid business email is required."),
  phone: z.string().trim().min(5, "Phone number is required.").max(40),
  country: z.string().trim().min(2, "Country is required.").max(80),
  estimatedOrderQuantity: z.string().trim().min(1, "Estimated order quantity is required.").max(100),
  deliveryDestination: z.string().trim().max(200).optional(),
  additionalRequirements: z.string().trim().max(2e3).optional(),
  attachmentUrl: safeUrlSchema.optional(),
  attachmentName: z.string().trim().max(180).optional(),
  privacyConsent: z.literal(true, {
    message: "Privacy consent is required to submit your request."
  }),
  website: z.string().max(0).optional()
  // honeypot spam check
});
var customInquirySchema = z.object({
  gloveCategory: z.string().trim().min(2).max(120),
  preferredMaterial: z.string().trim().min(2).max(200),
  designRequirements: z.string().trim().min(4).max(2e3),
  color: z.string().trim().min(1).max(100),
  stitching: z.string().trim().max(200).default("Standard double stitching"),
  fittings: z.string().trim().max(200).default("Elasticated / Velcro wrist"),
  leatherFinishing: z.string().trim().max(200).default("Standard drum-dyed finish"),
  sizeRange: z.string().trim().min(1).max(120),
  customBranding: z.string().trim().max(300).default("None specified"),
  packagingRequirements: z.string().trim().max(300).default("Export carton packing"),
  estimatedOrderQuantity: z.string().trim().min(1).max(100),
  specialRequirements: z.string().trim().max(2e3).optional(),
  referenceFileUrl: safeUrlSchema.optional(),
  referenceFileName: z.string().trim().max(180).optional(),
  contactName: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(2).max(160),
  email: z.string().trim().email(),
  phone: z.string().trim().min(5).max(40),
  country: z.string().trim().min(2).max(80),
  website: z.string().max(0).optional()
});
var contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  email: z.string().trim().email("Valid email address is required."),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(160).optional(),
  country: z.string().trim().max(80).optional(),
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4e3),
  website: z.string().max(0).optional()
});
var newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  consent: z.literal(true, {
    message: "Consent is required to subscribe."
  })
});
var exhibitionSchema = z.object({
  title: z.string().trim().min(2).max(160),
  country: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  venue: z.string().trim().min(2).max(160),
  hallBooth: z.string().trim().max(100).optional(),
  startDate: z.string().trim().min(4),
  endDate: z.string().trim().min(4),
  description: z.string().trim().min(5).max(2e3),
  image: safeUrlSchema.default(""),
  gallery: z.array(safeUrlSchema).default([]),
  externalLink: safeUrlSchema.optional(),
  isFeaturedAnnouncement: z.boolean().default(false),
  active: z.boolean().default(true)
});
var certificateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  issuingOrganization: z.string().trim().min(2).max(160),
  scope: z.string().trim().min(2).max(300),
  issueDate: z.string().trim().optional(),
  expiryDate: z.string().trim().optional(),
  thumbnail: safeUrlSchema.default(""),
  pdfUrl: safeUrlSchema.refine((v) => v.length > 0, "PDF document URL is required."),
  verifiedLabel: z.string().trim().max(100).optional(),
  isSampleData: z.boolean().optional(),
  active: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0)
});
var catalogSchema = z.object({
  title: z.string().trim().min(2).max(160),
  edition: z.string().trim().min(1).max(80),
  year: z.coerce.number().int().min(2e3).max(2100),
  description: z.string().trim().max(1e3).default(""),
  coverImage: safeUrlSchema.default(""),
  pdfUrl: safeUrlSchema.refine((v) => v.length > 0, "Catalog PDF URL is required."),
  isCurrent: z.boolean().default(false),
  pageCount: z.coerce.number().int().min(1).max(2e3).optional(),
  active: z.boolean().default(true)
});
var siteSettingsSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200),
  intro: z.string().trim().max(1500),
  address: z.string().trim().max(300),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  email: z.string().trim().email(),
  salesEmail: z.string().trim().email(),
  phone: z.string().trim().max(60),
  whatsapp: z.string().trim().max(40).optional(),
  businessHours: z.string().trim().max(200),
  mapEmbedQuery: z.string().trim().max(250),
  socialLinks: z.object({
    linkedin: safeUrlSchema.optional(),
    facebook: safeUrlSchema.optional(),
    instagram: safeUrlSchema.optional(),
    youtube: safeUrlSchema.optional()
  }),
  sliderSettings: z.object({
    autoplayMs: z.coerce.number().int().min(2500).max(2e4),
    showIndicators: z.boolean(),
    pauseOnHover: z.boolean()
  }),
  homepageSections: z.object({
    showCategories: z.boolean(),
    showFeatured: z.boolean(),
    showCapabilities: z.boolean(),
    showCertifications: z.boolean(),
    showExhibitions: z.boolean()
  }),
  memberships: z.array(
    z.object({
      name: z.string().trim().min(2).max(160),
      description: z.string().trim().max(400)
    })
  ),
  announcement: z.object({
    enabled: z.boolean(),
    text: z.string().trim().max(240),
    href: safeUrlSchema,
    linkLabel: z.string().trim().max(50)
  }),
  seo: z.object({
    defaultTitle: z.string().trim().max(160),
    defaultDescription: z.string().trim().max(320)
  })
});
var statusUpdateSchema = z.object({
  status: z.enum(["New", "Under Review", "Quotation Sent", "Accepted", "Closed"]),
  adminNotes: z.string().trim().max(2e3).optional()
});
var messageStatusSchema = z.object({
  status: z.enum(["New", "Read", "Replied", "Archived"])
});

// server/src/middleware/auth.ts
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
var AUTH_COOKIE_NAME = "zenth_admin_session";
var hasConfiguredJwtSecret = Boolean(
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
);
if (!hasConfiguredJwtSecret && (process.env.VERCEL || process.env.NODE_ENV === "production")) {
  console.warn(
    "[auth] JWT_SECRET is not set (or shorter than 16 chars). Admin sessions will reset on every cold start/restart."
  );
}
var JWT_SECRET = hasConfiguredJwtSecret ? process.env.JWT_SECRET.trim() : crypto.randomBytes(32).toString("hex");
function sanitizeAdmin(user) {
  const { passwordHash: _omitted, ...safe } = user;
  return safe;
}
function hashPassword(password) {
  return bcrypt.hash(password, 12);
}
function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}
function signAuthToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: "12h"
  });
}
function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    partitioned: true,
    maxAge: 12 * 60 * 60 * 1e3,
    path: "/"
  });
}
function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    partitioned: true,
    path: "/"
  });
}
function isSetupRequired() {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) return false;
  const db = getDb();
  return db.adminUsers.length === 0;
}
function requireAuth(req, res, next) {
  let token;
  let viaCookie = false;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (req.cookies?.[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
    viaCookie = true;
  }
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  if (viaCookie && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    const requestedWith = req.headers["x-requested-with"];
    const origin = req.headers.origin;
    const expectedHost = (req.headers["x-forwarded-host"] || req.headers.host || "").toString().split(",")[0].trim();
    let originMatches = false;
    if (typeof origin === "string" && expectedHost) {
      try {
        originMatches = new URL(origin).host === expectedHost;
      } catch {
        originMatches = false;
      }
    }
    if (!originMatches && requestedWith !== "XMLHttpRequest") {
      res.status(403).json({ error: "Cross-site request rejected." });
      return;
    }
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const user = db.adminUsers.find((u) => u.id === decoded.sub && u.active);
    if (!user) {
      clearAuthCookie(res);
      res.status(401).json({ error: "Session is invalid or account is disabled." });
      return;
    }
    req.admin = sanitizeAdmin(user);
    req.authViaCookie = viaCookie;
    next();
  } catch {
    clearAuthCookie(res);
    res.status(401).json({ error: "Session expired. Please sign in again." });
  }
}
function requireRole(allowed) {
  return (req, res, next) => {
    if (!req.admin || !allowed.includes(req.admin.role)) {
      res.status(403).json({ error: "You do not have permission for this action." });
      return;
    }
    next();
  };
}
var authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again later." }
});
var publicFormRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions from this connection. Please wait a few minutes." }
});

// server/src/middleware/upload.ts
import crypto2 from "crypto";
import path4 from "path";
import fs3 from "fs";
import multer from "multer";
var ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
  "text/csv": ".csv",
  "application/vnd.ms-excel": ".csv"
};
if (!fs3.existsSync(UPLOADS_DIR)) {
  fs3.mkdirSync(UPLOADS_DIR, { recursive: true });
}
var storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || ".bin";
    const safeName = `${Date.now()}-${crypto2.randomUUID().slice(0, 8)}${ext}`;
    cb(null, safeName);
  }
});
var uploadSingle = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024
    // 15 MB
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Allowed: JPG, PNG, WebP, GIF, PDF, CSV."));
    }
  }
});
var uploadAttachment = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10 MB for public quote/custom inquiry attachments
  },
  fileFilter: (_req, file, cb) => {
    const allowedPublic = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (allowedPublic.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported attachment format. Upload JPG, PNG, WebP, or PDF."));
    }
  }
});
function resolveSafeUploadPath(filename) {
  if (!filename || typeof filename !== "string") return null;
  const baseName = path4.basename(filename);
  const resolved = path4.resolve(UPLOADS_DIR, baseName);
  if (!resolved.startsWith(UPLOADS_DIR + path4.sep)) return null;
  return resolved;
}

// server/src/services/mailer.ts
import crypto3 from "crypto";
import nodemailer from "nodemailer";
async function sendNotificationEmail(payload) {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM?.trim() || "no-reply@zenthent.com";
  let mode = "logged";
  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
      });
      await transporter.sendMail({
        from,
        to: payload.to,
        subject: payload.subject,
        text: payload.text
      });
      mode = "smtp";
    } catch {
      mode = "logged";
    }
  }
  updateDb((db) => {
    db.outbox.unshift({
      id: crypto3.randomUUID(),
      to: payload.to,
      subject: payload.subject,
      preview: payload.text.slice(0, 220),
      mode,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (db.outbox.length > 200) {
      db.outbox.length = 200;
    }
  });
  return { mode };
}

// server/src/services/supabaseStorage.ts
import { createClient } from "@supabase/supabase-js";
var client = null;
function getSupabaseStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "gloves bucket";
}
function isSupabaseStorageUploadConfigured() {
  return Boolean(
    process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() && getSupabaseStorageBucket()
  );
}
function getAdminClient() {
  if (!isSupabaseStorageUploadConfigured()) return null;
  if (client) return client;
  client = createClient(
    process.env.SUPABASE_URL.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY.trim(),
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
  return client;
}
async function uploadBufferToSupabaseStorage(params) {
  const supabase = getAdminClient();
  if (!supabase) return null;
  const bucket = getSupabaseStorageBucket();
  const { error } = await supabase.storage.from(bucket).upload(params.objectPath, params.buffer, {
    contentType: params.contentType,
    upsert: true
  });
  if (error) {
    throw new Error(`Supabase Storage upload failed: ${error.message}`);
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(params.objectPath);
  return data.publicUrl;
}
function extractOwnSupabaseStoragePath(publicUrl) {
  const baseUrl = process.env.SUPABASE_URL?.trim()?.replace(/\/$/, "");
  if (!baseUrl || !publicUrl || !publicUrl.startsWith(baseUrl + "/")) return null;
  const bucket = getSupabaseStorageBucket();
  const encodedBucket = encodeURIComponent(bucket);
  const marker = `/storage/v1/object/public/${encodedBucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const clean = publicUrl.slice(idx + marker.length).split("?")[0];
  if (!clean) return null;
  const decoded = decodeURIComponent(clean);
  if (decoded.includes("..") || decoded.includes("\0")) return null;
  return decoded;
}
async function downloadOwnSupabaseStorageObject(publicUrl) {
  const supabase = getAdminClient();
  const objectPath = extractOwnSupabaseStoragePath(publicUrl);
  if (!supabase || !objectPath) return null;
  const bucket = getSupabaseStorageBucket();
  const { data, error } = await supabase.storage.from(bucket).download(objectPath);
  if (error || !data) {
    throw new Error(`Supabase Storage download failed: ${error?.message || "Empty object"}`);
  }
  const arrayBuf = await data.arrayBuffer();
  return { buffer: Buffer.from(arrayBuf), objectPath };
}
async function deleteUrlFromSupabaseStorage(publicUrl) {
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

// src/lib/utils.ts
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
function classifyExhibition(exhibition, now = /* @__PURE__ */ new Date()) {
  const end = new Date(exhibition.endDate);
  if (Number.isNaN(end.getTime())) return "upcoming";
  const endOfDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
  return endOfDay.getTime() >= now.getTime() ? "upcoming" : "past";
}
function isSlideScheduleActive(slide, now = /* @__PURE__ */ new Date()) {
  if (!slide.active) return false;
  if (slide.startDate) {
    const start = new Date(slide.startDate);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (slide.endDate) {
    const end = new Date(slide.endDate);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}
function generateReferenceNumber(prefix, sequence, year = (/* @__PURE__ */ new Date()).getFullYear()) {
  return `${prefix}-${year}-${String(Math.max(1, sequence)).padStart(4, "0")}`;
}
function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// server/src/routes/public.ts
var router = Router();
router.post("/upload-attachment", publicFormRateLimiter, uploadAttachment.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file provided." });
    return;
  }
  let url = `/uploads/${req.file.filename}`;
  let bucket;
  let storagePath;
  if (isSupabaseStorageUploadConfigured()) {
    try {
      storagePath = `attachments/${req.file.filename}`;
      bucket = getSupabaseStorageBucket();
      const cloudUrl = await uploadBufferToSupabaseStorage({
        objectPath: storagePath,
        buffer: fs4.readFileSync(req.file.path),
        contentType: req.file.mimetype
      });
      if (cloudUrl) {
        url = cloudUrl;
        if (fs4.existsSync(req.file.path)) {
          fs4.unlinkSync(req.file.path);
        }
      }
    } catch (err) {
      if (fs4.existsSync(req.file.path)) {
        try {
          fs4.unlinkSync(req.file.path);
        } catch {
        }
      }
      res.status(502).json({
        error: err instanceof Error ? err.message : "Failed to upload attachment to storage bucket."
      });
      return;
    }
  }
  updateDb((db) => {
    db.media.unshift({
      id: crypto4.randomUUID(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      url,
      mimeType: req.file.mimetype,
      size: req.file.size,
      altText: `Inquiry attachment: ${req.file.originalname}`,
      bucket,
      storagePath,
      uploadedBy: "Public Inquiry Form",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  res.status(201).json({
    url,
    originalName: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype
  });
});
router.get("/settings", (_req, res) => {
  const db = getDb();
  res.json(db.settings);
});
router.get("/slides", (_req, res) => {
  const db = getDb();
  const now = /* @__PURE__ */ new Date();
  const slides = db.heroSlides.filter((slide) => isSlideScheduleActive(slide, now)).sort((a, b) => a.displayOrder - b.displayOrder);
  res.json({ items: slides, sliderSettings: db.settings.sliderSettings });
});
router.get("/categories", (_req, res) => {
  const db = getDb();
  const publishedProducts = db.products.filter((p) => p.status === "published");
  const activeCategories = db.categories.filter((c) => c.active && !c.archived).sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)).map((cat) => {
    const childIds = db.categories.filter((c) => c.parentId === cat.id && c.active && !c.archived).map((c) => c.id);
    const count = publishedProducts.filter(
      (p) => p.categoryId === cat.id || p.subcategoryId && (p.subcategoryId === cat.id || childIds.includes(p.subcategoryId)) || childIds.includes(p.categoryId)
    ).length;
    return {
      ...cat,
      productCount: count
    };
  });
  res.json({ items: activeCategories });
});
router.get("/categories/:slug", (req, res) => {
  const db = getDb();
  const category = db.categories.find((c) => c.slug === req.params.slug && c.active && !c.archived);
  if (!category) {
    res.status(404).json({ error: "Category not found." });
    return;
  }
  const subcategories = db.categories.filter((c) => c.parentId === category.id && c.active && !c.archived).sort((a, b) => a.displayOrder - b.displayOrder);
  const productCount = db.products.filter(
    (p) => p.status === "published" && (p.categoryId === category.id || p.subcategoryId === category.id)
  ).length;
  res.json({ ...category, productCount, subcategories });
});
router.get("/products/featured", (_req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const published = db.products.filter((p) => p.status === "published");
  const featured = published.filter((p) => p.featured);
  const source = featured.length > 0 ? featured : published.slice(0, 6);
  const items = source.map((p) => ({
    ...p,
    categoryName: catMap.get(p.categoryId)?.name || "",
    categorySlug: catMap.get(p.categoryId)?.slug || ""
  }));
  res.json({ items, isFallback: featured.length === 0 });
});
router.get("/products/facets", (_req, res) => {
  const db = getDb();
  const published = db.products.filter((p) => p.status === "published");
  const collect = (fn) => Array.from(new Set(published.flatMap(fn).map((v) => v.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));
  res.json({
    materials: collect((p) => p.materials),
    sizes: collect((p) => p.sizes),
    industries: collect((p) => p.industries),
    features: collect((p) => p.features),
    certifications: collect((p) => p.certifications)
  });
});
router.get("/products", (req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const categorySlug = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const subcategorySlug = typeof req.query.subcategory === "string" ? req.query.subcategory.trim() : "";
  const material = typeof req.query.material === "string" ? req.query.material.trim().toLowerCase() : "";
  const size = typeof req.query.size === "string" ? req.query.size.trim().toLowerCase() : "";
  const industry = typeof req.query.industry === "string" ? req.query.industry.trim().toLowerCase() : "";
  const feature = typeof req.query.feature === "string" ? req.query.feature.trim().toLowerCase() : "";
  const certification = typeof req.query.certification === "string" ? req.query.certification.trim().toLowerCase() : "";
  const sort = typeof req.query.sort === "string" ? req.query.sort : "featured";
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(String(req.query.limit || "12"), 10) || 12));
  let list = db.products.filter((p) => p.status === "published");
  if (q) {
    list = list.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.materials.some((m) => m.toLowerCase().includes(q)) || p.features.some((f) => f.toLowerCase().includes(q))
    );
  }
  if (categorySlug) {
    const cat = db.categories.find((c) => c.slug === categorySlug);
    if (cat) {
      const childIds = db.categories.filter((c) => c.parentId === cat.id).map((c) => c.id);
      list = list.filter((p) => p.categoryId === cat.id || childIds.includes(p.categoryId) || p.subcategoryId === cat.id);
    } else {
      list = [];
    }
  }
  if (subcategorySlug) {
    const sub = db.categories.find((c) => c.slug === subcategorySlug);
    if (sub) {
      list = list.filter((p) => p.subcategoryId === sub.id || p.categoryId === sub.id);
    } else {
      list = [];
    }
  }
  if (material) list = list.filter((p) => p.materials.some((m) => m.toLowerCase() === material));
  if (size) list = list.filter((p) => p.sizes.some((s) => s.toLowerCase() === size));
  if (industry) list = list.filter((p) => p.industries.some((i) => i.toLowerCase() === industry));
  if (feature) list = list.filter((p) => p.features.some((f) => f.toLowerCase() === feature));
  if (certification) list = list.filter((p) => p.certifications.some((c) => c.toLowerCase() === certification));
  if (sort === "alpha") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "alpha-desc") {
    list.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === "newest") {
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else {
    list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  }
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;
  const paged = list.slice(offset, offset + limit).map((p) => ({
    ...p,
    categoryName: catMap.get(p.categoryId)?.name || "",
    categorySlug: catMap.get(p.categoryId)?.slug || ""
  }));
  res.json({ items: paged, total, page: safePage, limit, totalPages });
});
router.get("/products/:slug", (req, res) => {
  const db = getDb();
  const product = db.products.find((p) => p.slug === req.params.slug && p.status === "published");
  if (!product) {
    res.status(404).json({ error: "Product not found." });
    return;
  }
  const category = db.categories.find((c) => c.id === product.categoryId);
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const related = db.products.filter((p) => p.status === "published" && p.id !== product.id && (p.categoryId === product.categoryId || p.featured)).slice(0, 4).map((p) => ({
    ...p,
    categoryName: catMap.get(p.categoryId)?.name || "",
    categorySlug: catMap.get(p.categoryId)?.slug || ""
  }));
  res.json({
    product: {
      ...product,
      categoryName: category?.name || "",
      categorySlug: category?.slug || ""
    },
    related
  });
});
router.get("/exhibitions", (_req, res) => {
  const db = getDb();
  const now = /* @__PURE__ */ new Date();
  const items = db.exhibitions.filter((e) => e.active).map((e) => ({ ...e, status: classifyExhibition(e, now) })).sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  res.json({ items });
});
router.get("/certificates", (_req, res) => {
  const db = getDb();
  const items = db.certificates.filter((c) => c.active).sort((a, b) => a.displayOrder - b.displayOrder);
  res.json({ items });
});
router.get("/catalogs", (_req, res) => {
  const db = getDb();
  const items = db.catalogs.filter((c) => c.active).sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year);
  res.json({ items });
});
router.post("/custom-inquiries", publicFormRateLimiter, async (req, res) => {
  const parsed = customInquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid custom manufacturing inquiry.", issues: parsed.error.issues });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db2) => {
    db2.counters.customInquiry = (db2.counters.customInquiry || 0) + 1;
    const referenceNumber = generateReferenceNumber("ZE-CM", db2.counters.customInquiry);
    const { website: _honeypot, ...rest } = parsed.data;
    const record = {
      id: crypto4.randomUUID(),
      referenceNumber,
      ...rest,
      status: "New",
      adminNotes: "",
      createdAt: now,
      updatedAt: now
    };
    db2.customInquiries.unshift(record);
    return record;
  });
  const db = getDb();
  const salesTo = process.env.SALES_NOTIFICATION_EMAIL?.trim() || db.settings.salesEmail;
  await Promise.all([
    sendNotificationEmail({
      to: salesTo,
      subject: `New Custom Manufacturing Inquiry ${created.referenceNumber} \u2014 ${created.companyName}`,
      text: `Custom OEM inquiry for ${created.gloveCategory} (${created.preferredMaterial}) submitted by ${created.contactName} (${created.companyName}, ${created.country}). Est. Qty: ${created.estimatedOrderQuantity}.`
    }),
    sendNotificationEmail({
      to: created.email,
      subject: `Custom Manufacturing Request Received \u2014 ${created.referenceNumber}`,
      text: `Thank you ${created.contactName}. Our manufacturing team received your custom glove inquiry (${created.referenceNumber}) for ${created.gloveCategory}.`
    })
  ]);
  res.status(201).json({
    referenceNumber: created.referenceNumber,
    id: created.id,
    createdAt: created.createdAt
  });
});
router.post("/contact", publicFormRateLimiter, async (req, res) => {
  const parsed = contactMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid contact message.", issues: parsed.error.issues });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { website: _honeypot, ...rest } = parsed.data;
  const created = updateDb((db2) => {
    const record = {
      id: crypto4.randomUUID(),
      ...rest,
      status: "New",
      createdAt: now,
      updatedAt: now
    };
    db2.messages.unshift(record);
    return record;
  });
  const db = getDb();
  const salesTo = process.env.SALES_NOTIFICATION_EMAIL?.trim() || db.settings.salesEmail;
  await sendNotificationEmail({
    to: salesTo,
    subject: `Contact Inquiry: ${created.subject}`,
    text: `From ${created.name} <${created.email}> (${created.company || "Individual"}): ${created.message}`
  });
  res.status(201).json({ id: created.id, received: true });
});
router.post("/newsletter", publicFormRateLimiter, (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid subscription request." });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const result = updateDb((db) => {
    const existing = db.subscribers.find((s) => s.email === email);
    if (existing) {
      if (existing.active) {
        return { duplicate: true, subscriber: existing };
      }
      existing.active = true;
      existing.consent = true;
      existing.subscribedAt = (/* @__PURE__ */ new Date()).toISOString();
      delete existing.unsubscribedAt;
      return { duplicate: false, reactivated: true, subscriber: existing };
    }
    const created = {
      id: crypto4.randomUUID(),
      email,
      consent: true,
      active: true,
      subscribedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.subscribers.unshift(created);
    return { duplicate: false, subscriber: created };
  });
  if (result.duplicate) {
    res.status(409).json({ error: "This email address is already subscribed to WGM Safety Supplies updates." });
    return;
  }
  res.status(201).json({ subscribed: true, email });
});
router.post("/newsletter/unsubscribe", publicFormRateLimiter, (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email) {
    res.status(400).json({ error: "Email address is required." });
    return;
  }
  const found = updateDb((db) => {
    const sub = db.subscribers.find((s) => s.email === email);
    if (!sub) return false;
    sub.active = false;
    sub.unsubscribedAt = (/* @__PURE__ */ new Date()).toISOString();
    return true;
  });
  if (!found) {
    res.status(404).json({ error: "Email address not found in our subscriber list." });
    return;
  }
  res.json({ unsubscribed: true });
});
var public_default = router;

// server/src/routes/admin.ts
import crypto6 from "crypto";
import fs6 from "fs";
import { Router as Router2 } from "express";
import { parse } from "csv-parse/sync";

// server/src/services/backgroundRemoval.ts
import crypto5 from "crypto";
import fs5 from "fs";
import path5 from "path";
import { execFile } from "child_process";
import { promisify } from "util";
var execFileAsync = promisify(execFile);
var ASSETS_IMAGES_DIR = path5.resolve(process.cwd(), "src", "assets", "images");
var cachedAvailable = null;
async function isBackgroundRemovalAvailable() {
  if (cachedAvailable !== null) return cachedAvailable;
  try {
    await execFileAsync("convert", ["-version"]);
    await execFileAsync("identify", ["-version"]);
    cachedAvailable = true;
  } catch {
    cachedAvailable = false;
  }
  return cachedAvailable;
}
function resolveAllowedLocalImage(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return null;
  if (imageUrl.startsWith("/uploads/")) {
    const filename = imageUrl.slice("/uploads/".length).split("?")[0];
    const safe = resolveSafeUploadPath(filename);
    return safe && fs5.existsSync(safe) ? safe : null;
  }
  if (imageUrl.startsWith("/src/assets/images/")) {
    const rel = imageUrl.slice("/src/assets/images/".length).split("?")[0];
    if (!rel || rel.includes("..") || rel.includes("\0")) return null;
    const resolved = path5.resolve(ASSETS_IMAGES_DIR, rel);
    if (!resolved.startsWith(ASSETS_IMAGES_DIR + path5.sep)) return null;
    return fs5.existsSync(resolved) ? resolved : null;
  }
  return null;
}
async function removeSolidBackground(options) {
  const available = await isBackgroundRemovalAvailable();
  if (!available) {
    throw new Error(
      "Server-side background removal is not available in this environment. Upload a transparent PNG or WebP directly."
    );
  }
  let inputPath = resolveAllowedLocalImage(options.imageUrl);
  let tempInputPath = null;
  if (!inputPath && extractOwnSupabaseStoragePath(options.imageUrl)) {
    const downloaded = await downloadOwnSupabaseStorageObject(options.imageUrl);
    if (downloaded) {
      const dlExt = path5.extname(downloaded.objectPath).toLowerCase() || ".png";
      tempInputPath = path5.join(UPLOADS_DIR, `tmp-bg-in-${Date.now()}-${crypto5.randomUUID().slice(0, 8)}${dlExt}`);
      fs5.writeFileSync(tempInputPath, downloaded.buffer);
      inputPath = tempInputPath;
    }
  }
  if (!inputPath) {
    throw new Error(
      "Source image must be an uploaded image in your storage bucket or project asset."
    );
  }
  const ext = path5.extname(inputPath).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) {
    if (tempInputPath && fs5.existsSync(tempInputPath)) fs5.unlinkSync(tempInputPath);
    throw new Error("Unsupported image format. Use JPG, PNG, or WebP.");
  }
  const fuzz = Math.min(28, Math.max(2, Math.round(options.fuzzPercent ?? 10)));
  const trim = options.trim !== false;
  const feather = options.featherEdges !== false;
  try {
    const { stdout: dimRaw } = await execFileAsync("identify", ["-format", "%w %h", inputPath]);
    const [rawW, rawH] = dimRaw.trim().split(/\s+/).map((n) => Number.parseInt(n, 10));
    if (!Number.isFinite(rawW) || !Number.isFinite(rawH) || rawW <= 0 || rawH <= 0) {
      throw new Error("Unable to read image dimensions.");
    }
    const maxX = Math.max(0, rawW - 1);
    const maxY = Math.max(0, rawH - 1);
    const halfX = Math.floor(rawW / 2);
    const halfY = Math.floor(rawH / 2);
    const outputFilename = `cutout-${Date.now()}-${crypto5.randomUUID().slice(0, 8)}.png`;
    const outputPath = path5.join(UPLOADS_DIR, outputFilename);
    const args = [
      inputPath,
      "-auto-orient",
      "-alpha",
      "set",
      "-fuzz",
      `${fuzz}%`,
      "-fill",
      "none",
      "-draw",
      "color 0,0 floodfill",
      "-draw",
      `color ${maxX},0 floodfill`,
      "-draw",
      `color 0,${maxY} floodfill`,
      "-draw",
      `color ${maxX},${maxY} floodfill`,
      "-draw",
      `color ${halfX},0 floodfill`,
      "-draw",
      `color ${halfX},${maxY} floodfill`,
      "-draw",
      `color 0,${halfY} floodfill`,
      "-draw",
      `color ${maxX},${halfY} floodfill`
    ];
    if (feather) {
      args.push(
        "-channel",
        "A",
        "-morphology",
        "Erode",
        "Diamond:1",
        "-blur",
        "0x0.5",
        "-level",
        "25%,80%",
        "+channel"
      );
    }
    if (trim) {
      args.push("-trim", "+repage");
    }
    args.push("-strip", "-resize", "900x900>", `PNG32:${outputPath}`);
    await execFileAsync("convert", args);
    const { stdout: outDimRaw } = await execFileAsync("identify", ["-format", "%w %h", outputPath]);
    const [outW, outH] = outDimRaw.trim().split(/\s+/).map((n) => Number.parseInt(n, 10));
    const stats = fs5.statSync(outputPath);
    return {
      filename: outputFilename,
      url: `/uploads/${outputFilename}`,
      originalUrl: options.imageUrl,
      width: Number.isFinite(outW) ? outW : rawW,
      height: Number.isFinite(outH) ? outH : rawH,
      size: stats.size,
      mimeType: "image/png"
    };
  } finally {
    if (tempInputPath && fs5.existsSync(tempInputPath)) {
      try {
        fs5.unlinkSync(tempInputPath);
      } catch {
      }
    }
  }
}

// server/src/routes/admin.ts
var router2 = Router2();
router2.get("/auth/status", (_req, res) => {
  res.json({
    setupRequired: isSetupRequired(),
    envAdminConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim())
  });
});
router2.post("/auth/setup", authRateLimiter, async (req, res) => {
  if (!isSetupRequired()) {
    res.status(403).json({ error: "Initial admin setup has already been completed." });
    return;
  }
  const parsed = setupAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid setup input." });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.password);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db) => {
    if (db.adminUsers.length > 0) return null;
    const user = {
      id: crypto6.randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: "super_admin",
      active: true,
      createdAt: now,
      lastLoginAt: now
    };
    db.adminUsers.push(user);
    return user;
  });
  if (!created) {
    res.status(403).json({ error: "Admin account already exists." });
    return;
  }
  const safeUser = sanitizeAdmin(created);
  const token = signAuthToken(safeUser);
  setAuthCookie(res, token);
  res.status(201).json({ user: safeUser, token });
});
router2.post("/auth/login", authRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Enter email and password." });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "admin@zenthent.com";
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && email === envEmail) {
    const matchesEnv = parsed.data.password.length === envPass.length && crypto6.timingSafeEqual(Buffer.from(parsed.data.password), Buffer.from(envPass));
    if (!matchesEnv) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    const envHash = await hashPassword(envPass);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const user = updateDb((db2) => {
      let existing2 = db2.adminUsers.find((u) => u.email === envEmail);
      if (!existing2) {
        existing2 = {
          id: "env-super-admin",
          name: "Administrator",
          email: envEmail,
          passwordHash: envHash,
          role: "super_admin",
          active: true,
          createdAt: now,
          lastLoginAt: now
        };
        db2.adminUsers.unshift(existing2);
      } else {
        existing2.passwordHash = envHash;
        existing2.lastLoginAt = now;
        existing2.active = true;
      }
      return existing2;
    });
    const safeUser2 = sanitizeAdmin(user);
    const token2 = signAuthToken(safeUser2);
    setAuthCookie(res, token2);
    res.json({ user: safeUser2, token: token2 });
    return;
  }
  const db = getDb();
  const existing = db.adminUsers.find((u) => u.email === email);
  if (!existing || !existing.active) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }
  const ok = await verifyPassword(parsed.data.password, existing.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }
  updateDb((mutableDb) => {
    const target = mutableDb.adminUsers.find((u) => u.id === existing.id);
    if (target) target.lastLoginAt = (/* @__PURE__ */ new Date()).toISOString();
  });
  const safeUser = sanitizeAdmin({ ...existing, lastLoginAt: (/* @__PURE__ */ new Date()).toISOString() });
  const token = signAuthToken(safeUser);
  setAuthCookie(res, token);
  res.json({ user: safeUser, token });
});
router2.post("/auth/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ loggedOut: true });
});
router2.use(requireAuth);
router2.get("/auth/me", (req, res) => {
  res.json({ user: req.admin });
});
router2.get("/dashboard", (_req, res) => {
  const db = getDb();
  const recentActivity = [
    ...db.customInquiries.slice(0, 3).map((c) => ({
      id: c.id,
      type: "custom",
      title: `Custom Inquiry ${c.referenceNumber}`,
      detail: `${c.companyName} \xB7 ${c.gloveCategory} \xB7 ${c.status}`,
      timestamp: c.createdAt
    })),
    ...db.messages.slice(0, 3).map((m) => ({
      id: m.id,
      type: "message",
      title: `Message: ${m.subject}`,
      detail: `${m.name} \xB7 ${m.status}`,
      timestamp: m.createdAt
    })),
    ...db.products.slice(0, 2).map((p) => ({
      id: p.id,
      type: "product",
      title: `Product ${p.sku}`,
      detail: `${p.name} \xB7 ${p.status}`,
      timestamp: p.updatedAt
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 8);
  res.json({
    totalProducts: db.products.length,
    publishedProducts: db.products.filter((p) => p.status === "published").length,
    activeCategories: db.categories.filter((c) => c.active && !c.archived).length,
    featuredProducts: db.products.filter((p) => p.featured && p.status === "published").length,
    pendingCustomInquiries: db.customInquiries.filter((c) => c.status === "New" || c.status === "Under Review").length,
    unreadMessages: db.messages.filter((m) => m.status === "New").length,
    newsletterSubscribers: db.subscribers.filter((s) => s.active).length,
    totalSlides: db.heroSlides.length,
    activeExhibitions: db.exhibitions.filter((e) => e.active).length,
    certificates: db.certificates.length,
    catalogs: db.catalogs.length,
    recentActivity
  });
});
router2.post("/upload", uploadSingle.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "Select a valid file to upload." });
    return;
  }
  let url = `/uploads/${req.file.filename}`;
  let bucket;
  let storagePath;
  if (isSupabaseStorageUploadConfigured()) {
    try {
      const folder = req.file.mimetype.startsWith("image/") ? "images" : "documents";
      storagePath = `${folder}/${req.file.filename}`;
      bucket = getSupabaseStorageBucket();
      const buffer = fs6.readFileSync(req.file.path);
      const cloudUrl = await uploadBufferToSupabaseStorage({
        objectPath: storagePath,
        buffer,
        contentType: req.file.mimetype
      });
      if (cloudUrl) {
        url = cloudUrl;
        if (fs6.existsSync(req.file.path)) {
          fs6.unlinkSync(req.file.path);
        }
      }
    } catch (err) {
      if (fs6.existsSync(req.file.path)) {
        try {
          fs6.unlinkSync(req.file.path);
        } catch {
        }
      }
      res.status(502).json({
        error: err instanceof Error ? err.message : "Failed to upload file to Supabase Storage bucket."
      });
      return;
    }
  }
  const altText = typeof req.body?.altText === "string" ? req.body.altText.trim() : req.file.originalname;
  const item = updateDb((db) => {
    const mediaItem = {
      id: crypto6.randomUUID(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      url,
      mimeType: req.file.mimetype,
      size: req.file.size,
      altText,
      bucket,
      storagePath,
      uploadedBy: req.admin?.name || "Admin",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.media.unshift(mediaItem);
    return mediaItem;
  });
  res.status(201).json(item);
});
router2.get("/media", (_req, res) => {
  res.json({ items: getDb().media });
});
router2.get("/bg-removal-status", async (_req, res) => {
  const available = await isBackgroundRemovalAvailable();
  res.json({
    available,
    engine: available ? "ImageMagick floodfill" : "none"
  });
});
router2.post("/remove-background", async (req, res) => {
  const parsed = removeBackgroundSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid background removal request." });
    return;
  }
  try {
    const available = await isBackgroundRemovalAvailable();
    if (!available) {
      res.status(501).json({
        error: "Server-side background removal is not available. Upload a transparent PNG or WebP image instead."
      });
      return;
    }
    const result = await removeSolidBackground(parsed.data);
    let finalUrl = result.url;
    let bucket;
    let storagePath;
    const localFile = resolveSafeUploadPath(result.filename);
    if (isSupabaseStorageUploadConfigured() && localFile && fs6.existsSync(localFile)) {
      try {
        storagePath = `cutouts/${result.filename}`;
        bucket = getSupabaseStorageBucket();
        const cloudUrl = await uploadBufferToSupabaseStorage({
          objectPath: storagePath,
          buffer: fs6.readFileSync(localFile),
          contentType: result.mimeType
        });
        if (cloudUrl) {
          finalUrl = cloudUrl;
          fs6.unlinkSync(localFile);
        }
      } catch (err) {
        try {
          fs6.unlinkSync(localFile);
        } catch {
        }
        res.status(502).json({
          error: err instanceof Error ? err.message : "Failed to upload cutout PNG to Supabase Storage."
        });
        return;
      }
    }
    updateDb((db) => {
      db.media.unshift({
        id: crypto6.randomUUID(),
        filename: result.filename,
        originalName: `cutout-${result.filename}`,
        url: finalUrl,
        mimeType: result.mimeType,
        size: result.size,
        altText: "Processed transparent product cutout",
        bucket,
        storagePath,
        uploadedBy: req.admin?.name || "Admin",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    });
    res.status(201).json({ ...result, url: finalUrl });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : "Unable to process background removal."
    });
  }
});
router2.delete("/media/:id", requireRole(["super_admin", "admin"]), async (req, res) => {
  const removed = updateDb((db) => {
    const idx = db.media.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return null;
    const [item] = db.media.splice(idx, 1);
    return item;
  });
  if (!removed) {
    res.status(404).json({ error: "Media item not found." });
    return;
  }
  if (removed.url.startsWith("/uploads/")) {
    const safePath = resolveSafeUploadPath(removed.filename);
    if (safePath && fs6.existsSync(safePath)) {
      try {
        fs6.unlinkSync(safePath);
      } catch {
      }
    }
  } else if (isSupabaseStorageUploadConfigured()) {
    try {
      await deleteUrlFromSupabaseStorage(removed.url);
    } catch (err) {
      console.error("[supabase-storage] delete failed:", err instanceof Error ? err.message : err);
    }
  }
  res.json({ deleted: true });
});
router2.get("/categories", (_req, res) => {
  const db = getDb();
  const items = [...db.categories].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)).map((cat) => ({
    ...cat,
    productCount: db.products.filter((p) => p.categoryId === cat.id || p.subcategoryId === cat.id).length
  }));
  res.json({ items });
});
router2.post("/categories", (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category data." });
    return;
  }
  const slug = slugify(parsed.data.slug || parsed.data.name);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const result = updateDb((db) => {
    if (db.categories.some((c) => c.slug === slug)) {
      return { error: "A category with this slug already exists." };
    }
    const created = {
      id: `cat-${crypto6.randomUUID().slice(0, 8)}`,
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      image: parsed.data.image,
      showcase: parsed.data.showcase,
      parentId: parsed.data.parentId || null,
      displayOrder: parsed.data.displayOrder,
      active: parsed.data.active,
      archived: false,
      seoTitle: parsed.data.seoTitle,
      seoDescription: parsed.data.seoDescription,
      createdAt: now,
      updatedAt: now
    };
    db.categories.push(created);
    return { item: created };
  });
  if ("error" in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.item);
});
router2.put("/categories/:id", (req, res) => {
  const parsed = categorySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category update." });
    return;
  }
  const result = updateDb((db) => {
    const cat = db.categories.find((c) => c.id === req.params.id);
    if (!cat) return { status: 404, error: "Category not found." };
    const nextSlug = parsed.data.slug ? slugify(parsed.data.slug) : parsed.data.name ? slugify(parsed.data.name) : cat.slug;
    if (nextSlug !== cat.slug && db.categories.some((c) => c.slug === nextSlug && c.id !== cat.id)) {
      return { status: 409, error: "Another category already uses this slug." };
    }
    Object.assign(cat, parsed.data, {
      slug: nextSlug,
      showcase: parsed.data.showcase ? { ...cat.showcase || {}, ...parsed.data.showcase } : cat.showcase,
      parentId: parsed.data.parentId === void 0 ? cat.parentId : parsed.data.parentId || null,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return { status: 200, item: cat };
  });
  if ("error" in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json(result.item);
});
router2.delete("/categories/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const result = updateDb((db) => {
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return { status: 404, error: "Category not found." };
    const hasProducts = db.products.some((p) => p.categoryId === req.params.id || p.subcategoryId === req.params.id);
    if (hasProducts) {
      return { status: 409, error: "Cannot delete a category that contains products. Reassign or archive products first." };
    }
    const hasChildren = db.categories.some((c) => c.parentId === req.params.id);
    if (hasChildren) {
      return { status: 409, error: "Cannot delete a parent category that has subcategories." };
    }
    db.categories.splice(idx, 1);
    return { status: 200, deleted: true };
  });
  if ("error" in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/products", (req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "";
  const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId.trim() : "";
  let items = [...db.products];
  if (q) {
    items = items.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
  }
  if (status) items = items.filter((p) => p.status === status);
  if (categoryId) items = items.filter((p) => p.categoryId === categoryId);
  items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  res.json({
    items: items.map((p) => ({
      ...p,
      categoryName: catMap.get(p.categoryId)?.name || "Unassigned"
    }))
  });
});
router2.post("/products", (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid product data.", issues: parsed.error.issues });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const slug = slugify(parsed.data.slug || `${parsed.data.name}-${parsed.data.sku}`);
  const result = updateDb((db) => {
    if (db.products.some((p) => p.sku.toLowerCase() === parsed.data.sku.toLowerCase())) {
      return { error: `Duplicate SKU "${parsed.data.sku}". Every product requires a unique article number.` };
    }
    if (!db.categories.some((c) => c.id === parsed.data.categoryId)) {
      return { error: "Selected category does not exist." };
    }
    const created = {
      id: `prod-${crypto6.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      slug: db.products.some((p) => p.slug === slug) ? `${slug}-${crypto6.randomUUID().slice(0, 4)}` : slug,
      subcategoryId: parsed.data.subcategoryId || null,
      createdAt: now,
      updatedAt: now
    };
    db.products.unshift(created);
    return { item: created };
  });
  if ("error" in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.item);
});
router2.put("/products/:id", (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid product update." });
    return;
  }
  const result = updateDb((db) => {
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) return { status: 404, error: "Product not found." };
    if (parsed.data.sku && parsed.data.sku.toLowerCase() !== product.sku.toLowerCase()) {
      if (db.products.some((p) => p.sku.toLowerCase() === parsed.data.sku.toLowerCase())) {
        return { status: 409, error: `SKU "${parsed.data.sku}" is already assigned to another product.` };
      }
    }
    const nextSlug = parsed.data.slug ? slugify(parsed.data.slug) : product.slug;
    Object.assign(product, parsed.data, {
      slug: nextSlug,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return { status: 200, item: product };
  });
  if ("error" in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json(result.item);
});
router2.post("/products/:id/duplicate", (req, res) => {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db) => {
    const source = db.products.find((p) => p.id === req.params.id);
    if (!source) return null;
    const suffix = crypto6.randomUUID().slice(0, 4).toUpperCase();
    const copy = {
      ...source,
      id: `prod-${crypto6.randomUUID().slice(0, 8)}`,
      name: `${source.name} (Copy)`,
      sku: `${source.sku}-${suffix}`,
      slug: `${source.slug}-copy-${suffix.toLowerCase()}`,
      status: "draft",
      featured: false,
      createdAt: now,
      updatedAt: now
    };
    db.products.unshift(copy);
    return copy;
  });
  if (!created) {
    res.status(404).json({ error: "Product not found." });
    return;
  }
  res.status(201).json(created);
});
router2.delete("/products/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: "Product not found." });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/products/export-csv", (_req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c.name]));
  const headers = ["sku", "name", "category", "status", "featured", "materials", "sizes", "colors", "features", "moq", "description"];
  const rows = [
    headers.join(","),
    ...db.products.map(
      (p) => [
        p.sku,
        p.name,
        catMap.get(p.categoryId) || "",
        p.status,
        p.featured ? "true" : "false",
        p.materials.join("; "),
        p.sizes.join("; "),
        p.colors.join("; "),
        p.features.join("; "),
        p.moq || "",
        p.description
      ].map(escapeCsvCell).join(",")
    )
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="zenth-products-export.csv"');
  res.send(rows.join("\n"));
});
router2.post("/products/import-csv", uploadSingle.single("file"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "Upload a CSV file." });
    return;
  }
  try {
    const content = fs6.readFileSync(req.file.path, "utf8");
    fs6.unlinkSync(req.file.path);
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });
    const splitList = (val) => val ? val.split(";").map((s) => s.trim()).filter(Boolean) : [];
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const summary = updateDb((db) => {
      const existingSkus = new Set(db.products.map((p) => p.sku.toLowerCase()));
      const errors = [];
      let imported = 0;
      records.forEach((row, idx) => {
        const lineNo = idx + 2;
        const sku = (row.sku || "").trim();
        const name = (row.name || "").trim();
        const catName = (row.category || "").trim().toLowerCase();
        if (!sku || !name) {
          errors.push(`Row ${lineNo}: missing required sku or name.`);
          return;
        }
        if (existingSkus.has(sku.toLowerCase())) {
          errors.push(`Row ${lineNo}: duplicate SKU "${sku}" skipped.`);
          return;
        }
        const cat = db.categories.find((c) => c.name.toLowerCase() === catName || c.slug === catName || c.id === row.category) || db.categories[0];
        if (!cat) {
          errors.push(`Row ${lineNo}: no valid category available.`);
          return;
        }
        existingSkus.add(sku.toLowerCase());
        db.products.unshift({
          id: `prod-${crypto6.randomUUID().slice(0, 8)}`,
          name,
          slug: slugify(`${name}-${sku}`),
          sku,
          categoryId: cat.id,
          subcategoryId: null,
          description: (row.description || `${name} imported via CSV. Verify specifications before publishing.`).trim(),
          shortDescription: (row.shortDescription || "").trim(),
          materials: splitList(row.materials),
          sizes: splitList(row.sizes),
          colors: splitList(row.colors),
          industries: splitList(row.industries),
          features: splitList(row.features),
          specifications: [],
          certifications: [],
          images: [],
          moq: row.moq || "",
          featured: row.featured === "true",
          status: row.status === "published" ? "published" : "draft",
          createdAt: now,
          updatedAt: now
        });
        imported += 1;
      });
      return { imported, skipped: errors.length, errors };
    });
    res.json(summary);
  } catch (err) {
    if (req.file && fs6.existsSync(req.file.path)) {
      fs6.unlinkSync(req.file.path);
    }
    res.status(400).json({ error: err instanceof Error ? err.message : "Unable to parse CSV file." });
  }
});
router2.get("/slides", (_req, res) => {
  const db = getDb();
  const items = [...db.heroSlides].sort((a, b) => a.displayOrder - b.displayOrder);
  res.json({ items, sliderSettings: db.settings.sliderSettings });
});
router2.post("/slides", (req, res) => {
  const parsed = heroSlideSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid slide data." });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db) => {
    const slide = {
      id: `slide-${crypto6.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      createdAt: now,
      updatedAt: now
    };
    db.heroSlides.push(slide);
    return slide;
  });
  res.status(201).json(created);
});
router2.put("/slides/reorder", (req, res) => {
  const order = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : null;
  if (!order) {
    res.status(400).json({ error: "orderedIds array is required." });
    return;
  }
  updateDb((db) => {
    order.forEach((id, index) => {
      const slide = db.heroSlides.find((s) => s.id === id);
      if (slide) {
        slide.displayOrder = index + 1;
        slide.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      }
    });
    db.heroSlides.sort((a, b) => a.displayOrder - b.displayOrder);
  });
  res.json({ reordered: true });
});
router2.put("/slides/:id", (req, res) => {
  const parsed = heroSlideSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid slide update." });
    return;
  }
  const updated = updateDb((db) => {
    const slide = db.heroSlides.find((s) => s.id === req.params.id);
    if (!slide) return null;
    Object.assign(slide, parsed.data, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    return slide;
  });
  if (!updated) {
    res.status(404).json({ error: "Slide not found." });
    return;
  }
  res.json(updated);
});
router2.delete("/slides/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.heroSlides.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return false;
    db.heroSlides.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: "Slide not found." });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/custom-inquiries", (_req, res) => {
  res.json({ items: getDb().customInquiries });
});
router2.put("/custom-inquiries/:id", (req, res) => {
  const parsed = statusUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status update." });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.customInquiries.find((c) => c.id === req.params.id);
    if (!item) return null;
    item.status = parsed.data.status;
    if (parsed.data.adminNotes !== void 0) item.adminNotes = parsed.data.adminNotes;
    item.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: "Custom manufacturing inquiry not found." });
    return;
  }
  res.json(updated);
});
router2.get("/messages", (_req, res) => {
  res.json({ items: getDb().messages });
});
router2.put("/messages/:id", (req, res) => {
  const parsed = messageStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid message status." });
    return;
  }
  const updated = updateDb((db) => {
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (!msg) return null;
    msg.status = parsed.data.status;
    msg.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    return msg;
  });
  if (!updated) {
    res.status(404).json({ error: "Message not found." });
    return;
  }
  res.json(updated);
});
router2.get("/exhibitions", (_req, res) => {
  res.json({ items: getDb().exhibitions });
});
router2.post("/exhibitions", (req, res) => {
  const parsed = exhibitionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid exhibition data." });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db) => {
    const item = { id: `ex-${crypto6.randomUUID().slice(0, 8)}`, ...parsed.data, createdAt: now, updatedAt: now };
    db.exhibitions.unshift(item);
    return item;
  });
  res.status(201).json(created);
});
router2.put("/exhibitions/:id", (req, res) => {
  const parsed = exhibitionSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid exhibition update." });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.exhibitions.find((e) => e.id === req.params.id);
    if (!item) return null;
    Object.assign(item, parsed.data, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: "Exhibition not found." });
    return;
  }
  res.json(updated);
});
router2.delete("/exhibitions/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.exhibitions.findIndex((e) => e.id === req.params.id);
    if (idx === -1) return false;
    db.exhibitions.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: "Exhibition not found." });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/certificates", (_req, res) => {
  res.json({ items: [...getDb().certificates].sort((a, b) => a.displayOrder - b.displayOrder) });
});
router2.post("/certificates", (req, res) => {
  const parsed = certificateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid certificate data." });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db) => {
    const item = { id: `cert-${crypto6.randomUUID().slice(0, 8)}`, ...parsed.data, createdAt: now, updatedAt: now };
    db.certificates.push(item);
    return item;
  });
  res.status(201).json(created);
});
router2.put("/certificates/:id", (req, res) => {
  const parsed = certificateSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid certificate update." });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.certificates.find((c) => c.id === req.params.id);
    if (!item) return null;
    Object.assign(item, parsed.data, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: "Certificate not found." });
    return;
  }
  res.json(updated);
});
router2.delete("/certificates/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.certificates.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return false;
    db.certificates.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: "Certificate not found." });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/catalogs", (_req, res) => {
  res.json({ items: [...getDb().catalogs].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year) });
});
router2.post("/catalogs", (req, res) => {
  const parsed = catalogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid catalog data." });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const created = updateDb((db) => {
    if (parsed.data.isCurrent) {
      db.catalogs.forEach((c) => {
        c.isCurrent = false;
      });
    }
    const item = { id: `catlog-${crypto6.randomUUID().slice(0, 8)}`, ...parsed.data, createdAt: now, updatedAt: now };
    db.catalogs.unshift(item);
    return item;
  });
  res.status(201).json(created);
});
router2.put("/catalogs/:id", (req, res) => {
  const parsed = catalogSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid catalog update." });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.catalogs.find((c) => c.id === req.params.id);
    if (!item) return null;
    if (parsed.data.isCurrent) {
      db.catalogs.forEach((c) => {
        c.isCurrent = c.id === item.id;
      });
    }
    Object.assign(item, parsed.data, { updatedAt: (/* @__PURE__ */ new Date()).toISOString() });
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: "Catalog not found." });
    return;
  }
  res.json(updated);
});
router2.delete("/catalogs/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.catalogs.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return false;
    db.catalogs.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: "Catalog not found." });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/newsletter", (_req, res) => {
  res.json({ items: getDb().subscribers });
});
router2.delete("/newsletter/:id", requireRole(["super_admin", "admin"]), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.subscribers.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return false;
    db.subscribers.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: "Subscriber not found." });
    return;
  }
  res.json({ deleted: true });
});
router2.get("/settings", (_req, res) => {
  res.json(getDb().settings);
});
router2.put("/settings", requireRole(["super_admin", "admin"]), (req, res) => {
  const parsed = siteSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid settings update." });
    return;
  }
  const updated = updateDb((db) => {
    db.settings = {
      ...db.settings,
      ...parsed.data,
      id: "site-settings",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    return db.settings;
  });
  res.json(updated);
});
router2.get("/outbox", (_req, res) => {
  res.json({ items: getDb().outbox });
});
router2.get("/users", requireRole(["super_admin", "admin"]), (_req, res) => {
  res.json({ items: getDb().adminUsers.map(sanitizeAdmin) });
});
router2.post("/users", requireRole(["super_admin"]), async (req, res) => {
  const parsed = createAdminUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid user data." });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.password);
  const email = parsed.data.email.toLowerCase();
  const result = updateDb((db) => {
    if (db.adminUsers.some((u) => u.email === email)) {
      return { error: "An admin user with this email already exists." };
    }
    const created = {
      id: crypto6.randomUUID(),
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      active: parsed.data.active,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    db.adminUsers.push(created);
    return { item: sanitizeAdmin(created) };
  });
  if ("error" in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.item);
});
router2.put("/users/:id", requireRole(["super_admin"]), async (req, res) => {
  const parsed = updateAdminUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid user update." });
    return;
  }
  const nextHash = parsed.data.password ? await hashPassword(parsed.data.password) : void 0;
  const updated = updateDb((db) => {
    const user = db.adminUsers.find((u) => u.id === req.params.id);
    if (!user) return null;
    if (parsed.data.name !== void 0) user.name = parsed.data.name;
    if (parsed.data.role !== void 0) user.role = parsed.data.role;
    if (parsed.data.active !== void 0) user.active = parsed.data.active;
    if (nextHash) user.passwordHash = nextHash;
    return sanitizeAdmin(user);
  });
  if (!updated) {
    res.status(404).json({ error: "User not found." });
    return;
  }
  res.json(updated);
});
var admin_default = router2;

// server/src/app.ts
async function createApp() {
  const isProduction = process.env.NODE_ENV === "production";
  await initDatabase(createSeedDatabase);
  if (!isServerlessRuntime2) {
    ensureSeededPdfs();
  }
  const app = express();
  app.set("trust proxy", 1);
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
      frameguard: false
    })
  );
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (allowedOrigins.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));
  app.get("/uploads/:filename", (req, res) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath || !fs7.existsSync(safePath)) {
      res.status(404).json({ error: "File not found." });
      return;
    }
    const download = req.query.download === "1";
    if (download) {
      res.download(safePath, path6.basename(safePath));
    } else {
      res.sendFile(safePath);
    }
  });
  app.get("/robots.txt", (req, res) => {
    const baseUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get("host")}`;
    res.type("text/plain").send(`User-agent: *
Allow: /
Disallow: /admin
Sitemap: ${baseUrl}/sitemap.xml
`);
  });
  app.get("/sitemap.xml", (req, res) => {
    const db = getDb();
    const baseUrl = (process.env.APP_URL?.trim() || `${req.protocol}://${req.get("host")}`).replace(
      /\/$/,
      ""
    );
    const staticPaths = [
      "/",
      "/products",
      "/custom-manufacturing",
      "/about",
      "/exhibitions",
      "/certificates",
      "/catalog",
      "/contact",
      "/privacy",
      "/terms"
    ];
    const productPaths = db.products.filter((p) => p.status === "published").map((p) => `/products/${p.slug}`);
    const categoryPaths = db.categories.filter((c) => c.active && !c.archived).map((c) => `/products?category=${c.slug}`);
    const urls = [...staticPaths, ...categoryPaths, ...productPaths].map(
      (p) => `<url><loc>${baseUrl}${p.replace(/&/g, "&amp;")}</loc><changefreq>weekly</changefreq></url>`
    ).join("");
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
    );
  });
  app.get("/api/health", async (_req, res) => {
    await ensureFreshDb(false);
    res.json({
      ok: true,
      uploadsReady: fs7.existsSync(UPLOADS_DIR),
      dbMode: getDbMode(),
      storageConnected: isSupabaseStorageUploadConfigured()
    });
  });
  app.use("/api", async (req, res, next) => {
    if (isServerlessRuntime2 && req.path !== "/health") {
      const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);
      const isSettingsOrAdmin = req.path === "/settings" || req.path.startsWith("/admin");
      await ensureFreshDb(isMutation || isSettingsOrAdmin);
    }
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      next();
      return;
    }
    const origEnd = res.end.bind(res);
    let flushing = false;
    res.end = ((...args) => {
      if (flushing) return res;
      flushing = true;
      flushDbSync().catch(() => void 0).finally(() => {
        res.end = origEnd;
        origEnd(...args);
      });
      return res;
    });
    next();
  });
  app.use("/api", public_default);
  app.use("/api/admin", admin_default);
  app.use("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  if (isServerlessRuntime2) {
    app.use(attachErrorHandler(isProduction));
  }
  return app;
}
function attachErrorHandler(isProduction) {
  return (err, _req, res, _next) => {
    const message = err.message || "Internal server error.";
    const status = message.includes("Unsupported") || message.includes("File too large") ? 400 : 500;
    res.status(status).json({ error: isProduction && status === 500 ? "Internal server error." : message });
  };
}

// server/src/vercel.ts
var appPromise = null;
function getApp() {
  if (!appPromise) {
    appPromise = createApp().catch((err) => {
      appPromise = null;
      throw err;
    });
  }
  return appPromise;
}
async function handler(req, res) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    console.error("[api] Fatal invocation error:", err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Server initialization failed." }));
    }
  }
}
export {
  handler as default
};
