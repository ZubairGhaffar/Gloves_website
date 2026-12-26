import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import {
  ensureFreshDb,
  flushDbSync,
  getDb,
  getDbMode,
  initDatabase,
  isServerlessRuntime,
  UPLOADS_DIR,
} from './config/database';
import { createSeedDatabase, ensureSeededPdfs } from './seed';
import publicRoutes from './routes/public';
import adminRoutes from './routes/admin';
import { resolveSafeUploadPath } from './middleware/upload';
import { isSupabaseStorageUploadConfigured } from './services/supabaseStorage';

export async function createApp(): Promise<express.Express> {
  const isProduction = process.env.NODE_ENV === 'production';

  // Initialize Supabase PostgreSQL (or local JSON fallback).
  // Skip writing sample PDFs to disk in serverless environments (use Supabase Storage instead).
  await initDatabase(createSeedDatabase);
  if (!isServerlessRuntime) {
    ensureSeededPdfs();
  }

  const app = express();
  app.set('trust proxy', 1);

  // Security headers tuned so iframe preview environments continue to work smoothly
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: false,
    })
  );

  // Restricted CORS allowlist for production; same-origin works automatically
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (allowedOrigins.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Safe file serving for local/temp uploaded images, datasheets, certificates, and catalogs
  app.get('/uploads/:filename', (req, res) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const download = req.query.download === '1';
    if (download) {
      res.download(safePath, path.basename(safePath));
    } else {
      res.sendFile(safePath);
    }
  });

  // Dynamic robots.txt and XML sitemap
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`;
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = getDb();
    const baseUrl = (process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`).replace(
      /\/$/,
      ''
    );
    const staticPaths = [
      '/',
      '/products',
      '/custom-manufacturing',
      '/about',
      '/exhibitions',
      '/certificates',
      '/catalog',
      '/contact',
      '/privacy',
      '/terms',
    ];
    const productPaths = db.products
      .filter((p) => p.status === 'published')
      .map((p) => `/products/${p.slug}`);
    const categoryPaths = db.categories
      .filter((c) => c.active && !c.archived)
      .map((c) => `/products?category=${c.slug}`);
    const urls = [...staticPaths, ...categoryPaths, ...productPaths]
      .map(
        (p) =>
          `<url><loc>${baseUrl}${p.replace(/&/g, '&amp;')}</loc><changefreq>weekly</changefreq></url>`
      )
      .join('');
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
      );
  });

  // Health endpoint (no credentials or hostnames exposed)
  app.get('/api/health', async (_req, res) => {
    await ensureFreshDb(false);
    res.json({
      ok: true,
      uploadsReady: fs.existsSync(UPLOADS_DIR),
      dbMode: getDbMode(),
      storageConnected: isSupabaseStorageUploadConfigured(),
    });
  });

  // On serverless runtimes, refresh cached DB snapshot across containers and await writes before response ends.
  app.use('/api', async (req, res, next) => {
    if (isServerlessRuntime && req.path !== '/health') {
      const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
      const isSettingsOrAdmin = req.path === '/settings' || req.path.startsWith('/admin');
      await ensureFreshDb(isMutation || isSettingsOrAdmin);
    }
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      next();
      return;
    }
    const origEnd = res.end.bind(res);
    let flushing = false;
    res.end = ((...args: Parameters<typeof origEnd>) => {
      if (flushing) return res;
      flushing = true;
      flushDbSync()
        .catch(() => undefined)
        .finally(() => {
          res.end = origEnd;
          origEnd(...args);
        });
      return res;
    }) as typeof res.end;
    next();
  });

  // Mount REST APIs
  app.use('/api', publicRoutes);
  app.use('/api/admin', adminRoutes);

  // Unknown API route 404
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler (for serverless API routes; server.ts also attaches SPA handling first)
  if (isServerlessRuntime) {
    app.use(attachErrorHandler(isProduction));
  }

  return app;
}

export function attachErrorHandler(isProduction: boolean): express.ErrorRequestHandler {
  return (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err.message || 'Internal server error.';
    const status = message.includes('Unsupported') || message.includes('File too large') ? 400 : 500;
    res.status(status).json({ error: isProduction && status === 500 ? 'Internal server error.' : message });
  };
}
