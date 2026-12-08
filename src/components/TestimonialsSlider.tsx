import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';

const STORIES = [
  {
    quote:
      'From AMC sanction drawings to our final courtyard elevation, Er. Rehan Khan delivered structural clarity and zero surprises on budget.',
    author: 'Dr. Deshmukh Family',
    project: 'Independent Bungalow · Camp, Amravati',
    metric: 'Handed Over On Schedule',
  },
  {
    quote:
      'Their certified valuation and transparent BOQ helped us clear bank financing smoothly while achieving an architectural finish rarely seen locally.',
    author: 'Apex Medical & Diagnostics',
    project: 'Commercial Suite · Badnera Road',
    metric: '100% Municipal Clearances',
  },
  {
    quote:
      'We purchased an Emerald Enclave plot and entrusted RIMCITY with turnkey planning and execution — effortless coordination every week.',
    author: 'Patil Residence',
    project: 'Custom 4 BHK Villa · Rukhmini Nagar',
    metric: 'Vastu & Structural Grade-A',
  },
];

export const TestimonialsSlider: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % STORIES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = STORIES[idx];

  const prevSlide = () => setIdx((i) => (i - 1 + STORIES.length) % STORIES.length);
  const nextSlide = () => setIdx((i) => (i + 1) % STORIES.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-petrol-950/50 border-t border-white/[0.08] py-20 sm:py-28 px-4 sm:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4 pb-8 border-b border-white/[0.08]">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass-400">
            Client Trust &amp; Delivery
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous testimonial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-alabaster hover:border-brass-400 hover:text-brass-300 transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next testimonial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-alabaster hover:border-brass-400 hover:text-brass-300 transition"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative pt-10 pb-6 min-h-[240px] sm:min-h-[210px]">
          <Quote className="h-8 w-8 text-brass-400/35 mb-5" />
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <blockquote className="font-display text-2xl sm:text-4xl font-normal leading-[1.24] text-alabaster">
                &ldquo;{current.quote}&rdquo;
              </blockquote>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div>
                  <p className="text-sm font-semibold text-alabaster">{current.author}</p>
                  <p className="font-mono text-[11px] text-slate-muted">{current.project}</p>
                </div>
                <span className="self-start sm:self-auto rounded-full border border-brass-400/30 bg-brass-400/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-widest text-brass-300">
                  {current.metric}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide Progress Indicators */}
        <div className="flex items-center gap-2 pt-4">
          {STORIES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`View testimonial ${i + 1}`}
              className={`h-1 rounded-full transition-all duration-500 ${
                idx === i ? 'w-10 bg-brass-400' : 'w-3 bg-white/15 hover:bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
