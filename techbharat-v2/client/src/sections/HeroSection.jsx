import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';
import { useEffect, useState } from 'react';

const CLIPS = [
  '/videos/robo1.mp4',
  '/videos/robo2.mp4',
  '/videos/robo3.mp4',
  '/videos/robo4.mp4',
  '/videos/robo5.mp4',
  '/videos/robo6.mp4',
  '/videos/robo7.mp4',
  '/videos/robo8.mp4',
];

const TRUST = ['Google', 'Microsoft', 'Flipkart', 'Razorpay', 'Infosys', 'TATA'];

export default function HeroSection({ section }) {
  const cfg = section?.config || {};

  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      setMouse({ x, y });
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <section id="hero" className="pt-32 pb-24 relative overflow-hidden page-hero-bg">

      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col items-center">

        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center mb-8"
        >
          <span className="tag tag-primary flex items-center gap-2 px-4 py-2 rounded-full shadow-sm">
            <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
            <span className="font-semibold tracking-wide text-teal-800">{cfg.badgeText || '🇮🇳 Trusted by 50,000+ Students'}</span>
          </span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center mb-6 max-w-4xl"
        >
          <h1 className="section-heading">

            {cfg.headline?.split(' ').slice(0, 2).join(' ') || "Build India's"}{' '}

            <span className="relative inline-block whitespace-nowrap">
              <span className="text-gradient">
                {cfg.headline?.split(' ').slice(2).join(' ') || 'Digital Future'}
              </span>
            </span>

          </h1>
        </motion.div>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="section-sub mb-12 text-center max-w-3xl"
        >
          {cfg.subheadline || 'World-class tech education designed for ambitious Indians. Learn from industry veterans, build real projects, and launch your tech career.'}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-5 justify-center mb-24 w-full sm:w-auto"
        >
          <a
            href={cfg.ctaLink || '#courses'}
            className="btn-primary group"
          >
            {cfg.ctaText || 'Start Learning Free'}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </a>

          <a
            href="#contact"
            className="btn-outline group"
          >
            <Play className="w-4 h-4 fill-current text-slate-400 group-hover:text-teal-600 transition-colors" />
            {cfg.secondaryCtaText || 'Watch Demo'}
          </a>
        </motion.div>

        {/* 🎥 Video grid — Bento layout, crisp UI */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-5xl mx-auto mb-20 relative bg-white ring-1 ring-slate-200 shadow-sm rounded-2xl"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gridTemplateRows: '220px 220px',
            gap: '16px',
            padding: '16px',
          }}
        >
          {CLIPS.map((src, i) => {
            const gridStyles = [
              { gridColumn: '1 / 3', gridRow: '1' },
              { gridColumn: '3', gridRow: '1' },
              { gridColumn: '4', gridRow: '1' },
              { gridColumn: '1', gridRow: '2' },
              { gridColumn: '2', gridRow: '2' },
              { gridColumn: '3', gridRow: '2' },
              { gridColumn: '4', gridRow: '2' },
            ];

            return (
              <div
                key={i}
                className="rounded-xl overflow-hidden bg-slate-100 relative group border border-slate-200/50 hover:shadow-md transition-shadow"
                style={gridStyles[i]}
              >
                <video
                  ref={(el) => {
                    if (el) {
                      el.play().catch(() => {});
                    }
                  }}
                  src={src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-500"
                />
              </div>
            );
          })}
        </motion.div>

        {/* Trust logos */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center"
        >
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">
            Trusted by hiring engineering teams at
          </p>

          <div className="flex flex-wrap justify-center gap-10 items-center">
            {TRUST.map(name => (
              <span
                key={name}
                className="text-xl font-bold text-slate-800 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-default"
              >
                {name}
              </span>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}