import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import type { PropertyItem } from '../lib/types';

interface EstateCarouselSliderProps {
  properties: PropertyItem[];
}

export const EstateCarouselSlider: React.FC<EstateCarouselSliderProps> = ({
  properties,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  if (properties.length === 0) return null;

  const scrollToIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(properties.length - 1, index));
    setActiveIdx(clamped);
    const container = trackRef.current;
    if (!container) return;
    const child = container.children[clamped] as HTMLElement | undefined;
    if (child) {
      container.scrollTo({
        left: child.offsetLeft - container.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  const handleScroll = () => {
    const container = trackRef.current;
    if (!container) return;
    const firstChild = container.children[0] as HTMLElement | undefined;
    if (!firstChild) return;
    const step = firstChild.offsetWidth + 24;
    if (step > 0) {
      const idx = Math.round(container.scrollLeft / step);
      setActiveIdx(Math.max(0, Math.min(properties.length - 1, idx)));
    }
  };

  return (
    <section className="bg-obsidian border-t border-white/[0.08] py-20 sm:py-28 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass-400">
              Interactive Portfolio Reel
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-medium text-alabaster">
              Swipe Through <span className="italic text-brass-300">Landmarks</span>
            </h2>
          </div>

          {/* Controls + Slide Telemetry */}
          <div className="flex items-center gap-4 self-start sm:self-auto">
            <span className="font-mono text-xs tracking-widest text-slate-muted tabular-nums">
              <strong className="text-alabaster">
                {String(activeIdx + 1).padStart(2, '0')}
              </strong>{' '}
              / {String(properties.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToIndex(activeIdx - 1)}
                disabled={activeIdx === 0}
                aria-label="Previous estate"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-alabaster transition hover:border-brass-400 hover:text-brass-300 disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToIndex(activeIdx + 1)}
                disabled={activeIdx >= properties.length - 1}
                aria-label="Next estate"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-alabaster transition hover:border-brass-400 hover:text-brass-300 disabled:opacity-30"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Touch-Snap Slider */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth px-4 sm:px-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {properties.map((item) => {
          const isSold = item.status === 'sold_out';
          return (
            <motion.a
              key={item.id}
              href={`/properties/${item.slug}`}
              whileHover={{ y: -4 }}
              className="group relative snap-start shrink-0 w-[82vw] sm:w-[420px] lg:w-[480px] overflow-hidden rounded-3xl border border-white/[0.09] bg-petrol-950/60"
            >
              <div className="relative aspect-[16/11] w-full overflow-hidden">
                <img
                  src={item.images[0] || '/images/hero-villa.jpg'}
                  alt={item.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    isSold ? 'grayscale-[40%] brightness-75' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />

                <span
                  className={`absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest backdrop-blur-md ${
                    isSold
                      ? 'bg-obsidian/80 text-rose-300 border border-rose-400/30'
                      : 'bg-obsidian/75 text-emerald-300 border border-emerald-400/30'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSold ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse'
                    }`}
                  />
                  {isSold ? 'Sold Out' : 'Available'}
                </span>
              </div>

              <div className="p-5 sm:p-6 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs text-slate-muted truncate">
                    <MapPin className="h-3.5 w-3.5 text-brass-400 shrink-0" />
                    <span>{item.location}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-medium text-alabaster truncate group-hover:text-brass-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-brass-300">
                    {item.price} &middot; {item.area}
                  </p>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-alabaster/70 transition group-hover:border-brass-400 group-hover:bg-brass-400 group-hover:text-obsidian">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </motion.a>
          );
        })}
      </div>

      {/* Progress Dots */}
      <div className="mx-auto max-w-7xl px-4 sm:px-8 mt-4 flex items-center gap-2">
        {properties.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => scrollToIndex(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              activeIdx === i ? 'w-8 bg-brass-400' : 'w-2 bg-white/15 hover:bg-white/35'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
