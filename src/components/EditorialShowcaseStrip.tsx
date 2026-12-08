import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { loadGsap } from '../lib/gsapClient';
import type { PropertyItem } from '../lib/types';

interface EditorialShowcaseStripProps {
  properties: PropertyItem[];
}

export const EditorialShowcaseStrip: React.FC<EditorialShowcaseStripProps> = ({
  properties,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const featured = properties.slice(0, 4);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        document.querySelectorAll<HTMLElement>('.editorial-card').forEach((card) => {
          const frame = card.querySelector('.editorial-img-frame');
          const img = card.querySelector('.editorial-img');

          if (frame) {
            gsap.fromTo(
              frame,
              { clipPath: 'inset(12% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 84%',
                  once: true,
                },
              }
            );
          }

          if (img) {
            gsap.fromTo(
              img,
              { yPercent: -7, scale: 1.1 },
              {
                yPercent: 7,
                scale: 1.04,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            );
          }
        });
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="bg-obsidian py-24 sm:py-32 px-5 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Clean Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-12 hairline-b">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass-400">
              02 &mdash; Curated Portfolio
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-alabaster">
              Selected <span className="italic text-brass-300">Estates</span>
            </h2>
          </div>

          <a
            href="/properties"
            className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-alabaster/80 hover:text-brass-300 transition"
          >
            <span>View All Properties ({properties.length})</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* Clean 2-Column Editorial Lookbook Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16">
          {featured.map((item, idx) => {
            const isSold = item.status === 'sold_out';
            return (
              <a
                key={item.id}
                href={`/properties/${item.slug}`}
                className={`editorial-card group block ${
                  idx % 2 === 1 ? 'md:mt-16' : ''
                }`}
              >
                <div className="editorial-img-frame relative aspect-[16/11] w-full overflow-hidden rounded-2xl bg-petrol-950">
                  <img
                    src={item.images[0] || '/images/hero-villa.jpg'}
                    alt={item.title}
                    loading="lazy"
                    className={`editorial-img h-full w-full object-cover transition duration-700 ${
                      isSold ? 'grayscale-[40%] brightness-75' : ''
                    }`}
                  />

                  {/* Single restrained status indicator */}
                  <div className="absolute top-4 right-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-md ${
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
                </div>

                {/* Clean hairline typography below image */}
                <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium text-alabaster group-hover:text-brass-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-muted">
                      {item.location} &middot; {item.area}
                    </p>
                  </div>
                  <span className="font-mono text-sm text-brass-300 shrink-0">
                    {item.price}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
