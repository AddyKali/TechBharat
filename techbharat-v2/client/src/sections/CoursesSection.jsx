import { useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { X, CheckCircle, ArrowRight } from 'lucide-react';
import useSiteStore from '../store/siteStore';
import api from '../utils/api';
import toast from 'react-hot-toast';

/* ========= MODAL ========= */
function EnrollModal({ course, onClose }) {
  const [form, setForm] = useState({ name: '', email: '' });
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error('Fill all fields');

    try {
      await api.post('/enrollments', {
        ...form,
        course_id: course.id,
      });
      setDone(true);
    } catch {
      toast.error('Error submitting form');
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-md z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-900 transition bg-gray-100 rounded-full p-2">
          <X size={18} />
        </button>

        {done ? (
          <div className="text-center py-10">
            <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-[#0090A0]" size={40} />
            </div>
            <h3 className="font-display font-bold text-2xl mb-2">Request Sent!</h3>
            <p className="text-gray-500">We've received your enrollment request. Our team will grant you access shortly.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5 mt-2">
            <div>
              <span className="tag tag-primary mb-3 inline-block">Enrollment Request</span>
              <h3 className="font-bold text-2xl leading-tight text-slate-800">{course.title}</h3>
            </div>

            <div className="space-y-4">
              <input
                placeholder="Full Name"
                className="input-field"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <input
                type="email"
                placeholder="Email Address"
                className="input-field"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <button className="btn-primary w-full py-4 text-[15px] mt-2">
              Confirm Enrollment <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}

/* ========= CARD ========= */
function CourseCard({ course, index, inView }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: index * 0.1 }}
        className="card flex flex-col h-full group"
      >
        {/* Image */}
        <div className="relative h-56 overflow-hidden">
          <img
            src={course.image}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            alt={course.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500" />
          
          {/* Top badges */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
             <span className="bg-white/90 backdrop-blur text-gray-900 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                POPULAR
             </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-7 flex flex-col flex-grow">
          {/* Tech tags */}
          <div className="flex gap-2 mb-4 flex-wrap">
             {['React', 'Node.js', 'PostgreSQL'].slice(0, 2 + (index % 2)).map(tag => (
                <span key={tag} className="tag tag-navy">
                   {tag}
                </span>
             ))}
          </div>

          <h3 className="font-bold text-xl mb-3 text-slate-800 leading-tight group-hover:text-teal-600 transition-colors">
            {course.title}
          </h3>

          <p className="text-gray-500 text-sm leading-relaxed mb-8 flex-grow">
            {course.description}
          </p>

          <div className="flex justify-between items-end mt-auto pt-6 border-t border-slate-100">
            <div>
               <p className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">Fee</p>
               <span className="font-bold text-2xl text-slate-800">₹{course.price}</span>
            </div>

            <button
              onClick={() => setOpen(true)}
              className="btn-primary px-6 py-2.5"
            >
              Enroll
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && <EnrollModal course={course} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

/* ========= MAIN ========= */
export default function CoursesSection() {
  const courses = useSiteStore((s) => s.courses);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="courses" ref={ref} className="py-32 relative bg-white">

      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-[#00A0B3]/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="section-wrapper relative z-10">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-16"
        >
          <span className="tag tag-primary mb-6 inline-block">All Programs</span>
          <h2 className="section-heading mb-5">Industry-Ready Tech Courses</h2>
          <p className="section-sub">Hands-on programs built with top companies. Learn real tools, ship real products, and land real jobs.</p>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {courses.map((course, i) => (
            <CourseCard
              key={course.id}
              course={course}
              index={i}
              inView={inView}
            />
          ))}
        </div>

      </div>
    </section>
  );
}