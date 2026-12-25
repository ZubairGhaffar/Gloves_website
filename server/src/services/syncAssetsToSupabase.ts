import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { MediaItem } from '../../../src/lib/types';
import {
  ensureSupabaseSchema,
  loadDatabaseFromSupabase,
  saveDatabaseToSupabase,
} from '../config/supabaseDb';
import {
  getSupabaseStorageBucket,
  isSupabaseStorageUploadConfigured,
  uploadBufferToSupabaseStorage,
} from './supabaseStorage';

interface LocalAssetDescriptor {
  localUrl: string;
  filePath: string;
  storagePath: string;
  filename: string;
  originalName: string;
  mimeType: string;
  altText: string;
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

const FRIENDLY_NAMES: Record<string, { originalName: string; altText: string }> = {
  'hero_assembly_gloves_1798190449855.jpg': {
    originalName: 'Assembly Gloves Hero Banner.jpg',
    altText: 'Precision assembly gloves manufactured in Sialkot',
  },
  'hero_welding_gloves_1798190449518.jpg': {
    originalName: 'Welding Gloves Hero Banner.jpg',
    altText: 'Split cowhide and goatskin welding gauntlets',
  },
  'hero_oil_gas_gloves_1798190450717.jpg': {
    originalName: 'Oil & Gas Impact Gloves.jpg',
    altText: 'Oil and gas TPR impact safety gloves',
  },
  'hero_impact_cut_gloves_1798190451280.jpg': {
    originalName: 'High-Impact Cut-Resistant Gloves.jpg',
    altText: 'Cut-resistant HPPE and impact protection gloves',
  },
  'hero_custom_manufacturing_1798190451797.jpg': {
    originalName: 'Manufacturing Facility Floor.jpg',
    altText: 'WGM Safety Supplies industrial glove manufacturing floor',
  },
  'cat_high_performance_gloves_1798190452649.jpg': {
    originalName: 'High-Performance Mechanics Gloves.jpg',
    altText: 'Studio view of charcoal and gold high-performance mechanics gloves',
  },
  'assembly-glove.png': {
    originalName: 'Assembly Glove Cutout.png',
    altText: 'Transparent PNG cutout of assembly safety glove',
  },
  'welding-glove.png': {
    originalName: 'Welding Glove Cutout.png',
    altText: 'Transparent PNG cutout of leather welding gauntlet',
  },
  'driving-glove.png': {
    originalName: 'Driving Glove Cutout.png',
    altText: 'Transparent PNG cutout of grain leather driving glove',
  },
  'hi-perf-glove.png': {
    originalName: 'High-Performance Glove Cutout.png',
    altText: 'Transparent PNG cutout of high-performance mechanics glove',
  },
  'oil-gas-glove.png': {
    originalName: 'Oil & Gas Glove Cutout.png',
    altText: 'Transparent PNG cutout of oil and gas TPR impact glove',
  },
  'cut-resistant-glove.png': {
    originalName: 'Cut-Resistant Glove Cutout.png',
    altText: 'Transparent PNG cutout of HPPE cut-resistant glove',
  },
  'cutout_assembly_glove_1798195662198.jpg': {
    originalName: 'Assembly Glove Original.jpg',
    altText: 'Original studio photo for assembly glove cutout',
  },
  'cutout_welding_glove_1798195664513.jpg': {
    originalName: 'Welding Glove Original.jpg',
    altText: 'Original studio photo for welding glove cutout',
  },
  'cutout_driving_glove_1798195663244.jpg': {
    originalName: 'Driving Glove Original.jpg',
    altText: 'Original studio photo for driving glove cutout',
  },
  'cutout_hi_perf_glove_1798195665061.jpg': {
    originalName: 'High-Performance Glove Original.jpg',
    altText: 'Original studio photo for high-performance glove cutout',
  },
  'cutout_oil_gas_glove_1798195664936.jpg': {
    originalName: 'Oil & Gas Glove Original.jpg',
    altText: 'Original studio photo for oil and gas glove cutout',
  },
  'cutout_cut_resistant_glove_1798195665745.jpg': {
    originalName: 'Cut-Resistant Glove Original.jpg',
    altText: 'Original studio photo for cut-resistant glove cutout',
  },
  'zenth-catalog-2025-sample.pdf': {
    originalName: 'WGM Safety Supplies Catalog 2025.pdf',
    altText: '2025 export product catalog PDF',
  },
  'zenth-catalog-2026-sample.pdf': {
    originalName: 'WGM Safety Supplies Catalog 2026.pdf',
    altText: '2026 export product catalog PDF',
  },
  'zenth-membership-pgmea-sample.pdf': {
    originalName: 'PGMEA Membership Certificate.pdf',
    altText: 'Pakistan Gloves Manufacturers & Exporters Association membership PDF',
  },
  'zenth-membership-scci-sample.pdf': {
    originalName: 'SCCI Membership Certificate.pdf',
    altText: 'Sialkot Chamber of Commerce & Industry membership PDF',
  },
  'zenth-product-datasheet-sample.pdf': {
    originalName: 'Product Technical Datasheet.pdf',
    altText: 'Industrial safety glove technical specification datasheet PDF',
  },
  'zenth-quality-manual-sample.pdf': {
    originalName: 'Quality Manual.pdf',
    altText: 'Quality assurance and inspection manual PDF',
  },
};

function collectLocalAssets(): LocalAssetDescriptor[] {
  const root = process.cwd();
  const imagesDir = path.resolve(root, 'src', 'assets', 'images');
  const cutoutsDir = path.resolve(imagesDir, 'cutouts');
  const uploadsDir = path.resolve(root, 'server', 'uploads');
  const assets: LocalAssetDescriptor[] = [];

  if (fs.existsSync(imagesDir)) {
    for (const file of fs.readdirSync(imagesDir).sort()) {
      const full = path.join(imagesDir, file);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      const mimeType = MIME_BY_EXT[ext];
      if (!mimeType) continue;
      const folder = file.startsWith('cutout_') ? 'cutouts/originals' : 'images';
      const meta = FRIENDLY_NAMES[file];
      assets.push({
        localUrl: `/src/assets/images/${file}`,
        filePath: full,
        storagePath: `${folder}/${file}`,
        filename: file,
        originalName: meta?.originalName || file,
        mimeType,
        altText: meta?.altText || file,
      });
    }
  }

  if (fs.existsSync(cutoutsDir)) {
    for (const file of fs.readdirSync(cutoutsDir).sort()) {
      const full = path.join(cutoutsDir, file);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      const mimeType = MIME_BY_EXT[ext];
      if (!mimeType) continue;
      const meta = FRIENDLY_NAMES[file];
      assets.push({
        localUrl: `/src/assets/images/cutouts/${file}`,
        filePath: full,
        storagePath: `cutouts/${file}`,
        filename: file,
        originalName: meta?.originalName || file,
        mimeType,
        altText: meta?.altText || file,
      });
    }
  }

  if (fs.existsSync(uploadsDir)) {
    for (const file of fs.readdirSync(uploadsDir).sort()) {
      const full = path.join(uploadsDir, file);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(file).toLowerCase();
      const mimeType = MIME_BY_EXT[ext];
      if (!mimeType) continue;
      const meta = FRIENDLY_NAMES[file];
      assets.push({
        localUrl: `/uploads/${file}`,
        filePath: full,
        storagePath: `documents/${file}`,
        filename: file,
        originalName: meta?.originalName || file,
        mimeType,
        altText: meta?.altText || file,
      });
    }
  }

  return assets;
}

function replaceUrlsDeep<T>(value: T, urlMap: Map<string, string>): T {
  if (typeof value === 'string') {
    return (urlMap.get(value) ?? value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceUrlsDeep(item, urlMap)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = replaceUrlsDeep(v, urlMap);
    }
    return out as T;
  }
  return value;
}

export async function syncAllAssetsToSupabaseBucket(): Promise<{
  bucket: string;
  uploadedCount: number;
  mediaTotal: number;
  autoplayMs: number;
}> {
  if (!isSupabaseStorageUploadConfigured()) {
    throw new Error('SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_STORAGE_BUCKET must be configured.');
  }

  await ensureSupabaseSchema();
  const bucket = getSupabaseStorageBucket();
  const assets = collectLocalAssets();
  const urlMap = new Map<string, string>();
  const uploadedMeta: Array<LocalAssetDescriptor & { publicUrl: string; size: number }> = [];

  for (const asset of assets) {
    const buffer = fs.readFileSync(asset.filePath);
    const publicUrl = await uploadBufferToSupabaseStorage({
      objectPath: asset.storagePath,
      buffer,
      contentType: asset.mimeType,
    });
    if (!publicUrl) {
      throw new Error(`Upload failed for ${asset.storagePath}`);
    }
    urlMap.set(asset.localUrl, publicUrl);
    uploadedMeta.push({ ...asset, publicUrl, size: buffer.length });
  }

  const db = await loadDatabaseFromSupabase();
  const now = new Date().toISOString();

  // Upsert every uploaded image/document into public.media with complete metadata
  const existingByKey = new Map<string, MediaItem>();
  for (const m of db.media) {
    existingByKey.set(m.filename, m);
    existingByKey.set(m.url, m);
  }

  for (const item of uploadedMeta) {
    const existing = existingByKey.get(item.filename) || existingByKey.get(item.localUrl) || existingByKey.get(item.publicUrl);
    if (existing) {
      existing.url = item.publicUrl;
      existing.filename = item.filename;
      existing.originalName = item.originalName;
      existing.mimeType = item.mimeType;
      existing.size = item.size;
      existing.altText = item.altText;
      existing.bucket = bucket;
      existing.storagePath = item.storagePath;
      if (!existing.uploadedBy) existing.uploadedBy = 'Supabase Asset Sync';
    } else {
      db.media.push({
        id: crypto.randomUUID(),
        filename: item.filename,
        originalName: item.originalName,
        url: item.publicUrl,
        mimeType: item.mimeType,
        size: item.size,
        altText: item.altText,
        bucket,
        storagePath: item.storagePath,
        uploadedBy: 'Supabase Asset Sync',
        createdAt: now,
      });
    }
  }

  // Rewrite all old local image & PDF references across every table to live Supabase Storage URLs
  db.categories = replaceUrlsDeep(db.categories, urlMap);
  db.products = replaceUrlsDeep(db.products, urlMap);
  db.heroSlides = replaceUrlsDeep(db.heroSlides, urlMap);
  db.exhibitions = replaceUrlsDeep(db.exhibitions, urlMap);
  db.certificates = replaceUrlsDeep(db.certificates, urlMap);
  db.catalogs = replaceUrlsDeep(db.catalogs, urlMap);
  db.media = replaceUrlsDeep(db.media, urlMap);
  db.settings = replaceUrlsDeep(db.settings, urlMap);

  // Set homepage slider interval to 3 seconds (3000ms) per image
  db.settings.sliderSettings = {
    ...db.settings.sliderSettings,
    autoplayMs: 3000,
  };
  db.settings.updatedAt = now;

  await saveDatabaseToSupabase(db);

  // Mirror synced database to local JSON backup
  const dbPath = path.resolve(process.cwd(), 'server', 'data', 'database.json');
  const tmpPath = `${dbPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, dbPath);

  return {
    bucket,
    uploadedCount: uploadedMeta.length,
    mediaTotal: db.media.length,
    autoplayMs: db.settings.sliderSettings.autoplayMs,
  };
}
