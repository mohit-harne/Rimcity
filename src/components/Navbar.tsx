import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ArrowUpRight, Lock } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  currentPath?: string;
}

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Properties', href: '/properties' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPath = '/' }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 28);
  });

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      window.__lenis?.stop();
    } else {
      document.body.style.overflow = '';
      window.__lenis?.start();
    }
    return () => {
      document.body.style.overflow = '';
      window.__lenis?.start();
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === '/') return currentPath === '/';
    return currentPath.startsWith(href);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-obsidian/80 backdrop-blur-2xl border-b border-white/[0.08] py-3.5'
            : 'bg-obsidian/35 backdrop-blur-md border-b border-white/[0.05] py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="/" aria-label="RIMCITY Home" className="shrink-0 focus:outline-none">
            <BrandMark />
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-9"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`group relative py-1 text-[13px] font-medium tracking-[0.14em] uppercase transition-colors duration-300 ${
                    active ? 'text-alabaster' : 'text-alabaster/60 hover:text-alabaster'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-px bg-brass-400 transition-transform duration-300 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/contact"
              className="hidden lg:inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-alabaster transition-all duration-300 hover:border-brass-400/70 hover:bg-brass-400 hover:text-obsidian"
            >
              <span>Book Visit</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <motion.button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              whileTap={{ scale: 0.94 }}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.06] pl-4 pr-2 py-1.5 backdrop-blur-xl transition hover:border-brass-400/50"
            >
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-alabaster/90">
                {mobileOpen ? 'Close' : 'Menu'}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-alabaster text-obsidian">
                <div className="relative flex h-3 w-3.5 flex-col justify-between">
                  <motion.span
                    animate={mobileOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    className="block h-[1.75px] w-full rounded-full bg-obsidian"
                  />
                  <motion.span
                    animate={mobileOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    className="block h-[1.75px] w-full rounded-full bg-obsidian"
                  />
                </div>
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-obsidian/98 px-6 pt-28 pb-10 backdrop-blur-2xl lg:hidden"
          >
            <nav className="flex flex-col divide-y divide-white/[0.08]">
              {NAV_ITEMS.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * idx, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex items-center justify-between py-5"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-brass-400">0{idx + 1}</span>
                    <span
                      className={`font-display text-4xl font-medium transition-colors ${
                        isActive(item.href)
                          ? 'text-brass-300'
                          : 'text-alabaster group-hover:text-brass-300'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white/30 transition group-hover:text-brass-300" />
                </motion.a>
              ))}
            </nav>

            <div className="mt-8 space-y-4 border-t border-white/[0.08] pt-6 text-xs text-slate-muted">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-alabaster font-medium">Er. Rehan Khan · Camp, Amravati</p>
                  <p className="font-mono text-[11px] mt-0.5">8407938060 / 7972537094</p>
                </div>
                <a
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] text-alabaster/80 hover:border-brass-400"
                >
                  <Lock className="h-3 w-3 text-brass-400" />
                  <span>Admin</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
