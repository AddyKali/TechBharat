import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';

export default function CTASection({ section }) {
  const cfg = section?.config || {};
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <section ref={ref} className="py-16 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          className="bg-gray-900 rounded-4xl px-10 py-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-900/50 via-transparent to-violet-900/30 pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-semibold px-4 py-2 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Limited Seats Available
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
              {cfg.headline || 'Ready to Start Your Tech Journey?'}
            </h2>
            <p className="text-white/60 text-lg mb-10 max-w-xl mx-auto">
              {cfg.subheadline || 'Join 50,000+ students who transformed their careers with TechBharat.'}
            </p>
            <a href="#contact" className="inline-flex items-center gap-3 bg-white text-gray-900 font-bold text-base px-10 py-4 rounded-full hover:bg-gray-100 transition-all shadow-xl">
              {cfg.ctaText || 'Book a Free Demo'} <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
