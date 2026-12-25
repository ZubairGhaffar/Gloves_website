import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { createServer as createViteServer } from 'vite';
import { getDb, getDbMode, initDatabase, UPLOADS_DIR } from './server/src/config/database';
import { createSeedDatabase, ensureSeededPdfs } from './server/src/seed';
import publicRoutes from './server/src/routes/public';
import adminRoutes from './server/src/routes/admin';
import { resolveSafeUploadPath } from './server/src/middleware/upload';
import { isSupabaseStorageUploadConfigured } from './server/src/services/supabaseStorage';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function bootstrap() {
  // Initialize Supabase PostgreSQL (or local JSON fallback) and guarantee sample PDFs exist
  await initDatabase(createSeedDatabase);
  ensureSeededPdfs();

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

  // Safe file serving for uploaded images, datasheets, certificates, and catalogs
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
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = getDb();
    const baseUrl = (process.env.APP_URL?.trim() || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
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
    const productPaths = db.products.filter((p) => p.status === 'published').map((p) => `/products/${p.slug}`);
    const categoryPaths = db.categories.filter((c) => c.active && !c.archived).map((c) => `/products?category=${c.slug}`);
    const urls = [...staticPaths, ...categoryPaths, ...productPaths]
      .map((p) => `<url><loc>${baseUrl}${p.replace(/&/g, '&amp;')}</loc><changefreq>weekly</changefreq></url>`)
      .join('');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  // Health endpoint (no credentials or hostnames exposed)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      uploadsReady: fs.existsSync(UPLOADS_DIR),
      dbMode: getDbMode(),
      storageConnected: isSupabaseStorageUploadConfigured(),
    });
  });

  // Mount REST APIs
  app.use('/api', publicRoutes);
  app.use('/api/admin', adminRoutes);

  // Unknown API route 404
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Vite dev middleware or production static build
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Centralized error handler (no stack traces leaked to client)
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err.message || 'Internal server error.';
    const status = message.includes('Unsupported') || message.includes('File too large') ? 400 : 500;
    res.status(status).json({ error: isProduction && status === 500 ? 'Internal server error.' : message });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WGM Safety Supplies server running at http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
