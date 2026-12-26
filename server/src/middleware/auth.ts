import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import type { AdminRole, AdminUser } from '../../../src/lib/types';
import { getDb, type StoredAdminUser } from '../config/database';

export const AUTH_COOKIE_NAME = 'zenth_admin_session';

// Never hardcode signing secrets; read process.env with a cryptographically random in-memory fallback.
const hasConfiguredJwtSecret = Boolean(
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
);
if (!hasConfiguredJwtSecret && (process.env.VERCEL || process.env.NODE_ENV === 'production')) {
  console.warn(
    '[auth] JWT_SECRET is not set (or shorter than 16 chars). Admin sessions will reset on every cold start/restart.'
  );
}
const JWT_SECRET = hasConfiguredJwtSecret
  ? process.env.JWT_SECRET!.trim()
  : crypto.randomBytes(32).toString('hex');

export interface AuthenticatedRequest extends Request {
  admin?: AdminUser;
  authViaCookie?: boolean;
}

export function sanitizeAdmin(user: StoredAdminUser): AdminUser {
  const { passwordHash: _omitted, ...safe } = user;
  return safe;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAuthToken(user: AdminUser): string {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, JWT_SECRET, {
    expiresIn: '12h',
  });
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

export function isSetupRequired(): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) return false;
  const db = getDb();
  return db.adminUsers.length === 0;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  let token: string | undefined;
  let viaCookie = false;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.cookies?.[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
    viaCookie = true;
  }

  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  // CSRF check for cookie-authenticated mutating requests
  if (viaCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const requestedWith = req.headers['x-requested-with'];
    const origin = req.headers.origin;
    const expectedHost = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
    let originMatches = false;
    if (typeof origin === 'string' && expectedHost) {
      try {
        originMatches = new URL(origin).host === expectedHost;
      } catch {
        originMatches = false;
      }
    }
    if (!originMatches && requestedWith !== 'XMLHttpRequest') {
      res.status(403).json({ error: 'Cross-site request rejected.' });
      return;
    }
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; role: AdminRole; email: string };
    const db = getDb();
    const user = db.adminUsers.find((u) => u.id === decoded.sub && u.active);
    if (!user) {
      clearAuthCookie(res);
      res.status(401).json({ error: 'Session is invalid or account is disabled.' });
      return;
    }
    req.admin = sanitizeAdmin(user);
    req.authViaCookie = viaCookie;
    next();
  } catch {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}

export function requireRole(allowed: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.admin || !allowed.includes(req.admin.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    next();
  };
}

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

export const publicFormRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this connection. Please wait a few minutes.' },
});
