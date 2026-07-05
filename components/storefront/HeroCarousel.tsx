'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';

// ── Types ─────────────────────────────────────────────────────────────

export interface HeroCarouselSlide {
  id: number;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number | null;
  image?: string | null;
  category?: string;
  isNew?: boolean;
  isTrending?: boolean;
}

export interface HeroCarouselProps {
  /** Slides built from featured / trending / new products */
  slides: HeroCarouselSlide[];
}

// ── Constants ─────────────────────────────────────────────────────────

const AUTO_ROTATE_INTERVAL_MS = 5000;
const TRANSITION_DURATION_MS = 600;

// ── Hook: Auto-rotate timer ──────────────────────────────────────────

function useAutoRotate(
  totalSlides: number,
  currentIndex: number,
  setCurrentIndex: (i: number) => void,
  enabled: boolean,
) {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    if (!enabled || totalSlides <= 1) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((currentIndex + 1) % totalSlides);
    }, AUTO_ROTATE_INTERVAL_MS);
  }, [clearTimer, enabled, totalSlides, currentIndex, setCurrentIndex]);

  // Restart timer whenever slide index changes or enabled state changes
  useEffect(() => {
    startTimer();
    return clearTimer;
  }, [startTimer, clearTimer]);

  return { clearTimer, restartTimer: startTimer };
}

// ── Slide Background ──────────────────────────────────────────────────

function SlideBackground({
  slide,
  category,
}: {
  slide: HeroCarouselSlide;
  category: string;
}) {
  // Define category-aware gradient pairs (mirrors ProductImage's palette)
  const CATEGORY_GRADIENTS: Record<string, string> = {
    Handbags:              'from-rose-100 via-rose-50 to-stone-100',
    'Tote Bags':           'from-amber-100 via-rose-50 to-stone-100',
    Clutches:              'from-violet-100 via-rose-50 to-stone-100',
    'Crossbody Bags':      'from-sky-100 via-rose-50 to-stone-100',
    'Shoulder Bags':       'from-emerald-100 via-rose-50 to-stone-100',
    Backpacks:             'from-indigo-100 via-rose-50 to-stone-100',
    'Sling Bags':          'from-pink-100 via-rose-50 to-stone-100',
    'Wallets & Accessories': 'from-teal-100 via-rose-50 to-stone-100',
  };

  const gradient =
    CATEGORY_GRADIENTS[category] ??
    'from-stone-100 via-rose-50 to-stone-100';

  if (slide.image) {
    return (
      <img
        src={slide.image}
        alt={slide.name}
        className="h-full w-full object-cover"
        loading="eager"
      />
    );
  }

  // Premium gradient placeholder with shopping bag icon
  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center bg-gradient-to-br',
        gradient,
      )}
      aria-label={slide.name}
      role="img"
    >
      <ShoppingBag
        className="h-16 w-16 text-stone-300/60 drop-shadow-sm"
        aria-hidden="true"
        strokeWidth={1.2}
      />
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalSlides = slides.length;

  // Stable setter for the auto-rotate hook
  const goToSlide = useCallback(
    (index: number) => {
      setCurrentIndex(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides],
  );

  const goNext = useCallback(() => {
    goToSlide(currentIndex + 1);
  }, [goToSlide, currentIndex]);

  const goPrev = useCallback(() => {
    goToSlide(currentIndex - 1);
  }, [goToSlide, currentIndex]);

  // Auto-rotate
  const { clearTimer, restartTimer } = useAutoRotate(
    totalSlides,
    currentIndex,
    setCurrentIndex,
    !isPaused && totalSlides > 1,
  );

  // Pause on hover / focus
  const handleMouseEnter = useCallback(() => setIsPaused(true), []);
  const handleMouseLeave = useCallback(() => setIsPaused(false), []);
  const handleFocusCapture = useCallback(() => setIsPaused(true), []);
  const handleBlurCapture = useCallback(() => setIsPaused(false), []);

  // ── Fallback: no slides ──────────────────────────────────────────────
  if (totalSlides === 0) {
    return (
      <section className="relative flex h-[80vh] min-h-[500px] w-full items-center justify-center bg-gradient-to-br from-rose-50 via-stone-50 to-amber-50">
        {/* Mesh overlay */}
        <div className="hero-mesh absolute inset-0 opacity-40" />
        <div className="relative z-10 max-w-2xl px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
            <ShoppingBag className="h-8 w-8 text-rose-500" aria-hidden="true" />
          </div>
          <h1 className="font-display text-5xl font-bold tracking-tight text-neutral-900 md:text-7xl">
            Discover ORZU
          </h1>
          <p className="mt-4 text-lg text-neutral-600">
            Elegance in Every Stitch — premium ladies bags crafted for the modern woman.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/products"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-lg bg-accent-600 px-8 text-base font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Shop Collection
            </Link>
            <Link
              href="/deals"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-lg border border-neutral-300 bg-white px-8 text-base font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              View Deals
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const currentSlide = slides[currentIndex];

  return (
    <section
      className="relative h-[80vh] min-h-[500px] w-full overflow-hidden bg-neutral-100"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      aria-roledescription="carousel"
      aria-label="Featured products"
      role="region"
    >
      {/* ── Slides ──────────────────────────────────────────────────── */}
      {slides.map((slide, index) => {
        const isActive = index === currentIndex;
        return (
          <div
            key={slide.id}
            className={cn(
              'absolute inset-0 transition-opacity duration-[600ms] ease-out',
              isActive ? 'opacity-100' : 'opacity-0',
            )}
            aria-hidden={!isActive}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${index + 1} of ${totalSlides}: ${slide.name}`}
          >
            {/* Background image / placeholder */}
            <div className="absolute inset-0">
              <SlideBackground slide={slide} category={slide.category ?? ''} />
            </div>

            {/* Gradient overlay: dark left → transparent right */}
            {/* Uses /80 opacity to hide underlying image text from showing through */}
            <div className="absolute inset-0 bg-gradient-to-r from-rose-900/80 via-rose-900/40 to-transparent" />

            {/* Content overlay */}
            <div className="relative z-10 flex h-full items-center">
              <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
                <div className="max-w-lg">
                  {/* Category tag */}
                  {slide.category && (
                    <span className="mb-3 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                      {slide.category}
                    </span>
                  )}

                  {/* Product name (Playfair Display) */}
                  <h2 className="font-display text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
                    {slide.name}
                  </h2>

                  {/* Price */}
                  <div className="mt-4 flex items-center gap-3">
                    {slide.discountPrice &&
                    slide.discountPrice > 0 &&
                    slide.discountPrice < slide.price ? (
                      <>
                        <span className="text-2xl font-bold text-white">
                          {formatPrice(slide.discountPrice)}
                        </span>
                        <span className="text-lg text-white/60 line-through">
                          {formatPrice(slide.price)}
                        </span>
                        <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">
                          -
                          {Math.round(
                            ((slide.price - slide.discountPrice) /
                              slide.price) *
                              100,
                          )}
                          %
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl font-bold text-white">
                        {formatPrice(slide.price)}
                      </span>
                    )}
                  </div>

                  {/* CTA */}
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link
                      href={`/products/${slide.slug}`}
                      className="focus-ring inline-flex h-12 items-center justify-center rounded-lg bg-white px-8 text-base font-semibold text-neutral-900 transition-all duration-200 hover:bg-neutral-100 hover:shadow-lg"
                    >
                      Shop Now
                    </Link>
                    <Link
                      href="/products"
                      className="focus-ring inline-flex h-12 items-center justify-center rounded-lg border border-white/40 px-8 text-base font-semibold text-white transition-all duration-200 hover:bg-white/10"
                    >
                      View Collection
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* ── Prev / Next Arrows ──────────────────────────────────────── */}
      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={() => {
              goPrev();
              restartTimer();
            }}
            className="focus-ring absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/30 hover:scale-110 focus-visible:bg-white/30"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              goNext();
              restartTimer();
            }}
            className="focus-ring absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/30 hover:scale-110 focus-visible:bg-white/30"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}

      {/* ── Dot Indicators ──────────────────────────────────────────── */}
      {totalSlides > 1 && (
        <div
          className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2"
          role="tablist"
          aria-label="Slide navigation"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => {
                goToSlide(index);
                restartTimer();
              }}
              className={cn(
                'focus-ring rounded-full transition-all duration-300',
                index === currentIndex
                  ? 'h-2.5 w-8 bg-white shadow-md'
                  : 'h-2.5 w-2.5 bg-white/50 hover:bg-white/80',
              )}
              role="tab"
              aria-selected={index === currentIndex}
              aria-label={`Go to slide ${index + 1}: ${slide.name}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

HeroCarousel.displayName = 'HeroCarousel';

export default HeroCarousel;
