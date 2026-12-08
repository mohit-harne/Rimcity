import React, { useEffect, useRef } from 'react';
import { loadGsap } from '../lib/gsapClient';

const STATEMENT_WORDS =
  'We plan, design, sanction, and craft enduring residences across Amravati with structural precision and timeless poise.'.split(
    ' '
  );

export const ScrollRevealManifesto: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const wordsWrapRef = useRef<HTMLParagraphElement>(null);
  const expandFrameRef = useRef<HTMLDivElement>(null);
  const expandImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        if (wordsWrapRef.current) {
          const wordSpans = wordsWrapRef.current.querySelectorAll('.scrub-word');
          gsap.fromTo(
            wordSpans,
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.08,
              ease: 'none',
              scrollTrigger: {
                trigger: wordsWrapRef.current,
                start: 'top 78%',
                end: 'bottom 42%',
                scrub: true,
              },
            }
          );
        }

        if (expandFrameRef.current) {
          gsap.fromTo(
            expandFrameRef.current,
            { width: '84%', borderRadius: '28px' },
            {
              width: '100%',
              borderRadius: '0px',
              ease: 'none',
              scrollTrigger: {
                trigger: expandFrameRef.current,
                start: 'top 85%',
                end: 'top 20%',
                scrub: true,
              },
            }
          );
        }

        if (expandImgRef.current) {
          gsap.fromTo(
            expandImgRef.current,
            { scale: 1.14, yPercent: -6 },
            {
              scale: 1,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: expandFrameRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      }, containerRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={containerRef} className="bg-obsidian pt-24 sm:pt-36 pb-12">
      {/* Word-by-word scrubbed editorial manifesto */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8 pb-20 sm:pb-28">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass-400 mb-8">
          01 &mdash; Architectural Ethos
        </p>
        <p
          ref={wordsWrapRef}
          className="font-display text-3xl sm:text-5xl lg:text-[3.65rem] font-normal leading-[1.15] tracking-[-0.01em] text-alabaster"
        >
          {STATEMENT_WORDS.map((word, idx) => (
            <span key={idx} className="scrub-word inline-block mr-[0.26em]">
              {word}
            </span>
          ))}
        </p>
      </div>

      {/* Expanding Full-Bleed Architectural Frame */}
      <div className="flex justify-center">
        <div
          ref={expandFrameRef}
          className="relative h-[58vh] sm:h-[76vh] overflow-hidden bg-petrol-950"
        >
          <img
            ref={expandImgRef}
            src="/images/property-bungalow.jpg"
            alt="RIMCITY Sandstone Courtyard Architecture"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/25" />
          <div className="absolute bottom-8 left-6 right-6 sm:left-12 sm:right-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass-300">
                Design &middot; Structural Civil &middot; Turnkey
              </p>
              <p className="mt-1 font-display text-2xl sm:text-4xl text-alabaster">
                Built from soil report to sky deck.
              </p>
            </div>
            <a
              href="/services"
              className="self-start sm:self-auto font-mono text-xs uppercase tracking-[0.2em] text-alabaster/80 hover:text-brass-300 transition underline underline-offset-8"
            >
              Explore Disciplines &rarr;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
