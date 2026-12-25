import type { Exhibition, QuoteItem } from './types';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function classifyExhibition(exhibition: Pick<Exhibition, 'endDate'>, now = new Date()): 'upcoming' | 'past' {
  const end = new Date(exhibition.endDate);
  if (Number.isNaN(end.getTime())) return 'upcoming';
  const endOfDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
  return endOfDay.getTime() >= now.getTime() ? 'upcoming' : 'past';
}

export function isSlideScheduleActive(
  slide: { active: boolean; startDate?: string; endDate?: string },
  now = new Date()
): boolean {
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

export function generateReferenceNumber(prefix: 'ZE-Q' | 'ZE-CM', sequence: number, year = new Date().getFullYear()): string {
  return `${prefix}-${year}-${String(Math.max(1, sequence)).padStart(4, '0')}`;
}

export function getTotalBasketUnits(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + (Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0), 0);
}

export function mergeBasketItem(existing: QuoteItem[], incoming: QuoteItem): QuoteItem[] {
  const key = (item: QuoteItem) =>
    `${item.productId}::${(item.size || '').trim().toLowerCase()}::${(item.color || '').trim().toLowerCase()}`;
  const incomingKey = key(incoming);
  const idx = existing.findIndex((item) => key(item) === incomingKey);
  if (idx === -1) {
    return [...existing, { ...incoming, quantity: Math.max(1, Math.round(incoming.quantity)) }];
  }
  const next = [...existing];
  next[idx] = {
    ...next[idx],
    quantity: Math.max(1, next[idx].quantity + Math.max(1, Math.round(incoming.quantity))),
  };
  return next;
}

export function isSafeHref(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:';
  } catch {
    return false;
  }
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateRange(startDate?: string, endDate?: string): string {
  if (!startDate) return 'Dates TBA';
  if (!endDate || startDate === endDate) return formatDate(startDate);
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return `${startDate} – ${endDate}`;
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}–${end.getDate()}, ${end.getFullYear()}`;
  }
  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCatalogSearchParams(filters: {
  q?: string;
  category?: string;
  subcategory?: string;
  material?: string;
  size?: string;
  industry?: string;
  feature?: string;
  certification?: string;
  sort?: string;
  page?: number;
}): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== '' && !(key === 'page' && Number(val) === 1)) {
      params.set(key, String(val));
    }
  });
  return params;
}
