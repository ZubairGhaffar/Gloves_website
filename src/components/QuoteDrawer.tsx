import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2, Minus, Plus, ArrowRight, ClipboardList } from 'lucide-react';
import { useQuoteStore } from '../store/quoteStore';
import { useUiStore } from '../store/uiStore';
import { getTotalBasketUnits } from '../lib/utils';
import { SafeImage } from './SafeImage';

export function QuoteDrawer() {
  const open = useUiStore((s) => s.quoteDrawerOpen);
  const setOpen = useUiStore((s) => s.setQuoteDrawerOpen);
  const { items, updateQuantity, removeItem } = useQuoteStore();
  const totalUnits = getTotalBasketUnits(items);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" aria-modal="true" aria-label="Quotation Basket">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#101820]/60 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#101820] text-white">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-wide">Quotation Basket</h2>
                <p className="text-xs text-white/65 tabular-nums">
                  {items.length} line item{items.length === 1 ? '' : 's'} · {totalUnits.toLocaleString()} pairs est.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close quotation basket"
                className="p-2 text-white/75 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-slate-200">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ClipboardList className="w-10 h-10 text-slate-300 mb-4" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-semibold text-[#101820]">Your basket is empty</h3>
                  <p className="text-sm text-slate-500 mt-2 max-w-xs">
                    Add industrial safety gloves to request bulk FOB/CIF pricing with no account required.
                  </p>
                  <Link
                    to="/products"
                    onClick={() => setOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#101820] text-white text-sm font-semibold hover:bg-[#174D82] transition-colors"
                  >
                    Browse Catalog
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                items.map((item, idx) => (
                  <div key={`${item.productId}-${item.size}-${item.color}-${idx}`} className="py-4 flex gap-4">
                    <div className="w-20 h-20 bg-[#F4F5F7] shrink-0 overflow-hidden border border-slate-200">
                      <SafeImage src={item.image} alt={item.name} fallbackLabel={item.sku} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono text-[#174D82] tabular-nums">{item.sku}</p>
                      <h3 className="text-sm font-semibold text-[#101820] leading-snug line-clamp-2">{item.name}</h3>
                      {(item.size || item.color) && (
                        <p className="text-xs text-slate-500 mt-1">
                          {[item.size, item.color].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-300">
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, Math.max(1, item.quantity - 50))}
                            aria-label={`Decrease quantity for ${item.name}`}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => updateQuantity(idx, Number(e.target.value))}
                            aria-label={`Quantity for ${item.name}`}
                            className="w-16 text-center text-xs font-mono tabular-nums py-1 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, item.quantity + 50)}
                            aria-label={`Increase quantity for ${item.name}`}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-slate-200 bg-[#F4F5F7] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Estimated Total Pairs</span>
                  <span className="font-mono font-semibold text-[#101820] tabular-nums">
                    {totalUnits.toLocaleString()} prs
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  No online payment required. Receive a tailored export quotation from our sales desk.
                </p>
                <div className="grid grid-cols-1 gap-2 pt-1">
                  <Link
                    to="/quote"
                    onClick={() => setOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] font-semibold text-sm transition-colors"
                  >
                    Review &amp; Submit Quotation
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="w-full px-5 py-2.5 text-xs font-semibold text-[#101820] hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
