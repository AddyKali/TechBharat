import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import PrivacyPolicy from './pages/PrivacyPolicy';

// Public pages (each has Navbar + Footer + full content)
import HomePage      from './pages/HomePage';
import CoursesPage   from './pages/CoursesPage';
import CourseContentPage from './pages/CourseContentPage';
import FeaturesPage  from './pages/FeaturesPage';
import ContactPage   from './pages/ContactPage';
import AboutPage     from './pages/AboutPage';
import UserLogin     from './pages/UserLogin';
import MyCoursesPage from './pages/MyCoursesPage';

// WhatsApp floating button — shown on all public pages
import WhatsAppButton from './components/WhatsAppButton';

// Admin
import AdminLogin      from './pages/admin/AdminLogin';
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminSections   from './pages/admin/AdminSections';
import AdminCourses    from './pages/admin/AdminCourses';
import AdminTestimonials from './pages/admin/AdminTestimonials';
import AdminStats      from './pages/admin/AdminStats';
import AdminLeads      from './pages/admin/AdminLeads';
import AdminCourseContent from './pages/admin/AdminCourseContent';
import AdminLayout     from './components/admin/AdminLayout';
import ProtectedRoute  from './components/admin/ProtectedRoute';

import useAuthStore from './store/authStore';
import useUserStore from './store/userAuthStore';

function App() {
  const fetchMe = useAuthStore(s => s.fetchMe);
  const fetchUserMe = useUserStore(s => s.fetchMe);
  useEffect(() => { fetchMe(); fetchUserMe(); }, []);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#fff',
            color: '#1a2e35',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          },
          success: { iconTheme: { primary: '#0090A0', secondary: '#fff' } },
        }}
      />

      {/* WhatsApp button on all public pages */}
      <WhatsAppButton />

      <Routes>
        {/* ── PUBLIC ── */}
        <Route path="/"          element={<HomePage />} />
        <Route path="/courses"   element={<CoursesPage />} />
        <Route path="/features"  element={<FeaturesPage />} />
        <Route path="/contact"   element={<ContactPage />} />
        <Route path="/about"     element={<AboutPage />} />
        <Route path="/login"     element={<UserLogin />} />
        <Route path="/my-courses" element={<MyCoursesPage />} />
        <Route path="/course/:id" element={<CourseContentPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

        {/* ── ADMIN ── */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index           element={<AdminDashboard />} />
          <Route path="sections"     element={<AdminSections />} />
          <Route path="courses"      element={<AdminCourses />} />
          <Route path="testimonials" element={<AdminTestimonials />} />
          <Route path="stats"        element={<AdminStats />} />
          <Route path="leads"        element={<AdminLeads />} />
          <Route path="course-content/:id" element={<AdminCourseContent />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;