import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, MapPin, Phone, Send } from 'lucide-react';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Property Inquiry');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Hello Er. Rehan Khan (RIMCITY),\nName: ${name || 'Prospective Client'}\nPhone: ${phone || 'Not shared'}\nTopic: ${topic}\nDetails: ${message || 'Interested in consulting with RIMCITY.'}`;
    window.open(
      `https://wa.me/918407938060?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section className="pt-36 pb-24 px-5 sm:px-8 bg-obsidian min-h-[85vh]">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl pb-14 border-b border-white/[0.08]">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass-400">
            Contact &amp; Studio
          </p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl lg:text-7xl font-medium leading-[1.02] text-alabaster">
            Begin your project with{' '}
            <span className="italic text-brass-300">clarity</span>.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-muted leading-relaxed">
            Schedule a private site visit, architectural planning discussion, or property
            walkthrough directly with Er. Rehan Khan in Camp, Amravati.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Direct Studio Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <a
                href="tel:+918407938060"
                className="group flex items-center justify-between py-6 transition"
              >
                <div className="flex items-center gap-4">
                  <Phone className="h-4 w-4 text-brass-400" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted">
                      Direct Lines
                    </p>
                    <p className="mt-1 font-mono text-base text-alabaster group-hover:text-brass-300">
                      8407938060 / 7972537094
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/30 group-hover:text-brass-300" />
              </a>

              <a
                href="mailto:rimcityconstruction@gmail.com"
                className="group flex items-center justify-between py-6 transition"
              >
                <div className="flex items-center gap-4">
                  <Mail className="h-4 w-4 text-brass-400" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted">
                      Email
                    </p>
                    <p className="mt-1 text-base text-alabaster group-hover:text-brass-300 break-all">
                      rimcityconstruction@gmail.com
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/30 group-hover:text-brass-300" />
              </a>

              <div className="flex items-center gap-4 py-6">
                <MapPin className="h-4 w-4 text-brass-400 shrink-0" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted">
                    Studio Office
                  </p>
                  <p className="mt-1 text-base text-alabaster">
                    Camp, Amravati, Maharashtra
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Editorial Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="glass-surface rounded-3xl p-6 sm:p-10 space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-white/12 bg-obsidian/70 px-4 py-3.5 text-sm text-alabaster placeholder:text-slate-muted/50 focus:border-brass-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-white/12 bg-obsidian/70 px-4 py-3.5 text-sm text-alabaster placeholder:text-slate-muted/50 focus:border-brass-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted mb-2.5">
                  Subject
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Property Inquiry',
                    'Planning & Design',
                    'Municipal Sanctioning',
                    'Estimates & Valuation',
                    'Turnkey Build',
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTopic(opt)}
                      className={`rounded-full border px-4 py-1.5 text-xs transition ${
                        topic === opt
                          ? 'border-brass-400 bg-brass-400/20 text-brass-300'
                          : 'border-white/12 text-slate-muted hover:text-alabaster'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-muted mb-2">
                  Project / Property Details
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share plot dimensions, preferred locality, or the property name..."
                  className="w-full rounded-xl border border-white/12 bg-obsidian/70 px-4 py-3.5 text-sm text-alabaster placeholder:text-slate-muted/50 focus:border-brass-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2.5 rounded-full bg-alabaster px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:bg-brass-300"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send via WhatsApp</span>
                </motion.button>

                <a
                  href={`mailto:rimcityconstruction@gmail.com?subject=${encodeURIComponent(
                    `RIMCITY Inquiry: ${topic}`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-alabaster hover:border-brass-400"
                >
                  <Mail className="h-3.5 w-3.5 text-brass-400" />
                  <span>Send Email</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
