import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import type { HeroSlide } from '../lib/types';
import {
  buildGridCells,
  computeClipInsetFromRect,
  computeSlideIndex,
  formatInsetClipPath,
  formatSlideCounter,
  getColumnDriftDirection,
  getSlideImageUrl,
  normalizeHeroSlides,
} from '../lib/heroTransition';
import { SafeImage } from './SafeImage';
import { SplitRevealText } from './SplitRevealText';

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplayMs?: number;
  showIndicators?: boolean;
  pauseOnHover?: boolean;
}

export function HeroSlider({
  slides: rawSlides,
  autoplayMs = 3000,
  showIndicators = true,
  pauseOnHover = true,
}: HeroSliderProps) {
  const slides = useMemo(() => normalizeHeroSlides(rawSlides), [rawSlides]);
  const totalSlides = slides.length;
  const safeAutoplayMs = Math.max(1000, autoplayMs || 3000);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [textIndex, setTextIndex] = useState(0);
  const [introDone, setIntroDone] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isPaused, setIsPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [progressCycle, setProgressCycle] = useState(0);
  const [topOffset, setTopOffset] = useState(100);

  const stageRef = useRef<HTMLElement>(null);
  const gridOverlayRef = useRef<HTMLDivElement>(null);
  const gridWrapRef = useRef<HTMLDivElement>(null);
  const expanderRef = useRef<HTMLDivElement>(null);
  const expanderImgRef = useRef<HTMLImageElement>(null);
  const expanderScrimRef = useRef<HTMLDivElement>(null);
  const targetTileRef = useRef<HTMLDivElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);

  const slideLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const slideImgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const bgTlRef = useRef<gsap.core.Timeline | null>(null);
  const driftTweenRef = useRef<gsap.core.Tween | null>(null);
  const textOutTweenRef = useRef<gsap.core.Tween | null>(null);
  const textInTlRef = useRef<gsap.core.Timeline | null>(null);
  const pendingIndexRef = useRef<number>(0);
  const prevActiveRef = useRef<number>(0);
  const introStartedRef = useRef(false);
  const introDoneRef = useRef(introDone);
  const lastAnimatedTextRef = useRef<string | null>(null);
  const remainingMsRef = useRef<number>(safeAutoplayMs);
  const timerStartRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  introDoneRef.current = introDone;

  const gridCols = isMobile ? 3 : 5;
  const gridRows = 3;
  const centerCol = Math.floor(gridCols / 2);

  const gridColumns = useMemo(() => {
    const cells = buildGridCells(slides, gridCols, gridRows, 0, isMobile);
    return Array.from({ length: gridCols }, (_, col) =>
      cells.filter((cell) => cell.col === col),
    );
  }, [slides, gridCols, gridRows, isMobile]);

  // Keep responsive viewport & reduced-motion state in sync.
  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 767px)');

    const onMotion = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        introTlRef.current?.kill();
        setIntroDone(true);
      }
    };
    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);

    setReducedMotion(mqMotion.matches);
    setIsMobile(mqMobile.matches);

    mqMotion.addEventListener('change', onMotion);
    mqMobile.addEventListener('change', onMobile);
    return () => {
      mqMotion.removeEventListener('change', onMotion);
      mqMobile.removeEventListener('change', onMobile);
    };
  }, []);

  // Dynamically measure sticky header (including optional announcement bar)
  // so the entire full-screen hero + bottom thumbnails sit cleanly inside 100svh.
  useLayoutEffect(() => {
    const header = document.querySelector('header');
    if (!header) {
      setTopOffset(64);
      return;
    }
    const updateOffset = () => {
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) setTopOffset(h);
    };
    updateOffset();
    const ro = new ResizeObserver(updateOffset);
    ro.observe(header);
    window.addEventListener('resize', updateOffset);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  // Keep index valid if slides list shrinks dynamically from CMS.
  useEffect(() => {
    if (activeIndex >= totalSlides) {
      setActiveIndex(0);
      setTextIndex(0);
      prevActiveRef.current = 0;
      pendingIndexRef.current = 0;
    }
  }, [activeIndex, totalSlides]);

  // Track tab visibility so autoplay & progress bar never drift out of sync in background tabs.
  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keep remaining duration aligned if autoplayMs prop changes from CMS.
  useEffect(() => {
    remainingMsRef.current = safeAutoplayMs;
    timerStartRef.current = null;
  }, [safeAutoplayMs]);

  // Subtle continuous ambient zoom on the active slide background.
  const startAmbientZoom = useCallback(
    (index: number) => {
      driftTweenRef.current?.kill();
      if (reducedMotion) return;
      const img = slideImgRefs.current[index];
      if (!img) return;
      driftTweenRef.current = gsap.to(img, {
        scale: 1.055,
        duration: Math.max(2.4, safeAutoplayMs / 1000 + 0.8),
        ease: 'none',
      });
    },
    [reducedMotion, safeAutoplayMs],
  );

  // Staggered word/character text entrance animation.
  const animateTextIn = useCallback(() => {
    const container = textLayerRef.current;
    if (!container) return;

    textInTlRef.current?.kill();
    const label = container.querySelector('[data-hero-label]');
    const tokens = container.querySelectorAll('[data-hero-split-token]');
    const desc = container.querySelector('[data-hero-desc]');
    const ctas = container.querySelectorAll('[data-hero-cta]');

    if (reducedMotion) {
      gsap.set([label, tokens, desc, ctas].filter(Boolean), {
        clearProps: 'transform,opacity',
        opacity: 1,
      });
      return;
    }

    const fast = safeAutoplayMs <= 3500;
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    if (label) {
      tl.fromTo(
        label,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: fast ? 0.28 : 0.45 },
        0,
      );
    }
    if (tokens.length) {
      tl.fromTo(
        tokens,
        { yPercent: 112, rotateZ: 1.2, opacity: 0 },
        {
          yPercent: 0,
          rotateZ: 0,
          opacity: 1,
          duration: fast ? 0.36 : 0.68,
          stagger: fast ? (isMobile ? 0.006 : 0.008) : isMobile ? 0.012 : 0.016,
        },
        fast ? 0.02 : 0.04,
      );
    }
    if (desc) {
      tl.fromTo(
        desc,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: fast ? 0.3 : 0.52 },
        fast ? 0.14 : 0.24,
      );
    }
    if (ctas.length) {
      tl.fromTo(
        ctas,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: fast ? 0.28 : 0.46, stagger: fast ? 0.05 : 0.08 },
        fast ? 0.2 : 0.34,
      );
    }

    textInTlRef.current = tl;
  }, [reducedMotion, isMobile, safeAutoplayMs]);

  const startAmbientZoomRef = useRef(startAmbientZoom);
  startAmbientZoomRef.current = startAmbientZoom;
  const animateTextInRef = useRef(animateTextIn);
  animateTextInRef.current = animateTextIn;

  // Initial Grid-to-Slider intro GSAP timeline.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const firstTextKey = `0-${slides[0]?.id || '0'}`;

    // Ensure slide 0 starts cleanly visible underneath the intro.
    slideLayerRefs.current.forEach((layer, idx) => {
      if (!layer) return;
      gsap.set(layer, {
        autoAlpha: idx === 0 ? 1 : 0,
        zIndex: idx === 0 ? 2 : 0,
      });
    });
    slideImgRefs.current.forEach((img, idx) => {
      if (!img) return;
      gsap.set(img, { scale: idx === 0 ? 1 : 1.1 });
    });

    if (reducedMotion || introDone) {
      setIntroDone(true);
      introDoneRef.current = true;
      if (chromeRef.current) {
        gsap.set(chromeRef.current, { autoAlpha: 1, y: 0 });
      }
      if (lastAnimatedTextRef.current !== firstTextKey) {
        lastAnimatedTextRef.current = firstTextKey;
        animateTextInRef.current();
      }
      return;
    }

    if (introStartedRef.current) return;
    introStartedRef.current = true;

    let cancelled = false;
    let startFallbackTimer: number | null = null;
    const firstImg = slideImgRefs.current[0];

    const ctx = gsap.context(() => {
      const gridWrap = gridWrapRef.current;
      const expander = expanderRef.current;
      const expanderImg = expanderImgRef.current;
      const expanderScrim = expanderScrimRef.current;
      const targetTile = targetTileRef.current;
      const chrome = chromeRef.current;
      const textLayer = textLayerRef.current;
      const colEls = Array.from(stage.querySelectorAll<HTMLElement>('[data-grid-col]'));
      const centerTop = stage.querySelector<HTMLElement>('[data-center-sibling="top"]');
      const centerBottom = stage.querySelector<HTMLElement>('[data-center-sibling="bottom"]');

      if (!gridWrap || !expander || !targetTile || !expanderImg) {
        setIntroDone(true);
        introDoneRef.current = true;
        return;
      }

      // Measure unscaled natural target tile rect relative to hero stage.
      const stageRect = stage.getBoundingClientRect();
      const tileRect = targetTile.getBoundingClientRect();
      const startInset = computeClipInsetFromRect(stageRect, tileRect);
      const startClip = formatInsetClipPath(startInset);

      // Hide foreground content & chrome until expansion completes.
      if (textLayer) gsap.set(textLayer, { autoAlpha: 0 });
      if (chrome) gsap.set(chrome, { autoAlpha: 0, y: 18 });

      // Prepare zoomed-out symmetrical grid & opposing column starting offsets.
      gsap.set(gridWrap, { scale: isMobile ? 0.84 : 0.76, opacity: 0, transformOrigin: 'center center' });
      colEls.forEach((colEl) => {
        const colIdx = Number(colEl.dataset.gridCol || '0');
        const dir = getColumnDriftDirection(colIdx, centerCol);
        gsap.set(colEl, { yPercent: colIdx === centerCol ? 0 : dir * (isMobile ? -7 : -11) });
      });

      // Align expander precisely with the center tile (hidden until grid reaches scale: 1).
      gsap.set(expander, { clipPath: startClip, autoAlpha: 0 });
      gsap.set(expanderImg, { scale: 1.18 });
      if (expanderScrim) gsap.set(expanderScrim, { opacity: 0 });

      const durScale = isMobile ? 0.68 : 0.86;

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          introDoneRef.current = true;
          setIntroDone(true);
          startAmbientZoomRef.current(0);
        },
      });

      // Phase 1: Cinematic zoomed-out grid entrance + opposing vertical drift.
      tl.to(
        gridWrap,
        {
          scale: 1,
          opacity: 1,
          duration: 0.62 * durScale,
          ease: 'power3.out',
        },
        0,
      );

      colEls.forEach((colEl) => {
        const colIdx = Number(colEl.dataset.gridCol || '0');
        if (colIdx === centerCol) return;
        const dir = getColumnDriftDirection(colIdx, centerCol);
        tl.to(
          colEl,
          {
            yPercent: dir * (isMobile ? 3 : 5),
            duration: 0.68 * durScale,
            ease: 'power2.out',
          },
          0,
        );
      });

      // Cross in the full-bleed clipped expander seamlessly over the center cell.
      tl.to(
        expander,
        {
          autoAlpha: 1,
          duration: 0.14,
          ease: 'none',
        },
        0.54 * durScale,
      );

      // Phase 2: Alternate columns sweep off vertically in opposite directions
      // while the center image smoothly expands to fill the entire viewport.
      const expandStart = 0.62 * durScale;

      colEls.forEach((colEl) => {
        const colIdx = Number(colEl.dataset.gridCol || '0');
        if (colIdx === centerCol) return;
        const dir = getColumnDriftDirection(colIdx, centerCol);
        const distance = Math.abs(colIdx - centerCol);
        tl.to(
          colEl,
          {
            yPercent: dir * 124,
            opacity: 0.4,
            duration: 0.92 * durScale,
            ease: 'power4.inOut',
          },
          expandStart + (gridCols - distance) * 0.03,
        );
      });

      if (centerTop) {
        tl.to(
          centerTop,
          { yPercent: -135, opacity: 0.35, duration: 0.88 * durScale, ease: 'power4.inOut' },
          expandStart,
        );
      }
      if (centerBottom) {
        tl.to(
          centerBottom,
          { yPercent: 135, opacity: 0.35, duration: 0.88 * durScale, ease: 'power4.inOut' },
          expandStart,
        );
      }

      tl.to(
        expander,
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.98 * durScale,
          ease: 'power4.inOut',
        },
        expandStart,
      );

      tl.to(
        expanderImg,
        {
          scale: 1,
          duration: 1.05 * durScale,
          ease: 'power4.inOut',
        },
        expandStart,
      );

      if (expanderScrim) {
        tl.to(
          expanderScrim,
          {
            opacity: 1,
            duration: 0.5 * durScale,
            ease: 'power2.out',
          },
          expandStart + 0.42 * durScale,
        );
      }

      // Fade out intro overlay seamlessly once full-bleed expander matches Slide 1,
      // then reveal animated typography and bottom thumbnail navigation cleanly in front.
      if (gridOverlayRef.current) {
        tl.to(
          gridOverlayRef.current,
          {
            autoAlpha: 0,
            duration: 0.24,
            ease: 'power2.out',
          },
          expandStart + 0.88 * durScale,
        );
      }

      tl.add(() => {
        if (textLayer) gsap.set(textLayer, { autoAlpha: 1 });
        // Mark slide 0 text as animated so flipping introDone=true does NOT replay it.
        if (lastAnimatedTextRef.current !== firstTextKey) {
          lastAnimatedTextRef.current = firstTextKey;
          animateTextInRef.current();
        }
      }, expandStart + 0.9 * durScale);

      if (chrome) {
        tl.to(
          chrome,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.58,
            ease: 'power3.out',
          },
          expandStart + 0.96 * durScale,
        );
      }

      introTlRef.current = tl;

      let started = false;
      const startIntro = () => {
        if (cancelled || started) return;
        started = true;
        if (startFallbackTimer !== null) {
          window.clearTimeout(startFallbackTimer);
          startFallbackTimer = null;
        }
        tl.play(0);
      };

      // Wait briefly for slide 0 image so it never pops in/reloads mid-expansion.
      if (!firstImg || (firstImg.complete && firstImg.naturalWidth > 0)) {
        startIntro();
      } else {
        const onReady = () => startIntro();
        firstImg.addEventListener('load', onReady, { once: true });
        firstImg.addEventListener('error', onReady, { once: true });
        startFallbackTimer = window.setTimeout(startIntro, 800);
      }
    }, stage);

    return () => {
      cancelled = true;
      if (startFallbackTimer !== null) {
        window.clearTimeout(startFallbackTimer);
      }
      introTlRef.current?.kill();
      ctx.revert();
    };
    // Run intro once on initial mount; reducedMotion changes are handled separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup all active GSAP tweens on unmount.
  useEffect(() => {
    return () => {
      introTlRef.current?.kill();
      bgTlRef.current?.kill();
      driftTweenRef.current?.kill();
      textOutTweenRef.current?.kill();
      textInTlRef.current?.kill();
    };
  }, []);

  // Animate new text content in only when textIndex actually advances to a slide
  // that hasn't already been animated (prevents double animation when intro completes).
  useEffect(() => {
    if (!introDone) return;
    const textKey = `${textIndex}-${slides[textIndex]?.id || textIndex}`;
    if (lastAnimatedTextRef.current === textKey) return;
    lastAnimatedTextRef.current = textKey;
    animateTextInRef.current();
  }, [textIndex, introDone, slides]);

  // Smooth slide transition handler (background crossfade/zoom + text out/in).
  const goToSlide = useCallback(
    (targetIdx: number) => {
      if (totalSlides <= 0) return;
      const next = computeSlideIndex(targetIdx, 0, totalSlides);
      if (!introDoneRef.current) {
        introTlRef.current?.progress(1);
      }

      if (next === pendingIndexRef.current && next === prevActiveRef.current) {
        return;
      }

      const prev = prevActiveRef.current;
      pendingIndexRef.current = next;
      prevActiveRef.current = next;

      // Reset autoplay timer cleanly so the outgoing effect cleanup won't subtract old elapsed time.
      timerStartRef.current = null;
      remainingMsRef.current = safeAutoplayMs;

      setActiveIndex(next);
      setProgressCycle((c) => c + 1);

      // Animate background crossfade + zoom.
      bgTlRef.current?.kill();
      driftTweenRef.current?.kill();

      const prevLayer = slideLayerRefs.current[prev];
      const prevImg = slideImgRefs.current[prev];
      const nextLayer = slideLayerRefs.current[next];
      const nextImg = slideImgRefs.current[next];

      // Reset all unrelated layers quietly.
      slideLayerRefs.current.forEach((layer, idx) => {
        if (!layer || idx === prev || idx === next) return;
        gsap.set(layer, { autoAlpha: 0, zIndex: 0 });
      });

      if (reducedMotion) {
        if (prevLayer && prev !== next) gsap.set(prevLayer, { autoAlpha: 0, zIndex: 0 });
        if (nextLayer) gsap.set(nextLayer, { autoAlpha: 1, zIndex: 2 });
        if (nextImg) gsap.set(nextImg, { scale: 1 });
        setTextIndex(next);
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          if (prevLayer && prev !== next) gsap.set(prevLayer, { autoAlpha: 0, zIndex: 0 });
          startAmbientZoomRef.current(next);
        },
      });

      const fadeDur = Math.min(0.85, Math.max(0.45, (safeAutoplayMs / 1000) * 0.34));
      const zoomDur = Math.min(1.15, Math.max(0.65, fadeDur + 0.2));

      if (prevLayer && prev !== next) {
        gsap.set(prevLayer, { zIndex: 1, autoAlpha: 1 });
        tl.to(prevLayer, { autoAlpha: 0, duration: fadeDur, ease: 'power3.inOut' }, 0);
        if (prevImg) {
          tl.to(prevImg, { scale: 1.06, duration: zoomDur, ease: 'power3.inOut' }, 0);
        }
      }

      if (nextLayer && nextImg) {
        gsap.set(nextLayer, { zIndex: 2, autoAlpha: 0 });
        gsap.set(nextImg, { scale: 1.1 });
        tl.to(nextLayer, { autoAlpha: 1, duration: fadeDur + 0.06, ease: 'power3.out' }, 0);
        tl.to(nextImg, { scale: 1, duration: zoomDur, ease: 'power3.out' }, 0);
      }

      bgTlRef.current = tl;

      // Animate outgoing text out swiftly, then swap textIndex to trigger entrance.
      textOutTweenRef.current?.kill();
      textInTlRef.current?.kill();

      const container = textLayerRef.current;
      const outTargets = container
        ? Array.from(
            container.querySelectorAll(
              '[data-hero-label], [data-hero-split-token], [data-hero-desc], [data-hero-cta]',
            ),
          )
        : [];

      if (outTargets.length > 0) {
        textOutTweenRef.current = gsap.to(outTargets, {
          yPercent: -90,
          opacity: 0,
          duration: Math.min(0.28, safeAutoplayMs <= 2500 ? 0.18 : 0.28),
          stagger: { amount: 0.05, from: 'start' },
          ease: 'power2.in',
          onComplete: () => {
            if (pendingIndexRef.current === next) {
              setTextIndex(next);
            }
          },
        });
      } else {
        setTextIndex(next);
      }
    },
    [totalSlides, reducedMotion, safeAutoplayMs],
  );

  const handlePrev = useCallback(() => {
    goToSlide(computeSlideIndex(prevActiveRef.current, -1, totalSlides));
  }, [totalSlides, goToSlide]);

  const handleNext = useCallback(() => {
    goToSlide(computeSlideIndex(prevActiveRef.current, 1, totalSlides));
  }, [totalSlides, goToSlide]);

  const effectivelyPaused =
    isPaused || isHoverPaused || isTabHidden || reducedMotion || !introDone || totalSlides <= 1;

  // Drift-free autoplay timer synced with the CSS progress bar.
  useEffect(() => {
    if (effectivelyPaused) {
      if (timerStartRef.current !== null) {
        const elapsed = performance.now() - timerStartRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        timerStartRef.current = null;
      }
      return;
    }

    const delay = Math.max(120, remainingMsRef.current || safeAutoplayMs);
    timerStartRef.current = performance.now();

    const timer = window.setTimeout(() => {
      timerStartRef.current = null;
      remainingMsRef.current = safeAutoplayMs;
      goToSlide(computeSlideIndex(prevActiveRef.current, 1, totalSlides));
    }, delay);

    return () => {
      window.clearTimeout(timer);
      if (timerStartRef.current !== null) {
        const elapsed = performance.now() - timerStartRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        timerStartRef.current = null;
      }
    };
  }, [activeIndex, safeAutoplayMs, effectivelyPaused, goToSlide, totalSlides, progressCycle]);

  // Keyboard navigation when focused inside the hero section.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (totalSlides <= 1) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  // Horizontal touch/swipe support on mobile.
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null || totalSlides <= 1) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const activeTextSlide = slides[textIndex] || slides[0];
  const activeBgSlide = slides[activeIndex] || slides[0];
  const alignCenter = activeTextSlide.textAlignment === 'center';
  const counter = formatSlideCounter(activeIndex, totalSlides);

  const getScrimBackground = (slide: HeroSlide) => {
    const overlay = Math.min(0.88, Math.max(0.32, slide.overlayOpacity ?? 0.62));
    if (slide.textAlignment === 'center') {
      return `radial-gradient(circle at 50% 45%, rgba(16, 24, 32, ${Math.max(0.45, overlay - 0.1)}) 0%, rgba(16, 24, 32, ${Math.min(0.92, overlay + 0.2)}) 100%)`;
    }
    return `linear-gradient(90deg, rgba(16, 24, 32, ${Math.min(0.94, overlay + 0.24)}) 0%, rgba(16, 24, 32, ${overlay + 0.04}) 46%, rgba(16, 24, 32, 0.24) 100%), linear-gradient(180deg, rgba(16, 24, 32, 0.35) 0%, rgba(16, 24, 32, 0) 26%, rgba(16, 24, 32, 0.68) 100%)`;
  };

  return (
    <section
      ref={stageRef}
      aria-label="Featured safety glove showcase"
      aria-roledescription="carousel"
      data-testid="hero-grid-slider"
      data-intro-done={introDone ? 'true' : 'false'}
      data-active-slide={activeIndex}
      style={{ height: `calc(100svh - ${topOffset}px)` }}
      className="relative w-full min-h-[540px] max-h-[1040px] bg-[#101820] overflow-hidden select-none"
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Full-Screen Background Slide Layers */}
      <div className="absolute inset-0">
        {slides.map((slide, idx) => {
          const imgUrl = getSlideImageUrl(slide, isMobile);
          return (
            <div
              key={slide.id}
              ref={(el) => {
                slideLayerRefs.current[idx] = el;
              }}
              aria-hidden={idx !== activeIndex}
              className="absolute inset-0 will-change-[opacity]"
              style={{ opacity: idx === 0 ? 1 : 0, zIndex: idx === 0 ? 2 : 0 }}
            >
              <img
                ref={(el) => {
                  slideImgRefs.current[idx] = el;
                }}
                src={imgUrl}
                alt={slide.title}
                loading="eager"
                decoding={idx === 0 ? 'sync' : 'async'}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                className="w-full h-full object-cover will-change-transform"
              />
              {/* Measured contrast scrim */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: getScrimBackground(slide) }}
              />
            </div>
          );
        })}

        {/* Subtle industrial architectural grid texture */}
        <div className="absolute inset-0 industrial-grid opacity-30 pointer-events-none z-[3]" />
      </div>

      {/* 2. Animated Foreground Text Content */}
      <div
        ref={textLayerRef}
        style={{ opacity: reducedMotion || introDone ? 1 : 0 }}
        className="relative z-10 max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center pb-36 sm:pb-32 pt-8"
      >
        <div
          key={activeTextSlide.id}
          className={`max-w-3xl ${alignCenter ? 'mx-auto text-center' : ''}`}
        >
          {activeTextSlide.subtitle && (
            <div className="overflow-hidden mb-3 sm:mb-4">
              <p
                data-hero-label=""
                className={`inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-[#F5B820] will-change-transform ${
                  alignCenter ? 'justify-center' : ''
                }`}
              >
                <span className="w-7 h-[2px] bg-[#F5B820] shrink-0" aria-hidden="true" />
                <span>{activeTextSlide.subtitle}</span>
              </p>
            </div>
          )}

          <SplitRevealText
            as="h1"
            mode="chars"
            text={activeTextSlide.title}
            className="font-display text-4xl sm:text-6xl lg:text-[74px] xl:text-[84px] font-bold text-white leading-[1.04] tracking-tight"
          />

          <p
            data-hero-desc=""
            className={`mt-5 sm:mt-6 text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed will-change-transform ${
              alignCenter ? 'mx-auto max-w-xl' : 'max-w-xl'
            }`}
          >
            {activeTextSlide.description}
          </p>

          <div
            className={`mt-7 sm:mt-9 flex flex-wrap items-center gap-3 ${
              alignCenter ? 'justify-center' : ''
            }`}
          >
            <Link
              data-hero-cta=""
              to={activeTextSlide.primaryCtaHref || '/products'}
              className="inline-flex items-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs sm:text-sm font-bold tracking-wide transition-colors whitespace-nowrap will-change-transform"
            >
              <span>{activeTextSlide.primaryCtaLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>

            {activeTextSlide.secondaryCtaLabel &&
              activeTextSlide.secondaryCtaHref &&
              activeTextSlide.secondaryCtaHref !== '/quote' && (
                <Link
                  data-hero-cta=""
                  to={activeTextSlide.secondaryCtaHref}
                  className="inline-flex items-center px-5 sm:px-7 py-3 sm:py-3.5 border border-white/40 hover:border-white hover:bg-white/10 text-white text-xs sm:text-sm font-semibold tracking-wide transition-colors whitespace-nowrap will-change-transform"
                >
                  {activeTextSlide.secondaryCtaLabel}
                </Link>
              )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Thumbnail Strip, Counter & Controls */}
      <div
        ref={chromeRef}
        style={{ opacity: reducedMotion || introDone ? 1 : 0 }}
        className="absolute bottom-0 left-0 right-0 z-20 will-change-transform"
        onMouseEnter={() => pauseOnHover && setIsHoverPaused(true)}
        onMouseLeave={() => pauseOnHover && setIsHoverPaused(false)}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-4 sm:pb-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-5 border-t border-white/15 pt-3.5 sm:pt-4">
            {/* Thumbnails */}
            {showIndicators && totalSlides > 1 && (
              <div
                className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar max-w-full py-0.5"
                role="tablist"
                aria-label="Hero slides"
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  const thumbUrl = getSlideImageUrl(slide, isMobile);
                  const numLabel = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                      onClick={() => goToSlide(idx)}
                      className={`group relative shrink-0 w-[56px] h-[38px] sm:w-[78px] sm:h-[50px] lg:w-[98px] lg:h-[60px] overflow-hidden cursor-pointer transition-all duration-300 bg-[#1a2633] ${
                        isActive
                          ? 'ring-2 ring-[#F5B820] ring-offset-1 ring-offset-[#101820] opacity-100 scale-[1.03]'
                          : 'opacity-55 hover:opacity-95 ring-1 ring-white/20'
                      }`}
                    >
                      <SafeImage
                        src={thumbUrl}
                        alt=""
                        loading="eager"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <span
                        className={`absolute inset-0 bg-gradient-to-t from-[#101820]/85 via-transparent to-transparent transition-opacity ${
                          isActive ? 'opacity-60' : 'opacity-80 group-hover:opacity-50'
                        }`}
                        aria-hidden="true"
                      />
                      <span
                        className={`absolute bottom-1 left-1.5 text-[10px] font-mono tabular-nums font-semibold leading-none ${
                          isActive ? 'text-[#F5B820]' : 'text-white/80'
                        }`}
                        aria-hidden="true"
                      >
                        {numLabel}
                      </span>

                      {/* Active slide linear progress indicator */}
                      {isActive && !reducedMotion && totalSlides > 1 && (
                        <span
                          key={`${activeIndex}-${progressCycle}-${safeAutoplayMs}`}
                          className="hero-thumb-progress absolute bottom-0 left-0 right-0 h-[2px] bg-[#F5B820] origin-left"
                          style={{
                            animationDuration: `${safeAutoplayMs}ms`,
                            animationPlayState: effectivelyPaused ? 'paused' : 'running',
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Slide Counter + Playback & Arrow Controls */}
            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <p
                  className="text-xs font-mono tabular-nums whitespace-nowrap"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <span className="text-[#F5B820] font-bold">{counter.current}</span>
                  <span className="text-white/40 mx-1.5">/</span>
                  <span className="text-white/75">{counter.total}</span>
                </p>
                <span className="hidden lg:inline-block max-w-[260px] truncate text-[11px] uppercase tracking-[0.12em] text-white/65">
                  {activeBgSlide.subtitle || activeBgSlide.title}
                </span>
              </div>

              {totalSlides > 1 && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
                    className="p-2 sm:p-2.5 bg-[#101820]/75 hover:bg-[#174D82] border border-white/25 text-white transition-colors cursor-pointer"
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="p-2 sm:p-2.5 bg-[#101820]/75 hover:bg-[#F5B820] hover:text-[#101820] hover:border-[#F5B820] border border-white/25 text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="p-2 sm:p-2.5 bg-[#101820]/75 hover:bg-[#F5B820] hover:text-[#101820] hover:border-[#F5B820] border border-white/25 text-white transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Initial Grid-to-Slider Transition Intro Overlay */}
      {!introDone && !reducedMotion && (
        <div
          ref={gridOverlayRef}
          aria-hidden="true"
          className="absolute inset-0 z-30 bg-[#101820] overflow-hidden pointer-events-none"
        >
          {/* Symmetrical Multi-Column Grid */}
          <div
            ref={gridWrapRef}
            className="w-full h-full px-3 sm:px-5 lg:px-6 py-3 sm:py-5 lg:py-6 flex gap-2.5 sm:gap-3.5 lg:gap-4 will-change-transform"
          >
            {gridColumns.map((colCells, colIdx) => (
              <div
                key={`col-${colIdx}`}
                data-grid-col={colIdx}
                className="flex-1 h-full flex flex-col gap-2.5 sm:gap-3.5 lg:gap-4 will-change-transform"
              >
                {colCells.map((cell) => {
                  const siblingAttr =
                    colIdx === centerCol && !cell.isCenter
                      ? cell.row === 0
                        ? 'top'
                        : 'bottom'
                      : undefined;
                  return (
                    <div
                      key={cell.id}
                      ref={cell.isCenter ? targetTileRef : undefined}
                      data-center-sibling={siblingAttr}
                      className={`relative flex-1 min-h-0 overflow-hidden bg-[#1a2633] ${
                        cell.isCenter ? 'ring-1 ring-[#F5B820]/50' : ''
                      }`}
                    >
                      <img
                        src={cell.image}
                        alt=""
                        loading="eager"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      {!cell.isCenter && (
                        <div className="absolute inset-0 bg-[#101820]/25" />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Seamless Full-Bleed Expander Clipped to Center Grid Cell */}
          <div
            ref={expanderRef}
            className="absolute inset-0 overflow-hidden will-change-[clip-path,opacity]"
            style={{ opacity: 0 }}
          >
            <img
              ref={expanderImgRef}
              src={getSlideImageUrl(slides[0], isMobile)}
              alt=""
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="w-full h-full object-cover will-change-transform"
            />
            <div
              ref={expanderScrimRef}
              className="absolute inset-0"
              style={{ background: getScrimBackground(slides[0]) }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
