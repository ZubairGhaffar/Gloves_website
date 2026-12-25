import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { UPLOADS_DIR } from '../config/database';
import { resolveSafeUploadPath } from '../middleware/upload';
import {
  downloadOwnSupabaseStorageObject,
  extractOwnSupabaseStoragePath,
} from './supabaseStorage';

const execFileAsync = promisify(execFile);

const ASSETS_IMAGES_DIR = path.resolve(process.cwd(), 'src', 'assets', 'images');

let cachedAvailable: boolean | null = null;

export async function isBackgroundRemovalAvailable(): Promise<boolean> {
  if (cachedAvailable !== null) return cachedAvailable;
  try {
    await execFileAsync('convert', ['-version']);
    await execFileAsync('identify', ['-version']);
    cachedAvailable = true;
  } catch {
    cachedAvailable = false;
  }
  return cachedAvailable;
}

/**
 * Safely resolves an existing local image path strictly inside server/uploads
 * or src/assets/images to prevent path traversal and SSRF.
 */
function resolveAllowedLocalImage(imageUrl: string): string | null {
  if (!imageUrl || typeof imageUrl !== 'string') return null;

  if (imageUrl.startsWith('/uploads/')) {
    const filename = imageUrl.slice('/uploads/'.length).split('?')[0];
    const safe = resolveSafeUploadPath(filename);
    return safe && fs.existsSync(safe) ? safe : null;
  }

  if (imageUrl.startsWith('/src/assets/images/')) {
    const rel = imageUrl.slice('/src/assets/images/'.length).split('?')[0];
    if (!rel || rel.includes('..') || rel.includes('\0')) return null;
    const resolved = path.resolve(ASSETS_IMAGES_DIR, rel);
    if (!resolved.startsWith(ASSETS_IMAGES_DIR + path.sep)) return null;
    return fs.existsSync(resolved) ? resolved : null;
  }

  return null;
}

export interface RemoveBackgroundOptions {
  imageUrl: string;
  fuzzPercent?: number;
  trim?: boolean;
  featherEdges?: boolean;
}

export interface RemoveBackgroundResult {
  filename: string;
  url: string;
  originalUrl: string;
  width: number;
  height: number;
  size: number;
  mimeType: 'image/png';
}

/**
 * Removes solid/uniform backgrounds from local product photos using ImageMagick
 * corner + edge-midpoint floodfill so internal white highlights and stitching
 * remain intact. Stores the transparent PNG as a separate new file and never
 * mutates the original image.
 */
export async function removeSolidBackground(
  options: RemoveBackgroundOptions
): Promise<RemoveBackgroundResult> {
  const available = await isBackgroundRemovalAvailable();
  if (!available) {
    throw new Error(
      'Server-side background removal is not available in this environment. Upload a transparent PNG or WebP directly.'
    );
  }

  let inputPath = resolveAllowedLocalImage(options.imageUrl);
  let tempInputPath: string | null = null;

  if (!inputPath && extractOwnSupabaseStoragePath(options.imageUrl)) {
    const downloaded = await downloadOwnSupabaseStorageObject(options.imageUrl);
    if (downloaded) {
      const dlExt = path.extname(downloaded.objectPath).toLowerCase() || '.png';
      tempInputPath = path.join(UPLOADS_DIR, `tmp-bg-in-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${dlExt}`);
      fs.writeFileSync(tempInputPath, downloaded.buffer);
      inputPath = tempInputPath;
    }
  }

  if (!inputPath) {
    throw new Error(
      'Source image must be an uploaded image in your storage bucket or project asset.'
    );
  }

  const ext = path.extname(inputPath).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
    if (tempInputPath && fs.existsSync(tempInputPath)) fs.unlinkSync(tempInputPath);
    throw new Error('Unsupported image format. Use JPG, PNG, or WebP.');
  }

  const fuzz = Math.min(28, Math.max(2, Math.round(options.fuzzPercent ?? 10)));
  const trim = options.trim !== false;
  const feather = options.featherEdges !== false;

  try {
    const { stdout: dimRaw } = await execFileAsync('identify', ['-format', '%w %h', inputPath]);
  const [rawW, rawH] = dimRaw.trim().split(/\s+/).map((n) => Number.parseInt(n, 10));
  if (!Number.isFinite(rawW) || !Number.isFinite(rawH) || rawW <= 0 || rawH <= 0) {
    throw new Error('Unable to read image dimensions.');
  }

  const maxX = Math.max(0, rawW - 1);
  const maxY = Math.max(0, rawH - 1);
  const halfX = Math.floor(rawW / 2);
  const halfY = Math.floor(rawH / 2);

  const outputFilename = `cutout-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.png`;
  const outputPath = path.join(UPLOADS_DIR, outputFilename);

  const args: string[] = [
    inputPath,
    '-auto-orient',
    '-alpha',
    'set',
    '-fuzz',
    `${fuzz}%`,
    '-fill',
    'none',
    '-draw',
    'color 0,0 floodfill',
    '-draw',
    `color ${maxX},0 floodfill`,
    '-draw',
    `color 0,${maxY} floodfill`,
    '-draw',
    `color ${maxX},${maxY} floodfill`,
    '-draw',
    `color ${halfX},0 floodfill`,
    '-draw',
    `color ${halfX},${maxY} floodfill`,
    '-draw',
    `color 0,${halfY} floodfill`,
    '-draw',
    `color ${maxX},${halfY} floodfill`,
  ];

  if (feather) {
    args.push(
      '-channel',
      'A',
      '-morphology',
      'Erode',
      'Diamond:1',
      '-blur',
      '0x0.5',
      '-level',
      '25%,80%',
      '+channel'
    );
  }

  if (trim) {
    args.push('-trim', '+repage');
  }

  args.push('-strip', '-resize', '900x900>', `PNG32:${outputPath}`);

  await execFileAsync('convert', args);

  const { stdout: outDimRaw } = await execFileAsync('identify', ['-format', '%w %h', outputPath]);
  const [outW, outH] = outDimRaw.trim().split(/\s+/).map((n) => Number.parseInt(n, 10));
  const stats = fs.statSync(outputPath);

  return {
    filename: outputFilename,
    url: `/uploads/${outputFilename}`,
    originalUrl: options.imageUrl,
    width: Number.isFinite(outW) ? outW : rawW,
    height: Number.isFinite(outH) ? outH : rawH,
    size: stats.size,
    mimeType: 'image/png',
  };
  } finally {
    if (tempInputPath && fs.existsSync(tempInputPath)) {
      try {
        fs.unlinkSync(tempInputPath);
      } catch {
        // Ignore temp cleanup failure
      }
    }
  }
}
