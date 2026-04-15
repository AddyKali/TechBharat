import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, FileText, ChevronLeft, ChevronRight, Lock, Clock, BookOpen, ArrowRight, List, X } from 'lucide-react';
import useSiteStore from '../store/siteStore';
import useUserStore from '../store/userAuthStore';
import api from '../utils/api';
import { resolveMediaUrl } from '../utils/mediaUrl';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CourseContentPage() {
  const { id } = useParams();
  const { courses, fetchCourses } = useSiteStore();
  const { isAuthenticated, accessibleCourses } = useUserStore();
  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const course = courses.find(c => c.id === id);
  const hasAccess = isAuthenticated && accessibleCourses.includes(id);

  useEffect(() => { fetchCourses(); }, []);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/course-content/${id}`);
        setLessons(data.data || []);
        if (data.data?.length > 0) setActiveLesson(data.data[0]);
      } catch { setLessons([]); }
      setLoading(false);
    }
    load();
  }, [id]);

  const currentIdx = activeLesson ? lessons.findIndex(l => l.id === activeLesson.id) : -1;

  // ── Not authenticated or no access ──
  if (!loading && !hasAccess) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
        <Navbar />
        <section className="py-20 page-hero-bg">
          <div className="max-w-lg mx-auto px-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-10 h-10 text-gray-400" />
            </div>
            <h1 className="font-display font-bold text-3xl mb-3" style={{ color: 'var(--text)' }}>
              Course Access Required
            </h1>
            <p className="mb-8" style={{ color: 'var(--text-muted)' }}>
              You need to enroll and get access granted to view this course content.
              {!isAuthenticated && ' Please sign in or create an account first.'}
            </p>
            <div className="flex gap-3 justify-center">
              {!isAuthenticated && (
                <Link to="/login" className="btn-primary px-6 py-3">
                  Sign In <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link to="/courses" className="px-6 py-3 rounded-full border-2 font-semibold text-sm transition hover:bg-gray-50"
                style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                ← Back to Courses
              </Link>
            </div>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'notes', label: 'Notes' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#1c1d1f]">
      {/* ── Dark top bar (Udemy-style) ── */}
      <header className="h-14 bg-[#1c1d1f] border-b border-[#3e4143] flex items-center px-4 gap-3 flex-shrink-0 z-50">
        <Link to="/courses" className="flex items-center gap-1.5 text-[#cec0fc] hover:text-white transition text-sm font-medium">
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back</span>
        </Link>
        <div className="w-px h-6 bg-[#3e4143]" />
        <div className="flex-1 min-w-0">
          <h1 className="text-white font-bold text-sm truncate">{course?.title || 'Course'}</h1>
        </div>

        {/* Sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(v => !v)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-white hover:bg-[#3e4143] transition"
        >
          <List className="w-4 h-4" />
          <span className="hidden sm:inline">Course content</span>
        </button>
      </header>

      {/* ── Main body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── Video + Tabs area ── */}
        <main className="flex-1 overflow-y-auto flex flex-col">
          {/* Video Player */}
          {!activeLesson ? (
            <div className="flex items-center justify-center bg-black" style={{ minHeight: '60vh' }}>
              <div className="text-center text-gray-500">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-sm text-gray-400">Select a lesson to begin</p>
              </div>
            </div>
          ) : activeLesson.video_url ? (
            <div className="bg-black flex-shrink-0">
              <div className="max-w-[1100px] mx-auto">
                <video
                  key={activeLesson.id}
                  src={resolveMediaUrl(activeLesson.video_url)}
                  controls
                  controlsList="nodownload"
                  className="w-full aspect-video"
                  autoPlay
                />
              </div>
            </div>
          ) : (
            <div className="bg-[#1c1d1f] flex items-center justify-center" style={{ minHeight: '50vh' }}>
              <div className="text-center">
                <Play className="w-16 h-16 mx-auto mb-3 text-gray-600" />
                <p className="text-sm text-gray-500">No video for this lesson</p>
              </div>
            </div>
          )}

          {/* ── Below-video section — white bg ── */}
          <div className="bg-white flex-1 min-h-[300px]">
            {/* Prev / Next navigation */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
              <button
                onClick={() => currentIdx > 0 && setActiveLesson(lessons[currentIdx - 1])}
                disabled={currentIdx <= 0}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-xs font-semibold text-gray-400">
                {currentIdx + 1} / {lessons.length}
              </span>
              <button
                onClick={() => currentIdx < lessons.length - 1 && setActiveLesson(lessons[currentIdx + 1])}
                disabled={currentIdx >= lessons.length - 1}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 px-6">
              <div className="flex gap-6">
                {TABS.map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`py-3 text-sm font-semibold border-b-2 transition-colors ${
                      activeTab === tab.key
                        ? 'border-[#1c1d1f] text-[#1c1d1f]'
                        : 'border-transparent text-gray-400 hover:text-gray-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            <div className="px-6 py-6 max-w-4xl">
              {activeTab === 'overview' && activeLesson && (
                <div>
                  <h2 className="font-display font-bold text-xl text-gray-900 mb-2">
                    {activeLesson.title}
                  </h2>
                  <p className="text-sm text-gray-500 mb-4 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    Lesson {currentIdx + 1} of {lessons.length}
                    {course && <> · <span className="font-medium text-gray-700">{course.title}</span></>}
                  </p>
                  {course && (
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {course.description}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'notes' && activeLesson && (
                <div>
                  {activeLesson.notes ? (
                    <div className="prose prose-sm max-w-none text-sm leading-relaxed whitespace-pre-wrap text-gray-700">
                      {activeLesson.notes}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <FileText className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm text-gray-400">No notes for this lesson</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>

        {/* ── Right sidebar — Course content list ── */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white border-l border-gray-200 flex-shrink-0 overflow-hidden flex flex-col"
            >
              {/* Sidebar header */}
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <h3 className="text-sm font-bold text-gray-900">Course content</h3>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded hover:bg-gray-200 transition"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              {/* Lesson list */}
              <div className="flex-1 overflow-y-auto">
                {loading ? (
                  <div className="p-6 text-center text-gray-400 text-sm">Loading...</div>
                ) : lessons.length === 0 ? (
                  <div className="p-8 text-center">
                    <BookOpen className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm text-gray-400">No lessons yet</p>
                  </div>
                ) : (
                  <div>
                    {lessons.map((lesson, i) => (
                      <button
                        key={lesson.id}
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-all border-b border-gray-100 ${
                          activeLesson?.id === lesson.id
                            ? 'bg-gray-100'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        {/* Checkbox-style indicator */}
                        <div className={`w-6 h-6 rounded-sm border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          activeLesson?.id === lesson.id
                            ? 'border-[#1c1d1f] bg-[#1c1d1f]'
                            : 'border-gray-300'
                        }`}>
                          {activeLesson?.id === lesson.id && (
                            <Play className="w-3 h-3 text-white fill-white" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium leading-snug ${
                            activeLesson?.id === lesson.id ? 'text-gray-900 font-semibold' : 'text-gray-700'
                          }`}>
                            {i + 1}. {lesson.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5">
                            {lesson.video_url && (
                              <span className="flex items-center gap-1 text-[10px] text-gray-400">
                                <Play className="w-2.5 h-2.5" /> Video
                              </span>
                            )}
                            {lesson.notes && (
                              <span className="flex items-center gap-1 text-[10px] text-gray-400">
                                <FileText className="w-2.5 h-2.5" /> Notes
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
