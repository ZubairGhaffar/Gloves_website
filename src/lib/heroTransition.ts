import type { HeroSlide } from './types';

export interface HeroGridCell {
  id: string;
  col: number;
  row: number;
  image: string;
  alt: string;
  isCenter: boolean;
}

export interface ClipInsetPercent {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SplitWord {
  word: string;
  chars: string[];
  index: number;
}

/**
 * Centralized hero slide defaults.
 * Used as a fallback when the CMS API returns no active slides, and documents
 * the slide data shape so copy/media updates remain easy from one place.
 */
export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'default-assembly',
    title: 'Precision in Every Pair',
    subtitle: 'Assembly Gloves',
    description:
      'Supple grain leather and breathable utility gloves engineered for dexterity across automotive, electronics, and assembly lines.',
    desktopImage: '/src/assets/images/hero_assembly_gloves_1798190449855.jpg',
    mobileImage: '/src/assets/images/hero_assembly_gloves_1798190449855.jpg',
    categorySlug: 'assembly-gloves',
    primaryCtaLabel: 'Explore Assembly Gloves',
    primaryCtaHref: '/products?category=assembly-gloves',
    secondaryCtaLabel: 'Request a Quote',
    secondaryCtaHref: '/quote',
    textAlignment: 'left',
    overlayOpacity: 0.6,
    displayOrder: 1,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'default-welding',
    title: 'Built for Demanding Industries',
    subtitle: 'Welding Gloves',
    description:
      'Heavy split cowhide gauntlets and goatskin TIG gloves built to support demanding fabrication and metalworking environments.',
    desktopImage: '/src/assets/images/hero_welding_gloves_1798190449518.jpg',
    mobileImage: '/src/assets/images/hero_welding_gloves_1798190449518.jpg',
    categorySlug: 'welding-gloves',
    primaryCtaLabel: 'View Welding Series',
    primaryCtaHref: '/products?category=welding-gloves',
    secondaryCtaLabel: 'Request a Quote',
    secondaryCtaHref: '/quote',
    textAlignment: 'left',
    overlayOpacity: 0.64,
    displayOrder: 2,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'default-high-performance',
    title: 'Engineered for Extreme Performance',
    subtitle: 'High-Performance Gloves',
    description:
      'Technical mechanics and synthetic-palm work gloves designed for high-grip control, ergonomic fit, and long-shift durability.',
    desktopImage: '/src/assets/images/cat_high_performance_gloves_1798190452649.jpg',
    mobileImage: '/src/assets/images/cat_high_performance_gloves_1798190452649.jpg',
    categorySlug: 'high-performance-gloves',
    primaryCtaLabel: 'Explore High-Performance',
    primaryCtaHref: '/products?category=high-performance-gloves',
    secondaryCtaLabel: 'Download Catalog',
    secondaryCtaHref: '/catalog',
    textAlignment: 'left',
    overlayOpacity: 0.58,
    displayOrder: 3,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'default-oil-gas',
    title: 'Protection Without Compromise',
    subtitle: 'Oil & Gas Gloves',
    description:
      'Dorsal-impact rig protection and textured grip palms manufactured for upstream energy, mining, and offshore crews.',
    desktopImage: '/src/assets/images/hero_oil_gas_gloves_1798190450717.jpg',
    mobileImage: '/src/assets/images/hero_oil_gas_gloves_1798190450717.jpg',
    categorySlug: 'oil-and-gas-gloves',
    primaryCtaLabel: 'Explore Oil & Gas',
    primaryCtaHref: '/products?category=oil-and-gas-gloves',
    secondaryCtaLabel: 'Request a Quote',
    secondaryCtaHref: '/quote',
    textAlignment: 'left',
    overlayOpacity: 0.62,
    displayOrder: 4,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'default-impact-cut',
    title: 'Confidence in High-Risk Tasks',
    subtitle: 'Impact & Cut-Resistant',
    description:
      'Reinforced HPPE knit shells paired with molded TPR knuckle protection for sharp-edge handling and heavy mechanical operations.',
    desktopImage: '/src/assets/images/hero_impact_cut_gloves_1798190451280.jpg',
    mobileImage: '/src/assets/images/hero_impact_cut_gloves_1798190451280.jpg',
    categorySlug: 'high-impact-cut-resistant-gloves',
    primaryCtaLabel: 'View Impact Series',
    primaryCtaHref: '/products?category=high-impact-cut-resistant-gloves',
    secondaryCtaLabel: 'Request a Quote',
    secondaryCtaHref: '/quote',
    textAlignment: 'left',
    overlayOpacity: 0.6,
    displayOrder: 5,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'default-custom-oem',
    title: 'Your Safety. Our Commitment.',
    subtitle: 'Custom OEM Manufacturing',
    description:
      'Private-label glove manufacturing from leather tanning and custom stitching to branded export packaging built to your spec.',
    desktopImage: '/src/assets/images/hero_custom_manufacturing_1798190451797.jpg',
    mobileImage: '/src/assets/images/hero_custom_manufacturing_1798190451797.jpg',
    categorySlug: '',
    primaryCtaLabel: 'Configure Custom Order',
    primaryCtaHref: '/custom-manufacturing',
    secondaryCtaLabel: 'About Our Facility',
    secondaryCtaHref: '/about',
    textAlignment: 'left',
    overlayOpacity: 0.68,
    displayOrder: 6,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
];

/**
 * Returns active slides sorted by displayOrder, falling back to DEFAULT_HERO_SLIDES
 * if no usable slides are passed in.
 */
export function normalizeHeroSlides(slides?: HeroSlide[]): HeroSlide[] {
  const usable = (slides || [])
    .filter((s) => s && s.active !== false && Boolean(s.desktopImage || s.mobileImage))
    .slice()
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  return usable.length > 0 ? usable : DEFAULT_HERO_SLIDES;
}

/**
 * Safe wrap-around slide index calculation.
 */
export function computeSlideIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

/**
 * Zero-padded slide counter formatted like "01 / 06".
 */
export function formatSlideCounter(index: number, total: number): { current: string; total: string } {
  const safeTotal = Math.max(0, total);
  const safeCurrent = safeTotal > 0 ? computeSlideIndex(index, 0, safeTotal) + 1 : 0;
  const pad = Math.max(2, String(safeTotal).length);
  return {
    current: String(safeCurrent).padStart(pad, '0'),
    total: String(safeTotal).padStart(pad, '0'),
  };
}

/**
 * Splits a headline or label into words and characters while preserving natural
 * word wrapping boundaries for clean GSAP staggered reveals.
 */
export function splitTextIntoWords(text: string): SplitWord[] {
  const trimmed = (text || '').trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/).map((word, index) => ({
    word,
    chars: Array.from(word),
    index,
  }));
}

/**
 * Builds a symmetrical grid of columns x rows using slide imagery, guaranteeing
 * that the exact center cell displays the active hero slide image (index 0)
 * and adjacent tiles avoid repeating the exact same photo unnecessarily.
 */
export function buildGridCells(
  slides: HeroSlide[],
  cols: number,
  rows: number,
  targetSlideIndex = 0,
): HeroGridCell[] {
  const safeSlides = normalizeHeroSlides(slides);
  const total = safeSlides.length;
  const centerCol = Math.floor(cols / 2);
  const centerRow = Math.floor(rows / 2);
  const safeTarget = computeSlideIndex(targetSlideIndex, 0, total);

  const cells: HeroGridCell[] = [];
  let cursor = 1;

  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const isCenter = col === centerCol && row === centerRow;
      let slideIdx: number;

      if (isCenter) {
        slideIdx = safeTarget;
      } else {
        // Offset by column and row so neighboring cells show varied photography.
        const rawIdx = (safeTarget + cursor + col * 2 + row) % total;
        slideIdx = rawIdx === safeTarget && total > 1 ? (rawIdx + 1) % total : rawIdx;
        cursor += 1;
      }

      const slide = safeSlides[slideIdx];
      cells.push({
        id: `grid-c${col}-r${row}`,
        col,
        row,
        image: slide.desktopImage || slide.mobileImage || DEFAULT_HERO_SLIDES[0].desktopImage,
        alt: slide.title,
        isCenter,
      });
    }
  }

  return cells;
}

/**
 * Determines opposing vertical travel direction (-1 = up, 1 = down) for each
 * grid column so neighboring columns sweep cinematically in opposite directions.
 */
export function getColumnDriftDirection(colIndex: number, centerCol: number): -1 | 1 {
  const dist = Math.abs(colIndex - centerCol);
  if (dist === 0) return -1;
  return colIndex % 2 === 0 ? -1 : 1;
}

/**
 * Converts a target tile's bounding rect relative to the hero stage into CSS
 * clip-path inset percentages so the full-bleed hero image expands seamlessly
 * out of the grid slot with zero aspect-ratio distortion.
 */
export function computeClipInsetFromRect(stageRect: RectLike, tileRect: RectLike): ClipInsetPercent {
  if (stageRect.width <= 0 || stageRect.height <= 0) {
    return { top: 0, right: 0, bottom: 0, left: 0 };
  }

  const clamp = (n: number) => Math.max(0, Math.min(100, Number(n.toFixed(3))));
  const top = ((tileRect.top - stageRect.top) / stageRect.height) * 100;
  const left = ((tileRect.left - stageRect.left) / stageRect.width) * 100;
  const right =
    ((stageRect.left + stageRect.width - (tileRect.left + tileRect.width)) / stageRect.width) * 100;
  const bottom =
    ((stageRect.top + stageRect.height - (tileRect.top + tileRect.height)) / stageRect.height) * 100;

  return {
    top: clamp(top),
    right: clamp(right),
    bottom: clamp(bottom),
    left: clamp(left),
  };
}

/**
 * Formats ClipInsetPercent into a valid CSS `inset(...)` value.
 */
export function formatInsetClipPath(inset: ClipInsetPercent): string {
  return `inset(${inset.top}% ${inset.right}% ${inset.bottom}% ${inset.left}%)`;
}

/**
 * Picks the best responsive image URL for a given viewport width.
 */
export function getSlideImageUrl(slide: HeroSlide, isMobile: boolean): string {
  if (isMobile && slide.mobileImage) return slide.mobileImage;
  return slide.desktopImage || slide.mobileImage || DEFAULT_HERO_SLIDES[0].desktopImage;
}
