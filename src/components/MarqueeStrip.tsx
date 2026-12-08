import React, { useEffect, useRef } from 'react';
import { loadGsap } from '../lib/gsapClient';

const MARQUEE_ITEMS = [
  'PLANNING',
  'DESIGNING',
  'SANCTIONING',
  'ESTIMATES & VALUATION',
  'BESPOKE VILLAS',
  'CAMP AMRAVATI',
  'स्वप्नपूर्तीची नवी पहाट',
];

export const MarqueeStrip: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!trackRef.current) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !trackRef.current) return;
      ctx = gsap.context(() => {
        const anim = gsap.to(trackRef.current, {
          xPercent: -50,
          repeat: -1,
          duration: 28,
          ease: 'none',
        });

        ScrollTrigger.create({
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const velocity = self.getVelocity();
            const boost = Math.min(Math.abs(velocity) / 450, 3.2);
            const direction = self.direction === -1 ? -1 : 1;
            gsap.to(anim, {
              timeScale: direction * (1 + boost),
              duration: 0.35,
              overwrite: true,
            });
          },
        });
      }, containerRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden border-y border-brass-400/20 bg-gradient-to-r from-petrol-950 via-petrol-900/70 to-petrol-950 py-4 sm:py-5 select-none"
    >
      <div ref={trackRef} className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform">
        {repeated.map((text, idx) => (
          <div key={idx} className="inline-flex items-center gap-8">
            <span className="font-crest text-xs sm:text-sm tracking-[0.3em] uppercase text-alabaster/90">
              {text}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-brass-400" />
          </div>
        ))}
      </div>
    </div>
  );
};
