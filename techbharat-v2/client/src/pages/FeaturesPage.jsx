import { motion } from 'framer-motion';
import { Layers, Cpu, Users, Award, Clock, Globe, Code2, BookOpen, Target, Shield, Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';

const FEATURES = [
  { icon: Layers,  title: 'Project-First Curriculum',   desc: 'Every module ends with a production-grade project. Build a portfolio of real, shipped work — not toy exercises.',              color: '#0090A0', bg: '#e0f7fa' },
  { icon: Cpu,     title: 'AI-Powered Learning Paths',   desc: 'Your learning path adapts to your pace and strengths. Get smart hints, code reviews, and instant explanations from AI.', color: '#9333ea', bg: '#f3e8ff' },
  { icon: Users,   title: 'Live 1-on-1 Mentorship',      desc: 'Weekly sessions with senior engineers from Google, Microsoft, Flipkart and top Indian startups. Real feedback, fast growth.', color: '#10b981', bg: '#dcfce7' },
  { icon: Award,   title: 'Industry-Recognised Certs',   desc: 'Earn credentials validated by 80+ hiring partners. Our certs open doors at Razorpay, Infosys, TATA, and more.',             color: '#f59e0b', bg: '#fef3c7' },
  { icon: Clock,   title: 'Flexible Scheduling',         desc: 'Morning person or night owl — our async content lets you learn when you\'re at your best. Weekend batches available.', color: '#f43f5e', bg: '#ffe4e6' },
  { icon: Globe,   title: 'End-to-End Placement Support', desc: 'Resume reviews, LinkedIn optimisation, mock interviews, DSA prep, and direct referrals to our hiring partners.', color: '#06b6d4', bg: '#cffafe' },
  { icon: Code2,   title: 'Hands-On Coding Labs',        desc: 'Browser-based labs with no setup required. Write, run and test real code from day one with instant feedback.',          color: '#8b5cf6', bg: '#ede9fe' },
  { icon: BookOpen,'title': 'Structured Learning Tracks', desc: 'Clear roadmaps from beginner to job-ready. No guessing what to learn next — every step is planned and purposeful.',     color: '#0090A0', bg: '#e0f7fa' },
  { icon: Target,  title: 'Interview Preparation',       desc: 'Dedicated DSA, system design, and HR prep tracks. 500+ practice problems with company-specific question banks.',        color: '#ec4899', bg: '#fce7f3' },
  { icon: Shield,  title: 'Money-Back Guarantee',        desc: 'Not satisfied in the first 7 days? Full refund, no questions asked. We\'re that confident in our quality.',            color: '#10b981', bg: '#dcfce7' },
  { icon: Zap,     title: 'Fast-Track Programs',         desc: 'Short on time? Our intensive weekend cohorts get you job-ready in 3 months without quitting your current role.',      color: '#f59e0b', bg: '#fef3c7' },
  { icon: TrendingUp, title: 'Alumni Network',           desc: '50,000+ graduates across India and the world. Tap into peer support, referrals, and lifelong connections.',            color: '#7c3aed', bg: '#f5f3ff' },
];

const STEPS = [
  { n: '01', title: 'Enrol & Assess',       desc: 'Take a free skill assessment. We map your current level and create your personalised learning path.' },
  { n: '02', title: 'Learn & Build',        desc: 'Work through structured modules, complete real projects, and get code reviewed by mentors.' },
  { n: '03', title: 'Practice & Prepare',   desc: 'Mock interviews, DSA drills, resume reviews and LinkedIn polish with our placement team.' },
  { n: '04', title: 'Interview & Get Hired',desc: 'Get referred to 80+ hiring partners. We prep you specifically for each company\'s interview style.' },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Hero */}
      <section className="py-16 page-hero-bg relative overflow-hidden">
        <InteractiveBackground particleCount={35} lineDistance={120} particleColor="13,148,136" speed={0.25} showOrbs={false} />
        <div className="floating-dot" style={{ top: '25%', left: '8%', width: '6px', height: '6px' }} />
        <div className="floating-dot" style={{ top: '40%', right: '12%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ top: '65%', left: '75%', width: '4px', height: '4px' }} />
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="tag tag-teal mb-4 inline-block">Why TechBharat</span>
            <h1 className="section-heading mb-4">Everything You Need to Succeed in Tech</h1>
            <p className="section-sub">
              We've obsessed over every detail of the learning experience — from curriculum design to job placement. Here's what sets us apart.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="py-16 relative overflow-hidden">
        <InteractiveBackground particleCount={25} lineDistance={100} particleColor="71,85,105" speed={0.2} showOrbs={false} />
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={f.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                  className="card p-7 group hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{ background: f.bg }}>
                    <Icon className="w-6 h-6" style={{ color: f.color }} />
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2" style={{ color: 'var(--text)' }}>{f.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 relative overflow-hidden" style={{ background: 'var(--bg-soft)' }}>
        <InteractiveBackground particleCount={20} lineDistance={100} particleColor="2,132,199" speed={0.2} showOrbs={false} />
        <div className="floating-dot" style={{ top: '20%', right: '10%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ bottom: '25%', left: '12%', width: '6px', height: '6px' }} />
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-14">
            <span className="tag tag-teal mb-4 inline-block">The Process</span>
            <h2 className="section-heading mb-4">From Zero to Hired — Step by Step</h2>
            <p className="section-sub">A clear, proven path that thousands of our graduates have walked before you.</p>
          </motion.div>
          <div className="space-y-5">
            {STEPS.map((s, i) => (
              <motion.div key={s.n} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="card p-6 flex items-start gap-5">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 text-white font-display font-bold"
                  style={{ background: 'var(--primary)' }}>
                  {s.n}
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>{s.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="max-w-3xl mx-auto rounded-3xl p-12 text-center"
          style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' }}>
          <h2 className="text-3xl font-display font-bold text-white mb-4">Ready to Experience It Yourself?</h2>
          <p className="text-white/75 mb-8">Start with a free counselling session. No commitment, no pressure.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/courses" className="inline-flex items-center justify-center gap-2 bg-white font-bold px-8 py-3 rounded-full hover:bg-gray-100 transition"
              style={{ color: 'var(--primary)' }}>
              Browse Courses
            </Link>
            <Link to="/contact" className="inline-flex items-center justify-center gap-2 border-2 border-white text-white font-bold px-8 py-3 rounded-full hover:bg-white/10 transition">
              Book Free Demo
            </Link>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}