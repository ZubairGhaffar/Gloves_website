import fs from 'fs';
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
  QuoteRequest,
  SiteSettings,
} from '../../../src/lib/types';
import { DEFAULT_SHOWCASE_BY_SLUG } from '../../../src/lib/categoryShowcase';

export interface StoredAdminUser extends AdminUser {
  passwordHash: string;
}

export interface DatabaseSchema {
  adminUsers: StoredAdminUser[];
  categories: Category[];
  products: Product[];
  heroSlides: HeroSlide[];
  quotes: QuoteRequest[];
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

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'database.json');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

let cachedDb: DatabaseSchema | null = null;

export function getDb(initialFactory?: () => DatabaseSchema): DatabaseSchema {
  ensureDirectories();
  if (cachedDb) return cachedDb;

  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.categories)) {
        // Idempotent enrichment: attach default layered showcase config only where missing.
        let mutated = false;
        parsed.categories.forEach((cat) => {
          if (!cat.showcase && DEFAULT_SHOWCASE_BY_SLUG[cat.slug]) {
            cat.showcase = { ...DEFAULT_SHOWCASE_BY_SLUG[cat.slug] };
            mutated = true;
          }
        });
        cachedDb = parsed;
        if (mutated) persistDb(cachedDb);
        return cachedDb;
      }
    } catch {
      // Corrupt or incomplete file falls through to re-seed cleanly
    }
  }

  if (!initialFactory) {
    throw new Error('Database not initialized and no seed factory provided.');
  }

  cachedDb = initialFactory();
  persistDb(cachedDb);
  return cachedDb;
}

export function persistDb(db?: DatabaseSchema): void {
  ensureDirectories();
  const target = db ?? cachedDb;
  if (!target) return;
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(target, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function updateDb<T>(mutator: (db: DatabaseSchema) => T): T {
  const db = getDb();
  const result = mutator(db);
  persistDb(db);
  return result;
}
