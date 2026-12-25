import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Category } from '../../lib/types';
import {
  formatShowcaseCategoryTitle,
  getAccessibleKickerColor,
  resolveCategoryShowcase,
  type ResolvedShowcaseConfig,
} from '../../lib/categoryShowcase';
import { GeometricBackground } from './GeometricBackground';
import { ProductImageLayer } from './ProductImageLayer';
import { CategoryIconMark } from './CategoryIconMark';

interface ProductCategoryCompositionProps {
  category: Category;
  index?: number;
  /** Optional live config override used by the Admin Category Composition Editor preview */
  configOverride?: ResolvedShowcaseConfig;
  /** Disable link navigation when used inside the admin live preview */
  previewMode?: boolean;
  /** Optional dashed outline around the Layer 1 frame boundary in admin preview */
  showGuideBorder?: boolean;
}

/**
 * Three-layer export product category composition:
 * - Layer 1: GeometricBackground (smaller sculpted architectural plaque anchored bottom-left)
 * - Layer 2: ProductImageLayer (unclipped transparent PNG extending boldly OUTSIDE top & right edges)
 * - Layer 3: Branding (anchored cleanly inside the plaque safe zone)
 */
export function ProductCategoryComposition({
  category,
  index = 0,
  configOverride,
  previewMode = false,
  showGuideBorder = false,
}: ProductCategoryCompositionProps) {
  const config = configOverride ?? resolveCategoryShowcase(category, index);
  const displayName = formatShowcaseCategoryTitle(category.name);
  const isDark = config.isDarkStage;

  const titleColor = isDark ? 'text-white' : 'text-[#101820]';
  const descColor = isDark ? 'text-white/70' : 'text-slate-600';
  const kickerColor = isDark ? 'text-white/60' : 'text-slate-500';
  const actionColor = isDark ? 'text-white' : 'text-[#101820]';
  const kickerTextColor = getAccessibleKickerColor(config.accentColor, isDark);
  const indexNum = String(category.displayOrder || index + 1).padStart(2, '0');

  const content = (
    <div className="group relative h-[320px] sm:h-[340px] w-full overflow-visible transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
      {/* Layer 1: Compact Sculpted Geometric Background Plaque */}
      <GeometricBackground
        variant={config.stageVariant}
        accentColor={config.accentColor}
        showGuideBorder={showGuideBorder}
      />

      {/* Layer 2: Unclipped Floating Product Cutout (Extends Outside Top & Right of Plaque) */}
      <ProductImageLayer
        name={category.name}
        config={config}
        interactive={!previewMode}
      />

      {/* Layer 3: Editorial Branding — anchored neatly inside the smaller sculpted plaque */}
      <div className="absolute left-0 right-[12%] sm:right-[14%] bottom-0 top-[21%] sm:top-[23%] z-30 px-5 sm:px-6 pt-6 sm:pt-7 pb-5 sm:pb-6 flex flex-col justify-between pointer-events-none">
        {/* Top-left small category icon & editorial index */}
        <div className="flex items-center gap-2.5">
          <CategoryIconMark
            iconUrl={config.iconUrl}
            iconKey={config.iconKey}
            accentColor={kickerTextColor}
            isDarkStage={isDark}
          />
          <span className={`font-mono text-[11px] font-medium tabular-nums ${kickerColor}`}>
            {indexNum}
          </span>
        </div>

        {/* Bottom-left title, supporting copy & Explore Collection reveal */}
        <div className="max-w-[68%] sm:max-w-[66%]">
          <p
            className="text-[10.5px] font-semibold tracking-[0.12em] uppercase mb-1"
            style={{ color: kickerTextColor }}
          >
            {config.shortLabel}
          </p>

          <h3
            className={`font-display text-[26px] sm:text-[30px] font-bold leading-[0.98] tracking-tight transition-transform duration-300 group-hover:translate-x-1 ${titleColor}`}
          >
            {displayName}
          </h3>

          <p className={`mt-2 text-xs leading-relaxed line-clamp-2 ${descColor}`}>
            {category.description}
          </p>

          <div
            className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide transition-colors duration-300 ${actionColor}`}
          >
            <span
              className="relative pb-0.5"
              style={{
                borderBottom: `1.5px solid ${kickerTextColor}`,
              }}
            >
              Explore Collection
            </span>
            <ArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5"
              style={{ color: kickerTextColor }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );

  if (previewMode) {
    return content;
  }

  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="block overflow-visible focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B820] focus-visible:ring-offset-4"
      aria-label={`Explore ${category.name} collection`}
    >
      {content}
    </Link>
  );
}
