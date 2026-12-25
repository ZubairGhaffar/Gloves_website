import crypto from 'crypto';
import { Router } from 'express';
import { getDb, updateDb } from '../config/database';
import {
  contactMessageSchema,
  customInquirySchema,
  newsletterSchema,
  quoteRequestSchema,
} from '../validators/schemas';
import { publicFormRateLimiter } from '../middleware/auth';
import { uploadAttachment } from '../middleware/upload';
import { sendNotificationEmail } from '../services/mailer';
import { classifyExhibition, generateReferenceNumber, isSlideScheduleActive } from '../../../src/lib/utils';

const router = Router();

// Public attachment upload (PDF/JPG/PNG/WebP up to 10MB) for quote & custom manufacturing forms
router.post('/upload-attachment', publicFormRateLimiter, uploadAttachment.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file provided.' });
    return;
  }
  const url = `/uploads/${req.file.filename}`;
  res.status(201).json({
    url,
    originalName: req.file.originalname,
    size: req.file.size,
    mimeType: req.file.mimetype,
  });
});

// Site Settings (public subset)
router.get('/settings', (_req, res) => {
  const db = getDb();
  res.json(db.settings);
});

// Hero Slides (active & within publishing schedule)
router.get('/slides', (_req, res) => {
  const db = getDb();
  const now = new Date();
  const slides = db.heroSlides
    .filter((slide) => isSlideScheduleActive(slide, now))
    .sort((a, b) => a.displayOrder - b.displayOrder);
  res.json({ items: slides, sliderSettings: db.settings.sliderSettings });
});

// Categories with dynamic published product counts
router.get('/categories', (_req, res) => {
  const db = getDb();
  const publishedProducts = db.products.filter((p) => p.status === 'published');
  const activeCategories = db.categories
    .filter((c) => c.active && !c.archived)
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
    .map((cat) => {
      const childIds = db.categories.filter((c) => c.parentId === cat.id && c.active && !c.archived).map((c) => c.id);
      const count = publishedProducts.filter(
        (p) => p.categoryId === cat.id || (p.subcategoryId && (p.subcategoryId === cat.id || childIds.includes(p.subcategoryId))) || childIds.includes(p.categoryId)
      ).length;
      return {
        ...cat,
        productCount: count,
      };
    });
  res.json({ items: activeCategories });
});

router.get('/categories/:slug', (req, res) => {
  const db = getDb();
  const category = db.categories.find((c) => c.slug === req.params.slug && c.active && !c.archived);
  if (!category) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }
  const subcategories = db.categories
    .filter((c) => c.parentId === category.id && c.active && !c.archived)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const productCount = db.products.filter(
    (p) => p.status === 'published' && (p.categoryId === category.id || p.subcategoryId === category.id)
  ).length;
  res.json({ ...category, productCount, subcategories });
});

// Featured Products (fallback to newest published if none featured)
router.get('/products/featured', (_req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const published = db.products.filter((p) => p.status === 'published');
  const featured = published.filter((p) => p.featured);
  const source = featured.length > 0 ? featured : published.slice(0, 6);
  const items = source.map((p) => ({
    ...p,
    categoryName: catMap.get(p.categoryId)?.name || '',
    categorySlug: catMap.get(p.categoryId)?.slug || '',
  }));
  res.json({ items, isFallback: featured.length === 0 });
});

// Available catalog filter facets derived dynamically from published products
router.get('/products/facets', (_req, res) => {
  const db = getDb();
  const published = db.products.filter((p) => p.status === 'published');
  const collect = (fn: (p: (typeof published)[number]) => string[]) =>
    Array.from(new Set(published.flatMap(fn).map((v) => v.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));

  res.json({
    materials: collect((p) => p.materials),
    sizes: collect((p) => p.sizes),
    industries: collect((p) => p.industries),
    features: collect((p) => p.features),
    certifications: collect((p) => p.certifications),
  });
});

// Catalog search, multi-filter, sort, pagination
router.get('/products', (req, res) => {
  const db = getDb();
  const catMap = new Map(db.categories.map((c) => [c.id, c]));

  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const subcategorySlug = typeof req.query.subcategory === 'string' ? req.query.subcategory.trim() : '';
  const material = typeof req.query.material === 'string' ? req.query.material.trim().toLowerCase() : '';
  const size = typeof req.query.size === 'string' ? req.query.size.trim().toLowerCase() : '';
  const industry = typeof req.query.industry === 'string' ? req.query.industry.trim().toLowerCase() : '';
  const feature = typeof req.query.feature === 'string' ? req.query.feature.trim().toLowerCase() : '';
  const certification = typeof req.query.certification === 'string' ? req.query.certification.trim().toLowerCase() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
  const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(String(req.query.limit || '12'), 10) || 12));

  let list = db.products.filter((p) => p.status === 'published');

  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.materials.some((m) => m.toLowerCase().includes(q)) ||
        p.features.some((f) => f.toLowerCase().includes(q))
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

  if (sort === 'alpha') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'alpha-desc') {
    list.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === 'newest') {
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
    categoryName: catMap.get(p.categoryId)?.name || '',
    categorySlug: catMap.get(p.categoryId)?.slug || '',
  }));

  res.json({ items: paged, total, page: safePage, limit, totalPages });
});

router.get('/products/:slug', (req, res) => {
  const db = getDb();
  const product = db.products.find((p) => p.slug === req.params.slug && p.status === 'published');
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const category = db.categories.find((c) => c.id === product.categoryId);
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const related = db.products
    .filter((p) => p.status === 'published' && p.id !== product.id && (p.categoryId === product.categoryId || p.featured))
    .slice(0, 4)
    .map((p) => ({
      ...p,
      categoryName: catMap.get(p.categoryId)?.name || '',
      categorySlug: catMap.get(p.categoryId)?.slug || '',
    }));

  res.json({
    product: {
      ...product,
      categoryName: category?.name || '',
      categorySlug: category?.slug || '',
    },
    related,
  });
});

// Exhibitions (automatically classified upcoming vs past)
router.get('/exhibitions', (_req, res) => {
  const db = getDb();
  const now = new Date();
  const items = db.exhibitions
    .filter((e) => e.active)
    .map((e) => ({ ...e, status: classifyExhibition(e, now) }))
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  res.json({ items });
});

// Certificates
router.get('/certificates', (_req, res) => {
  const db = getDb();
  const items = db.certificates
    .filter((c) => c.active)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  res.json({ items });
});

// Catalogs
router.get('/catalogs', (_req, res) => {
  const db = getDb();
  const items = db.catalogs
    .filter((c) => c.active)
    .sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year);
  res.json({ items });
});

// Submit B2B Quotation Request
router.post('/quotes', publicFormRateLimiter, async (req, res) => {
  const parsed = quoteRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid quotation request.', issues: parsed.error.issues });
    return;
  }

  const now = new Date().toISOString();
  const created = updateDb((db) => {
    db.counters.quote = (db.counters.quote || 0) + 1;
    const referenceNumber = generateReferenceNumber('ZE-Q', db.counters.quote);
    const record = {
      id: crypto.randomUUID(),
      referenceNumber,
      items: parsed.data.items,
      fullName: parsed.data.fullName,
      companyName: parsed.data.companyName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      country: parsed.data.country,
      estimatedOrderQuantity: parsed.data.estimatedOrderQuantity,
      deliveryDestination: parsed.data.deliveryDestination || '',
      additionalRequirements: parsed.data.additionalRequirements || '',
      attachmentUrl: parsed.data.attachmentUrl || '',
      attachmentName: parsed.data.attachmentName || '',
      privacyConsent: true,
      status: 'New' as const,
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };
    db.quotes.unshift(record);
    return record;
  });

  const db = getDb();
  const salesTo = process.env.SALES_NOTIFICATION_EMAIL?.trim() || db.settings.salesEmail;
  await Promise.all([
    sendNotificationEmail({
      to: salesTo,
      subject: `New Quotation Request ${created.referenceNumber} — ${created.companyName}`,
      text: `Quotation ${created.referenceNumber} submitted by ${created.fullName} (${created.companyName}, ${created.country}) with ${created.items.length} line item(s). Est. Qty: ${created.estimatedOrderQuantity}. Email: ${created.email}.`,
    }),
    sendNotificationEmail({
      to: created.email,
      subject: `Zenth Enterprises Quotation Confirmation — ${created.referenceNumber}`,
      text: `Thank you ${created.fullName}. Your quotation request (${created.referenceNumber}) has been received by our export desk. Our team will review your ${created.items.length} selected product(s) and reply shortly.`,
    }),
  ]);

  res.status(201).json({
    referenceNumber: created.referenceNumber,
    id: created.id,
    createdAt: created.createdAt,
  });
});

// Submit Custom Glove Manufacturing Inquiry
router.post('/custom-inquiries', publicFormRateLimiter, async (req, res) => {
  const parsed = customInquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid custom manufacturing inquiry.', issues: parsed.error.issues });
    return;
  }

  const now = new Date().toISOString();
  const created = updateDb((db) => {
    db.counters.customInquiry = (db.counters.customInquiry || 0) + 1;
    const referenceNumber = generateReferenceNumber('ZE-CM', db.counters.customInquiry);
    const { website: _honeypot, ...rest } = parsed.data;
    const record = {
      id: crypto.randomUUID(),
      referenceNumber,
      ...rest,
      status: 'New' as const,
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };
    db.customInquiries.unshift(record);
    return record;
  });

  const db = getDb();
  const salesTo = process.env.SALES_NOTIFICATION_EMAIL?.trim() || db.settings.salesEmail;
  await Promise.all([
    sendNotificationEmail({
      to: salesTo,
      subject: `New Custom Manufacturing Inquiry ${created.referenceNumber} — ${created.companyName}`,
      text: `Custom OEM inquiry for ${created.gloveCategory} (${created.preferredMaterial}) submitted by ${created.contactName} (${created.companyName}, ${created.country}). Est. Qty: ${created.estimatedOrderQuantity}.`,
    }),
    sendNotificationEmail({
      to: created.email,
      subject: `Custom Manufacturing Request Received — ${created.referenceNumber}`,
      text: `Thank you ${created.contactName}. Our manufacturing team received your custom glove inquiry (${created.referenceNumber}) for ${created.gloveCategory}.`,
    }),
  ]);

  res.status(201).json({
    referenceNumber: created.referenceNumber,
    id: created.id,
    createdAt: created.createdAt,
  });
});

// Contact Message
router.post('/contact', publicFormRateLimiter, async (req, res) => {
  const parsed = contactMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact message.', issues: parsed.error.issues });
    return;
  }

  const now = new Date().toISOString();
  const { website: _honeypot, ...rest } = parsed.data;
  const created = updateDb((db) => {
    const record = {
      id: crypto.randomUUID(),
      ...rest,
      status: 'New' as const,
      createdAt: now,
      updatedAt: now,
    };
    db.messages.unshift(record);
    return record;
  });

  const db = getDb();
  const salesTo = process.env.SALES_NOTIFICATION_EMAIL?.trim() || db.settings.salesEmail;
  await sendNotificationEmail({
    to: salesTo,
    subject: `Contact Inquiry: ${created.subject}`,
    text: `From ${created.name} <${created.email}> (${created.company || 'Individual'}): ${created.message}`,
  });

  res.status(201).json({ id: created.id, received: true });
});

// Newsletter subscription with duplicate prevention & consent tracking
router.post('/newsletter', publicFormRateLimiter, (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid subscription request.' });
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
      existing.subscribedAt = new Date().toISOString();
      delete existing.unsubscribedAt;
      return { duplicate: false, reactivated: true, subscriber: existing };
    }
    const created = {
      id: crypto.randomUUID(),
      email,
      consent: true,
      active: true,
      subscribedAt: new Date().toISOString(),
    };
    db.subscribers.unshift(created);
    return { duplicate: false, subscriber: created };
  });

  if (result.duplicate) {
    res.status(409).json({ error: 'This email address is already subscribed to Zenth updates.' });
    return;
  }
  res.status(201).json({ subscribed: true, email });
});

router.post('/newsletter/unsubscribe', publicFormRateLimiter, (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email) {
    res.status(400).json({ error: 'Email address is required.' });
    return;
  }
  const found = updateDb((db) => {
    const sub = db.subscribers.find((s) => s.email === email);
    if (!sub) return false;
    sub.active = false;
    sub.unsubscribedAt = new Date().toISOString();
    return true;
  });
  if (!found) {
    res.status(404).json({ error: 'Email address not found in our subscriber list.' });
    return;
  }
  res.json({ unsubscribed: true });
});

export default router;
