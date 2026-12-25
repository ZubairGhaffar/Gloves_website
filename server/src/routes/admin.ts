import crypto from 'crypto';
import fs from 'fs';
import { Router } from 'express';
import { parse } from 'csv-parse/sync';
import { getDb, updateDb } from '../config/database';
import {
  deleteUrlFromSupabaseStorage,
  getSupabaseStorageBucket,
  isSupabaseStorageUploadConfigured,
  uploadBufferToSupabaseStorage,
} from '../services/supabaseStorage';
import {
  authRateLimiter,
  clearAuthCookie,
  hashPassword,
  isSetupRequired,
  requireAuth,
  requireRole,
  sanitizeAdmin,
  setAuthCookie,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from '../middleware/auth';
import { resolveSafeUploadPath, uploadSingle } from '../middleware/upload';
import {
  catalogSchema,
  categorySchema,
  certificateSchema,
  createAdminUserSchema,
  exhibitionSchema,
  heroSlideSchema,
  loginSchema,
  messageStatusSchema,
  productSchema,
  removeBackgroundSchema,
  setupAdminSchema,
  siteSettingsSchema,
  statusUpdateSchema,
  updateAdminUserSchema,
} from '../validators/schemas';
import { isBackgroundRemovalAvailable, removeSolidBackground } from '../services/backgroundRemoval';
import { escapeCsvCell, slugify } from '../../../src/lib/utils';

const router = Router();

// --- AUTH ---

router.get('/auth/status', (_req, res) => {
  res.json({
    setupRequired: isSetupRequired(),
    envAdminConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim()),
  });
});

// One-time first-run admin claim endpoint; atomically locks once an admin exists or env passcode is configured
router.post('/auth/setup', authRateLimiter, async (req, res) => {
  if (!isSetupRequired()) {
    res.status(403).json({ error: 'Initial admin setup has already been completed.' });
    return;
  }
  const parsed = setupAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid setup input.' });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const now = new Date().toISOString();
  const created = updateDb((db) => {
    if (db.adminUsers.length > 0) return null;
    const user = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: 'super_admin' as const,
      active: true,
      createdAt: now,
      lastLoginAt: now,
    };
    db.adminUsers.push(user);
    return user;
  });

  if (!created) {
    res.status(403).json({ error: 'Admin account already exists.' });
    return;
  }

  const safeUser = sanitizeAdmin(created);
  const token = signAuthToken(safeUser);
  setAuthCookie(res, token);
  res.status(201).json({ user: safeUser, token });
});

router.post('/auth/login', authRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Enter email and password.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || 'admin@zenthent.com';
  const envPass = process.env.ADMIN_PASSWORD?.trim();

  // Configured env passcode always takes precedence over stored fallback accounts
  if (envPass && email === envEmail) {
    const matchesEnv =
      parsed.data.password.length === envPass.length &&
      crypto.timingSafeEqual(Buffer.from(parsed.data.password), Buffer.from(envPass));
    if (!matchesEnv) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const envHash = await hashPassword(envPass);
    const now = new Date().toISOString();
    const user = updateDb((db) => {
      let existing = db.adminUsers.find((u) => u.email === envEmail);
      if (!existing) {
        existing = {
          id: 'env-super-admin',
          name: 'Administrator',
          email: envEmail,
          passwordHash: envHash,
          role: 'super_admin',
          active: true,
          createdAt: now,
          lastLoginAt: now,
        };
        db.adminUsers.unshift(existing);
      } else {
        existing.passwordHash = envHash;
        existing.lastLoginAt = now;
        existing.active = true;
      }
      return existing;
    });
    const safeUser = sanitizeAdmin(user);
    const token = signAuthToken(safeUser);
    setAuthCookie(res, token);
    res.json({ user: safeUser, token });
    return;
  }

  const db = getDb();
  const existing = db.adminUsers.find((u) => u.email === email);
  if (!existing || !existing.active) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const ok = await verifyPassword(parsed.data.password, existing.passwordHash);
  if (!ok) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  updateDb((mutableDb) => {
    const target = mutableDb.adminUsers.find((u) => u.id === existing.id);
    if (target) target.lastLoginAt = new Date().toISOString();
  });

  const safeUser = sanitizeAdmin({ ...existing, lastLoginAt: new Date().toISOString() });
  const token = signAuthToken(safeUser);
  setAuthCookie(res, token);
  res.json({ user: safeUser, token });
});

router.post('/auth/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ loggedOut: true });
});

// Protect all endpoints below
router.use(requireAuth);

router.get('/auth/me', (req: AuthenticatedRequest, res) => {
  res.json({ user: req.admin });
});

// --- DASHBOARD SUMMARY ---
router.get('/dashboard', (_req, res) => {
  const db = getDb();
  const recentActivity = [
    ...db.customInquiries.slice(0, 3).map((c) => ({
      id: c.id,
      type: 'custom' as const,
      title: `Custom Inquiry ${c.referenceNumber}`,
      detail: `${c.companyName} · ${c.gloveCategory} · ${c.status}`,
      timestamp: c.createdAt,
    })),
    ...db.messages.slice(0, 3).map((m) => ({
      id: m.id,
      type: 'message' as const,
      title: `Message: ${m.subject}`,
      detail: `${m.name} · ${m.status}`,
      timestamp: m.createdAt,
    })),
    ...db.products.slice(0, 2).map((p) => ({
      id: p.id,
      type: 'product' as const,
      title: `Product ${p.sku}`,
      detail: `${p.name} · ${p.status}`,
      timestamp: p.updatedAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  res.json({
    totalProducts: db.products.length,
    publishedProducts: db.products.filter((p) => p.status === 'published').length,
    activeCategories: db.categories.filter((c) => c.active && !c.archived).length,
    featuredProducts: db.products.filter((p) => p.featured && p.status === 'published').length,
    pendingCustomInquiries: db.customInquiries.filter((c) => c.status === 'New' || c.status === 'Under Review').length,
    unreadMessages: db.messages.filter((m) => m.status === 'New').length,
    newsletterSubscribers: db.subscribers.filter((s) => s.active).length,
    totalSlides: db.heroSlides.length,
    activeExhibitions: db.exhibitions.filter((e) => e.active).length,
    certificates: db.certificates.length,
    catalogs: db.catalogs.length,
    recentActivity,
  });
});

// --- FILE UPLOAD & MEDIA LIBRARY ---
router.post('/upload', uploadSingle.single('file'), async (req: AuthenticatedRequest, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Select a valid file to upload.' });
    return;
  }
  let url = `/uploads/${req.file.filename}`;
  let bucket: string | undefined;
  let storagePath: string | undefined;

  if (isSupabaseStorageUploadConfigured()) {
    try {
      const folder = req.file.mimetype.startsWith('image/') ? 'images' : 'documents';
      storagePath = `${folder}/${req.file.filename}`;
      bucket = getSupabaseStorageBucket();
      const buffer = fs.readFileSync(req.file.path);
      const cloudUrl = await uploadBufferToSupabaseStorage({
        objectPath: storagePath,
        buffer,
        contentType: req.file.mimetype,
      });
      if (cloudUrl) {
        url = cloudUrl;
        // Remove local temp copy so Supabase Storage is the single source of truth
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      }
    } catch (err) {
      if (fs.existsSync(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch { /* ignore */ }
      }
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to upload file to Supabase Storage bucket.',
      });
      return;
    }
  }
  const altText = typeof req.body?.altText === 'string' ? req.body.altText.trim() : req.file.originalname;
  const item = updateDb((db) => {
    const mediaItem = {
      id: crypto.randomUUID(),
      filename: req.file!.filename,
      originalName: req.file!.originalname,
      url,
      mimeType: req.file!.mimetype,
      size: req.file!.size,
      altText,
      bucket,
      storagePath,
      uploadedBy: req.admin?.name || 'Admin',
      createdAt: new Date().toISOString(),
    };
    db.media.unshift(mediaItem);
    return mediaItem;
  });
  res.status(201).json(item);
});

router.get('/media', (_req, res) => {
  res.json({ items: getDb().media });
});

router.get('/bg-removal-status', async (_req, res) => {
  const available = await isBackgroundRemovalAvailable();
  res.json({
    available,
    engine: available ? 'ImageMagick floodfill' : 'none',
  });
});

router.post('/remove-background', async (req: AuthenticatedRequest, res) => {
  const parsed = removeBackgroundSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid background removal request.' });
    return;
  }
  try {
    const available = await isBackgroundRemovalAvailable();
    if (!available) {
      res.status(501).json({
        error:
          'Server-side background removal is not available. Upload a transparent PNG or WebP image instead.',
      });
      return;
    }
    const result = await removeSolidBackground(parsed.data);
    let finalUrl = result.url;
    let bucket: string | undefined;
    let storagePath: string | undefined;
    const localFile = resolveSafeUploadPath(result.filename);

    if (isSupabaseStorageUploadConfigured() && localFile && fs.existsSync(localFile)) {
      try {
        storagePath = `cutouts/${result.filename}`;
        bucket = getSupabaseStorageBucket();
        const cloudUrl = await uploadBufferToSupabaseStorage({
          objectPath: storagePath,
          buffer: fs.readFileSync(localFile),
          contentType: result.mimeType,
        });
        if (cloudUrl) {
          finalUrl = cloudUrl;
          fs.unlinkSync(localFile);
        }
      } catch (err) {
        try { fs.unlinkSync(localFile); } catch { /* ignore */ }
        res.status(502).json({
          error: err instanceof Error ? err.message : 'Failed to upload cutout PNG to Supabase Storage.',
        });
        return;
      }
    }
    updateDb((db) => {
      db.media.unshift({
        id: crypto.randomUUID(),
        filename: result.filename,
        originalName: `cutout-${result.filename}`,
        url: finalUrl,
        mimeType: result.mimeType,
        size: result.size,
        altText: 'Processed transparent product cutout',
        bucket,
        storagePath,
        uploadedBy: req.admin?.name || 'Admin',
        createdAt: new Date().toISOString(),
      });
    });
    res.status(201).json({ ...result, url: finalUrl });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Unable to process background removal.',
    });
  }
});

router.delete('/media/:id', requireRole(['super_admin', 'admin']), async (req, res) => {
  const removed = updateDb((db) => {
    const idx = db.media.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return null;
    const [item] = db.media.splice(idx, 1);
    return item;
  });
  if (!removed) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  if (removed.url.startsWith('/uploads/')) {
    const safePath = resolveSafeUploadPath(removed.filename);
    if (safePath && fs.existsSync(safePath)) {
      try {
        fs.unlinkSync(safePath);
      } catch {
        // Ignore missing file on disk
      }
    }
  } else if (isSupabaseStorageUploadConfigured()) {
    try {
      await deleteUrlFromSupabaseStorage(removed.url);
    } catch (err) {
      console.error('[supabase-storage] delete failed:', err instanceof Error ? err.message : err);
    }
  }
  res.json({ deleted: true });
});

// --- CATEGORIES ---
router.get('/categories', (_req, res) => {
  const db = getDb();
  const items = [...db.categories]
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
    .map((cat) => ({
      ...cat,
      productCount: db.products.filter((p) => p.categoryId === cat.id || p.subcategoryId === cat.id).length,
    }));
  res.json({ items });
});

router.post('/categories', (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
    return;
  }
  const slug = slugify(parsed.data.slug || parsed.data.name);
  const now = new Date().toISOString();
  const result = updateDb((db) => {
    if (db.categories.some((c) => c.slug === slug)) {
      return { error: 'A category with this slug already exists.' };
    }
    const created = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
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
      updatedAt: now,
    };
    db.categories.push(created);
    return { item: created };
  });
  if ('error' in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.item);
});

router.put('/categories/:id', (req, res) => {
  const parsed = categorySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category update.' });
    return;
  }
  const result = updateDb((db) => {
    const cat = db.categories.find((c) => c.id === req.params.id);
    if (!cat) return { status: 404, error: 'Category not found.' };
    const nextSlug = parsed.data.slug ? slugify(parsed.data.slug) : parsed.data.name ? slugify(parsed.data.name) : cat.slug;
    if (nextSlug !== cat.slug && db.categories.some((c) => c.slug === nextSlug && c.id !== cat.id)) {
      return { status: 409, error: 'Another category already uses this slug.' };
    }
    Object.assign(cat, parsed.data, {
      slug: nextSlug,
      showcase: parsed.data.showcase ? { ...(cat.showcase || {}), ...parsed.data.showcase } : cat.showcase,
      parentId: parsed.data.parentId === undefined ? cat.parentId : parsed.data.parentId || null,
      updatedAt: new Date().toISOString(),
    });
    return { status: 200, item: cat };
  });
  if ('error' in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json(result.item);
});

router.delete('/categories/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const result = updateDb((db) => {
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return { status: 404, error: 'Category not found.' };
    const hasProducts = db.products.some((p) => p.categoryId === req.params.id || p.subcategoryId === req.params.id);
    if (hasProducts) {
      return { status: 409, error: 'Cannot delete a category that contains products. Reassign or archive products first.' };
    }
    const hasChildren = db.categories.some((c) => c.parentId === req.params.id);
    if (hasChildren) {
      return { status: 409, error: 'Cannot delete a parent category that has subcategories.' };
    }
    db.categories.splice(idx, 1);
    return { status: 200, deleted: true };
  });
  if ('error' in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json({ deleted: true });
});

// --- PRODUCTS ---
router.get('/products', (req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId.trim() : '';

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
      categoryName: catMap.get(p.categoryId)?.name || 'Unassigned',
    })),
  });
});

router.post('/products', (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.', issues: parsed.error.issues });
    return;
  }
  const now = new Date().toISOString();
  const slug = slugify(parsed.data.slug || `${parsed.data.name}-${parsed.data.sku}`);
  const result = updateDb((db) => {
    if (db.products.some((p) => p.sku.toLowerCase() === parsed.data.sku.toLowerCase())) {
      return { error: `Duplicate SKU "${parsed.data.sku}". Every product requires a unique article number.` };
    }
    if (!db.categories.some((c) => c.id === parsed.data.categoryId)) {
      return { error: 'Selected category does not exist.' };
    }
    const created = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      slug: db.products.some((p) => p.slug === slug) ? `${slug}-${crypto.randomUUID().slice(0, 4)}` : slug,
      subcategoryId: parsed.data.subcategoryId || null,
      createdAt: now,
      updatedAt: now,
    };
    db.products.unshift(created);
    return { item: created };
  });
  if ('error' in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.item);
});

router.put('/products/:id', (req, res) => {
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product update.' });
    return;
  }
  const result = updateDb((db) => {
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) return { status: 404, error: 'Product not found.' };
    if (parsed.data.sku && parsed.data.sku.toLowerCase() !== product.sku.toLowerCase()) {
      if (db.products.some((p) => p.sku.toLowerCase() === parsed.data.sku!.toLowerCase())) {
        return { status: 409, error: `SKU "${parsed.data.sku}" is already assigned to another product.` };
      }
    }
    const nextSlug = parsed.data.slug ? slugify(parsed.data.slug) : product.slug;
    Object.assign(product, parsed.data, {
      slug: nextSlug,
      updatedAt: new Date().toISOString(),
    });
    return { status: 200, item: product };
  });
  if ('error' in result) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  res.json(result.item);
});

router.post('/products/:id/duplicate', (req, res) => {
  const now = new Date().toISOString();
  const created = updateDb((db) => {
    const source = db.products.find((p) => p.id === req.params.id);
    if (!source) return null;
    const suffix = crypto.randomUUID().slice(0, 4).toUpperCase();
    const copy = {
      ...source,
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: `${source.name} (Copy)`,
      sku: `${source.sku}-${suffix}`,
      slug: `${source.slug}-copy-${suffix.toLowerCase()}`,
      status: 'draft' as const,
      featured: false,
      createdAt: now,
      updatedAt: now,
    };
    db.products.unshift(copy);
    return copy;
  });
  if (!created) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.status(201).json(created);
});

router.delete('/products/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  res.json({ deleted: true });
});

// CSV Export
router.get('/products/export-csv', (_req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c.name]));
  const headers = ['sku', 'name', 'category', 'status', 'featured', 'materials', 'sizes', 'colors', 'features', 'moq', 'description'];
  const rows = [
    headers.join(','),
    ...db.products.map((p) =>
      [
        p.sku,
        p.name,
        catMap.get(p.categoryId) || '',
        p.status,
        p.featured ? 'true' : 'false',
        p.materials.join('; '),
        p.sizes.join('; '),
        p.colors.join('; '),
        p.features.join('; '),
        p.moq || '',
        p.description,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="zenth-products-export.csv"');
  res.send(rows.join('\n'));
});

// CSV Bulk Import with duplicate SKU validation
router.post('/products/import-csv', uploadSingle.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Upload a CSV file.' });
    return;
  }
  try {
    const content = fs.readFileSync(req.file.path, 'utf8');
    fs.unlinkSync(req.file.path);
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Array<Record<string, string>>;

    const splitList = (val?: string) => (val ? val.split(';').map((s) => s.trim()).filter(Boolean) : []);
    const now = new Date().toISOString();

    const summary = updateDb((db) => {
      const existingSkus = new Set(db.products.map((p) => p.sku.toLowerCase()));
      const errors: string[] = [];
      let imported = 0;

      records.forEach((row, idx) => {
        const lineNo = idx + 2;
        const sku = (row.sku || '').trim();
        const name = (row.name || '').trim();
        const catName = (row.category || '').trim().toLowerCase();

        if (!sku || !name) {
          errors.push(`Row ${lineNo}: missing required sku or name.`);
          return;
        }
        if (existingSkus.has(sku.toLowerCase())) {
          errors.push(`Row ${lineNo}: duplicate SKU "${sku}" skipped.`);
          return;
        }
        const cat =
          db.categories.find((c) => c.name.toLowerCase() === catName || c.slug === catName || c.id === row.category) ||
          db.categories[0];
        if (!cat) {
          errors.push(`Row ${lineNo}: no valid category available.`);
          return;
        }

        existingSkus.add(sku.toLowerCase());
        db.products.unshift({
          id: `prod-${crypto.randomUUID().slice(0, 8)}`,
          name,
          slug: slugify(`${name}-${sku}`),
          sku,
          categoryId: cat.id,
          subcategoryId: null,
          description: (row.description || `${name} imported via CSV. Verify specifications before publishing.`).trim(),
          shortDescription: (row.shortDescription || '').trim(),
          materials: splitList(row.materials),
          sizes: splitList(row.sizes),
          colors: splitList(row.colors),
          industries: splitList(row.industries),
          features: splitList(row.features),
          specifications: [],
          certifications: [],
          images: [],
          moq: row.moq || '',
          featured: row.featured === 'true',
          status: row.status === 'published' ? 'published' : 'draft',
          createdAt: now,
          updatedAt: now,
        });
        imported += 1;
      });

      return { imported, skipped: errors.length, errors };
    });

    res.json(summary);
  } catch (err) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to parse CSV file.' });
  }
});

// --- HERO SLIDES ---
router.get('/slides', (_req, res) => {
  const db = getDb();
  const items = [...db.heroSlides].sort((a, b) => a.displayOrder - b.displayOrder);
  res.json({ items, sliderSettings: db.settings.sliderSettings });
});

router.post('/slides', (req, res) => {
  const parsed = heroSlideSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid slide data.' });
    return;
  }
  const now = new Date().toISOString();
  const created = updateDb((db) => {
    const slide = {
      id: `slide-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    db.heroSlides.push(slide);
    return slide;
  });
  res.status(201).json(created);
});

router.put('/slides/reorder', (req, res) => {
  const order = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as string[]) : null;
  if (!order) {
    res.status(400).json({ error: 'orderedIds array is required.' });
    return;
  }
  updateDb((db) => {
    order.forEach((id, index) => {
      const slide = db.heroSlides.find((s) => s.id === id);
      if (slide) {
        slide.displayOrder = index + 1;
        slide.updatedAt = new Date().toISOString();
      }
    });
    db.heroSlides.sort((a, b) => a.displayOrder - b.displayOrder);
  });
  res.json({ reordered: true });
});

router.put('/slides/:id', (req, res) => {
  const parsed = heroSlideSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid slide update.' });
    return;
  }
  const updated = updateDb((db) => {
    const slide = db.heroSlides.find((s) => s.id === req.params.id);
    if (!slide) return null;
    Object.assign(slide, parsed.data, { updatedAt: new Date().toISOString() });
    return slide;
  });
  if (!updated) {
    res.status(404).json({ error: 'Slide not found.' });
    return;
  }
  res.json(updated);
});

router.delete('/slides/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.heroSlides.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return false;
    db.heroSlides.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: 'Slide not found.' });
    return;
  }
  res.json({ deleted: true });
});

// --- CUSTOM MANUFACTURING INQUIRIES ---
router.get('/custom-inquiries', (_req, res) => {
  res.json({ items: getDb().customInquiries });
});

router.put('/custom-inquiries/:id', (req, res) => {
  const parsed = statusUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status update.' });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.customInquiries.find((c) => c.id === req.params.id);
    if (!item) return null;
    item.status = parsed.data.status;
    if (parsed.data.adminNotes !== undefined) item.adminNotes = parsed.data.adminNotes;
    item.updatedAt = new Date().toISOString();
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: 'Custom manufacturing inquiry not found.' });
    return;
  }
  res.json(updated);
});

// --- CONTACT MESSAGES ---
router.get('/messages', (_req, res) => {
  res.json({ items: getDb().messages });
});

router.put('/messages/:id', (req, res) => {
  const parsed = messageStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid message status.' });
    return;
  }
  const updated = updateDb((db) => {
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (!msg) return null;
    msg.status = parsed.data.status;
    msg.updatedAt = new Date().toISOString();
    return msg;
  });
  if (!updated) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  res.json(updated);
});

// --- EXHIBITIONS ---
router.get('/exhibitions', (_req, res) => {
  res.json({ items: getDb().exhibitions });
});

router.post('/exhibitions', (req, res) => {
  const parsed = exhibitionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid exhibition data.' });
    return;
  }
  const now = new Date().toISOString();
  const created = updateDb((db) => {
    const item = { id: `ex-${crypto.randomUUID().slice(0, 8)}`, ...parsed.data, createdAt: now, updatedAt: now };
    db.exhibitions.unshift(item);
    return item;
  });
  res.status(201).json(created);
});

router.put('/exhibitions/:id', (req, res) => {
  const parsed = exhibitionSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid exhibition update.' });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.exhibitions.find((e) => e.id === req.params.id);
    if (!item) return null;
    Object.assign(item, parsed.data, { updatedAt: new Date().toISOString() });
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: 'Exhibition not found.' });
    return;
  }
  res.json(updated);
});

router.delete('/exhibitions/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.exhibitions.findIndex((e) => e.id === req.params.id);
    if (idx === -1) return false;
    db.exhibitions.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: 'Exhibition not found.' });
    return;
  }
  res.json({ deleted: true });
});

// --- CERTIFICATES ---
router.get('/certificates', (_req, res) => {
  res.json({ items: [...getDb().certificates].sort((a, b) => a.displayOrder - b.displayOrder) });
});

router.post('/certificates', (req, res) => {
  const parsed = certificateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid certificate data.' });
    return;
  }
  const now = new Date().toISOString();
  const created = updateDb((db) => {
    const item = { id: `cert-${crypto.randomUUID().slice(0, 8)}`, ...parsed.data, createdAt: now, updatedAt: now };
    db.certificates.push(item);
    return item;
  });
  res.status(201).json(created);
});

router.put('/certificates/:id', (req, res) => {
  const parsed = certificateSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid certificate update.' });
    return;
  }
  const updated = updateDb((db) => {
    const item = db.certificates.find((c) => c.id === req.params.id);
    if (!item) return null;
    Object.assign(item, parsed.data, { updatedAt: new Date().toISOString() });
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: 'Certificate not found.' });
    return;
  }
  res.json(updated);
});

router.delete('/certificates/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.certificates.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return false;
    db.certificates.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: 'Certificate not found.' });
    return;
  }
  res.json({ deleted: true });
});

// --- CATALOGS ---
router.get('/catalogs', (_req, res) => {
  res.json({ items: [...getDb().catalogs].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year) });
});

router.post('/catalogs', (req, res) => {
  const parsed = catalogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid catalog data.' });
    return;
  }
  const now = new Date().toISOString();
  const created = updateDb((db) => {
    if (parsed.data.isCurrent) {
      db.catalogs.forEach((c) => {
        c.isCurrent = false;
      });
    }
    const item = { id: `catlog-${crypto.randomUUID().slice(0, 8)}`, ...parsed.data, createdAt: now, updatedAt: now };
    db.catalogs.unshift(item);
    return item;
  });
  res.status(201).json(created);
});

router.put('/catalogs/:id', (req, res) => {
  const parsed = catalogSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid catalog update.' });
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
    Object.assign(item, parsed.data, { updatedAt: new Date().toISOString() });
    return item;
  });
  if (!updated) {
    res.status(404).json({ error: 'Catalog not found.' });
    return;
  }
  res.json(updated);
});

router.delete('/catalogs/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.catalogs.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return false;
    db.catalogs.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: 'Catalog not found.' });
    return;
  }
  res.json({ deleted: true });
});

// --- NEWSLETTER ---
router.get('/newsletter', (_req, res) => {
  res.json({ items: getDb().subscribers });
});

router.delete('/newsletter/:id', requireRole(['super_admin', 'admin']), (req, res) => {
  const deleted = updateDb((db) => {
    const idx = db.subscribers.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return false;
    db.subscribers.splice(idx, 1);
    return true;
  });
  if (!deleted) {
    res.status(404).json({ error: 'Subscriber not found.' });
    return;
  }
  res.json({ deleted: true });
});

// --- SETTINGS ---
router.get('/settings', (_req, res) => {
  res.json(getDb().settings);
});

router.put('/settings', requireRole(['super_admin', 'admin']), (req, res) => {
  const parsed = siteSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings update.' });
    return;
  }
  const updated = updateDb((db) => {
    db.settings = {
      ...db.settings,
      ...parsed.data,
      id: 'site-settings',
      updatedAt: new Date().toISOString(),
    };
    return db.settings;
  });
  res.json(updated);
});

// --- OUTBOX EMAIL LOG ---
router.get('/outbox', (_req, res) => {
  res.json({ items: getDb().outbox });
});

// --- ADMIN USERS ---
router.get('/users', requireRole(['super_admin', 'admin']), (_req, res) => {
  res.json({ items: getDb().adminUsers.map(sanitizeAdmin) });
});

router.post('/users', requireRole(['super_admin']), async (req, res) => {
  const parsed = createAdminUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user data.' });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.password);
  const email = parsed.data.email.toLowerCase();
  const result = updateDb((db) => {
    if (db.adminUsers.some((u) => u.email === email)) {
      return { error: 'An admin user with this email already exists.' };
    }
    const created = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      active: parsed.data.active,
      createdAt: new Date().toISOString(),
    };
    db.adminUsers.push(created);
    return { item: sanitizeAdmin(created) };
  });
  if ('error' in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.item);
});

router.put('/users/:id', requireRole(['super_admin']), async (req, res) => {
  const parsed = updateAdminUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid user update.' });
    return;
  }
  const nextHash = parsed.data.password ? await hashPassword(parsed.data.password) : undefined;
  const updated = updateDb((db) => {
    const user = db.adminUsers.find((u) => u.id === req.params.id);
    if (!user) return null;
    if (parsed.data.name !== undefined) user.name = parsed.data.name;
    if (parsed.data.role !== undefined) user.role = parsed.data.role;
    if (parsed.data.active !== undefined) user.active = parsed.data.active;
    if (nextHash) user.passwordHash = nextHash;
    return sanitizeAdmin(user);
  });
  if (!updated) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json(updated);
});

export default router;
