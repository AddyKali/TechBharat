import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Heart, Target, Users, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';

// COMMENTED OUT - Team and Milestones data (for later retrieval)
// const TEAM = [
//   { name: 'Rahul Verma',    role: 'Founder & CEO',     avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul',   bio: 'Ex-Google engineer. 12 years building products used by millions.' },
//   { name: 'Priya Menon',    role: 'Head of Curriculum', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',   bio: 'Former Microsoft. Designed curriculums adopted by 3 universities.' },
//   { name: 'Arjun Sharma',   role: 'Lead Mentor',        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=arjun',   bio: 'Full-stack architect. Helped 200+ students land their first dev job.' },
//   { name: 'Sneha Gupta',    role: 'Placement Director',  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha',  bio: 'Built placement networks at 3 ed-tech firms. 94% placement rate under her watch.' },
// ];

// const MILESTONES = [
//   { year: '2020', event: 'Founded in Delhi with 3 instructors and 50 students' },
//   { year: '2021', event: 'Expanded to Noida. Reached 5,000 graduates.' },
//   { year: '2022', event: 'Launched AI/ML and Cloud tracks. 20,000 students.' },
//   { year: '2023', event: '80+ hiring partners. First international cohort.' },
//   { year: '2024', event: '50,000+ students. 94% placement rate. ₹ crore in alumni salary.' },
// ];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      {/* Hero */}
      <section className="pt-40 pb-24 page-hero-bg relative overflow-hidden">
        <InteractiveBackground particleCount={40} lineDistance={130} particleColor="13,148,136" speed={0.25} showOrbs={false} />
        <div className="floating-dot" style={{ top: '20%', left: '12%', width: '6px', height: '6px' }} />
        <div className="floating-dot" style={{ top: '50%', right: '10%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ top: '70%', left: '80%', width: '4px', height: '4px' }} />
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="tag tag-primary mb-6 inline-block shadow-sm">Our Story</span>
            <h1 className="section-heading mb-6">Built in India, for India's Digital Future</h1>
            <p className="section-sub">
              TechBharat started with a simple belief: every ambitious Indian deserves world-class tech education — regardless of their background, city, or college.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="py-24 relative overflow-hidden">
        <InteractiveBackground particleCount={20} lineDistance={100} particleColor="71,85,105" speed={0.2} showOrbs={false} />
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Target, title: 'Our Mission',  color: 'text-[#007380]', bg: 'bg-[#e6f7f9]', desc: 'To make high-quality tech education accessible to every ambitious Indian — from Tier 1 metros to Tier 3 towns.' },
              { icon: Heart,  title: 'Our Values',   color: 'text-[#d97706]', bg: 'bg-[#fffbeb]', desc: 'Honesty, results, and community first. We measure success by student outcomes — not vanity metrics.' },
              { icon: Users,  title: 'Our Community', color: 'text-[#475569]', bg: 'bg-[#f8fafc]', desc: '50,000+ graduates across India and the globe, staying connected through peer groups, hackathons and referrals.' },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div key={item.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="card p-8 group">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ring-4 ring-white/50 shadow-sm ${item.bg}`}>
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="font-bold text-xl mb-3 text-slate-900">{item.title}</h3>
                  <p className="text-[15px] leading-relaxed text-slate-500 font-medium">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sections "Our Journey So Far" and "Meet the Team" are disabled - see top of file for commented code */}

      {/* CTA */}
      <section className="py-16 px-6 pb-24">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="max-w-4xl mx-auto rounded-[3rem] p-16 text-center card-teal relative overflow-hidden shadow-xl shadow-[#0090A0]/20">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl -z-0 translate-x-1/2 -translate-y-1/2"></div>
          
          <h2 className="text-4xl font-bold text-white mb-6 relative z-10">Want to Be Part of Our Story?</h2>
          <p className="text-white/80 mb-10 text-lg relative z-10 font-medium">Thousands of students joined us and changed their lives. Your turn.</p>
          <Link to="/courses" className="inline-flex items-center gap-2 bg-white font-bold px-10 py-4 rounded-full hover:bg-slate-50 transition-all hover:-translate-y-1 shadow-lg text-teal-700 relative z-10">
            Start Learning <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}