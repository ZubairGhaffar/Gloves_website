import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Search,
  Globe,
  ClipboardList,
  Menu,
  X,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';
import type { Category, SiteSettings } from '../lib/types';
import { SUPPORTED_LANGUAGES, applyDocumentDirection } from '../lib/i18n';
import { useQuoteStore } from '../store/quoteStore';
import { useUiStore } from '../store/uiStore';
import { BrandMark } from './BrandMark';
import { SafeImage } from './SafeImage';

export function Header() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const items = useQuoteStore((s) => s.items);
  const setQuoteDrawerOpen = useUiStore((s) => s.setQuoteDrawerOpen);
  const setSearchModalOpen = useUiStore((s) => s.setSearchModalOpen);
  const announcementDismissed = useUiStore((s) => s.announcementDismissed);
  const dismissAnnouncement = useUiStore((s) => s.dismissAnnouncement);

  const [megaOpen, setMegaOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const { data: catData } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/categories'),
  });

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest<SiteSettings>('/api/settings'),
  });

  const rootCategories = (catData?.items || []).filter((c) => !c.parentId);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
    setLangOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code);
    applyDocumentDirection(code);
    setLangOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `text-[13px] font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      active
        ? 'text-[#101820] border-[#F5B820]'
        : 'text-slate-600 border-transparent hover:text-[#101820] hover:border-slate-300'
    }`;

  const showAnnouncement =
    settings?.announcement?.enabled && settings.announcement.text && !announcementDismissed;

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow ${
        scrolled ? 'shadow-[0_4px_20px_-10px_rgba(16,24,32,0.18)]' : 'border-b border-slate-200'
      }`}
    >
      {showAnnouncement && (
        <div className="bg-[#101820] text-white/90 text-xs">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <p className="truncate">
              {settings.announcement.text}{' '}
              {settings.announcement.href && (
                <Link
                  to={settings.announcement.href}
                  className="text-[#F5B820] underline underline-offset-2 hover:text-white ml-1 whitespace-nowrap"
                >
                  {settings.announcement.linkLabel || 'Learn more'}
                </Link>
              )}
            </p>
            <button
              type="button"
              onClick={dismissAnnouncement}
              aria-label="Dismiss announcement"
              className="text-white/60 hover:text-white p-1 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus-visible:outline-[#F5B820]" aria-label="Zenth Enterprises Home">
          <BrandMark />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden xl:flex items-center gap-5" aria-label="Primary navigation">
          <Link to="/" className={navLinkClass(location.pathname === '/')}>
            {t('nav.home')}
          </Link>

          <div
            ref={megaRef}
            className="relative"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen((v) => !v)}
              className={`${navLinkClass(location.pathname.startsWith('/products'))} inline-flex items-center gap-1 cursor-pointer`}
            >
              {t('nav.products')}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {megaOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="fixed left-0 right-0 top-[var(--header-offset,64px)] pt-2 z-50"
                  style={{ top: showAnnouncement ? '100px' : '64px' }}
                >
                  <div className="max-w-[1320px] mx-auto px-6">
                    <div className="bg-white border border-slate-200 shadow-2xl p-6">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                        <div>
                          <h3 className="font-display text-2xl font-bold text-[#101820] tracking-tight">
                            Industrial Safety Glove Categories
                          </h3>
                          <p className="text-xs text-slate-500">
                            Browse our full manufacturing range by application and protection type.
                          </p>
                        </div>
                        <Link
                          to="/products"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D82] hover:text-[#101820] whitespace-nowrap"
                        >
                          View All Products
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-5 gap-4">
                        {rootCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            to={`/products?category=${cat.slug}`}
                            className="group flex items-center gap-3 p-2 hover:bg-[#F4F5F7] transition-colors"
                          >
                            <div className="w-14 h-12 bg-[#F4F5F7] shrink-0 overflow-hidden">
                              <SafeImage
                                src={cat.image}
                                alt={cat.name}
                                fallbackLabel={cat.name}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#101820] group-hover:text-[#174D82] leading-tight line-clamp-2">
                                {cat.name}
                              </p>
                              <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                {cat.productCount ?? 0} product{(cat.productCount ?? 0) === 1 ? '' : 's'}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link to="/about" className={navLinkClass(location.pathname === '/about')}>
            {t('nav.about')}
          </Link>
          <Link to="/custom-manufacturing" className={navLinkClass(location.pathname === '/custom-manufacturing')}>
            {t('nav.custom')}
          </Link>
          <Link to="/exhibitions" className={navLinkClass(location.pathname === '/exhibitions')}>
            {t('nav.exhibitions')}
          </Link>
          <Link to="/certificates" className={navLinkClass(location.pathname === '/certificates')}>
            {t('nav.certificates')}
          </Link>
          <Link to="/catalog" className={navLinkClass(location.pathname === '/catalog')}>
            {t('nav.catalog')}
          </Link>
          <Link to="/contact" className={navLinkClass(location.pathname === '/contact')}>
            {t('nav.contact')}
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            aria-label={t('nav.search')}
            className="p-2 text-slate-600 hover:text-[#101820] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <div ref={langRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-expanded={langOpen}
              aria-label="Select language"
              className="inline-flex items-center gap-1 px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-slate-500" />
              <span>{(i18n.language || 'en').toUpperCase()}</span>
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-1 w-36 bg-white border border-slate-200 shadow-lg py-1 z-50"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-[#F4F5F7] cursor-pointer ${
                        i18n.language === lang.code ? 'font-bold text-[#174D82]' : 'text-slate-700'
                      }`}
                    >
                      <span>{lang.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">{lang.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setQuoteDrawerOpen(true)}
            aria-label={`${t('nav.basket')} (${items.length} items)`}
            className="relative p-2 text-slate-700 hover:text-[#101820] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ClipboardList className="w-[18px] h-[18px]" />
            {items.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#101820] text-[#F5B820] text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                {items.length}
              </span>
            )}
          </button>

          <Link
            to="/quote"
            className="hidden sm:inline-flex items-center px-4 py-2 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0"
          >
            {t('nav.requestQuote')}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="xl:hidden p-2 text-[#101820] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile slide-out navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[90] xl:hidden flex justify-end" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-[#101820]/60"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-xs bg-white h-full overflow-y-auto shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 bg-[#101820] text-white">
                <BrandMark dark />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-white/80 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 px-5 py-4 divide-y divide-slate-100">
                <Link to="/" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.home')}
                </Link>

                <div className="py-2">
                  <button
                    type="button"
                    aria-expanded={mobileCatsOpen}
                    onClick={() => setMobileCatsOpen((v) => !v)}
                    className="w-full flex items-center justify-between py-2 text-sm font-semibold text-[#101820] cursor-pointer"
                  >
                    <span>{t('nav.products')}</span>
                    <ChevronRight className={`w-4 h-4 transition-transform ${mobileCatsOpen ? 'rotate-90' : ''}`} />
                  </button>
                  {mobileCatsOpen && (
                    <div className="pl-3 pb-2 space-y-1">
                      <Link to="/products" className="block py-1.5 text-xs font-semibold text-[#174D82]">
                        All Products
                      </Link>
                      {rootCategories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/products?category=${cat.slug}`}
                          className="block py-1.5 text-xs text-slate-600 hover:text-[#101820]"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link to="/about" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.about')}
                </Link>
                <Link to="/custom-manufacturing" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.custom')}
                </Link>
                <Link to="/exhibitions" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.exhibitions')}
                </Link>
                <Link to="/certificates" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.certificates')}
                </Link>
                <Link to="/catalog" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.catalog')}
                </Link>
                <Link to="/contact" className="block py-3 text-sm font-semibold text-[#101820]">
                  {t('nav.contact')}
                </Link>
                <Link to="/admin" className="block py-3 text-xs font-medium text-slate-500">
                  Admin Dashboard
                </Link>

                <div className="pt-4">
                  <p className="text-[11px] font-semibold text-slate-400 mb-2">Language</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => changeLanguage(lang.code)}
                        className={`px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                          i18n.language === lang.code
                            ? 'bg-[#101820] text-[#F5B820] border-[#101820]'
                            : 'text-slate-600 border-slate-200'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 border-t border-slate-200 bg-[#F4F5F7]">
                <Link
                  to="/quote"
                  className="block w-full text-center px-4 py-3 bg-[#F5B820] text-[#101820] text-sm font-bold"
                >
                  {t('nav.requestQuote')}
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
