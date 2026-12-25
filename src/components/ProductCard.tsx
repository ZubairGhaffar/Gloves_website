import { Link } from 'react-router-dom';
import { Plus, ArrowRight } from 'lucide-react';
import type { Product } from '../lib/types';
import { useQuoteStore } from '../store/quoteStore';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  view?: 'grid' | 'list';
}

export function ProductCard({ product, view = 'grid' }: ProductCardProps) {
  const addItem = useQuoteStore((s) => s.addItem);
  const pushToast = useUiStore((s) => s.pushToast);
  const setQuoteDrawerOpen = useUiStore((s) => s.setQuoteDrawerOpen);

  const primaryImg = product.images[0];
  const secondaryImg = product.images[1];

  const handleAddToQuote = () => {
    addItem({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      image: primaryImg,
      size: product.sizes[0] || '',
      color: product.colors[0] || '',
      quantity: 100,
    });
    pushToast(`Added ${product.sku} to quotation basket.`);
    setQuoteDrawerOpen(true);
  };

  if (view === 'list') {
    return (
      <article className="group bg-white border border-slate-200/80 hover:border-[#101820]/30 transition-colors flex flex-col sm:flex-row overflow-hidden">
        <Link
          to={`/products/${product.slug}`}
          className="relative sm:w-64 aspect-[4/3] sm:aspect-auto shrink-0 bg-[#F4F5F7] overflow-hidden"
        >
          <SafeImage
            src={primaryImg}
            alt={product.name}
            fallbackLabel={product.sku}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-mono tabular-nums text-[#174D82] font-medium">{product.sku}</span>
              {product.categoryName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.categoryName}</span>
                </>
              )}
              {product.featured && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#101820] font-medium">Featured</span>
                </>
              )}
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#101820] tracking-tight leading-tight">
              <Link to={`/products/${product.slug}`} className="hover:text-[#174D82] transition-colors">
                {product.name}
              </Link>
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2">
              {product.shortDescription || product.description}
            </p>
            {product.features.length > 0 && (
              <p className="mt-3 text-xs text-slate-500">
                {product.features.slice(0, 3).join(' · ')}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101820] hover:text-[#174D82] transition-colors whitespace-nowrap"
            >
              View Details
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleAddToQuote}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#101820] text-white hover:bg-[#F5B820] hover:text-[#101820] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to Quote
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-[0_12px_30px_-14px_rgba(16,24,32,0.18)] transition-all duration-300 flex flex-col h-full">
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/3] bg-[#F4F5F7] overflow-hidden"
      >
        <SafeImage
          src={primaryImg}
          alt={product.name}
          fallbackLabel={product.sku}
          className={`w-full h-full object-cover transition-all duration-500 ${
            secondaryImg ? 'group-hover:opacity-0 group-hover:scale-105' : 'group-hover:scale-105'
          }`}
        />
        {secondaryImg && (
          <SafeImage
            src={secondaryImg}
            alt={`${product.name} alternate view`}
            fallbackLabel={product.sku}
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
          />
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 min-w-0">
          <span className="font-mono tabular-nums font-medium text-[#174D82] shrink-0">{product.sku}</span>
          {product.categoryName && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.categoryName}</span>
            </>
          )}
        </div>

        <h3 className="font-display text-xl font-semibold text-[#101820] leading-snug tracking-tight mb-2">
          <Link to={`/products/${product.slug}`} className="hover:text-[#174D82] transition-colors line-clamp-2">
            {product.name}
          </Link>
        </h3>

        {product.features.length > 0 && (
          <p className="text-xs text-slate-500 mb-4 line-clamp-1">
            {product.features.slice(0, 3).join(' · ')}
          </p>
        )}

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#101820] hover:text-[#174D82] transition-colors whitespace-nowrap"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleAddToQuote}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#101820] text-white hover:bg-[#F5B820] hover:text-[#101820] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Quote
          </button>
        </div>
      </div>
    </article>
  );
}
