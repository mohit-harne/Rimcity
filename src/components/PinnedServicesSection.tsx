import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, Compass, FileCheck2, PenTool } from 'lucide-react';
import { loadGsap } from '../lib/gsapClient';

const SERVICES = [
  {
    num: '01',
    title: 'Planning',
    subtitle: 'Vastu & Spatial Masterplanning',
    icon: Compass,
    description:
      'Precision floor plans, site zoning, FSI optimization, and sun-path orientation tailored for residential bungalows, apartments, and commercial plots.',
    metrics: ['100% Vastu Options', 'Optimal FSI Yield', 'Site Topography'],
    image: '/images/property-enclave.jpg',
  },
  {
    num: '02',
    title: 'Designing',
    subtitle: 'Architectural Elevations & 3D',
    icon: PenTool,
    description:
      'Contemporary facades, photorealistic 3D architectural renders, structural RCC detailing, and bespoke interior spaces crafted for enduring beauty.',
    metrics: ['3D Elevation Renders', 'Structural RCC', 'Luxury Interiors'],
    image: '/images/property-penthouse.jpg',
  },
  {
    num: '03',
    title: 'Sanctioning',
    subtitle: 'Municipal & Town Planning Approvals',
    icon: FileCheck2,
    description:
      'End-to-end AMC municipal sanction drawings, Town Planning clearances, NA conversions, and completion certificates without bureaucratic friction.',
    metrics: ['AMC / TP Sanction', 'Clear Documentation', 'Fast Turnaround'],
    image: '/images/property-commercial.jpg',
  },
  {
    num: '04',
    title: 'Estimates & Valuation',
    subtitle: 'Cost Engineering & Bank Valuation',
    icon: Calculator,
    description:
      'Transparent Bill of Quantities (BOQ), stage-wise construction budgeting, and certified property valuation reports accepted by major financial institutions.',
    metrics: ['Detailed BOQ', 'Bank Loan Valuation', 'Zero Cost Overruns'],
    image: '/images/property-bungalow.jpg',
  },
];

export const PinnedServicesSection: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const blueprintRef = useRef<SVGPathElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    let mm: { add: (query: string, cb: () => void) => void; revert: () => void } | undefined;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      mm = gsap.matchMedia();

      ctx = gsap.context(() => {
        if (blueprintRef.current) {
          const len = blueprintRef.current.getTotalLength();
          gsap.set(blueprintRef.current, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(blueprintRef.current, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 65%',
              end: 'bottom 70%',
              scrub: true,
            },
          });
        }

        mm?.add('(min-width: 1024px)', () => {
          if (!pinRef.current) return;
          ScrollTrigger.create({
            trigger: pinRef.current,
            start: 'top top',
            end: '+=1800',
            pin: true,
            scrub: 0.4,
            onUpdate: (self) => {
              const next = Math.min(
                SERVICES.length - 1,
                Math.floor(self.progress * SERVICES.length)
              );
              setActiveIdx(next);
            },
          });
        });
      }, containerRef);
    });

    return () => {
      cancelled = true;
      mm?.revert();
      ctx?.revert();
    };
  }, []);

  const current = SERVICES[activeIdx];

  return (
    <section
      id="services"
      ref={containerRef}
      className="relative bg-gradient-to-b from-obsidian via-petrol-950 to-obsidian"
    >
      <div
        ref={pinRef}
        className="relative min-h-screen flex items-center py-20 lg:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden"
      >
        {/* Architectural Blueprint Vector Background */}
        <svg
          viewBox="0 0 1200 700"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          fill="none"
        >
          <path
            ref={blueprintRef}
            d="M40 580 L40 160 L340 160 L340 80 L840 80 L840 240 L1140 240 L1140 600 L40 600 M340 160 L340 600 M840 240 L840 600 M160 320 L720 320 M540 80 L540 460"
            stroke="#D4AF63"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Steps Selector */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.25em] uppercase text-brass-400">
                  <span className="h-px w-8 bg-brass-400" />
                  End-to-End Civil &amp; Architectural Practice
                </span>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-semibold leading-tight text-alabaster">
                  Four Pillars of{' '}
                  <span className="italic font-normal text-brass-300">RIMCITY</span> Craft
                </h2>
              </div>

              <div className="space-y-3">
                {SERVICES.map((svc, idx) => {
                  const isActive = idx === activeIdx;
                  const Icon = svc.icon;
                  return (
                    <button
                      key={svc.num}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`w-full text-left rounded-2xl border p-4 sm:p-5 transition-all duration-300 ${
                        isActive
                          ? 'border-brass-400/60 bg-petrol-900/75 shadow-[0_14px_40px_rgba(4,76,104,0.4)]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                              isActive
                                ? 'bg-brass-400 text-obsidian'
                                : 'bg-white/5 text-brass-300'
                            }`}
                          >
                            {svc.num}
                          </span>
                          <div>
                            <h3 className="font-display text-xl sm:text-2xl font-semibold text-alabaster">
                              {svc.title}
                            </h3>
                            <p className="font-mono text-[11px] text-slate-muted">
                              {svc.subtitle}
                            </p>
                          </div>
                        </div>
                        <Icon
                          className={`h-5 w-5 transition ${
                            isActive ? 'text-brass-300' : 'text-slate-muted/60'
                          }`}
                        />
                      </div>

                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 text-xs sm:text-sm leading-relaxed text-alabaster/80 lg:hidden"
                        >
                          {svc.description}
                        </motion.p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Visual Stage */}
            <div className="lg:col-span-6">
              <div className="glass-panel relative overflow-hidden rounded-3xl p-4 sm:p-6 shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.num}
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -18, scale: 0.98 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-petrol-900">
                      <img
                        src={current.image}
                        alt={current.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <span className="rounded-full border border-brass-400/40 bg-obsidian/75 px-3 py-1 font-mono text-[11px] text-brass-300 backdrop-blur-md">
                          STEP {current.num} / 04
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-widest text-alabaster/80">
                          RIMCITY STUDIO
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 px-1">
                      <h4 className="font-display text-3xl font-semibold text-alabaster">
                        {current.title}{' '}
                        <span className="italic font-normal text-brass-300">
                          &mdash; {current.subtitle}
                        </span>
                      </h4>
                      <p className="text-sm sm:text-base leading-relaxed text-alabaster/80">
                        {current.description}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {current.metrics.map((m) => (
                          <span
                            key={m}
                            className="rounded-full border border-brass-400/25 bg-brass-400/10 px-3 py-1 font-mono text-[11px] text-brass-300"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
