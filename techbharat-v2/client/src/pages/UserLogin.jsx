import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useUserStore from '../store/userAuthStore';

export default function UserLogin() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState(0);
  const navigate = useNavigate();

  const { login, signup, isLoading } = useUserStore();

  // Check for existing lockout on mount and when email changes (for login mode)
  useEffect(() => {
    if (mode === 'login' && form.email) {
      checkLockoutStatus();
    }
  }, [mode, form.email]);

  // Countdown timer effect
  useEffect(() => {
    if (!isLocked || lockoutTime <= 0) return;

    const timer = setInterval(() => {
      setLockoutTime((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isLocked, lockoutTime]);

  // Unlock when timer reaches 0
  useEffect(() => {
    if (lockoutTime === 0 && isLocked) {
      setIsLocked(false);
      toast.success('Login attempts reset. You can try again now.');
    }
  }, [lockoutTime, isLocked]);

  const checkLockoutStatus = () => {
    const lockoutData = localStorage.getItem(`login_lockout_${form.email}`);
    if (lockoutData) {
      const { timestamp, attempts } = JSON.parse(lockoutData);
      const now = Date.now();
      const fiveMinutesInMs = 5 * 60 * 1000;
      const timeElapsed = now - timestamp;

      if (timeElapsed < fiveMinutesInMs && attempts >= 5) {
        const remainingTime = Math.ceil((fiveMinutesInMs - timeElapsed) / 1000);
        setIsLocked(true);
        setLockoutTime(remainingTime);
      } else if (timeElapsed >= fiveMinutesInMs) {
        // Lockout expired
        localStorage.removeItem(`login_lockout_${form.email}`);
        setIsLocked(false);
        setLockoutTime(0);
      }
    }
  };

  const updateLoginAttempts = () => {
    const lockoutData = localStorage.getItem(`login_lockout_${form.email}`);
    let attempts = 1;
    let timestamp = Date.now();

    if (lockoutData) {
      const data = JSON.parse(lockoutData);
      const now = Date.now();
      const fiveMinutesInMs = 5 * 60 * 1000;

      if (now - data.timestamp < fiveMinutesInMs) {
        attempts = data.attempts + 1;
        timestamp = data.timestamp;
      }
    }

    localStorage.setItem(
      `login_lockout_${form.email}`,
      JSON.stringify({ timestamp, attempts })
    );

    if (attempts >= 5) {
      setIsLocked(true);
      setLockoutTime(300); // 5 minutes
      toast.error('Too many failed login attempts. Please try again in 5 minutes.');
      return true; // User is now locked out
    }

    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === 'signup' && !form.name) return toast.error('Please enter your name');
    if (!form.email) return toast.error('Please enter your email');
    if (!form.password || form.password.length < 6)
      return toast.error('Password must be at least 6 characters');

    if (mode === 'login' && isLocked) {
      toast.error(`Account locked. Try again in ${lockoutTime} seconds.`);
      return;
    }

    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      result = await signup(form.name, form.email, form.password);
    }

    if (result.success) {
      // Clear lockout on successful login
      if (mode === 'login') {
        localStorage.removeItem(`login_lockout_${form.email}`);
        setIsLocked(false);
        setLockoutTime(0);
      }
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created! 🎉');
      navigate('/courses');
    } else {
      // Handle rate limiting response from backend
      if (mode === 'login' && result.isRateLimited) {
        setIsLocked(true);
        const remainingTime = result.lockoutTime || 300;
        setLockoutTime(remainingTime);
        // Update localStorage with backend lockout info
        localStorage.setItem(
          `login_lockout_${form.email}`,
          JSON.stringify({ timestamp: Date.now() - ((300 - remainingTime) * 1000), attempts: 5 })
        );
        toast.error(result.error);
      } else if (mode === 'login' && result.error === 'Invalid credentials') {
        updateLoginAttempts();
      } else {
        toast.error(result.error);
      }
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar />

      <section className="py-16 page-hero-bg">
        <div className="max-w-md mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="card overflow-hidden"
          >
            {/* Header */}
            <div
              className="px-6 py-8 text-center text-white relative overflow-hidden"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))' }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.12),transparent_70%)]" />
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/15 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                  <img src="/logo.png" alt="TechBharat" className="w-full h-full object-cover" />
                </div>
                <h1 className="font-display font-bold text-2xl text-white mb-1">
                  {mode === 'login' ? 'Welcome back' : 'Create account'}
                </h1>
                <p className="text-sm opacity-80">
                  {mode === 'login'
                    ? 'Sign in to access your enrolled courses'
                    : 'Join TechBharat and start learning today'}
                </p>
              </div>
            </div>

            {/* Toggle */}
            <div className="flex border-b border-gray-100">
              {['login', 'signup'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-3 text-sm font-semibold transition-all capitalize ${
                    mode === m
                      ? 'border-b-2 text-[var(--primary)]'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  style={mode === m ? { borderColor: 'var(--primary)' } : {}}
                  disabled={isLocked}
                >
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {/* Lockout Warning */}
            {isLocked && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
                style={{ margin: '1rem', marginBottom: 0 }}
              >
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-red-900 text-sm mb-1">Account Temporarily Locked</p>
                  <p className="text-red-700 text-xs mb-2">
                    Too many failed login attempts. Your account is locked for security.
                  </p>
                  <div className="flex items-center gap-2 text-red-800 font-semibold text-sm">
                    <Clock className="w-4 h-4" />
                    Try again in{' '}
                    <span className="tabular-nums">
                      {Math.floor(lockoutTime / 60)}:{(lockoutTime % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4" style={{ opacity: isLocked ? 0.5 : 1 }}>
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      placeholder="Adarsh Kumar"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-field pl-10"
                      disabled={isLocked && mode === 'login'}
                    />
                  </div>
                </motion.div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field pl-10"
                    required
                    disabled={isLocked && mode === 'login'}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="input-field pl-10 pr-10"
                    required
                    minLength={6}
                    disabled={isLocked && mode === 'login'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                    disabled={isLocked && mode === 'login'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || (isLocked && mode === 'login')}
                className="btn-primary w-full justify-center py-3 text-base disabled:opacity-60"
              >
                {isLoading
                  ? 'Please wait…'
                  : isLocked && mode === 'login'
                  ? `Locked (${Math.floor(lockoutTime / 60)}:${(lockoutTime % 60).toString().padStart(2, '0')})`
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
                {!isLoading && !isLocked && <ArrowRight className="w-4 h-4" />}
              </button>

              {/* Benefits for signup */}
              {mode === 'signup' && (
                <div className="pt-4 space-y-2">
                  {[
                    'Access exclusive course content',
                    'Track your learning progress',
                    'Get notified on new courses',
                  ].map((b) => (
                    <div key={b} className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--primary)' }} />
                      {b}
                    </div>
                  ))}
                </div>
              )}
            </form>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
