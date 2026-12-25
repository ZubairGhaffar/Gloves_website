import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileDown,
  Maximize2,
  Share2,
  X,
  Plus,
  Minus,
  ClipboardList,
  Mail,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Product } from '../lib/types';
import { useQuoteStore } from '../store/quoteStore';
import { useUiStore } from '../store/uiStore';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const addItem = useQuoteStore((s) => s.addItem);
  const pushToast = useUiStore((s) => s.pushToast);
  const setQuoteDrawerOpen = useUiStore((s) => s.setQuoteDrawerOpen);

  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product-detail', slug],
    queryFn: () => apiRequest<{ product: Product; related: Product[] }>(`/api/products/${slug}`),
    enabled: Boolean(slug),
  });

  const product = data?.product;

  useEffect(() => {
    if (product) {
      setActiveImg(0);
      setSelectedSize(product.sizes[0] || '');
      setSelectedColor(product.colors[0] || '');
      setQuantity(100);
    }
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[4/3] bg-slate-200 animate-pulse" />
          <div className="space-y-4">
            <div className="h-6 w-32 bg-slate-200 animate-pulse" />
            <div className="h-12 w-3/4 bg-slate-200 animate-pulse" />
            <div className="h-28 w-full bg-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-bold text-[#101820]">Product Not Found</h1>
        <p className="mt-3 text-sm text-slate-600">
          This article may have been unpublished or moved. Explore our current catalog below.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block px-6 py-3 bg-[#101820] text-white text-sm font-semibold hover:bg-[#174D82]"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const images = product.images.length > 0 ? product.images : [''];
  const currentImg = images[activeImg] || images[0];

  const handleAddToQuote = () => {
    addItem({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      image: currentImg,
      size: selectedSize,
      color: selectedColor,
      quantity: Math.max(1, quantity),
    });
    pushToast(`Added ${quantity} pairs of ${product.sku} to quotation basket.`);
    setQuoteDrawerOpen(true);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast('Product link copied to clipboard.', 'info');
    } catch {
      pushToast('Share URL ready in your browser address bar.', 'info');
    }
  };

  return (
    <>
      <DynamicSEO
        title={product.seoTitle || `${product.name} (${product.sku})`}
        description={product.seoDescription || product.shortDescription || product.description.slice(0, 155)}
      />

      {/* Breadcrumb bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <Breadcrumbs
            items={[
              { label: 'Products', to: '/products' },
              ...(product.categoryName && product.categorySlug
                ? [{ label: product.categoryName, to: `/products?category=${product.categorySlug}` }]
                : []),
              { label: product.sku },
            ]}
          />
        </div>
      </div>

      {/* Main PDP */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Image Gallery */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className="relative aspect-[4/3] bg-[#F4F5F7] border border-slate-200 overflow-hidden cursor-zoom-in"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomOrigin({ x, y });
                }}
                onMouseLeave={() => setZoomOrigin(null)}
                onClick={() => setLightboxOpen(true)}
              >
                <div
                  className="w-full h-full transition-transform duration-150"
                  style={
                    zoomOrigin
                      ? { transform: 'scale(1.65)', transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                      : undefined
                  }
                >
                  <SafeImage src={currentImg} alt={product.name} fallbackLabel={product.sku} loading="eager" />
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Open fullscreen image gallery"
                  className="absolute bottom-3 right-3 p-2.5 bg-[#101820]/80 text-white hover:bg-[#101820] cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImg(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`aspect-[4/3] border overflow-hidden cursor-pointer ${
                        idx === activeImg ? 'border-[#101820] ring-1 ring-[#101820]' : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage src={img} alt={`${product.name} view ${idx + 1}`} fallbackLabel={product.sku} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Purchase / Quotation Module */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-mono font-semibold text-[#174D82] tabular-nums">{product.sku}</span>
                  {product.categoryName && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{product.categoryName}</span>
                    </>
                  )}
                  {product.isSampleData && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 font-medium">Sample specification</span>
                    </>
                  )}
                </div>
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#101820] leading-[1.05] tracking-tight">
                  {product.name}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {product.priceNote && (
                <p className="text-xs font-medium text-slate-600 border-t border-b border-slate-200 py-3">
                  {product.priceNote}
                </p>
              )}

              {/* Size Selector */}
              {product.sizes.length > 0 && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101820] mb-2">
                    Size
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                          selectedSize === s
                            ? 'bg-[#101820] text-[#F5B820] border-[#101820]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-[#101820]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors.length > 0 && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#101820] mb-2">
                    Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                          selectedColor === c
                            ? 'bg-[#101820] text-white border-[#101820]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-[#101820]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & MOQ */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="pdp-qty" className="text-xs font-bold uppercase tracking-wider text-[#101820]">
                    Quantity (Pairs)
                  </label>
                  {product.moq && <span className="text-xs text-slate-500">MOQ: {product.moq}</span>}
                </div>
                <div className="inline-flex items-center border border-slate-300">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 50))}
                    aria-label="Decrease quantity"
                    className="p-3 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="pdp-qty"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-24 text-center font-mono text-sm font-semibold tabular-nums py-2.5 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 50)}
                    aria-label="Increase quantity"
                    className="p-3 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleAddToQuote}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-sm font-bold tracking-wide transition-colors cursor-pointer"
                >
                  <ClipboardList className="w-4 h-4" />
                  Add to Quotation Basket
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to={`/contact?subject=${encodeURIComponent(`Inquiry: ${product.sku} – ${product.name}`)}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-[#101820] text-[#101820] text-xs font-semibold hover:bg-[#101820] hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Request Info
                  </Link>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-slate-300 text-slate-700 text-xs font-semibold hover:border-[#101820] hover:text-[#101820] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share Product
                  </button>
                </div>
                {product.datasheetUrl && (
                  <a
                    href={`${product.datasheetUrl}?download=1`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F4F5F7] hover:bg-slate-200 text-[#174D82] text-xs font-semibold transition-colors"
                  >
                    <FileDown className="w-4 h-4" />
                    Download Technical Datasheet (PDF)
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Technical Specs Grid */}
          <div className="mt-16 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#101820] mb-5">Technical Specifications</h2>
              <dl className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Article Number / SKU</dt>
                  <dd className="font-mono font-semibold text-[#101820] tabular-nums">{product.sku}</dd>
                </div>
                {product.materials.length > 0 && (
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500 font-medium">Materials</dt>
                    <dd className="text-[#101820] text-right">{product.materials.join(', ')}</dd>
                  </div>
                )}
                {product.specifications.map((spec, idx) => (
                  <div key={idx} className="py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500 font-medium">{spec.label}</dt>
                    <dd className="text-[#101820] text-right">{spec.value}</dd>
                  </div>
                ))}
                {product.certifications.length > 0 && (
                  <div className="py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500 font-medium">Verified Certifications</dt>
                    <dd className="text-[#174D82] font-semibold text-right">{product.certifications.join(', ')}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="space-y-8">
              {product.features.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl font-bold text-[#101820] mb-4">Key Features</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                    {product.features.map((f) => (
                      <li key={f} className="py-2 border-b border-slate-200">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.industries.length > 0 && (
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#101820] mb-3">Recommended Industries</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{product.industries.join(' · ')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related products */}
      {data.related.length > 0 && (
        <section className="py-16 bg-[#F4F5F7] border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101820] mb-8">
              Related Industrial Gloves
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.related.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-[100] bg-[#101820]/95 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen product gallery"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen gallery"
              className="absolute top-5 right-5 p-3 text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-w-5xl w-full max-h-[85vh]"
            >
              <SafeImage
                src={currentImg}
                alt={product.name}
                fallbackLabel={product.sku}
                className="w-full max-h-[82vh] object-contain mx-auto"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
