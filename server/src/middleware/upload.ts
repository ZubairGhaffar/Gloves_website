import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { UPLOADS_DIR } from '../config/database';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
  'text/csv': '.csv',
  'application/vnd.ms-excel': '.csv',
};

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || '.bin';
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    cb(null, safeName);
  },
});

export const uploadSingle = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: JPG, PNG, WebP, GIF, PDF, CSV.'));
    }
  },
});

export const uploadAttachment = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB for public quote/custom inquiry attachments
  },
  fileFilter: (_req, file, cb) => {
    const allowedPublic = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (allowedPublic.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported attachment format. Upload JPG, PNG, WebP, or PDF.'));
    }
  },
});

export function resolveSafeUploadPath(filename: string): string | null {
  if (!filename || typeof filename !== 'string') return null;
  const baseName = path.basename(filename);
  const resolved = path.resolve(UPLOADS_DIR, baseName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}
