const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');
const { isLockedOut, recordFailedAttempt, clearAttempts, getRemainingLockoutTime } = require('../middleware/rateLimiter');

const generateToken = (id) =>
  jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email and password are required' });

    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    // Check if user already exists in admins table (role = 'user')
    const { data: existing } = await supabase
      .from('admins')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();

    if (existing)
      return res.status(409).json({ error: 'An account with this email already exists' });

    const hashed = await bcrypt.hash(password, 12);

    const { data: user, error } = await supabase
      .from('admins')
      .insert({ name, email: email.toLowerCase(), password: hashed, role: 'user' })
      .select('id, name, email, role, created_at')
      .single();

    if (error) throw error;

    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    // Check if email is locked out due to too many failed attempts
    if (isLockedOut(email)) {
      const remainingTime = getRemainingLockoutTime(email);
      return res.status(429).json({
        error: 'Too many failed login attempts. Please try again later.',
        lockoutTime: remainingTime,
      });
    }

    // Only find users with role = 'user' (not admins)
    const { data: user, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email.toLowerCase())
      .eq('role', 'user')
      .single();

    if (error || !user) {
      // Record failed attempt
      recordFailedAttempt(email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Record failed attempt
      recordFailedAttempt(email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Successful login - clear any previous failed attempts
    clearAttempts(email);

    const token = generateToken(user.id);

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

exports.getMyCourses = async (req, res) => {
  try {
    // Check leads table for enrolled status matching this user's email
    const { data: leadAccess } = await supabase
      .from('leads')
      .select('course')
      .eq('email', req.user.email)
      .eq('status', 'enrolled');

    // Get course IDs from course titles
    const courseTitles = (leadAccess || []).map(l => l.course).filter(Boolean);

    if (courseTitles.length === 0) {
      return res.json({ success: true, courseIds: [] });
    }

    const { data: courses } = await supabase
      .from('courses')
      .select('id')
      .in('title', courseTitles);

    const courseIds = (courses || []).map(c => c.id);
    res.json({ success: true, courseIds });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
