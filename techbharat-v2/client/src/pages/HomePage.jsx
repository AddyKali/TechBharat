import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Play, Star, Users, BookOpen, Award, TrendingUp, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TestimonialsSection from '../sections/TestimonialsSection';
import InteractiveBackground from '../components/InteractiveBackground';
import VideoMarquee from '../components/VideoMarquee';
import PageSkeleton from '../components/PageSkeleton';
import useSiteStore from '../store/siteStore';

/* ─── Mini stat card ─────────────────────────────────── */
function StatCard({ icon: Icon, value, label, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="card p-6 text-center"
    >
      <div className="w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center"
        style={{ background: 'var(--primary-light)' }}>
        <Icon className="w-6 h-6" style={{ color: 'var(--primary)' }} />
      </div>
      <div className="text-3xl font-display font-bold mb-1" style={{ color: 'var(--text)' }}>{value}</div>
      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</div>
    </motion.div>
  );
}

/* ─── Course preview card ─────────────────────────────── */
function CoursePreview({ title, badge, duration, price, image, tags, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="card overflow-hidden group"
    >
      <div className="relative h-44 overflow-hidden bg-gray-100">
        {image && <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />}
        {badge && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold text-white"
            style={{ background: 'var(--primary)' }}>
            {badge}
          </span>
        )}
      </div>
      <div className="p-5">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {tags?.slice(0, 2).map(t => (
            <span key={t} className="tag tag-teal">{t}</span>
          ))}
        </div>
        <h3 className="font-display font-bold text-base mb-1 group-hover:text-[var(--primary)] transition line-clamp-1"
          style={{ color: 'var(--text)' }}>
          {title}
        </h3>
        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>{duration}</p>
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="font-bold text-lg" style={{ color: 'var(--text)' }}>
            ₹{Number(price)?.toLocaleString('en-IN')}
          </span>
          <Link to="/courses" className="text-xs font-semibold flex items-center gap-1 transition"
            style={{ color: 'var(--primary)' }}>
            Enroll <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Scroll-reveal staggered words ─────────────────── */
const REVEAL_WORDS = [
  { text: 'LEARN', color: 'var(--text)', from: 'left' },
  { text: 'BUILD', color: 'var(--primary)', from: 'bottom' },
  { text: 'INNOVATE', color: '#F59E0B', from: 'right' },
];

function ScrollRevealSection() {
  return (
    <section className="py-24 md:py-32 overflow-hidden" style={{ background: 'var(--bg-soft)' }}>
      <div className="max-w-5xl mx-auto px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-lg md:text-xl mb-8"
          style={{ color: 'var(--text-muted)' }}
        >
          A Platform for India's Next Generation to
        </motion.p>

        <div className="flex flex-col items-center gap-2 md:gap-4">
          {REVEAL_WORDS.map((word, i) => (
            <motion.div
              key={word.text}
              initial={{
                opacity: 0,
                x: word.from === 'left' ? -120 : word.from === 'right' ? 120 : 0,
                y: word.from === 'bottom' ? 80 : 0,
                rotateX: word.from === 'bottom' ? 15 : 0,
              }}
              whileInView={{
                opacity: 1,
                x: 0,
                y: 0,
                rotateX: 0,
              }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{
                duration: 0.8,
                delay: i * 0.15,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="scroll-reveal-word"
              style={{
                color: word.color,
                fontSize: 'clamp(3rem, 10vw, 8rem)',
              }}
            >
              {word.text}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Scroll-triggered image + text section ─────────── */
function ScrollImageSection() {
  return (
    <section className="py-20 md:py-28 overflow-hidden" style={{ background: 'var(--bg)' }}>
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">
          {/* Left: text */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2
              className="text-4xl md:text-5xl font-display font-bold leading-[1.1] mb-6"
              style={{ color: 'var(--text)' }}
            >
              <span style={{ color: '#F59E0B' }}>Fun</span> &{' '}
              <span style={{ color: 'var(--primary)' }}>safe</span> space{' '}
              for your learning
            </h2>
            <p className="text-lg leading-relaxed mb-8" style={{ color: 'var(--text-muted)' }}>
              Our immersive environment blends hands-on projects with expert mentorship.
              From concept to creation — every student builds something real.
            </p>
            <Link
              to="/courses"
              className="btn-primary inline-flex items-center gap-2 px-6 py-3"
            >
              Start Learning <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Right: staggered images */}
          <div className="relative" style={{ minHeight: '420px' }}>
            <motion.div
              initial={{ opacity: 0, y: 40, rotate: -3 }}
              whileInView={{ opacity: 1, y: 0, rotate: -3 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 left-0 w-[65%] rounded-2xl overflow-hidden shadow-xl"
              style={{ border: '4px solid white' }}
            >
              <video
                src="/videos/robo1.mp4"
                autoPlay muted loop playsInline preload="none"
                className="w-full h-52 object-cover"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 60, rotate: 2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 2 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-32 right-0 w-[60%] rounded-2xl overflow-hidden shadow-xl"
              style={{ border: '4px solid white' }}
            >
              <video
                src="/videos/robo3.mp4"
                autoPlay muted loop playsInline preload="none"
                className="w-full h-60 object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm px-4 py-3">
                <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>From Concept to Creation</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-0 left-[10%] w-[45%] rounded-2xl overflow-hidden shadow-xl"
              style={{ border: '4px solid white' }}
            >
              <video
                src="/videos/robo2.mp4"
                autoPlay muted loop playsInline preload="none"
                className="w-full h-44 object-cover"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TRUST = ['Google', 'Microsoft', 'Flipkart', 'Razorpay', 'Infosys', 'TATA'];

export default function HomePage() {
  const { courses, stats, testimonials, fetchCourses, fetchStats, fetchTestimonials } = useSiteStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    Promise.all([fetchCourses(), fetchStats(), fetchTestimonials()])
      .finally(() => setIsLoaded(true));
  }, []);

  // Show skeleton while loading
  if (!isLoaded) return <PageSkeleton />;

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* ══════════ HERO ══════════ */}
      <section className="relative pt-10 pb-20 overflow-hidden">
        {/* Interactive particle background */}
        <InteractiveBackground
          particleCount={70}
          lineDistance={150}
          particleColor="13,148,136"
          speed={0.3}
          showOrbs={true}
        />

        {/* Floating decorative dots */}
        <div className="floating-dot" style={{ top: '15%', left: '8%', width: '6px', height: '6px' }} />
        <div className="floating-dot" style={{ top: '25%', right: '12%', width: '4px', height: '4px' }} />
        <div className="floating-dot" style={{ top: '60%', left: '15%', width: '8px', height: '8px' }} />
        <div className="floating-dot" style={{ top: '70%', right: '20%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ top: '45%', left: '75%', width: '3px', height: '3px' }} />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          {/* badge */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full border"
              style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'rgba(0,144,160,0.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--primary)' }} />
              🇮🇳 Trusted by 50,000+ Students across India
            </span>
          </motion.div>

          {/* headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center text-5xl md:text-7xl font-display font-bold leading-[1.05] tracking-tight mb-6"
            style={{ color: 'var(--text)' }}
          >
            Build India's{' '}
            <span className="text-gradient">Digital Future</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            World-class tech education — AI, Full Stack, Cloud & more. Learn from industry veterans, ship real products, and land your dream job.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Link to="/courses" className="btn-primary px-8 py-4 text-base hover:scale-105 transition">
              Explore All Courses <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/contact" className="btn-outline px-8 py-4 text-base">
              <Play className="w-4 h-4 fill-current" /> Book Free Demo
            </Link>
          </motion.div>

          {/* social proof strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 mb-14 text-sm"
            style={{ color: 'var(--text-muted)' }}
          >
            <div className="flex items-center gap-1.5">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
              <span className="font-semibold ml-1">4.9 rating</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <span>50,000+ learners</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              <span>94% placement rate</span>
            </div>
          </motion.div>

          {/* video marquee — infinite scrolling rows */}
          <VideoMarquee />

          {/* trust logos */}
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)' }}>
              Our students work at
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              {TRUST.map(name => (
                <span key={name} className="text-sm font-bold transition-colors cursor-default"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ SCROLL REVEAL — LEARN · BUILD · INNOVATE ══════════ */}
      <ScrollRevealSection />

      {/* ══════════ STATS ══════════ */}
      <section className="py-16 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
        <InteractiveBackground
          particleCount={30}
          lineDistance={100}
          particleColor="71,85,105"
          speed={0.2}
          showOrbs={false}
        />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {(stats.length > 0 ? stats : [
              { id: '1', value: '50,000+', label: 'Students Trained',  icon: 'users' },
              { id: '2', value: '120+',    label: 'Courses Available', icon: 'book-open' },
              { id: '3', value: '80+',     label: 'Hiring Partners',   icon: 'briefcase' },
              { id: '4', value: '94%',     label: 'Placement Rate',    icon: 'trending-up' },
            ]).map((s, i) => {
              const icons = { users: Users, 'book-open': BookOpen, briefcase: Award, 'trending-up': TrendingUp };
              const Icon = icons[s.icon] || TrendingUp;
              return <StatCard key={s.id} icon={Icon} value={s.value} label={s.label} delay={i * 0.08} />;
            })}
          </div>
        </div>
      </section>

      {/* ══════════ SCROLL IMAGE SECTION ══════════ */}
      <ScrollImageSection />

      {/* ══════════ FEATURED COURSES (teaser) ══════════ */}
      <section className="py-20 relative overflow-hidden" style={{ background: 'var(--bg-soft)' }}>
        <InteractiveBackground
          particleCount={35}
          lineDistance={120}
          particleColor="2,132,199"
          speed={0.25}
          showOrbs={false}
        />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="tag tag-teal mb-4 inline-block">Our Programs</span>
            <h2 className="section-heading mb-4">What's Trending at TechBharat</h2>
            <p className="section-sub">Explore what ambitious learners are building right now.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {courses.slice(0, 4).map((c, i) => (
              <CoursePreview key={c.id} {...c} delay={i * 0.08} />
            ))}
          </div>

          <div className="text-center">
            <Link to="/courses" className="btn-outline px-8 py-3 inline-flex items-center gap-2">
              View All Courses <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════ WHY TECHBHARAT (3 pillars) ══════════ */}
      <section className="py-20 relative overflow-hidden" style={{ background: 'var(--bg)' }}>
        <InteractiveBackground
          particleCount={25}
          lineDistance={110}
          particleColor="13,148,136"
          speed={0.2}
          showOrbs={false}
        />

        {/* Floating decorative dots */}
        <div className="floating-dot" style={{ top: '20%', right: '10%', width: '7px', height: '7px' }} />
        <div className="floating-dot" style={{ bottom: '15%', left: '8%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ top: '60%', right: '25%', width: '4px', height: '4px' }} />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="tag tag-teal mb-4 inline-block">Why Us</span>
            <h2 className="section-heading mb-4">Learn. Build. Get Hired.</h2>
            <p className="section-sub">
              We don't just teach — we prepare you for the real world with projects, mentorship, and placement support.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                emoji: '🎯',
                title: 'Project-First Curriculum',
                desc: 'Every course ends with a production-grade project you can add to your portfolio. No busywork — only things that matter.',
                stat: '10+ projects per course',
              },
              {
                emoji: '👨‍🏫',
                title: 'Industry Mentors',
                desc: 'Learn directly from engineers at Google, Microsoft, Flipkart and top Indian startups. Get code reviews and 1-on-1 guidance.',
                stat: '50+ active mentors',
              },
              {
                emoji: '🚀',
                title: '100% Placement Support',
                desc: 'Resume prep, mock interviews, DSA practice, and direct referrals. We don\'t stop until you land the job you deserve.',
                stat: '94% placed in 90 days',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="card p-8 text-center"
              >
                <div className="text-5xl mb-5">{item.emoji}</div>
                <h3 className="font-display font-bold text-xl mb-3" style={{ color: 'var(--text)' }}>{item.title}</h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>{item.desc}</p>
                <span className="tag tag-teal font-semibold">{item.stat}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ TESTIMONIALS ══════════ */}
      <TestimonialsSection />

      {/* ══════════ CTA BANNER ══════════ */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl px-10 py-16 text-center relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' }}
          >
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 50%)' }} />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 bg-white/20 text-white text-xs font-semibold px-4 py-2 rounded-full mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                New batches starting soon
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                Ready to Start Your Tech Career?
              </h2>
              <p className="text-white/75 text-lg mb-10 max-w-lg mx-auto">
                Join 50,000+ students who transformed their careers with TechBharat. Free counselling session included.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/courses"
                  className="inline-flex items-center justify-center gap-2 bg-white font-bold text-base px-8 py-4 rounded-full hover:bg-gray-100 transition shadow-lg"
                  style={{ color: 'var(--primary)' }}>
                  Explore Courses <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/contact"
                  className="inline-flex items-center justify-center gap-2 border-2 border-white text-white font-bold text-base px-8 py-4 rounded-full hover:bg-white/10 transition">
                  Book Free Demo
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}