import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, User, LogOut, BookOpen, Play, ArrowRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import useUserStore from '../store/userAuthStore';
import useSiteStore from '../store/siteStore';
import AnnouncementBar from './AnnouncementBar';

const NAV = [
  { label: 'Home',     href: '/' },
  { label: 'Courses',  href: '/courses' },
  { label: 'Features', href: '/features' },
  { label: 'About',    href: '/about' },
  { label: 'Contact',  href: '/contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [myCoursesHover, setMyCoursesHover] = useState(false);
  const location = useLocation();

  const { user, isAuthenticated, logout, accessibleCourses } = useUserStore();
  const { courses } = useSiteStore();

  const myCourses = courses.filter(c => accessibleCourses.includes(c.id));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); setUserMenuOpen(false); }, [location.pathname]);

  const isActive = (href) =>
    href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);

  return (
    <>
      {/* ── Announcement ticker bar ── */}
      <AnnouncementBar />

      {/* ── The fixed header bar ── */}
      <header
        className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100'
            : 'bg-transparent'
        }`}
        style={{ top: '36px' }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <img
              src="/logo.png"
              alt="TechBharat"
              className="h-9 w-auto object-contain group-hover:scale-105 transition"
            />
            <div className="flex flex-col leading-none">
              <span
                className="font-display font-bold text-lg transition"
                style={{ color: 'var(--text)' }}
              >
                TechBharat
              </span>
              <span className="text-[10px] font-medium tracking-widest uppercase"
                style={{ color: 'var(--primary)' }}>
                Innovation
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(l => (
              <Link
                key={l.label}
                to={l.href}
                className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                  isActive(l.href)
                    ? 'text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
                style={isActive(l.href) ? { background: 'var(--primary)' } : {}}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* CTA + User Auth */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user ? (
              /* ── Logged-in user menu ── */
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 hover:border-gray-300 transition-all"
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))' }}
                  >
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold max-w-[100px] truncate" style={{ color: 'var(--text)' }}>
                    {user.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--text-muted)' }} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                    >
                      {/* User info */}
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{user.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                      </div>

                      {/* My Courses with hover preview */}
                      <div
                        className="relative"
                        onMouseEnter={() => setMyCoursesHover(true)}
                        onMouseLeave={() => setMyCoursesHover(false)}
                      >
                        <Link
                          to="/my-courses"
                          className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-gray-50 transition"
                          style={{ color: 'var(--text)' }}
                        >
                          <span className="flex items-center gap-2.5">
                            <BookOpen className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                            My Courses
                          </span>
                          {myCourses.length > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brand-100 text-brand-700">
                              {myCourses.length}
                            </span>
                          )}
                        </Link>

                        {/* Hover preview of courses */}
                        <AnimatePresence>
                          {myCoursesHover && myCourses.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -8 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-full top-0 mr-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50"
                            >
                              <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Enrolled Courses</p>
                              </div>
                              <div className="max-h-64 overflow-y-auto">
                                {myCourses.slice(0, 5).map(c => (
                                  <Link
                                    key={c.id}
                                    to={`/course/${c.id}`}
                                    className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 transition border-b border-gray-50 last:border-0"
                                  >
                                    <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                      {c.image ? (
                                        <img src={c.image} alt="" className="w-full h-full object-cover" />
                                      ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center">
                                          <Play className="w-4 h-4 text-brand-400" />
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-semibold text-gray-900 truncate">{c.title}</p>
                                      <p className="text-[10px] text-gray-400">{c.duration} · {c.level}</p>
                                    </div>
                                  </Link>
                                ))}
                              </div>
                              {myCourses.length > 5 && (
                                <Link to="/my-courses" className="block px-3 py-2 text-center text-xs font-semibold text-brand-600 hover:bg-brand-50 border-t border-gray-100 transition">
                                  View all {myCourses.length} courses →
                                </Link>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="border-t border-gray-100">
                        <button
                          onClick={logout}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-red-50 transition w-full text-left text-red-500"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* ── Not logged in ── */
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold transition hover:opacity-80"
                  style={{ color: 'var(--primary)' }}
                >
                  Sign In
                </Link>
                <Link to="/courses" className="btn-primary text-sm px-5 py-2.5">
                  Explore Courses
                </Link>
              </>
            )}

            <Link
              to="/admin/login"
              className="text-xs font-medium transition"
              style={{ color: 'var(--text-muted)' }}
            >
              Admin
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            className="md:hidden p-2 rounded-xl hover:bg-gray-100 transition"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* ── Mobile drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            {/* drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 bottom-0 w-72 bg-white z-50 md:hidden shadow-2xl flex flex-col"
            >
              {/* drawer header */}
              <div className="flex items-center justify-between px-6 h-16 border-b border-gray-100">
                <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                  <img src="/logo.png" alt="TechBharat" className="h-8 w-8 object-contain rounded-lg" />
                  <span className="font-display font-bold text-base" style={{ color: 'var(--text)' }}>TechBharat</span>
                </Link>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-xl hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User info in mobile */}
              {isAuthenticated && user && (
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))' }}
                  >
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{user.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                  </div>
                </div>
              )}

              {/* links */}
              <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {NAV.map(l => (
                  <Link
                    key={l.label}
                    to={l.href}
                    className={`flex items-center px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      isActive(l.href)
                        ? 'text-white'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                    style={isActive(l.href) ? { background: 'var(--primary)' } : {}}
                  >
                    {l.label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <Link
                    to="/my-courses"
                    className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    <BookOpen className="w-4 h-4" /> My Courses
                    {myCourses.length > 0 && (
                      <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brand-100 text-brand-700">
                        {myCourses.length}
                      </span>
                    )}
                  </Link>
                )}
              </nav>

              {/* bottom CTA */}
              <div className="px-4 pb-8 space-y-3">
                {isAuthenticated ? (
                  <button
                    onClick={logout}
                    className="block w-full text-center py-3 rounded-full border-2 text-sm font-semibold transition text-red-500 border-red-200 hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                ) : (
                  <Link to="/login" className="block text-center py-3 rounded-full border-2 text-sm font-semibold transition"
                    style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
                    Sign In / Sign Up
                  </Link>
                )}
                <Link to="/courses" className="btn-primary w-full justify-center py-3">
                  Explore Courses
                </Link>
                <Link
                  to="/admin/login"
                  className="block text-center text-xs py-2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Admin Login
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* spacer so page content clears the fixed header + announcement bar */}
      <div style={{ height: 'calc(4rem + 36px)' }} />
    </>
  );
}