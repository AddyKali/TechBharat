import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Star, BarChart2, Users, Layers, TrendingUp, GraduationCap, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSiteStore from '../../store/siteStore';
import useAuthStore from '../../store/authStore';

const STATUS_COLORS = {
  new: 'bg-emerald-100 text-emerald-700',
  contacted: 'bg-blue-100 text-blue-700',
  enrolled: 'bg-brand-100 text-brand-700',
  closed: 'bg-gray-100 text-gray-500',
};

function Card({ icon: Icon, label, value, color, to, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Link to={to} className="bg-white rounded-2xl border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-all duration-200 group block">
        <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-2xl font-display font-bold text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{label}</div>
        </div>
        <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
      </Link>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const admin = useAuthStore(s => s.admin);
  const { courses, testimonials, stats, leads, sections, enrollments,
    fetchCourses, fetchTestimonials, fetchStats, fetchLeads, fetchSections, fetchEnrollments } = useSiteStore();

  useEffect(() => {
    fetchCourses(); fetchTestimonials(); fetchStats(); fetchLeads(); fetchSections(); fetchEnrollments();
  }, []);

  const CARDS = [
    { icon: Layers,         label: 'Sections',     value: sections.length,                             color: 'bg-brand-100 text-brand-600',   to: '/admin/sections',     delay: 0    },
    { icon: BookOpen,       label: 'Courses',       value: courses.length,                              color: 'bg-violet-100 text-violet-600', to: '/admin/courses',      delay: 0.05 },
    { icon: GraduationCap,  label: 'Enrollments',   value: enrollments.length,                          color: 'bg-emerald-100 text-emerald-600',to: '/admin/enrollments', delay: 0.1  },
    { icon: Star,           label: 'Testimonials',  value: testimonials.length,                         color: 'bg-amber-100 text-amber-600',   to: '/admin/testimonials', delay: 0.15 },
    { icon: Users,          label: 'Total Leads',   value: leads.length,                                color: 'bg-rose-100 text-rose-600',     to: '/admin/leads',        delay: 0.2  },
    { icon: TrendingUp,     label: 'New Leads',     value: leads.filter(l => l.status === 'new').length,color: 'bg-sky-100 text-sky-600',       to: '/admin/leads',        delay: 0.25 },
  ];

  return (
    <div className="p-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-sm text-gray-400 mb-1">Welcome back</p>
        <h1 className="text-3xl font-display font-bold text-gray-900">{admin?.name || 'Admin'} 👋</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with TechBharat today.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {CARDS.map(c => <Card key={c.label} {...c} />)}
      </div>

      {/* Recent leads table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-display font-semibold text-gray-900">Recent Leads</h2>
          <Link to="/admin/leads" className="text-xs text-brand-600 hover:text-brand-700">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Name', 'Email', 'Course', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leads.slice(0, 8).map(lead => (
                <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-medium text-gray-900">{lead.name}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500">{lead.email}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500 capitalize">{lead.course || '—'}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[lead.status] || 'bg-gray-100 text-gray-500'}`}>{lead.status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-400">
                    {lead.created_at ? new Date(lead.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-400 text-sm">No leads yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
