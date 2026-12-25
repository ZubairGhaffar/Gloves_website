import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, A11y } from 'swiper/modules';
import { ArrowRight, ChevronLeft, ChevronRight, Calendar, MapPin, ShieldCheck, Layers, PackageCheck, FileCheck2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import 'swiper/css';
import { apiRequest } from '../lib/api';
import type { Category, Certificate, Exhibition, HeroSlide, Product, SiteSettings } from '../lib/types';
import { formatDateRange } from '../lib/utils';
import { HeroSlider } from '../components/HeroSlider';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

export function HomePage() {
  const { t } = useTranslation();

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest<SiteSettings>('/api/settings'),
  });

  const { data: slideData, isLoading: slidesLoading } = useQuery({
    queryKey: ['public-slides'],
    queryFn: () =>
      apiRequest<{ items: HeroSlide[]; sliderSettings: SiteSettings['sliderSettings'] }>('/api/slides'),
  });

  const { data: catData, isLoading: catsLoading } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/categories'),
  });

  const { data: featData } = useQuery({
    queryKey: ['public-featured'],
    queryFn: () => apiRequest<{ items: Product[]; isFallback: boolean }>('/api/products/featured'),
  });

  const { data: exData } = useQuery({
    queryKey: ['public-exhibitions'],
    queryFn: () => apiRequest<{ items: Exhibition[] }>('/api/exhibitions'),
  });

  const { data: certData } = useQuery({
    queryKey: ['public-certificates'],
    queryFn: () => apiRequest<{ items: Certificate[] }>('/api/certificates'),
  });

  const categories = (catData?.items || []).filter((c) => !c.parentId);
  const featured = featData?.items || [];
  const upcomingExhibitions = (exData?.items || []).filter((e) => e.status === 'upcoming').slice(0, 2);
  const certificates = (certData?.items || []).slice(0, 3);
  const sectionFlags = settings?.homepageSections ?? {
    showCategories: true,
    showFeatured: true,
    showCapabilities: true,
    showCertifications: true,
    showExhibitions: true,
  };

  return (
    <>
      <DynamicSEO
        title={settings?.seo?.defaultTitle || 'Zenth Enterprises – Industrial Safety Gloves & PPE Exporter'}
        description={settings?.seo?.defaultDescription}
      />

      {/* 1. Full-width Hero Slider */}
      {slidesLoading ? (
        <div className="h-[calc(100svh-100px)] min-h-[540px] max-h-[1040px] w-full bg-[#101820] animate-pulse" />
      ) : (
        <HeroSlider
          slides={slideData?.items || []}
          autoplayMs={slideData?.sliderSettings?.autoplayMs ?? 6000}
          showIndicators={slideData?.sliderSettings?.showIndicators ?? true}
          pauseOnHover={slideData?.sliderSettings?.pauseOnHover ?? true}
        />
      )}

      {/* 2. Explore Our Glove Range (10 DB-driven categories) */}
      {sectionFlags.showCategories && (
        <section className="py-16 sm:py-24 bg-[#F4F5F7] industrial-surface-light">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#174D82] mb-2">
                  Manufacturing Catalog
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#101820] tracking-tight">
                  {t('sections.exploreRange')}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                  {t('sections.exploreSub')}
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#101820] hover:text-[#174D82] transition-colors whitespace-nowrap shrink-0"
              >
                {t('sections.viewAllProducts')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {catsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="aspect-[4/5] bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
                {categories.map((cat, idx) => (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.28) }}
                  >
                    <Link
                      to={`/products?category=${cat.slug}`}
                      className="group relative block aspect-[4/5] bg-[#101820] overflow-hidden"
                    >
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        fallbackLabel={cat.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/90 via-[#101820]/30 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col justify-end">
                        <p className="text-[11px] font-mono text-[#F5B820] tabular-nums mb-1">
                          {cat.productCount ?? 0} SKU{(cat.productCount ?? 0) === 1 ? '' : 's'}
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                          {cat.name}
                        </h3>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/80 group-hover:text-[#F5B820] transition-colors">
                          Explore
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Featured Products Carousel */}
      {sectionFlags.showFeatured && featured.length > 0 && (
        <section className="py-16 sm:py-24 bg-white border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#174D82] mb-2">
                  Export Selection
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#101820] tracking-tight">
                  {t('sections.featuredTitle')}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                  {t('sections.featuredSub')}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous featured products"
                  className="featured-prev p-2.5 border border-slate-300 text-[#101820] hover:bg-[#101820] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next featured products"
                  className="featured-next p-2.5 border border-slate-300 text-[#101820] hover:bg-[#101820] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <Swiper
              modules={[Navigation, A11y]}
              navigation={{ prevEl: '.featured-prev', nextEl: '.featured-next' }}
              spaceBetween={20}
              slidesPerView={1.15}
              breakpoints={{
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
                1280: { slidesPerView: 4 },
              }}
            >
              {featured.map((product) => (
                <SwiperSlide key={product.id} className="!h-auto">
                  <ProductCard product={product} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </section>
      )}

      {/* 4. Custom Manufacturing Split Section (Dark Charcoal) */}
      {sectionFlags.showCapabilities && (
        <section className="bg-[#101820] text-white industrial-grid">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
            <div className="relative min-h-[340px] lg:min-h-[540px] overflow-hidden">
              <SafeImage
                src="/src/assets/images/hero_custom_manufacturing_1798190451797.jpg"
                alt="Zenth Enterprises glove manufacturing floor"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-[#101820]/25" />
            </div>
            <div className="px-6 sm:px-12 lg:px-16 py-16 lg:py-24 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#F5B820] mb-3">
                OEM &amp; Private Label
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-[1.05] tracking-tight">
                Custom Glove Manufacturing Built to Your Specification
              </h2>
              <p className="mt-5 text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
                Partner directly with our Sialkot manufacturing floor for bespoke leather selection, stitching patterns, TPR dorsal molds, embossed private-label branding, and export-grade packaging.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-white/15 pt-8">
                <div className="flex items-start gap-3">
                  <Layers className="w-5 h-5 text-[#F5B820] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Leather &amp; Material Control</h3>
                    <p className="text-xs text-white/65 mt-1">Cowhide, goatskin, HPPE knit, synthetic palm, and thermal linings.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <PackageCheck className="w-5 h-5 text-[#F5B820] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Private-Label Packaging</h3>
                    <p className="text-xs text-white/65 mt-1">Custom heat-transfer logos, woven cuffs, header cards, and master cartons.</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                <Link
                  to="/custom-manufacturing"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-sm font-bold transition-colors"
                >
                  Start Custom Inquiry
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center px-6 py-3.5 border border-white/30 hover:border-white text-white text-sm font-semibold transition-colors"
                >
                  About Our Facility
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Trade Memberships, Documentation & Catalogs */}
      {sectionFlags.showCertifications && (
        <section className="py-16 sm:py-24 bg-white border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#174D82] mb-2">
                  Quality &amp; Documentation
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#101820] tracking-tight">
                  Verified Memberships &amp; Downloadable Documents
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  We publish only approved trade registrations, quality manuals, and client-verified certificates. Download PDF catalogs or preview documentation directly in your browser.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/certificates"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-[#101820] text-white text-sm font-semibold hover:bg-[#174D82] transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#F5B820]" />
                    View Certificates
                  </Link>
                  <Link
                    to="/catalog"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-slate-300 text-[#101820] text-sm font-semibold hover:border-[#101820] transition-colors"
                  >
                    Download Catalogs
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
                {certificates.map((cert) => (
                  <div key={cert.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <FileCheck2 className="w-5 h-5 text-[#174D82] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="text-base font-semibold text-[#101820]">{cert.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {cert.issuingOrganization} · {cert.scope}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`${cert.pdfUrl}?download=1`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D82] hover:text-[#101820] whitespace-nowrap shrink-0"
                    >
                      Download PDF
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Upcoming Exhibitions */}
      {sectionFlags.showExhibitions && upcomingExhibitions.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#F4F5F7] border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#174D82] mb-2">
                  International Trade Fairs
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#101820] tracking-tight">
                  Upcoming Exhibitions
                </h2>
              </div>
              <Link
                to="/exhibitions"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101820] hover:text-[#174D82] whitespace-nowrap"
              >
                All Events
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {upcomingExhibitions.map((ex) => (
                <article key={ex.id} className="bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-5 overflow-hidden">
                  <div className="sm:col-span-2 aspect-[4/3] sm:aspect-auto bg-[#101820]">
                    <SafeImage src={ex.image} alt={ex.title} fallbackLabel={ex.location} />
                  </div>
                  <div className="sm:col-span-3 p-6 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#174D82] mb-2">Upcoming Exhibition</p>
                      <h3 className="font-display text-2xl font-bold text-[#101820] leading-tight">
                        {ex.title}
                      </h3>
                      <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                        <p className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDateRange(ex.startDate, ex.endDate)}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{ex.venue}, {ex.location}, {ex.country}</span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">{ex.hallBooth || 'Booth TBA'}</span>
                      <Link
                        to="/contact"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#101820] hover:text-[#174D82]"
                      >
                        Book Meeting
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Bottom B2B Quotation Callout */}
      <section className="bg-[#174D82] text-white py-14 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Ready to Source Bulk Industrial Safety Gloves?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-white/80 max-w-2xl">
              Add article numbers to your quotation basket or send your custom OEM specs directly to our export sales team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/quote"
              className="px-6 py-3.5 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-sm font-bold whitespace-nowrap transition-colors"
            >
              Request a Quote
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3.5 border border-white/40 hover:border-white text-white text-sm font-semibold whitespace-nowrap transition-colors"
            >
              Contact Export Desk
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
