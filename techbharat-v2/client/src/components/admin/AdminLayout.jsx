import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Layers, BookOpen, Star, BarChart2,
  Users, LogOut, Menu, X, ExternalLink,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';

const NAV = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard',    end: true  },
  { to: '/admin/sections',     icon: Layers,          label: 'Sections',     end: false },
  { to: '/admin/courses',      icon: BookOpen,        label: 'Courses',      end: false },
  { to: '/admin/testimonials', icon: Star,            label: 'Testimonials', end: false },
  { to: '/admin/stats',        icon: BarChart2,       label: 'Stats',        end: false },
  { to: '/admin/leads',        icon: Users,           label: 'Leads',        end: false },
];

function NavItem({ to, icon: Icon, label, end, open }) {
  return (
    <NavLink to={to} end={end}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
          isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-white/10'
        }`
      }
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      {open && <span className="truncate">{label}</span>}
      {!open && (
        <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity shadow-lg">
          {label}
        </div>
      )}
    </NavLink>
  );
}

export default function AdminLayout() {
  const logout = useAuthStore(s => s.logout);
  const admin  = useAuthStore(s => s.admin);
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`bg-slate-900 flex-shrink-0 flex flex-col transition-all duration-300 border-r border-white/5 ${open ? 'w-60' : 'w-16'}`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/5 gap-3">
          <div className="w-8 h-8 flex-shrink-0 rounded-lg overflow-hidden bg-brand-600 flex items-center justify-center">
            <img src="/logo.png" alt="TechBharat" className="w-full h-full object-cover" />
          </div>
          {open && <div className="overflow-hidden"><div className="font-display font-bold text-white text-sm">TechBharat</div><div className="text-[10px] text-slate-400 tracking-widest uppercase">Admin Panel</div></div>}
          <button onClick={() => setOpen(!open)} className="ml-auto p-1.5 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0">
            {open ? <X className="w-4 h-4 text-slate-400" /> : <Menu className="w-4 h-4 text-slate-400" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV.map(item => <NavItem key={item.to} {...item} open={open} />)}
        </nav>

        {/* Bottom */}
        <div className="border-t border-white/5 p-3 space-y-1">
          <a href="/" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <ExternalLink className="w-4 h-4 flex-shrink-0" />
            {open && <span>View Website</span>}
          </a>
          {open && admin && <div className="px-3 py-1 text-xs text-slate-500 truncate">{admin.email}</div>}
          <button onClick={() => { logout(); navigate('/admin/login'); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-400 hover:bg-rose-400/10 transition-all">
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {open && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-slate-50">
        <Outlet />
      </main>
    </div>
  );
}
