import React, { useEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import { loadGsap } from '../lib/gsapClient';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export const SmoothScrollAndPreloader: React.FC = () => {
  const preloaderRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const loaderFillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const [showPreloader, setShowPreloader] = useState(false);

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
        import('lenis'),
        loadGsap(),
      ]);
      if (cancelled) return;

      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      const tickerFn = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);

      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        });
      }

      cleanup = () => {
        gsap.ticker.remove(tickerFn);
        lenis.destroy();
        delete window.__lenis;
      };
    })();

    const seen = sessionStorage.getItem('rimcity_preloader_seen');
    if (!seen) {
      setShowPreloader(true);
      sessionStorage.setItem('rimcity_preloader_seen', '1');
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (!showPreloader || !preloaderRef.current) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !preloaderRef.current) return;
      ctx = gsap.context(() => {
        const counter = { val: 0 };
        const tl = gsap.timeline({
          onComplete: () => setShowPreloader(false),
        });

        tl.fromTo(
          '.preloader-stage',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
        )
          .to(
            counter,
            {
              val: 100,
              duration: 1.05,
              ease: 'power2.inOut',
              onUpdate: () => {
                if (counterRef.current) {
                  counterRef.current.textContent = `${Math.round(counter.val)
                    .toString()
                    .padStart(2, '0')}%`;
                }
              },
            },
            '-=0.15'
          )
          .fromTo(
            loaderFillRef.current,
            { scaleX: 0 },
            { scaleX: 1, duration: 1.05, ease: 'power2.inOut' },
            '<'
          )
          .to('.preloader-stage', {
            opacity: 0,
            y: -12,
            duration: 0.35,
            ease: 'power2.in',
            delay: 0.12,
          })
          .to(
            preloaderRef.current,
            {
              yPercent: -100,
              duration: 0.72,
              ease: 'power4.inOut',
            },
            '-=0.15'
          );
      }, preloaderRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [showPreloader]);

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-[70] h-[2px] bg-white/5">
        <div
          ref={progressBarRef}
          className="h-full origin-left scale-x-0 bg-gradient-to-r from-petrol-700 via-brass-400 to-brass-300 shadow-[0_0_12px_rgba(204,168,104,0.8)]"
        />
      </div>

      {/* Minimal Aligned Preloader Curtain */}
      {showPreloader && (
        <div
          ref={preloaderRef}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian px-6"
          aria-hidden="true"
        >
          <div className="preloader-stage w-full max-w-[280px] sm:max-w-[320px] flex flex-col items-center text-center">
            {/* Centered RIMCITY Crest */}
            <svg
              viewBox="0 0 64 64"
              className="h-10 w-10 mb-4"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 38L31 22L54 38"
                stroke="#F5F3EE"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M40 28V20.5H45.5V32"
                stroke="#F5F3EE"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g fill="#CCA868">
                <rect x="25.5" y="34.5" width="4.5" height="4.5" rx="0.6" />
                <rect x="31.5" y="34.5" width="4.5" height="4.5" rx="0.6" />
                <rect x="25.5" y="40.5" width="4.5" height="4.5" rx="0.6" />
                <rect x="31.5" y="40.5" width="4.5" height="4.5" rx="0.6" />
              </g>
              <path
                d="M25 22L45 42"
                stroke="#CCA868"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M20.5 18.5C23.5 14.5 28 13 31.5 14.2L26.2 19.5L29 22.3L24 27L18.5 21.5L20.5 18.5Z"
                fill="#F5F3EE"
              />
            </svg>

            <h2 className="font-crest text-2xl sm:text-[26px] font-bold tracking-[0.26em] text-alabaster pl-[0.26em]">
              RIMCITY
            </h2>
            <p className="mt-1.5 font-sans text-[11px] tracking-[0.18em] text-brass-300/85">
              स्वप्नपूर्तीची नवी पहाट...
            </p>

            {/* Clean Aligned Progress Bar + Percentage Counter */}
            <div className="mt-8 w-full">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-slate-muted">
                <span>Loading</span>
                <span ref={counterRef} className="text-brass-300 tabular-nums">
                  00%
                </span>
              </div>

              <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <div
                  ref={loaderFillRef}
                  className="h-full w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-petrol-700 via-brass-400 to-brass-300 shadow-[0_0_14px_rgba(204,168,104,0.65)]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
