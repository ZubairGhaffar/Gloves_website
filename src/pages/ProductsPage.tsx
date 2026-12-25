import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, LayoutGrid, List, X, RotateCcw } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Category, PaginatedResponse, Product } from '../lib/types';
import { buildCatalogSearchParams } from '../lib/utils';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DynamicSEO } from '../components/DynamicSEO';

interface FacetsResponse {
  materials: string[];
  sizes: string[];
  industries: string[];
  features: string[];
  certifications: string[];
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const subcategory = searchParams.get('subcategory') || '';
  const material = searchParams.get('material') || '';
  const size = searchParams.get('size') || '';
  const industry = searchParams.get('industry') || '';
  const feature = searchParams.get('feature') || '';
  const certification = searchParams.get('certification') || '';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || '1') || 1;

  const [searchInput, setSearchInput] = useState(q);

  const { data: catData } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/categories'),
  });

  const { data: facets } = useQuery({
    queryKey: ['product-facets'],
    queryFn: () => apiRequest<FacetsResponse>('/api/products/facets'),
  });

  const queryStr = buildCatalogSearchParams({
    q,
    category,
    subcategory,
    material,
    size,
    industry,
    feature,
    certification,
    sort,
    page,
  }).toString();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-products', queryStr],
    queryFn: () => apiRequest<PaginatedResponse<Product>>(`/api/products?${queryStr}&limit=12`),
  });

  const updateFilter = (patch: Record<string, string | number | undefined>) => {
    const next = buildCatalogSearchParams({
      q,
      category,
      subcategory,
      material,
      size,
      industry,
      feature,
      certification,
      sort,
      page: 1,
      ...patch,
    });
    setSearchParams(next);
  };

  const clearAll = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const categories = catData?.items || [];
  const rootCategories = categories.filter((c) => !c.parentId);
  const selectedCategoryObj = categories.find((c) => c.slug === category);
  const subcategories = selectedCategoryObj
    ? categories.filter((c) => c.parentId === selectedCategoryObj.id)
    : [];

  const activeFilterCount = [q, category, subcategory, material, size, industry, feature, certification].filter(Boolean).length;

  const renderFilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <label htmlFor="catalog-category" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
          Category
        </label>
        <select
          id="catalog-category"
          value={category}
          onChange={(e) => updateFilter({ category: e.target.value, subcategory: '' })}
          className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
        >
          <option value="">All Categories</option>
          {rootCategories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} ({c.productCount ?? 0})
            </option>
          ))}
        </select>
      </div>

      {subcategories.length > 0 && (
        <div>
          <label htmlFor="catalog-subcategory" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
            Subcategory
          </label>
          <select
            id="catalog-subcategory"
            value={subcategory}
            onChange={(e) => updateFilter({ subcategory: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
          >
            <option value="">All Subcategories</option>
            {subcategories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {facets && facets.materials.length > 0 && (
        <div>
          <label htmlFor="catalog-material" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
            Material
          </label>
          <select
            id="catalog-material"
            value={material}
            onChange={(e) => updateFilter({ material: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
          >
            <option value="">Any Material</option>
            {facets.materials.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      )}

      {facets && facets.sizes.length > 0 && (
        <div>
          <label htmlFor="catalog-size" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
            Size
          </label>
          <select
            id="catalog-size"
            value={size}
            onChange={(e) => updateFilter({ size: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
          >
            <option value="">Any Size</option>
            {facets.sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      {facets && facets.industries.length > 0 && (
        <div>
          <label htmlFor="catalog-industry" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
            Industry / Application
          </label>
          <select
            id="catalog-industry"
            value={industry}
            onChange={(e) => updateFilter({ industry: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
          >
            <option value="">Any Industry</option>
            {facets.industries.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
      )}

      {facets && facets.features.length > 0 && (
        <div>
          <label htmlFor="catalog-feature" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
            Protection Feature
          </label>
          <select
            id="catalog-feature"
            value={feature}
            onChange={(e) => updateFilter({ feature: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
          >
            <option value="">Any Feature</option>
            {facets.features.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      )}

      {facets && facets.certifications.length > 0 && (
        <div>
          <label htmlFor="catalog-cert" className="block text-xs font-bold text-[#101820] uppercase tracking-wider mb-2">
            Verified Certification
          </label>
          <select
            id="catalog-cert"
            value={certification}
            onChange={(e) => updateFilter({ certification: e.target.value })}
            className="w-full px-3 py-2.5 bg-white border border-slate-300 text-sm text-[#101820] focus:outline-none focus:border-[#174D82]"
          >
            <option value="">Any Certification</option>
            {facets.certifications.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      )}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-300 text-xs font-semibold text-[#101820] hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear All Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <>
      <DynamicSEO
        title={selectedCategoryObj ? `${selectedCategoryObj.name} Catalog` : 'Industrial Gloves Catalog'}
        description="Browse industrial safety gloves by category, material, size, industry, and protection feature. Request bulk B2B quotations with no account required."
      />

      {/* Page Header */}
      <section className="bg-[#101820] text-white industrial-grid py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { label: 'Products', to: '/products' },
              ...(selectedCategoryObj ? [{ label: selectedCategoryObj.name }] : []),
            ]}
          />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            {selectedCategoryObj ? selectedCategoryObj.name : 'Industrial Gloves Catalog'}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/70 max-w-2xl">
            {selectedCategoryObj?.description ||
              'Search by article number, material, or application. Sample catalog entries display pending client verification until final specs are confirmed.'}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Toolbar */}
          <div className="bg-white border border-slate-200 p-4 mb-8 flex flex-col lg:flex-row lg:items-center gap-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateFilter({ q: searchInput.trim() });
              }}
              className="flex-1 flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search product name or SKU (e.g. ZE-WLD-201)..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#101820] text-white text-xs font-semibold hover:bg-[#174D82] transition-colors whitespace-nowrap cursor-pointer"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-2 px-3 py-2 border border-slate-300 text-xs font-semibold text-[#101820] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </button>

              <p className="text-xs text-slate-500 tabular-nums">
                {data?.total ?? 0} product{(data?.total ?? 0) === 1 ? '' : 's'}
              </p>

              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => updateFilter({ sort: e.target.value })}
                className="px-3 py-2 border border-slate-300 bg-white text-xs font-medium text-[#101820] focus:outline-none focus:border-[#174D82]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="alpha">Sort: A – Z</option>
                <option value="alpha-desc">Sort: Z – A</option>
              </select>

              <div className="inline-flex border border-slate-300">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  className={`p-2 cursor-pointer ${view === 'grid' ? 'bg-[#101820] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                  className={`p-2 cursor-pointer ${view === 'list' ? 'bg-[#101820] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Desktop filter sidebar */}
            <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
                <h2 className="font-display text-xl font-bold text-[#101820]">Filter Catalog</h2>
              </div>
              {renderFilterSidebar()}
            </aside>

            {/* Mobile expandable filters */}
            {mobileFiltersOpen && (
              <div className="lg:hidden bg-white border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold text-[#101820]">Filters</h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                    className="p-1 text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {renderFilterSidebar()}
              </div>
            )}

            {/* Results */}
            <div className="lg:col-span-9">
              {isError && (
                <div className="bg-white border border-red-200 p-8 text-center">
                  <p className="text-sm text-red-700 font-medium">Unable to load products from the server.</p>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 px-5 py-2 bg-[#101820] text-white text-xs font-semibold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {isLoading && (
                <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5' : 'space-y-4'}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-white border border-slate-200 h-80 animate-pulse" />
                  ))}
                </div>
              )}

              {!isLoading && !isError && data && data.items.length === 0 && (
                <div className="bg-white border border-slate-200 p-12 text-center">
                  <h3 className="font-display text-3xl font-bold text-[#101820]">No matching gloves found</h3>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    Try adjusting your search keywords or clearing active filters to explore our full manufacturing catalog.
                  </p>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-6 px-5 py-2.5 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer"
                  >
                    Reset Catalog Filters
                  </button>
                </div>
              )}

              {!isLoading && !isError && data && data.items.length > 0 && (
                <>
                  <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5' : 'space-y-4'}>
                    {data.items.map((product) => (
                      <ProductCard key={product.id} product={product} view={view} />
                    ))}
                  </div>

                  {data.totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={data.page <= 1}
                        onClick={() => updateFilter({ page: data.page - 1 })}
                        className="px-4 py-2 border border-slate-300 bg-white text-xs font-semibold disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
                      >
                        Previous
                      </button>
                      <span className="px-4 text-xs font-mono text-slate-600 tabular-nums">
                        Page {data.page} of {data.totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={data.page >= data.totalPages}
                        onClick={() => updateFilter({ page: data.page + 1 })}
                        className="px-4 py-2 border border-slate-300 bg-white text-xs font-semibold disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
