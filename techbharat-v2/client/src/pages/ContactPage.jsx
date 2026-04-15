import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle, Loader, MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../utils/api';
import toast from 'react-hot-toast';
import InteractiveBackground from '../components/InteractiveBackground';

const COURSES = [
  'Full Stack Development',
  'AI & Machine Learning',
  'DevOps & Cloud Engineering',
  'UI/UX Design',
  'Data Science',
  'Cybersecurity',
  'Not sure yet',
];

const FAQ = [
  { q: 'Do I need prior coding experience?', a: 'No! Our Beginner tracks start from absolute zero. We\'ll teach you everything you need step by step.' },
  { q: 'How long are the courses?', a: 'Programs range from 3 to 6 months depending on the track. We also offer fast-track weekend batches.' },
  { q: 'Are classes live or recorded?', a: 'Both! Live sessions twice a week plus recorded content you can watch anytime. Best of both worlds.' },
  { q: 'What happens after I enrol?', a: 'A counsellor calls you within 24 hours to discuss your goals, schedule your first class, and set you up for success.' },
  { q: 'Is there a money-back guarantee?', a: 'Yes — full refund within the first 7 days, no questions asked.' },
  { q: 'Do you offer EMI options?', a: 'Absolutely. We partner with leading NBFCs to offer 0% EMI on all courses.' },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', course: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    setStatus('sending');
    try {
      await api.post('/leads', form);
      setStatus('success');
      toast.success("Message sent! We'll reach out within 24 hours.");
    } catch (err) {
      setStatus('error');
      toast.error(err?.response?.data?.error || 'Failed to send. Please try again.');
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  const WA_NUMBER  = '917289874139';
  const WA_MESSAGE = encodeURIComponent("Hi TechBharat! I'd like to know more about your courses.");

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Hero */}
      <section className="py-16 page-hero-bg relative overflow-hidden">
        <InteractiveBackground particleCount={35} lineDistance={120} particleColor="13,148,136" speed={0.25} showOrbs={false} />
        <div className="floating-dot" style={{ top: '30%', left: '10%', width: '6px', height: '6px' }} />
        <div className="floating-dot" style={{ top: '50%', right: '15%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ top: '70%', left: '70%', width: '4px', height: '4px' }} />
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="tag tag-teal mb-4 inline-block">Get in Touch</span>
            <h1 className="section-heading mb-4">Let's Talk About Your Future</h1>
            <p className="section-sub">
              Our counsellors are real people, not bots. Get personalised guidance on which program suits your goals — completely free, no pressure.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main grid */}
      <section className="py-12 pb-20 relative overflow-hidden">
        <InteractiveBackground particleCount={20} lineDistance={100} particleColor="71,85,105" speed={0.2} showOrbs={false} />
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">

            {/* Left — info */}
            <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
              className="lg:col-span-2 space-y-5">

              {/* Contact card */}
              <div className="card-teal p-7 text-white rounded-3xl">
                <h3 className="font-display font-bold text-xl mb-2">Talk to a Counsellor</h3>
                <p className="text-white/75 text-sm leading-relaxed mb-6">
                  Book a free 30-minute session. We'll understand your background, recommend the right course, and set a clear roadmap.
                </p>
                {[
                  { icon: Mail,   label: 'Email',    value: 'techbharat@gmail.com',   href: 'mailto:techbharat@gmail.com' },
                  { icon: Phone,  label: 'Phone',    value: '+91 72898 74139',         href: 'tel:+917289874139' },
                  { icon: MapPin, label: 'Location', value: 'Delhi · Noida',           href: null },
                ].map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex items-center gap-3 mb-4 last:mb-0">
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/50 uppercase tracking-wide">{label}</p>
                      {href
                        ? <a href={href} className="text-sm font-medium text-white hover:underline">{value}</a>
                        : <p className="text-sm font-medium text-white">{value}</p>
                      }
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp quick link */}
              <a href={`https://wa.me/${WA_NUMBER}?text=${WA_MESSAGE}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 card p-5 hover:shadow-md transition group">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: '#25D366' }}>
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Chat on WhatsApp</p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Typically replies within minutes</p>
                </div>
                <span className="ml-auto text-xl">→</span>
              </a>

              {/* Office hours */}
              <div className="card p-5">
                <h4 className="font-display font-bold text-sm mb-3" style={{ color: 'var(--text)' }}>Office Hours</h4>
                {[
                  { day: 'Monday – Friday', hours: '9 AM – 8 PM' },
                  { day: 'Saturday',         hours: '10 AM – 6 PM' },
                  { day: 'Sunday',           hours: 'Closed' },
                ].map(r => (
                  <div key={r.day} className="flex justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                    <span style={{ color: 'var(--text-muted)' }}>{r.day}</span>
                    <span className="font-medium" style={{ color: r.hours === 'Closed' ? '#f43f5e' : 'var(--text)' }}>{r.hours}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right — AJAX form */}
            <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="lg:col-span-3">
              <div className="card p-8">
                <AnimatePresence mode="wait">
                  {status === 'success' ? (
                    <motion.div key="success"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center py-16 text-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', damping: 12, stiffness: 200 }}>
                        <CheckCircle className="w-20 h-20 mb-5" style={{ color: 'var(--primary)' }} />
                      </motion.div>
                      <h3 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--text)' }}>Message Sent!</h3>
                      <p className="text-sm mb-6 max-w-xs" style={{ color: 'var(--text-muted)' }}>
                        A counsellor will call you within 24 hours. Check your email for a confirmation.
                      </p>
                      <button onClick={() => { setStatus('idle'); setForm({ name:'',email:'',phone:'',course:'',message:'' }); }}
                        className="btn-primary px-8">
                        Send Another Message
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form key="form" onSubmit={handleSubmit}
                      initial={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="space-y-5">
                      <div>
                        <h2 className="font-display font-bold text-xl mb-1" style={{ color: 'var(--text)' }}>Send Us a Message</h2>
                        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>We read every message and reply within 24 hours.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>Full Name *</label>
                          <input name="name" value={form.name} onChange={handleChange}
                            placeholder="Arjun Sharma" required className="input-field" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>Email *</label>
                          <input name="email" type="email" value={form.email} onChange={handleChange}
                            placeholder="arjun@gmail.com" required className="input-field" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>Phone</label>
                          <input name="phone" type="tel" value={form.phone} onChange={handleChange}
                            placeholder="+91 98765 43210" className="input-field" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>Interested In</label>
                          <select name="course" value={form.course} onChange={handleChange} className="input-field">
                            <option value="">Select a course</option>
                            {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>Message</label>
                        <textarea name="message" value={form.message} onChange={handleChange}
                          rows={4} placeholder="Tell us about your background, goals, and any questions you have..."
                          className="input-field resize-none" />
                      </div>

                      {/* AJAX submit button with animated states */}
                      <motion.button
                        type="submit"
                        disabled={status === 'sending'}
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-4 rounded-full text-white font-bold text-base flex items-center justify-center gap-3 transition-all disabled:opacity-80"
                        style={{ background: status === 'error' ? '#f43f5e' : 'linear-gradient(135deg, var(--primary), var(--primary-dark))' }}
                      >
                        <AnimatePresence mode="wait">
                          {status === 'sending' ? (
                            <motion.span key="sending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                              className="flex items-center gap-3">
                              <Loader className="w-5 h-5 animate-spin" />
                              Sending your message…
                            </motion.span>
                          ) : status === 'error' ? (
                            <motion.span key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                              ✗ Failed — click to retry
                            </motion.span>
                          ) : (
                            <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                              className="flex items-center gap-2">
                              <Send className="w-5 h-5" /> Send Message
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>

                      <p className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                        No spam · Free consultation · No commitment
                      </p>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 relative overflow-hidden" style={{ background: 'var(--bg-soft)' }}>
        <InteractiveBackground particleCount={15} lineDistance={100} particleColor="2,132,199" speed={0.2} showOrbs={false} />
        <div className="floating-dot" style={{ top: '20%', right: '12%', width: '5px', height: '5px' }} />
        <div className="floating-dot" style={{ bottom: '30%', left: '8%', width: '4px', height: '4px' }} />
        <div className="max-w-3xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-12">
            <h2 className="section-heading mb-4">Frequently Asked Questions</h2>
            <p className="section-sub">Quick answers to questions we get all the time.</p>
          </motion.div>
          <div className="space-y-3">
            {FAQ.map((f, i) => (
              <motion.div key={f.q} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                className="card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left gap-4">
                  <span className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{f.q}</span>
                  <motion.span animate={{ rotate: openFaq === i ? 45 : 0 }} transition={{ duration: 0.2 }}
                    className="text-xl flex-shrink-0 font-light" style={{ color: 'var(--primary)' }}>+</motion.span>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
                      className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}