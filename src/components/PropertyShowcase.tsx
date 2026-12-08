import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  BedDouble,
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { loadGsap } from '../lib/gsapClient';
import type { PropertyItem } from '../lib/types';

interface PropertyShowcaseProps {
  initialProperties: PropertyItem[];
}

const CATEGORIES = [
  'All',
  'Villa & Bungalow',
  'Residential',
  'Plots & Enclave',
  'Commercial',
  'Penthouse',
] as const;

export const PropertyShowcase: React.FC<PropertyShowcaseProps> = ({
  initialProperties,
}) => {
  const [properties, setProperties] = useState<PropertyItem[]>(initialProperties);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'sold_out'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  // Sync latest live inventory from API on mount
  useEffect(() => {
    let mounted = true;
    fetch('/api/properties', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.properties) {
          setProperties(data.properties);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // GSAP scroll-triggered section reveal
  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        if (headingRef.current) {
          gsap.from(headingRef.current.querySelectorAll('.gs-title-item'), {
            y: 40,
            opacity: 0,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: headingRef.current,
              start: 'top 82%',
              once: true,
            },
          });
        }
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  useEffect(() => {
    if (selectedProperty) {
      setActiveImageIdx(0);
      window.__lenis?.stop();
    } else {
      window.__lenis?.start();
    }
  }, [selectedProperty]);

  const counts = useMemo(
    () => ({
      all: properties.length,
      available: properties.filter((p) => p.status === 'available').length,
      sold_out: properties.filter((p) => p.status === 'sold_out').length,
    }),
    [properties]
  );

  const filtered = useMemo(() => {
    return properties.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.location} ${item.category} ${item.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, statusFilter, categoryFilter, searchQuery]);

  return (
    <section
      id="properties"
      ref={sectionRef}
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-obsidian"
    >
      {/* Subtle Background Radial Lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-1/4 h-96 w-96 rounded-full bg-petrol-800/20 blur-[130px]" />
        <div className="absolute bottom-20 right-1/4 h-80 w-80 rounded-full bg-brass-400/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Editorial Section Header */}
        <div
          ref={headingRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-white/10 pb-10"
        >
          <div className="space-y-3 max-w-2xl">
            <span className="gs-title-item inline-flex items-center gap-2 font-mono text-xs tracking-[0.25em] uppercase text-brass-400">
              <span className="h-px w-8 bg-brass-400" />
              Curated Real Estate Portfolio
            </span>
            <h2 className="gs-title-item font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.04] text-alabaster">
              Signature <span className="italic font-normal text-brass-300">Residences</span> &amp; Landmarks
            </h2>
            <p className="gs-title-item text-sm sm:text-base text-slate-muted">
              Real-time availability curated directly by RIMCITY. Inspect active opportunities
              alongside delivered sold-out developments.
            </p>
          </div>

          {/* Search Input */}
          <div className="gs-title-item relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brass-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Camp, Villa, Plots..."
              className="w-full rounded-full border border-white/15 bg-petrol-950/70 py-3 pl-11 pr-4 text-sm text-alabaster placeholder:text-slate-muted/70 focus:border-brass-400 focus:outline-none backdrop-blur-md"
            />
          </div>
        </div>

        {/* Interactive Filter Controls */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Filter Tabs with Framer Motion shared layout pill */}
          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-petrol-950/80 p-1.5 backdrop-blur-md self-start">
            {(
              [
                { key: 'all', label: 'All Showcase', count: counts.all },
                { key: 'available', label: 'Available', count: counts.available },
                { key: 'sold_out', label: 'Sold Out', count: counts.sold_out },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`relative rounded-xl px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
                    active ? 'text-obsidian' : 'text-alabaster/75 hover:text-alabaster'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeStatusTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-brass-400 to-brass-300 shadow-[0_6px_20px_rgba(212,175,99,0.35)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {tab.key === 'available' && (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-emerald-700' : 'bg-emerald-400 animate-pulse'
                        }`}
                      />
                    )}
                    {tab.key === 'sold_out' && (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-rose-800' : 'bg-rose-400'
                        }`}
                      />
                    )}
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? 'text-obsidian/80' : 'text-slate-muted'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-brass-400 bg-brass-400/15 text-brass-300'
                      : 'border-white/10 bg-white/[0.03] text-slate-muted hover:border-white/25 hover:text-alabaster'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Property Cards Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => {
              const isSold = item.status === 'sold_out';
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 28, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.05, 0.25),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -6 }}
                  onClick={() => setSelectedProperty(item)}
                  className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-petrol-950/90 to-obsidian shadow-[0_24px_55px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-brass-400/45 flex flex-col"
                >
                  {/* Card Image Frame */}
                  <div className="relative aspect-[16/11] w-full overflow-hidden bg-petrol-900">
                    <img
                      src={item.images[0] || '/images/hero-villa.jpg'}
                      alt={item.title}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108 ${
                        isSold ? 'grayscale-[35%] brightness-75' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/20 bg-obsidian/70 px-3 py-1 font-mono text-[10px] tracking-wider uppercase text-alabaster backdrop-blur-md">
                        {item.category}
                      </span>

                      {isSold ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-950/85 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase text-rose-200 shadow-lg backdrop-blur-md">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                          SOLD OUT
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-950/85 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.18em] uppercase text-emerald-300 shadow-lg backdrop-blur-md">
                          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                          AVAILABLE
                        </span>
                      )}
                    </div>

                    {/* Sold Out Watermark Stamp */}
                    {isSold && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="-rotate-12 rounded-xl border-2 border-rose-400/55 bg-obsidian/70 px-5 py-1.5 font-crest text-sm font-bold tracking-[0.3em] text-rose-200/90 backdrop-blur-sm">
                          SOLD OUT
                        </div>
                      </div>
                    )}

                    {/* Bottom Image Price Tag */}
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-brass-300/90">
                          {isSold ? 'Delivered Valuation' : 'Guide Price'}
                        </p>
                        <p className="font-mono text-lg font-semibold text-alabaster">
                          {item.price}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-obsidian/70 text-brass-300 backdrop-blur-md transition-all duration-300 group-hover:border-brass-400 group-hover:bg-brass-400 group-hover:text-obsidian">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-brass-300/90">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-brass-400" />
                        <span className="truncate">{item.location}</span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-alabaster group-hover:text-brass-300 transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-muted">
                        {item.subtitle || item.description}
                      </p>
                    </div>

                    {/* Architectural Telemetry Footer */}
                    <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4 text-xs">
                      <div className="flex items-center gap-2 text-alabaster/85">
                        <Maximize2 className="h-3.5 w-3.5 text-brass-400" />
                        <span className="font-mono text-[11px] truncate">{item.area}</span>
                      </div>
                      <div className="flex items-center gap-2 text-alabaster/85">
                        <BedDouble className="h-3.5 w-3.5 text-brass-400" />
                        <span className="font-mono text-[11px] truncate">
                          {item.specs?.beds || item.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="mt-12 rounded-3xl border border-white/10 bg-petrol-950/60 p-12 text-center">
            <p className="font-display text-2xl text-alabaster">No properties match this filter.</p>
            <p className="mt-2 text-sm text-slate-muted">
              Try clearing your search or switching back to All Showcase.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setCategoryFilter('All');
                setSearchQuery('');
              }}
              className="mt-5 rounded-full border border-brass-400/50 bg-brass-400/15 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-brass-300"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* LUXURY PROPERTY QUICK-VIEW MODAL */}
      <AnimatePresence>
        {selectedProperty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProperty(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-brass-400/30 bg-gradient-to-b from-petrol-950 to-obsidian shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                aria-label="Close property preview"
                className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-obsidian/80 text-alabaster backdrop-blur-md transition hover:border-brass-400 hover:text-brass-300"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Main Gallery Photo */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-petrol-900">
                <img
                  src={
                    selectedProperty.images[activeImageIdx] ||
                    selectedProperty.images[0] ||
                    '/images/hero-villa.jpg'
                  }
                  alt={selectedProperty.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-black/30" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  {selectedProperty.status === 'sold_out' ? (
                    <span className="rounded-full border border-rose-400/50 bg-rose-950/90 px-3.5 py-1 font-mono text-xs font-bold tracking-[0.2em] text-rose-200">
                      SOLD OUT
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-950/90 px-3.5 py-1 font-mono text-xs font-bold tracking-[0.2em] text-emerald-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                      AVAILABLE NOW
                    </span>
                  )}
                </div>

                {/* Gallery Thumbnails */}
                {selectedProperty.images.length > 1 && (
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    {selectedProperty.images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImageIdx(i)}
                        className={`h-12 w-18 overflow-hidden rounded-lg border-2 transition ${
                          activeImageIdx === i
                            ? 'border-brass-400 scale-105'
                            : 'border-white/20 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Property Details Content */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-brass-300">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{selectedProperty.location}</span>
                      <span>·</span>
                      <span>{selectedProperty.category}</span>
                    </div>
                    <h3 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-alabaster">
                      {selectedProperty.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-muted">{selectedProperty.subtitle}</p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-slate-muted">
                      {selectedProperty.status === 'sold_out' ? 'Closed Valuation' : 'Asking Price'}
                    </p>
                    <p className="font-mono text-2xl font-bold text-brass-300">
                      {selectedProperty.price}
                    </p>
                  </div>
                </div>

                {/* Specs Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { icon: Maximize2, label: 'Plot / Built Area', val: selectedProperty.area },
                    {
                      icon: BedDouble,
                      label: 'Configuration',
                      val: selectedProperty.specs?.beds || selectedProperty.category,
                    },
                    {
                      icon: Layers,
                      label: 'Elevation',
                      val: selectedProperty.specs?.floors || 'Custom Plan',
                    },
                    {
                      icon: Compass,
                      label: 'Orientation',
                      val: selectedProperty.specs?.facing || 'Vastu Compliant',
                    },
                  ].map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                    >
                      <spec.icon className="h-4 w-4 text-brass-400" />
                      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                        {spec.label}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-alabaster">{spec.val}</p>
                    </div>
                  ))}
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-alabaster/85">
                  {selectedProperty.description}
                </p>

                {selectedProperty.highlights.length > 0 && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brass-400 mb-3">
                      Architectural Highlights
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {selectedProperty.highlights.map((hl, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-petrol-900/35 px-3.5 py-2.5 text-xs text-alabaster/90"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProperty.specs?.sanction && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-brass-400/25 bg-brass-400/10 px-4 py-1.5 text-xs text-brass-300">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Approval Status: {selectedProperty.specs.sanction}</span>
                  </div>
                )}

                {/* Modal Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={`https://wa.me/918407938060?text=${encodeURIComponent(
                        `Hello Er. Rehan Khan, I am interested in "${selectedProperty.title}" (${selectedProperty.location}) listed on RIMCITY.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brass-400 to-brass-300 px-5 py-3 text-xs font-bold uppercase tracking-wider text-obsidian shadow-lg"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Inquire on WhatsApp</span>
                    </a>
                    <a
                      href="tel:+918407938060"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-alabaster hover:border-brass-400"
                    >
                      <Phone className="h-4 w-4 text-brass-400" />
                      <span>8407938060</span>
                    </a>
                  </div>

                  <a
                    href={`/properties/${selectedProperty.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-brass-300 hover:underline"
                  >
                    <span>Open Full Page</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
