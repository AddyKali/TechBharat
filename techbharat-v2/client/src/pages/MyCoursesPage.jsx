import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Play, Clock, BarChart2, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useSiteStore from '../store/siteStore';
import useUserStore from '../store/userAuthStore';

export default function MyCoursesPage() {
  const { courses, fetchCourses } = useSiteStore();
  const { isAuthenticated, accessibleCourses, user } = useUserStore();

  useEffect(() => { fetchCourses(); }, []);

  const myCourses = courses.filter(c => accessibleCourses.includes(c.id));

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
        <Navbar />
        <section className="py-24 page-hero-bg">
          <div className="max-w-lg mx-auto px-6 text-center">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h1 className="font-display font-bold text-3xl mb-3" style={{ color: 'var(--text)' }}>
              Sign in to view your courses
            </h1>
            <p className="mb-8 text-sm" style={{ color: 'var(--text-muted)' }}>
              Please sign in to see your enrolled courses.
            </p>
            <Link to="/login" className="btn-primary px-6 py-3 text-sm">
              Sign In <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Hero */}
      <section className="py-12 page-hero-bg">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="font-display font-bold text-3xl mb-1" style={{ color: 'var(--text)' }}>
            My Courses
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Welcome back, {user?.name?.split(' ')[0]}! You have access to {myCourses.length} course{myCourses.length !== 1 ? 's' : ''}.
          </p>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-6">
          {myCourses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-200" />
              <h3 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--text)' }}>
                No courses yet
              </h3>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                You haven't been granted access to any courses yet. Enroll in a course to get started!
              </p>
              <Link to="/courses" className="btn-primary px-6 py-3 text-sm">
                Browse Courses <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {myCourses.map((course, i) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link
                    to={`/course/${course.id}`}
                    className="group block bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300"
                  >
                    {/* Thumbnail */}
                    <div className="relative overflow-hidden aspect-video bg-gray-100">
                      {course.image ? (
                        <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center">
                          <BookOpen className="w-10 h-10 text-brand-400" />
                        </div>
                      )}
                      {/* Play overlay on hover */}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                          <Play className="w-5 h-5 text-gray-900 fill-gray-900 ml-0.5" />
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 mb-2 group-hover:text-brand-600 transition-colors">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {course.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <BarChart2 className="w-3 h-3" /> {course.level}
                        </span>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-50">
                        <span className="text-xs font-semibold text-brand-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                          Continue Learning <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
