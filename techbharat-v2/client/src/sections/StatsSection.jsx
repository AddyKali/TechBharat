import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Users, BookOpen, Briefcase, TrendingUp, Star, Award, Globe, Zap } from 'lucide-react';
import useSiteStore from '../store/siteStore';

const ICON_MAP = { users: Users, 'book-open': BookOpen, briefcase: Briefcase, 'trending-up': TrendingUp, star: Star, award: Award, globe: Globe, zap: Zap };
const COLORS = ['bg-brand-50 text-brand-600', 'bg-rose-50 text-rose-600', 'bg-amber-50 text-amber-600', 'bg-lime-50 text-lime-700'];

export default function StatsSection() {
  const stats = useSiteStore(s => s.stats);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <section ref={ref} className="py-16 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((stat, i) => {
            const Icon = ICON_MAP[stat.icon] || TrendingUp;
            return (
              <motion.div key={stat.id} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.1 }} className="card p-6 text-center">
                <div className={`w-10 h-10 rounded-2xl ${COLORS[i % COLORS.length]} flex items-center justify-center mx-auto mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-3xl font-display font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
