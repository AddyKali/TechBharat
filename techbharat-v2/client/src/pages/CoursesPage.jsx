import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, BarChart2, ArrowRight, IndianRupee, Play, X, CheckCircle, Search, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useSiteStore from '../store/siteStore';
import useUserStore from '../store/userAuthStore';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { resolveMediaUrl } from '../utils/mediaUrl';
import InteractiveBackground from '../components/InteractiveBackground';

/* ── Enroll modal with Razorpay payment ──────────────── */
function EnrollModal({ course, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('form'); // form | paying | success | error

  const initiatePayment = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return toast.error('Name and phone number are required');
    setLoading(true);

    try {
      // Step 1: Create Razorpay order via backend
      const { data: orderData } = await api.post('/payments/create-order', {
        course_id: course.id,
        name: form.name,
        phone: form.phone,
      });

      if (!orderData.success) throw new Error('Failed to create order');

      setStep('paying');

      // Step 2: Open Razorpay checkout
      const options = {
        key: orderData.key_id,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'TechBharat Innovation',
        description: `Enrollment: ${course.title}`,
        image: '/logo.png',
        order_id: orderData.order.id,
        handler: async function (response) {
          // Step 3: Verify payment on backend
          try {
            const { data: verifyData } = await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              course_id: course.id,
              name: form.name,
              phone: form.phone,
            });

            if (verifyData.success) {
              setStep('success');
              toast.success('Payment successful! You are enrolled.');
            } else {
              setStep('error');
              toast.error('Payment verification failed');
            }
          } catch {
            setStep('error');
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: form.name,
          contact: form.phone,
        },
        theme: {
          color: '#0D9488',
        },
        modal: {
          ondismiss: () => {
            setStep('form');
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        setStep('error');
        toast.error(`Payment failed: ${response.error.description}`);
        setLoading(false);
      });
      rzp.open();

    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to initiate payment');
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative">
        <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-900 transition bg-gray-100 rounded-full p-2">
          <X size={18} />
        </button>
        
        {step === 'success' ? (
          <div className="text-center py-10">
            <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-[#0090A0]" size={40} />
            </div>
            <h3 className="font-display font-bold text-2xl mb-2">Payment Successful!</h3>
            <p className="text-gray-500 mb-2">You are now enrolled in <strong>{course.title}</strong>.</p>
            <p className="text-gray-400 text-sm">Our team will grant you course access shortly.</p>
          </div>
        ) : step === 'error' ? (
          <div className="text-center py-10">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <X className="text-red-500" size={40} />
            </div>
            <h3 className="font-display font-bold text-2xl mb-2">Payment Failed</h3>
            <p className="text-gray-500 mb-4">Something went wrong. Please try again.</p>
            <button onClick={() => setStep('form')} className="btn-primary px-6 py-2">
              Try Again
            </button>
          </div>
        ) : (
          <form onSubmit={initiatePayment} className="space-y-5 mt-2">
            <div>
              <span className="tag tag-primary mb-3 inline-block shadow-sm">Secure Payment</span>
              <h3 className="font-bold text-2xl leading-tight text-slate-900">{course.title}</h3>
            </div>

            {/* Price summary */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-500">Course Fee</span>
                <div className="flex items-baseline gap-2">
                  {course.original_price && (
                    <span className="text-sm line-through text-slate-400">₹{Number(course.original_price)?.toLocaleString('en-IN')}</span>
                  )}
                  <span className="font-bold text-xl text-slate-900">₹{Number(course.price)?.toLocaleString('en-IN')}</span>
                </div>
              </div>
              {course.original_price && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-600 font-semibold">
                    You save ₹{(Number(course.original_price) - Number(course.price)).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                    {Math.round(((course.original_price - course.price) / course.original_price) * 100)}% OFF
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {[
                { placeholder: 'Full Name *', key: 'name', type: 'text' },
                { placeholder: 'Phone Number *', key: 'phone', type: 'tel' },
              ].map(f => (
                <input key={f.key} type={f.type} placeholder={f.placeholder}
                  className="input-field"
                  value={form[f.key]}
                  onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  required
                />
              ))}
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-[15px] mt-2 disabled:opacity-60">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                    Processing…
                  </span>
                ) : (
                  <>Pay ₹{Number(course.price)?.toLocaleString('en-IN')} & Enroll <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
              <div className="flex items-center justify-center gap-2 text-xs text-gray-400 font-medium">
                <Lock className="w-3 h-3" />
                <span>Secured by Razorpay · 256-bit SSL encryption</span>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}


/* ── Course card ──────────────────────────────────────── */
function CourseCard({ course, i }) {
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const videoRef = useState(null);

  const { isAuthenticated, accessibleCourses } = useUserStore();
  const hasAccess = isAuthenticated && accessibleCourses.includes(course.id);

  const discount = course.original_price
    ? Math.round(((course.original_price - course.price) / course.original_price) * 100) : null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: i * 0.06 }}
        className="card flex flex-col h-full group"
        onMouseEnter={() => { if (hasAccess && course.video_url && videoRef.current) { setPlaying(true); videoRef.current.play().catch(() => {}); } }}
        onMouseLeave={() => { if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 0; } setPlaying(false); }}
      >
        <div className="relative h-56 overflow-hidden">
          {course.image && <img src={course.image} alt={course.title} className={`w-full h-full object-cover transition-transform duration-700 ease-out ${playing ? 'opacity-0' : 'group-hover:scale-105'}`} />}
          {hasAccess && course.video_url && (
            <video ref={el => { videoRef.current = el; }} src={resolveMediaUrl(course.video_url)} muted loop playsInline
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${playing ? 'opacity-100' : 'opacity-0'}`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
          
          <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
            {course.badge && <span className="bg-white/90 backdrop-blur text-gray-900 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{course.badge}</span>}
            {!course.badge && <span className="bg-white/90 backdrop-blur text-gray-900 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">COURSE</span>}
            {discount && <span className="bg-amber-400 text-amber-900 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">{discount}% OFF</span>}
          </div>

          {/* Video access overlay */}
          {course.video_url && !hasAccess && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-[2px]">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-2 shadow-sm">
                  <Lock className="w-5 h-5 text-white" />
                </div>
                <p className="text-white text-xs font-semibold tracking-wide">Enroll to Access</p>
              </div>
            </div>
          )}
          {hasAccess && course.video_url && <div className="play-overlay absolute inset-0 flex items-center justify-center opacity-0"><div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg"><Play className="w-6 h-6 fill-[#007080] text-[#007080] ml-1" /></div></div>}
        </div>

        <div className="p-7 flex flex-col flex-grow">
          <div className="flex flex-wrap gap-2 mb-4">
            {course.tags?.slice(0, 3).map(t => <span key={t} className="tag tag-navy">{t}</span>)}
          </div>
          <h3 className="font-bold text-xl mb-3 text-slate-800 leading-tight group-hover:text-teal-600 transition-colors">{course.title}</h3>
          <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-grow">{course.description}</p>
          
          <div className="flex items-center gap-5 text-xs mb-6 font-medium text-gray-500">
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{course.duration}</span>
            <span className="flex items-center gap-1.5"><BarChart2 className="w-4 h-4" />{course.level}</span>
          </div>

          <div className="flex justify-between items-end mt-auto pt-6 border-t border-slate-100">
            <div>
               <p className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">Fee</p>
               <div className="flex items-baseline gap-1">
                 <span className="font-bold text-2xl text-slate-800">₹{Number(course.price)?.toLocaleString('en-IN')}</span>
                 {course.original_price && <span className="text-sm line-through text-slate-400 ml-1">₹{Number(course.original_price)?.toLocaleString('en-IN')}</span>}
               </div>
            </div>
            {hasAccess ? (
              <Link to={`/course/${course.id}`} className="btn-primary text-[13px] px-5 py-2.5 whitespace-nowrap">
                Access <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <button onClick={() => setEnrollOpen(true)} className="btn-primary text-[13px] px-5 py-2.5">
                Enroll
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {enrollOpen && <EnrollModal course={course} onClose={() => setEnrollOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Beginner to Advanced'];

export default function CoursesPage() {
  const { courses, fetchCourses } = useSiteStore();
  const { fetchMyCourses, isAuthenticated } = useUserStore();
  const [search, setSearch] = useState('');
  const [level, setLevel]   = useState('All');

  useEffect(() => { fetchCourses(); }, []);
  useEffect(() => { if (isAuthenticated) fetchMyCourses(); }, [isAuthenticated]);

  const filtered = courses.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !search || c.title.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q) || c.tags?.some(t => t.toLowerCase().includes(q));
    const matchLevel  = level === 'All' || c.level === level;
    return matchSearch && matchLevel;
  });

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      {/* Page hero */}
      <section className="pt-40 pb-24 page-hero-bg relative overflow-hidden">
        <InteractiveBackground particleCount={40} lineDistance={120} particleColor="13,148,136" speed={0.25} showOrbs={false} />
        <div className="floating-dot" style={{ top: '30%', left: '10%', width: '6px', height: '6px' }} />
        <div className="floating-dot" style={{ top: '60%', right: '8%', width: '4px', height: '4px' }} />
        <div className="floating-dot" style={{ top: '20%', right: '20%', width: '7px', height: '7px' }} />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="tag tag-primary mb-6 inline-block shadow-sm">All Programs</span>
            <h1 className="section-heading mb-6">Industry-Ready Tech Courses</h1>
            <p className="section-sub mb-12">
              Hands-on programs built with top companies. Learn real tools, ship real products, and land real jobs — all at your own pace.
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto shadow-sm group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-[#0090A0] transition-colors" />
              <input
                type="text"
                placeholder="Search courses, topics, technologies..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-field pl-14 py-4 text-base rounded-2xl shadow-sm border-gray-200"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Filters + grid */}
      <section className="py-16 relative overflow-hidden">
        <InteractiveBackground particleCount={25} lineDistance={100} particleColor="71,85,105" speed={0.2} showOrbs={false} />
        <div className="max-w-7xl mx-auto px-6">
          {/* Level filters */}
          <div className="flex flex-wrap gap-2 mb-12 items-center justify-center">
            {LEVELS.map(l => (
              <button key={l} onClick={() => setLevel(l)}
                className={`px-5 py-2.5 rounded-full text-[13px] font-bold border transition-all ${
                  level === l ? 'bg-teal-600 text-white border-teal-600 shadow-md' : 'bg-white border-slate-200 text-slate-500 hover:border-teal-500 hover:text-teal-600'
                }`}
              >
                {l}
              </button>
            ))}
            <span className="ml-auto text-sm text-gray-400 font-medium hidden md:block">
              {filtered.length} program{filtered.length !== 1 ? 's' : ''} available
            </span>
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((c, i) => <CourseCard key={c.id} course={c} i={i} />)}
            </div>
          ) : (
            <div className="text-center py-32 bg-slate-50 rounded-[3rem] border border-slate-100">
              <p className="text-5xl mb-6">🔍</p>
              <p className="font-bold text-2xl mb-2 text-slate-900">No courses found</p>
              <p className="text-slate-500">Try a different search term or level filter</p>
            </div>
          )}
        </div>
      </section>

      {/* Why our courses */}
      <section className="py-32 bg-[var(--bg-soft)]">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <span className="tag tag-primary mb-4 inline-block">The Difference</span>
          <h2 className="section-heading mb-4">What Makes Our Courses Different?</h2>
          <p className="section-sub mb-16">We've taken the best from bootcamps, universities, and industry training — and built something better.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { emoji: '🏗️', label: 'Real Projects', desc: 'Not tutorials. You build and deploy production code.' },
              { emoji: '🤝', label: 'Live Mentors', desc: 'Senior devs from top companies review your work.' },
              { emoji: '📜', label: 'Certification', desc: 'Credentials recognised by 80+ hiring partners globally.' },
              { emoji: '💼', label: 'Job Support', desc: 'Dedicated placement team to help you land the role.' },
            ].map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="card bg-white/80 backdrop-blur-md p-8 text-center group flex flex-col items-center">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-sm group-hover:-translate-y-2 transition-transform duration-300">
                  {item.emoji}
                </div>
                <div className="font-bold text-[17px] mb-2 text-slate-800">{item.label}</div>
                <div className="text-[14px] leading-relaxed text-slate-500 font-medium">{item.desc}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}