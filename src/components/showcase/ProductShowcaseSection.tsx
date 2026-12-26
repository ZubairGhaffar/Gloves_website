import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { Category } from '../../lib/types';
import { splitShowcaseCategories } from '../../lib/categoryShowcase';
import { ProductCategoryComposition } from './ProductCategoryComposition';

interface ProductShowcaseSectionProps {
  categories: Category[];
  isLoading?: boolean;
}

/**
 * Branded industrial glove category showcase where transparent product images
 * physically extend outside their geometric background frames.
 * Renders a balanced 3×2 desktop grid (6 featured categories) initially with
 * an optional expand toggle to view all active categories.
 */
export function ProductShowcaseSection({
  categories,
  isLoading = false,
}: ProductShowcaseSectionProps) {
  const [showAll, setShowAll] = useState(false);

  const { featured, all, hasExtra } = useMemo(
    () => splitShowcaseCategories(categories),
    [categories]
  );

  const visibleCategories = showAll ? all : featured;

  return (
    <section
      aria-labelledby="working-gloves-showcase-heading"
      className="py-20 sm:py-28 bg-[#F4F5F7] industrial-surface-light overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#174D82] mb-2.5">
              Export Catalogue
            </p>
            <h2
              id="working-gloves-showcase-heading"
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#101820] tracking-tight leading-[0.98]"
            >
              Featured Product Lines
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {/* Precision-manufactured industrial gloves, leather goods, and export-ready product lines staged for global distributors and private-label partners. */}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {hasExtra && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 hover:border-[#101820] bg-white text-[#101820] text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{showAll ? `Show Featured (${featured.length})` : `View All ${all.length} Categories`}</span>
                {showAll ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#101820] hover:bg-[#174D82] text-white text-xs font-semibold tracking-wide transition-colors whitespace-nowrap"
            >
              <span>Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F5B820]" />
            </Link>
          </div>
        </div>

        {/* Unclipped Layered Compositions Grid (3 Desktop / 2 Tablet / 1 Mobile) */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-24 pt-12">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[320px] sm:h-[340px] bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="py-16 text-center border border-slate-200 bg-white">
            <p className="text-sm text-slate-600">No active product categories found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-24 sm:gap-y-28 lg:gap-y-28 pt-10 sm:pt-14 overflow-visible">
            {visibleCategories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.48,
                  delay: Math.min((idx % 3) * 0.08, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="overflow-visible px-1 sm:px-0"
              >
                <ProductCategoryComposition category={cat} index={idx} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
