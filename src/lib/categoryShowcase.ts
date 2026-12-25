import type { Category, CategoryIconKey, CategoryShowcaseConfig, CategoryStageVariant } from './types';

export interface StageVariantOption {
  id: CategoryStageVariant;
  label: string;
  description: string;
  isDark: boolean;
  swatchBg: string;
}

export const STAGE_VARIANTS: StageVariantOption[] = [
  {
    id: 'diagonal-charcoal',
    label: 'Slanted Charcoal',
    description: 'Compact slanted charcoal plaque with beveled metallic edge',
    isDark: true,
    swatchBg: '#151F29',
  },
  {
    id: 'split-angle',
    label: 'Faceted Graphite',
    description: 'Swept angled trapezoid with brushed dual-tone split',
    isDark: true,
    swatchBg: '#1F2933',
  },
  {
    id: 'architectural-light',
    label: 'Beveled Alabaster',
    description: 'Warm sculpted stone slab suited for leather goods & accessories',
    isDark: false,
    swatchBg: '#ECEAE4',
  },
  {
    id: 'industrial-slate',
    label: 'Notched Slate',
    description: 'Stepped steel-slate pedestal with crisp corner bevels',
    isDark: true,
    swatchBg: '#172536',
  },
  {
    id: 'chevron-graphite',
    label: 'Chevron Graphite',
    description: 'Pointed export-chevron plaque with angular leading facet',
    isDark: true,
    swatchBg: '#181E24',
  },
  {
    id: 'frame-grid',
    label: 'Drafting Tab',
    description: 'Tapered stone drafting slab with precision corner marks',
    isDark: false,
    swatchBg: '#E6E9ED',
  },
];

export const CATEGORY_ICON_OPTIONS: Array<{ id: CategoryIconKey; label: string }> = [
  { id: 'wrench', label: 'Assembly / Wrench' },
  { id: 'flame', label: 'Welding / Flame' },
  { id: 'truck', label: 'Driving / Fleet' },
  { id: 'hard-hat', label: 'Construction / Safety' },
  { id: 'leaf', label: 'Gardening / Outdoor' },
  { id: 'zap', label: 'Hi-Performance' },
  { id: 'droplets', label: 'Oil & Gas' },
  { id: 'snowflake', label: 'Winter / Thermal' },
  { id: 'shield', label: 'Protection / Shield' },
  { id: 'layers', label: 'Textiles / Layers' },
  { id: 'wallet', label: 'Wallets / Leather Goods' },
  { id: 'briefcase', label: 'Bags / Cases' },
  { id: 'package', label: 'Export Goods / Box' },
  { id: 'globe', label: 'Global Trade' },
  { id: 'shopping-bag', label: 'Apparel / Accessories' },
];

export const ACCENT_COLOR_PRESETS = [
  { hex: '#F5B820', label: 'Safety Gold' },
  { hex: '#EA580C', label: 'Signal Orange' },
  { hex: '#D97706', label: 'Weld Amber' },
  { hex: '#174D82', label: 'Industrial Blue' },
  { hex: '#64748B', label: 'Brushed Steel' },
  { hex: '#101820', label: 'Charcoal' },
];

export interface ResolvedShowcaseConfig {
  productImage: string;
  originalProductImage: string;
  isTransparentCutout: boolean;
  iconUrl: string;
  iconKey: CategoryIconKey;
  accentColor: string;
  stageVariant: CategoryStageVariant;
  imageScale: number;
  imageOffsetX: number;
  imageOffsetY: number;
  overflowAmount: number;
  imageRotation: number;
  shortLabel: string;
  showInShowcase: boolean;
  isDarkStage: boolean;
}

export const DEFAULT_SHOWCASE_BY_SLUG: Record<string, CategoryShowcaseConfig> = {
  'assembly-gloves': {
    productImage: '/src/assets/images/cutouts/assembly-glove.png',
    originalProductImage: '/src/assets/images/cutout_assembly_glove_1798195662198.jpg',
    isTransparentCutout: true,
    iconKey: 'wrench',
    accentColor: '#F5B820',
    stageVariant: 'diagonal-charcoal',
    imageScale: 1.06,
    imageOffsetX: 12,
    imageOffsetY: -6,
    overflowAmount: 22,
    imageRotation: -5,
    shortLabel: 'Precision & Dexterity',
    showInShowcase: true,
  },
  'welding-gloves': {
    productImage: '/src/assets/images/cutouts/welding-glove.png',
    originalProductImage: '/src/assets/images/cutout_welding_glove_1798195664513.jpg',
    isTransparentCutout: true,
    iconKey: 'flame',
    accentColor: '#D97706',
    stageVariant: 'split-angle',
    imageScale: 1.12,
    imageOffsetX: 12,
    imageOffsetY: -5,
    overflowAmount: 24,
    imageRotation: -8,
    shortLabel: 'Heat & Fabrication',
    showInShowcase: true,
  },
  'driving-gloves': {
    productImage: '/src/assets/images/cutouts/driving-glove.png',
    originalProductImage: '/src/assets/images/cutout_driving_glove_1798195663244.jpg',
    isTransparentCutout: true,
    iconKey: 'truck',
    accentColor: '#B45309',
    stageVariant: 'architectural-light',
    imageScale: 1.06,
    imageOffsetX: 11,
    imageOffsetY: -6,
    overflowAmount: 22,
    imageRotation: 4,
    shortLabel: 'Full-Grain Utility',
    showInShowcase: true,
  },
  'canadian-gloves': {
    productImage: '',
    originalProductImage: '',
    isTransparentCutout: false,
    iconKey: 'hard-hat',
    accentColor: '#F5B820',
    stageVariant: 'chevron-graphite',
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: -5,
    shortLabel: 'Heavy Rigger Line',
    showInShowcase: false,
  },
  'gardening-gloves': {
    productImage: '',
    originalProductImage: '',
    isTransparentCutout: false,
    iconKey: 'leaf',
    accentColor: '#174D82',
    stageVariant: 'architectural-light',
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: 3,
    shortLabel: 'Landscape & Utility',
    showInShowcase: false,
  },
  'high-performance-gloves': {
    productImage: '/src/assets/images/cutouts/hi-perf-glove.png',
    originalProductImage: '/src/assets/images/cutout_hi_perf_glove_1798195665061.jpg',
    isTransparentCutout: true,
    iconKey: 'zap',
    accentColor: '#174D82',
    stageVariant: 'industrial-slate',
    imageScale: 1.06,
    imageOffsetX: 14,
    imageOffsetY: -6,
    overflowAmount: 22,
    imageRotation: 5,
    shortLabel: 'Technical Mechanics',
    showInShowcase: true,
  },
  'oil-gas-gloves': {
    productImage: '/src/assets/images/cutouts/oil-gas-glove.png',
    originalProductImage: '/src/assets/images/cutout_oil_gas_glove_1798195664936.jpg',
    isTransparentCutout: true,
    iconKey: 'droplets',
    accentColor: '#EA580C',
    stageVariant: 'chevron-graphite',
    imageScale: 1.08,
    imageOffsetX: 14,
    imageOffsetY: -5,
    overflowAmount: 22,
    imageRotation: -4,
    shortLabel: 'Rig & Impact Armor',
    showInShowcase: true,
  },
  'winter-gloves': {
    productImage: '',
    originalProductImage: '',
    isTransparentCutout: false,
    iconKey: 'snowflake',
    accentColor: '#174D82',
    stageVariant: 'industrial-slate',
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: -4,
    shortLabel: 'Thermal Cold Sites',
    showInShowcase: false,
  },
  'high-impact-cut-resistant-gloves': {
    productImage: '/src/assets/images/cutouts/cut-resistant-glove.png',
    originalProductImage: '/src/assets/images/cutout_cut_resistant_glove_1798195665745.jpg',
    isTransparentCutout: true,
    iconKey: 'shield',
    accentColor: '#F5B820',
    stageVariant: 'frame-grid',
    imageScale: 1.04,
    imageOffsetX: 15,
    imageOffsetY: -8,
    overflowAmount: 22,
    imageRotation: 5,
    shortLabel: 'HPPE & Cut Protection',
    showInShowcase: true,
  },
  'cotton-gloves': {
    productImage: '',
    originalProductImage: '',
    isTransparentCutout: false,
    iconKey: 'layers',
    accentColor: '#64748B',
    stageVariant: 'frame-grid',
    imageScale: 1.02,
    imageOffsetX: 10,
    imageOffsetY: -4,
    overflowAmount: 18,
    imageRotation: 2,
    shortLabel: 'Breathable Liners',
    showInShowcase: false,
  },
};

export const FALLBACK_VARIANT_CYCLE: CategoryStageVariant[] = [
  'diagonal-charcoal',
  'split-angle',
  'architectural-light',
  'industrial-slate',
  'chevron-graphite',
  'frame-grid',
];

export function clampNumber(value: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function isValidHexColor(hex?: string): boolean {
  return Boolean(hex && /^#[0-9a-fA-F]{6}$/.test(hex.trim()));
}

function channelToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Ensures category kicker text maintains strong contrast on both dark charcoal/slate
 * and warm off-white/stone stages regardless of which brand accent color is selected.
 */
export function getAccessibleKickerColor(accentHex: string, isDarkStage: boolean): string {
  const safe = isValidHexColor(accentHex) ? accentHex.trim() : '#F5B820';
  const r = parseInt(safe.slice(1, 3), 16);
  const g = parseInt(safe.slice(3, 5), 16);
  const b = parseInt(safe.slice(5, 7), 16);
  const luminance =
    0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);

  if (isDarkStage && luminance < 0.25) {
    // Lift dark accents (e.g. Industrial Blue #174D82) toward crisp ice-tint for dark panels
    const mix = (ch: number) => Math.round(ch + (255 - ch) * 0.56);
    return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
  }

  if (!isDarkStage && luminance > 0.32) {
    // Deepen bright accents (e.g. Safety Gold #F5B820) for sharp legibility on light slabs
    const mix = (ch: number) => Math.round(ch * 0.56);
    return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
  }

  return safe;
}

/**
 * Checks whether an image path is PNG or WebP (formats capable of carrying alpha transparency).
 * Does NOT claim a PNG is guaranteed transparent, only identifies transparency-capable formats.
 */
export function isTransparencyCapableUrl(url?: string): boolean {
  if (!url) return false;
  const clean = url.split('?')[0].toLowerCase();
  return clean.endsWith('.png') || clean.endsWith('.webp');
}

/**
 * Merges category showcase settings with slug-level defaults so newly added
 * categories automatically receive a refined industrial composition out of the box.
 */
export function resolveCategoryShowcase(
  category: Pick<Category, 'slug' | 'image' | 'showcase' | 'displayOrder'>,
  indexFallback = 0
): ResolvedShowcaseConfig {
  const preset = DEFAULT_SHOWCASE_BY_SLUG[category.slug] || {};
  const custom = category.showcase || {};

  const variantId =
    custom.stageVariant ||
    preset.stageVariant ||
    FALLBACK_VARIANT_CYCLE[indexFallback % FALLBACK_VARIANT_CYCLE.length];

  const variantMeta = STAGE_VARIANTS.find((v) => v.id === variantId) || STAGE_VARIANTS[0];
  const rawAccent = custom.accentColor || preset.accentColor || '#F5B820';
  const accentColor = isValidHexColor(rawAccent) ? rawAccent : '#F5B820';

  const productImage =
    custom.productImage !== undefined
      ? custom.productImage
      : preset.productImage ?? '';

  const originalProductImage =
    custom.originalProductImage !== undefined
      ? custom.originalProductImage
      : preset.originalProductImage ?? '';

  const isTransparentCutout = Boolean(
    custom.isTransparentCutout ?? (productImage ? isTransparencyCapableUrl(productImage) : preset.isTransparentCutout)
  );

  return {
    productImage,
    originalProductImage,
    isTransparentCutout,
    iconUrl: custom.iconUrl || preset.iconUrl || '',
    iconKey: custom.iconKey || preset.iconKey || 'shield',
    accentColor,
    stageVariant: variantId,
    imageScale: clampNumber(custom.imageScale ?? preset.imageScale, 0.7, 1.65, 1.16),
    imageOffsetX: clampNumber(custom.imageOffsetX ?? preset.imageOffsetX, -40, 40, 14),
    imageOffsetY: clampNumber(custom.imageOffsetY ?? preset.imageOffsetY, -45, 35, -16),
    overflowAmount: clampNumber(custom.overflowAmount ?? preset.overflowAmount, 0, 50, 24),
    imageRotation: clampNumber(custom.imageRotation ?? preset.imageRotation, -25, 25, -4),
    shortLabel: custom.shortLabel || preset.shortLabel || 'Industrial Series',
    showInShowcase:
      custom.showInShowcase !== undefined
        ? custom.showInShowcase
        : preset.showInShowcase ?? indexFallback < 6,
    isDarkStage: variantMeta.isDark,
  };
}

/**
 * Computes safe CSS transform parameters for Layer 2 (the overlapping product image).
 */
export function computeProductLayerStyle(config: ResolvedShowcaseConfig): {
  topOffsetPx: number;
  transform: string;
  hoverLiftPx: number;
} {
  // Higher overflow pushes the cutout boldly above the top edge of the geometric stage.
  const topOffsetPx = -Math.round((config.overflowAmount / 100) * 180);
  const translateX = `${config.imageOffsetX}%`;
  const translateY = `${config.imageOffsetY}%`;
  const transform = `translate3d(${translateX}, ${translateY}, 0) rotate(${config.imageRotation}deg) scale(${config.imageScale})`;
  const hoverLiftPx = 10 + Math.round(config.overflowAmount * 0.14);

  return { topOffsetPx, transform, hoverLiftPx };
}

/**
 * Splits active root categories into the initial featured 6-category showcase
 * and the complete category catalog list.
 */
export function splitShowcaseCategories(categories: Category[]): {
  featured: Category[];
  all: Category[];
  hasExtra: boolean;
} {
  const roots = categories
    .filter((c) => !c.parentId && c.active && !c.archived)
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));

  const flagged = roots.filter((c, i) => resolveCategoryShowcase(c, i).showInShowcase);
  const featured = flagged.length >= 3 ? flagged.slice(0, 6) : roots.slice(0, 6);

  return {
    featured,
    all: roots,
    hasExtra: roots.length > featured.length,
  };
}

/**
 * Returns a clean concise display name for compact editorial cards.
 */
export function formatShowcaseCategoryTitle(name: string): string {
  if (name === 'High-Impact & Cut-Resistant Gloves') return 'Cut Resistant Gloves';
  if (name === 'High-Performance Gloves') return 'Hi-Performance Gloves';
  return name;
}
