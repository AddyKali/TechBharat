import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Layers, Cpu, Users, Award, Clock, Globe } from 'lucide-react';

const FEATURES = [
  { icon: Layers, title: 'Project-First Curriculum', desc: 'Every module ends with a real-world project. Build a portfolio that speaks louder than certificates.', color: 'bg-[#e6f7f9] text-[#007380]', colSpan: 'md:col-span-2 lg:col-span-2' },
  { icon: Cpu, title: 'AI-Powered Learning', desc: 'Adaptive paths that adjust to your pace. Get hints, explanations and code reviews from AI.', color: 'bg-[#fffbeb] text-[#d97706]', colSpan: 'md:col-span-1 lg:col-span-1' },
  { icon: Users, title: 'Live Mentorship', desc: '1-on-1 sessions with senior engineers from Google, Microsoft and top Indian startups.', color: 'bg-[#f8fafc] text-[#475569]', colSpan: 'md:col-span-1 lg:col-span-1' },
  { icon: Award, title: 'Industry Certification', desc: 'Earn credentials recognised by 80+ hiring partners across India and globally.', color: 'bg-[#e6f7f9] text-[#007380]', colSpan: 'md:col-span-1 lg:col-span-1' },
  { icon: Clock, title: 'Learn at Your Pace', desc: 'Flexible scheduling for working professionals — mornings, evenings, or weekends.', color: 'bg-[#fffbeb] text-[#d97706]', colSpan: 'md:col-span-1 lg:col-span-1' },
  { icon: Globe, title: 'Placement Support', desc: 'Dedicated placement team, mock interviews and resume reviews until you land the job.', color: 'bg-[#e6f7f9] text-[#007380]', colSpan: 'md:col-span-2 lg:col-span-3' },
];

export default function FeaturesSection({ section }) {
  const cfg = section?.config || {};
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="features" ref={ref} className="py-32 bg-[var(--bg-soft)]">
      <div className="section-wrapper">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} className="text-center mb-16">
          <span className="tag tag-primary mb-6 inline-block">Key Highlights</span>
          <h2 className="section-heading mb-4">{cfg.headline || 'Everything You Need to Succeed in Tech'}</h2>
          <p className="section-sub">{cfg.subheadline || "We've obsessed over every detail of the learning experience — from curriculum design to job placement."}</p>
        </motion.div>
        
        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-min">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08 }} 
                className={`card bg-white/80 backdrop-blur-md p-8 group flex flex-col justify-between hover:-translate-y-2 relative overflow-hidden ${f.colSpan}`}
              >
                {/* Decorative background circle */}
                <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 transition-transform duration-500 group-hover:scale-150 ${f.color.split(' ')[0]}`}></div>
                
                <div>
                  <div className={`w-14 h-14 rounded-2xl ${f.color} flex items-center justify-center mb-6 ring-4 ring-white/50 backdrop-blur-sm shadow-sm`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-800 text-xl mb-3">{f.title}</h3>
                  <p className="text-base text-slate-600 leading-relaxed font-medium">{f.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
