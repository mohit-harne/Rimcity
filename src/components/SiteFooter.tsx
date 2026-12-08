import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { loadGsap } from '../lib/gsapClient';

export const SiteFooter: React.FC = () => {
  const watermarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      ctx = gsap.context(() => {
        if (watermarkRef.current) {
          gsap.fromTo(
            watermarkRef.current,
            { y: 30, opacity: 0.25 },
            {
              y: 0,
              opacity: 0.8,
              ease: 'none',
              scrollTrigger: {
                trigger: watermarkRef.current,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: true,
              },
            }
          );
        }
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-obsidian pt-20 pb-8 px-5 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Top Editorial Pre-Footer CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-16 border-b border-white/[0.08]">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brass-400">
              स्वप्नपूर्तीची नवी पहाट...
            </p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.05] text-alabaster">
              Ready to shape your next{' '}
              <span className="italic text-brass-300">residence</span> or estate?
            </h2>
          </div>

          <a
            href="/contact"
            className="group inline-flex items-center gap-3 self-start md:self-auto rounded-full bg-alabaster px-7 py-4 text-xs font-semibold tracking-[0.16em] uppercase text-obsidian transition-all duration-300 hover:bg-brass-300"
          >
            <span>Start a Conversation</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* Clean 4-Column Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 py-14 border-b border-white/[0.08]">
          <div className="md:col-span-5 space-y-5">
            <BrandMark />
            <p className="max-w-sm text-sm leading-relaxed text-slate-muted">
              RIMCITY Construction &amp; Developers — architectural planning, structural
              design, municipal sanctioning, valuation, and curated properties in Amravati.
            </p>

            {/* Social Pills */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com/rim_city_construction"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-xs text-alabaster/80 transition hover:border-brass-400 hover:text-brass-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 text-brass-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>@rim_city_construction</span>
              </a>

              <a
                href="https://wa.me/918407938060"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-xs text-alabaster/80 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                <span>WhatsApp</span>
              </a>

              <a
                href="mailto:rimcityconstruction@gmail.com"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-xs text-alabaster/80 transition hover:border-brass-400 hover:text-brass-300"
              >
                <Mail className="h-3.5 w-3.5 text-brass-400" />
                <span>Email</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-muted">
              Pages
            </p>
            <ul className="space-y-2.5 text-sm text-alabaster/80">
              <li><a href="/" className="hover:text-brass-300 transition">Home</a></li>
              <li><a href="/properties" className="hover:text-brass-300 transition">Properties</a></li>
              <li><a href="/services" className="hover:text-brass-300 transition">Services</a></li>
              <li><a href="/about" className="hover:text-brass-300 transition">About Studio</a></li>
              <li><a href="/contact" className="hover:text-brass-300 transition">Contact</a></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-muted">
              Principal &amp; Studio
            </p>
            <div className="space-y-2.5 text-sm text-alabaster/85">
              <p className="font-medium text-alabaster">
                Er. Rehan Khan{' '}
                <span className="font-mono text-xs text-brass-300">(D.C.E., B.E. Civil)</span>
              </p>
              <p className="flex items-center gap-2 text-slate-muted">
                <MapPin className="h-3.5 w-3.5 text-brass-400 shrink-0" />
                <span>Camp, Amravati, Maharashtra</span>
              </p>
              <p className="flex items-center gap-2 font-mono text-xs">
                <Phone className="h-3.5 w-3.5 text-brass-400 shrink-0" />
                <a href="tel:+918407938060" className="hover:text-brass-300">8407938060</a>
                <span className="text-white/25">/</span>
                <a href="tel:+917972537094" className="hover:text-brass-300">7972537094</a>
              </p>
              <p className="text-xs text-slate-muted break-all">
                rimcityconstruction@gmail.com
              </p>
            </div>
          </div>
        </div>

        {/* Editorial Oversized Watermark */}
        <div ref={watermarkRef} className="pointer-events-none select-none py-6 text-center overflow-hidden">
          <p className="font-crest text-[14vw] sm:text-[10.5vw] font-bold leading-none tracking-[0.18em] text-white/[0.03]">
            RIMCITY
          </p>
        </div>

        {/* Bottom Copyright & Subtle Admin Access */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-muted">
          <p>© {new Date().getFullYear()} RIMCITY Construction &amp; Developers. All rights reserved.</p>
          <a
            href="/admin"
            className="inline-flex items-center gap-1.5 text-slate-muted hover:text-brass-300 transition"
          >
            <Lock className="h-3 w-3" />
            <span>Admin Portal</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
