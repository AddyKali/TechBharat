import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function ContactSection({ section }) {
  const cfg = section?.config || {};
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [form, setForm] = useState({ name: '', email: '', phone: '', course: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error('Name and email are required');
    setSubmitting(true);
    try {
      await api.post('/leads', form);
      setSubmitted(true);
      toast.success("Thanks! We'll reach out within 24 hours.");
    } catch { toast.error('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  };

  return (
    <section id="contact" ref={ref} className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} className="text-center mb-14">
          <span className="tag bg-brand-50 text-brand-700 mb-4 inline-block">Contact Us</span>
          <h2 className="section-heading mb-4">{cfg.headline || 'Get in Touch'}</h2>
          <p className="section-sub">{cfg.subheadline || 'Our counsellors are ready to help you choose the right path.'}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.1 }}
            className="lg:col-span-2 space-y-6">
            <div className="card p-6 bg-brand-600 border-brand-600">
              <h3 className="font-display font-bold text-white text-xl mb-3">Let's talk about your future</h3>
              <p className="text-brand-100 text-sm leading-relaxed mb-6">Book a free 30-minute career counselling session. We'll create a clear roadmap for your goals.</p>
              {[
                { icon: Mail, label: 'Email', value: 'techbharat@gmail.com' },
                { icon: Phone, label: 'Phone', value: '+91 7289874139' },
                { icon: MapPin, label: 'Location', value: 'Delhi · Noida' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 mb-3 last:mb-0">
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[10px] text-brand-200 uppercase tracking-wide">{label}</div>
                    <div className="text-white text-sm font-medium">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.2 }}
            className="lg:col-span-3">
            {submitted ? (
              <div className="card p-12 text-center h-full flex flex-col items-center justify-center gap-4">
                <CheckCircle className="w-14 h-14 text-emerald-500" />
                <h3 className="font-display font-bold text-gray-900 text-xl">You're on the list!</h3>
                <p className="text-gray-500 text-sm">Our counsellor will reach out within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="card p-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    { label: 'Full Name *', field: 'name', type: 'text', placeholder: 'Arjun Sharma' },
                    { label: 'Email *', field: 'email', type: 'email', placeholder: 'arjun@gmail.com' },
                    { label: 'Phone', field: 'phone', type: 'tel', placeholder: '+91 98765 43210' },
                  ].map(({ label, field, type, placeholder }) => (
                    <div key={field} className={field === 'phone' ? '' : ''}>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{label}</label>
                      <input type={type} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                        placeholder={placeholder} required={field !== 'phone'}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all" />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Interested In</label>
                    <select value={form.course} onChange={e => setForm({ ...form, course: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all text-gray-600">
                      <option value="">Select a program</option>
                      <option value="fullstack">Full Stack Development</option>
                      <option value="ai-ml">AI & Machine Learning</option>
                      <option value="devops">DevOps & Cloud</option>
                      <option value="uiux">UI/UX Design</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Message</label>
                  <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={3}
                    placeholder="Tell us about your background and goals..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all resize-none" />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3.5 text-base disabled:opacity-60">
                  {submitting ? 'Sending...' : <><Send className="w-4 h-4" /> Book Free Counselling</>}
                </button>
                <p className="text-center text-xs text-gray-400">No credit card · Free session · No spam</p>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
