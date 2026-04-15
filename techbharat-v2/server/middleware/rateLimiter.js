// Simple in-memory rate limiter for login attempts
const loginAttempts = new Map();

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Check if an email is currently locked due to too many failed attempts
 */
const isLockedOut = (email) => {
  const data = loginAttempts.get(email.toLowerCase());
  if (!data) return false;

  const now = Date.now();
  const timeSinceFirstAttempt = now - data.timestamp;

  // If lockout period has expired, clear the data
  if (timeSinceFirstAttempt >= LOCKOUT_DURATION) {
    loginAttempts.delete(email.toLowerCase());
    return false;
  }

  // Check if attempts exceed limit
  return data.attempts >= MAX_ATTEMPTS;
};

/**
 * Record a failed login attempt
 */
const recordFailedAttempt = (email) => {
  const emailKey = email.toLowerCase();
  const data = loginAttempts.get(emailKey);
  const now = Date.now();

  if (!data) {
    // First attempt
    loginAttempts.set(emailKey, {
      attempts: 1,
      timestamp: now,
    });
  } else {
    // Check if lockout period has expired
    if (now - data.timestamp >= LOCKOUT_DURATION) {
      // Reset counter
      loginAttempts.set(emailKey, {
        attempts: 1,
        timestamp: now,
      });
    } else {
      // Increment attempts
      loginAttempts.set(emailKey, {
        attempts: data.attempts + 1,
        timestamp: data.timestamp,
      });
    }
  }
};

/**
 * Get remaining lockout time in seconds
 */
const getRemainingLockoutTime = (email) => {
  const data = loginAttempts.get(email.toLowerCase());
  if (!data) return 0;

  const elapsed = Date.now() - data.timestamp;
  const remaining = LOCKOUT_DURATION - elapsed;
  return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
};

/**
 * Clear attempts for an email (used on successful login)
 */
const clearAttempts = (email) => {
  loginAttempts.delete(email.toLowerCase());
};

module.exports = {
  isLockedOut,
  recordFailedAttempt,
  getRemainingLockoutTime,
  clearAttempts,
};
