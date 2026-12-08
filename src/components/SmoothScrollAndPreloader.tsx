import React, { useEffect, useRef } from 'react';
import type Lenis from 'lenis';
import { loadGsap } from '../lib/gsapClient';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export const SmoothScrollAndPreloader: React.FC = () => {
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cleanupLenis = () => {};
    let cancelled = false;

    const finishPreloader = () => {
      document.documentElement.classList.remove('rim-loading');
      try {
        sessionStorage.setItem('rimcity_preloader_seen', '1');
      } catch {}
      const overlay = document.getElementById('rim-preloader');
      if (overlay) overlay.style.display = 'none';
    };

    // Failsafe timeout so preloader can never hang
    const failsafeTimer = window.setTimeout(finishPreloader, 3000);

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

      // Animate pre-rendered preloader if active on initial load
      const overlay = document.getElementById('rim-preloader');
      const stage = document.getElementById('rim-preloader-stage');
      const fill = document.getElementById('rim-preloader-fill');
      const countEl = document.getElementById('rim-preloader-count');

      if (document.documentElement.classList.contains('rim-loading') && overlay && fill && countEl) {
        const counter = { val: 0 };
        const tl = gsap.timeline({
          onComplete: () => {
            window.clearTimeout(failsafeTimer);
            finishPreloader();
          },
        });

        tl.to(counter, {
          val: 100,
          duration: 0.95,
          ease: 'power2.inOut',
          onUpdate: () => {
            countEl.textContent = `${Math.round(counter.val).toString().padStart(2, '0')}%`;
          },
        })
          .to(
            fill,
            { scaleX: 1, duration: 0.95, ease: 'power2.inOut' },
            '<'
          )
          .to(stage, {
            opacity: 0,
            y: -14,
            duration: 0.3,
            ease: 'power2.in',
            delay: 0.08,
          })
          .to(
            overlay,
            {
              yPercent: -100,
              duration: 0.68,
              ease: 'power4.inOut',
            },
            '-=0.12'
          );
      } else {
        window.clearTimeout(failsafeTimer);
        finishPreloader();
      }

      cleanupLenis = () => {
        gsap.ticker.remove(tickerFn);
        lenis.destroy();
        delete window.__lenis;
      };
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      cleanupLenis();
    };
  }, []);

  return (
    <div className="pointer-events-none fixed top-0 left-0 right-0 z-[70] h-[2px] bg-white/5">
      <div
        ref={progressBarRef}
        className="h-full origin-left scale-x-0 bg-gradient-to-r from-petrol-700 via-brass-400 to-brass-300 shadow-[0_0_12px_rgba(204,168,104,0.8)]"
      />
    </div>
  );
};
