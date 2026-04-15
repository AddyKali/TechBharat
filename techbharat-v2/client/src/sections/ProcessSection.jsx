import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { UserCheck, BookOpenCheck, Code2, HeartHandshake, Rocket } from 'lucide-react';

const STEPS = [
  { icon: UserCheck, step: '01', title: 'Choose Your Path', desc: 'Take our free career assessment. Get a personalised roadmap.', color: 'bg-brand-600' },
  { icon: BookOpenCheck, step: '02', title: 'Master the Fundamentals', desc: 'Structured modules with quizzes and guided exercises.', color: 'bg-violet-600' },
  { icon: Code2, step: '03', title: 'Build Real Projects', desc: 'Ship production-grade code with 10+ real-world projects.', color: 'bg-emerald-600' },
  { icon: HeartHandshake, step: '04', title: 'Mock Interviews', desc: 'Resume reviews, DSA practice and mock calls.', color: 'bg-amber-500' },
  { icon: Rocket, step: '05', title: 'Get Placed', desc: "We connect you with 80+ hiring partners until you land the job.", color: 'bg-rose-500' },
];

export default function ProcessSection({ section }) {
  const cfg = section?.config || {};
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="process" ref={ref} className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} className="text-center mb-14">
          <span className="tag bg-emerald-50 text-emerald-700 mb-4 inline-block">The Journey</span>
          <h2 className="section-heading mb-4">{cfg.headline || 'Your Journey to Tech Mastery'}</h2>
          <p className="section-sub">{cfg.subheadline || 'A structured path from beginner to job-ready.'}</p>
        </motion.div>

        <div className="space-y-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div key={step.step} initial={{ opacity: 0, x: -20 }} animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.1 }} className="flex items-center gap-5 card p-5 hover:-translate-y-0.5">
                <div className={`w-12 h-12 rounded-2xl ${step.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-gray-400 font-mono">{step.step}</span>
                    <h3 className="font-display font-bold text-gray-900">{step.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500">{step.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
