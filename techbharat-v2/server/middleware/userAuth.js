const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

/**
 * Strict user auth — rejects if no valid user token
 */
const userProtect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized — no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Only allow user tokens (not admin tokens)
    if (decoded.role !== 'user') {
      return res.status(401).json({ error: 'Invalid user token' });
    }

    // Look up user in admins table with role = 'user'
    const { data: user, error } = await supabase
      .from('admins')
      .select('id, name, email, created_at')
      .eq('id', decoded.id)
      .eq('role', 'user')
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token is invalid or expired' });
  }
};

module.exports = { userProtect };
