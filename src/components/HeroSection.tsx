import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { loadGsap } from '../lib/gsapClient';

interface HeroSectionProps {
  availableCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ availableCount }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const floatLeftRef = useRef<HTMLDivElement>(null);
  const floatRightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.from('.hero-line', {
          y: 50,
          opacity: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power3.out',
          delay: 0.1,
        });

        if (mediaRef.current) {
          gsap.to(mediaRef.current, {
            yPercent: 16,
            scale: 1.14,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        if (contentRef.current) {
          gsap.to(contentRef.current, {
            y: -70,
            opacity: 0.1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: '30% top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        if (floatLeftRef.current) {
          gsap.to(floatLeftRef.current, {
            y: -90,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          });
        }

        if (floatRightRef.current) {
          gsap.to(floatRightRef.current, {
            y: -140,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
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

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-obsidian flex flex-col justify-end pt-32 pb-12 sm:pb-16 px-5 sm:px-8"
    >
      {/* Full-Bleed Architectural Media */}
      <div ref={mediaRef} className="pointer-events-none absolute inset-0 -top-8 -bottom-8">
        <img
          src="/images/hero-villa.jpg"
          alt="RIMCITY Signature Residence"
          className="h-full w-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/20 to-transparent" />
      </div>

      {/* Subtle Floating Depth Chips (Autopilot-inspired depth) */}
      <div
        ref={floatLeftRef}
        className="hero-line pointer-events-none hidden lg:flex glass-surface absolute top-36 right-12 z-10 items-center gap-3 rounded-2xl px-4 py-3"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="font-mono text-[11px] tracking-widest uppercase text-alabaster/90">
          {availableCount} Estates Available
        </span>
      </div>

      <div
        ref={floatRightRef}
        className="hero-line pointer-events-none hidden lg:block glass-surface absolute bottom-44 right-12 z-10 rounded-2xl px-5 py-4 max-w-[230px]"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-300">
          Principal Practice
        </p>
        <p className="mt-1 font-display text-xl text-alabaster">Er. Rehan Khan</p>
        <p className="font-mono text-[11px] text-slate-muted">D.C.E., B.E. Civil</p>
      </div>

      {/* Bottom Editorial Headline & Single Crisp CTA */}
      <div ref={contentRef} className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="max-w-4xl space-y-6">
          <p className="hero-line font-mono text-[11px] uppercase tracking-[0.28em] text-brass-300">
            Camp, Amravati &middot; स्वप्नपूर्तीची नवी पहाट...
          </p>

          <h1 className="hero-line font-display text-5xl sm:text-7xl lg:text-[5.75rem] font-medium leading-[0.95] tracking-[-0.02em] text-alabaster">
            Quiet Luxury,{' '}
            <span className="italic font-normal text-brass-300">Engineered</span>{' '}
            to Endure.
          </h1>

          <div className="hero-line flex flex-wrap items-center gap-6 pt-3">
            <a
              href="/properties"
              className="group inline-flex items-center gap-3 rounded-full bg-alabaster px-7 py-3.5 text-xs font-semibold tracking-[0.16em] uppercase text-obsidian transition-all duration-300 hover:bg-brass-300"
            >
              <span>Explore Properties</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="/about"
              className="text-xs font-medium tracking-[0.16em] uppercase text-alabaster/75 underline-offset-8 hover:text-brass-300 hover:underline transition"
            >
              Our Studio Philosophy
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
