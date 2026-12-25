import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Keyboard, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-fade';
import type { HeroSlide } from '../lib/types';
import { SafeImage } from './SafeImage';

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplayMs?: number;
  showIndicators?: boolean;
  pauseOnHover?: boolean;
}

export function HeroSlider({
  slides,
  autoplayMs = 6000,
  showIndicators = true,
  pauseOnHover = true,
}: HeroSliderProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (!slides.length) {
    return (
      <section className="relative bg-[#101820] text-white py-28 px-6 industrial-grid">
        <div className="max-w-[1440px] mx-auto">
          <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight max-w-2xl">
            Protection Without Compromise
          </h1>
          <p className="mt-4 text-white/75 max-w-xl text-base sm:text-lg">
            Industrial safety gloves manufactured and exported globally by Zenth Enterprises.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="px-6 py-3 bg-[#F5B820] text-[#101820] font-bold text-sm hover:bg-[#dca212] transition-colors"
            >
              Explore Products
            </Link>
            <Link
              to="/quote"
              className="px-6 py-3 border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
            >
              Request a Quote
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const togglePause = () => {
    const sw = swiperRef.current;
    if (!sw) return;
    if (isPaused) {
      sw.autoplay?.start();
      setIsPaused(false);
      setProgressKey((k) => k + 1);
    } else {
      sw.autoplay?.stop();
      setIsPaused(true);
    }
  };

  const handleMouseEnter = () => {
    if (pauseOnHover && !isPaused && swiperRef.current) {
      swiperRef.current.autoplay?.stop();
    }
  };

  const handleMouseLeave = () => {
    if (pauseOnHover && !isPaused && swiperRef.current) {
      swiperRef.current.autoplay?.start();
      setProgressKey((k) => k + 1);
    }
  };

  return (
    <section
      aria-label="Featured safety glove showcase"
      className="relative w-full bg-[#101820] overflow-hidden select-none"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleMouseEnter}
      onBlurCapture={handleMouseLeave}
    >
      <div className="relative h-[540px] sm:h-[600px] lg:h-[660px] w-full">
        <Swiper
          modules={[Autoplay, EffectFade, Keyboard, A11y]}
          effect={reducedMotion ? 'slide' : 'fade'}
          fadeEffect={{ crossFade: true }}
          speed={reducedMotion ? 0 : 850}
          loop={slides.length > 1}
          keyboard={{ enabled: true }}
          autoplay={
            !reducedMotion && slides.length > 1
              ? { delay: autoplayMs, disableOnInteraction: false }
              : false
          }
          onSwiper={(sw) => {
            swiperRef.current = sw;
          }}
          onSlideChange={(sw) => {
            setActiveIndex(sw.realIndex);
            setProgressKey((k) => k + 1);
          }}
          className="h-full w-full"
        >
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const alignCenter = slide.textAlignment === 'center';
            const overlay = Math.min(0.88, Math.max(0.25, slide.overlayOpacity ?? 0.62));

            return (
              <SwiperSlide key={slide.id} className="relative h-full w-full bg-[#101820]">
                {/* Image with subtle Ken Burns zoom */}
                <div className={`absolute inset-0 ${isActive && !reducedMotion ? 'hero-ken-burns' : ''}`}>
                  <SafeImage
                    src={slide.desktopImage}
                    alt={slide.title}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Measured contrast scrim */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: alignCenter
                      ? `rgba(16, 24, 32, ${overlay})`
                      : `linear-gradient(90deg, rgba(16, 24, 32, ${Math.min(0.92, overlay + 0.2)}) 0%, rgba(16, 24, 32, ${overlay}) 48%, rgba(16, 24, 32, 0.22) 100%)`,
                  }}
                />

                {/* Content */}
                <div className="relative z-10 max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center">
                  <div className={`max-w-2xl ${alignCenter ? 'mx-auto text-center' : ''}`}>
                    {slide.subtitle && (
                      <motion.p
                        key={`sub-${slide.id}-${activeIndex}`}
                        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.05 }}
                        className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#F5B820] mb-3"
                      >
                        {slide.subtitle}
                      </motion.p>
                    )}

                    <motion.h1
                      key={`title-${slide.id}-${activeIndex}`}
                      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, delay: 0.12 }}
                      className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.02] tracking-tight"
                    >
                      {slide.title}
                    </motion.h1>

                    <motion.p
                      key={`desc-${slide.id}-${activeIndex}`}
                      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                      className={`mt-5 text-base sm:text-lg text-white/85 leading-relaxed ${
                        alignCenter ? 'mx-auto max-w-xl' : 'max-w-xl'
                      }`}
                    >
                      {slide.description}
                    </motion.p>

                    <motion.div
                      key={`cta-${slide.id}-${activeIndex}`}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: 0.28 }}
                      className={`mt-8 flex flex-wrap items-center gap-3 ${alignCenter ? 'justify-center' : ''}`}
                    >
                      <Link
                        to={slide.primaryCtaHref || '/products'}
                        className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-sm font-bold tracking-wide transition-colors whitespace-nowrap"
                      >
                        {slide.primaryCtaLabel}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      {slide.secondaryCtaLabel && slide.secondaryCtaHref && (
                        <Link
                          to={slide.secondaryCtaHref}
                          className="inline-flex items-center px-6 py-3.5 border border-white/40 hover:border-white hover:bg-white/10 text-white text-sm font-semibold tracking-wide transition-colors whitespace-nowrap"
                        >
                          {slide.secondaryCtaLabel}
                        </Link>
                      )}
                    </motion.div>
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>

        {/* Bottom Controls Bar */}
        {slides.length > 1 && (
          <div className="absolute bottom-0 left-0 right-0 z-20">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-5 sm:pb-6 flex items-center justify-between gap-3">
              {showIndicators && (
                <div className="flex items-center gap-1.5 sm:gap-3 min-w-0" role="tablist" aria-label="Hero slides">
                  {slides.map((slide, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                        onClick={() => {
                          swiperRef.current?.slideToLoop(idx);
                          setProgressKey((k) => k + 1);
                        }}
                        className="group py-2 shrink-0 cursor-pointer"
                      >
                        <div className="relative h-1 w-5 sm:w-12 bg-white/30 overflow-hidden">
                          {active && (
                            <motion.div
                              key={progressKey}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: isPaused || reducedMotion ? 1 : 1 }}
                              transition={{
                                duration: isPaused || reducedMotion ? 0 : autoplayMs / 1000,
                                ease: 'linear',
                              }}
                              style={{ transformOrigin: 'left' }}
                              className="absolute inset-0 bg-[#F5B820]"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                  <span className="hidden sm:inline ml-2 text-xs font-mono text-white/80 tabular-nums whitespace-nowrap shrink-0">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                <button
                  type="button"
                  onClick={togglePause}
                  aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
                  className="p-2 sm:p-2.5 bg-[#101820]/70 hover:bg-[#101820] border border-white/25 text-white transition-colors cursor-pointer"
                >
                  {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => swiperRef.current?.slidePrev()}
                  aria-label="Previous slide"
                  className="p-2 sm:p-2.5 bg-[#101820]/70 hover:bg-[#101820] border border-white/25 text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => swiperRef.current?.slideNext()}
                  aria-label="Next slide"
                  className="p-2 sm:p-2.5 bg-[#101820]/70 hover:bg-[#101820] border border-white/25 text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
