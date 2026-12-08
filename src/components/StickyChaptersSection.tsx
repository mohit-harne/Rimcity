import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadGsap } from '../lib/gsapClient';

const CHAPTERS = [
  {
    num: '01',
    title: 'Planning',
    tagline: 'Spatial clarity & Vastu orientation',
    body: 'Every residence begins with disciplined site analysis, FSI optimization, natural cross-ventilation, and bespoke floor zoning tailored to your plot.',
    image: '/images/property-enclave.jpg',
  },
  {
    num: '02',
    title: 'Designing',
    tagline: 'Architectural facades & 3D interiors',
    body: 'From cantilevered tropical-modern elevations to double-height interiors, we translate structural engineering into timeless visual calm.',
    image: '/images/property-penthouse.jpg',
  },
  {
    num: '03',
    title: 'Sanctioning',
    tagline: 'AMC, Town Planning & RERA precision',
    body: 'Complete municipal sanction drawings, NA conversions, and regulatory clearances handled cleanly without delays or guesswork.',
    image: '/images/property-commercial.jpg',
  },
  {
    num: '04',
    title: 'Estimates & Valuation',
    tagline: 'Transparent BOQ & bank valuation',
    body: 'Accurate bill-of-quantities budgeting and certified structural valuations trusted by homeowners, developers, and leading banks.',
    image: '/images/property-apartments.jpg',
  },
];

export const StickyChaptersSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        document.querySelectorAll<HTMLElement>('.chapter-trigger').forEach((el, idx) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });
        });
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const active = CHAPTERS[activeIndex];

  return (
    <section
      ref={sectionRef}
      className="bg-petrol-950/60 border-t border-white/[0.08] py-24 sm:py-32 px-5 sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass-400">
            03 &mdash; Practice &amp; Process
          </p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl font-medium text-alabaster">
            From Blueprint to{' '}
            <span className="italic text-brass-300">Handover</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Scrolling Editorial Chapters */}
          <div className="lg:col-span-6 divide-y divide-white/[0.08]">
            {CHAPTERS.map((ch, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <div
                  key={ch.num}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`chapter-trigger py-12 lg:py-16 transition-opacity duration-500 ${
                    isCurrent ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-brass-400">{ch.num}</span>
                    <h3 className="font-display text-3xl sm:text-4xl font-medium text-alabaster">
                      {ch.title}
                    </h3>
                  </div>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-brass-300/80 pl-8">
                    {ch.tagline}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-muted pl-8 max-w-lg">
                    {ch.body}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky Visual Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-3xl bg-obsidian border border-white/[0.08]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={active.num}
                  src={active.image}
                  alt={active.title}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass-300">
                    Discipline {active.num}
                  </p>
                  <p className="mt-1 font-display text-3xl text-alabaster">
                    {active.title}
                  </p>
                </div>
                <a
                  href="/services"
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-alabaster/80 hover:text-brass-300 transition"
                >
                  Details &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
