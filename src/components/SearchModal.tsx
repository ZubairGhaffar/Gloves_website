import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';
import type { PaginatedResponse, Product } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from './SafeImage';

export function SearchModal() {
  const open = useUiStore((s) => s.searchModalOpen);
  const setOpen = useUiStore((s) => s.setSearchModalOpen);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query.trim()), 200);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const { data, isFetching } = useQuery({
    queryKey: ['quick-search', debounced],
    queryFn: () =>
      apiRequest<PaginatedResponse<Product>>(`/api/products?q=${encodeURIComponent(debounced)}&limit=6`),
    enabled: open && debounced.length >= 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products';
    setOpen(false);
    navigate(target);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-start justify-center pt-20 px-4" role="dialog" aria-modal="true" aria-label="Search Products">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#101820]/70 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="flex items-center border-b border-slate-200 px-5">
              <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by glove name, article number (SKU), or material..."
                className="flex-1 px-4 py-4 text-base text-[#101820] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="p-2 text-slate-500 hover:text-[#101820] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="max-h-96 overflow-y-auto p-4">
              {!debounced && (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Try searching for <strong className="text-[#101820]">welding</strong>,{' '}
                  <strong className="text-[#101820]">TPR</strong>, or{' '}
                  <strong className="text-[#101820]">ZE-ASM-101</strong>.
                </p>
              )}

              {debounced && isFetching && (
                <div className="space-y-3 py-2">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-16 bg-slate-100 animate-pulse" />
                  ))}
                </div>
              )}

              {debounced && !isFetching && data?.items.length === 0 && (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No matching safety gloves found for "{debounced}".
                </p>
              )}

              {debounced && data && data.items.length > 0 && (
                <div className="divide-y divide-slate-100">
                  {data.items.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        navigate(`/products/${product.slug}`);
                      }}
                      className="w-full flex items-center gap-4 py-3 px-2 hover:bg-[#F4F5F7] transition-colors text-left cursor-pointer"
                    >
                      <div className="w-14 h-12 bg-[#F4F5F7] shrink-0 overflow-hidden">
                        <SafeImage src={product.images[0]} alt={product.name} fallbackLabel={product.sku} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-mono text-[#174D82] tabular-nums">{product.sku}</p>
                        <p className="text-sm font-semibold text-[#101820] truncate">{product.name}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                  <div className="pt-3 text-right">
                    <button
                      type="submit"
                      onClick={handleSubmit}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D82] hover:text-[#101820] cursor-pointer"
                    >
                      View all {data.total} result{data.total === 1 ? '' : 's'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
