import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Award, Building2, CheckCircle, PhoneCall } from 'lucide-react';
import { loadGsap } from '../lib/gsapClient';

const STATS = [
  { value: 140, suffix: '+', label: 'Sanctions & Blueprints' },
  { value: 520, suffix: 'K+', label: 'Sq. Ft. Engineered' },
  { value: 100, suffix: '%', label: 'Clear Title Guarantee' },
  { value: 24, suffix: '/7', label: 'Live Inventory Access' },
];

export const EngineeringStudioSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        if (imageWrapRef.current) {
          gsap.fromTo(
            imageWrapRef.current,
            { clipPath: 'inset(12% 0% 12% 0% round 24px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              ease: 'none',
              scrollTrigger: {
                trigger: imageWrapRef.current,
                start: 'top 85%',
                end: 'top 30%',
                scrub: true,
              },
            }
          );

          gsap.to(imageWrapRef.current.querySelector('img'), {
            yPercent: -12,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        document.querySelectorAll<HTMLElement>('.gs-counter').forEach((el) => {
          const target = Number(el.dataset.target || 0);
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = Math.round(obj.val).toString();
            },
          });
        });
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="studio"
      ref={sectionRef}
      className="relative overflow-hidden py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-obsidian"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Founder Portrait with Scroll Parallax */}
          <div className="lg:col-span-6 relative">
            <div
              ref={imageWrapRef}
              className="relative aspect-[3/3.6] overflow-hidden rounded-3xl border border-brass-400/25 bg-petrol-950 shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
            >
              <img
                src="/images/founder-rehan.jpg"
                alt="Er. Rehan Khan — Founder, RIMCITY Construction & Developers"
                className="h-[112%] w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-transparent to-transparent" />
            </div>

            {/* Responsive Principal / Founder Badge */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-surface mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-6 max-w-sm rounded-2xl p-4 sm:p-5 shadow-2xl"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brass-300 to-brass-500 text-obsidian">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass-300">
                    Founder &amp; Principal Engineer
                  </p>
                  <p className="font-display text-xl font-semibold text-alabaster">
                    Er. Rehan Khan
                  </p>
                  <p className="font-mono text-[11px] text-slate-muted">
                    D.C.E., B.E. Civil &middot; Camp, Amravati
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Narrative & Animated Metrics */}
          <div className="lg:col-span-6 space-y-7 pt-4 lg:pt-0">
            <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.25em] uppercase text-brass-400">
              <Building2 className="h-4 w-4" />
              Civil Engineering Leadership
            </span>

            <h2 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.06] text-alabaster">
              Where Structural Rigor Meets{' '}
              <span className="italic font-normal text-brass-300">
                Architectural Poise
              </span>
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-alabaster/80">
              Headquartered in <strong className="text-alabaster">Camp, Amravati</strong>, RIMCITY
              Construction &amp; Developers bridges precision civil engineering with luxury
              real-estate development. Every residence, commercial suite, and layout plot is
              personally overseen from soil testing and municipal sanctioning to final key handover.
            </p>

            <div className="space-y-2.5 text-sm text-alabaster/85">
              {[
                'Direct engineering oversight by Er. Rehan Khan (D.C.E., B.E. Civil)',
                'Transparent estimates, BOQ auditing & certified bank valuations',
                'Verified Available & Sold Out track record across Amravati',
              ].map((line) => (
                <div key={line} className="flex items-center gap-2.5">
                  <CheckCircle className="h-4 w-4 shrink-0 text-brass-400" />
                  <span>{line}</span>
                </div>
              ))}
            </div>

            {/* Animated Stats Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-petrol-950/70 p-4 text-center"
                >
                  <div className="font-display text-3xl sm:text-4xl font-semibold text-brass-300">
                    <span className="gs-counter" data-target={stat.value}>
                      0
                    </span>
                    <span>{stat.suffix}</span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-muted">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="tel:+918407938060"
                className="inline-flex items-center gap-2 rounded-full bg-petrol-800 border border-brass-400/40 px-6 py-3 text-xs font-bold uppercase tracking-wider text-alabaster transition hover:bg-petrol-700"
              >
                <PhoneCall className="h-4 w-4 text-brass-300" />
                <span>Speak With Er. Rehan Khan</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
