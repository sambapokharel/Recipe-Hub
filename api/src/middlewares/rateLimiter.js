/**
 * RecipeHub - Rate Limiter Middleware
 * Simple in-memory rate limiter to protect API endpoints from abuse.
 * For production, replace with redis-backed solution (e.g. express-rate-limit).
 */

const requestCounts = new Map();

/**
 * Create a rate limiter middleware.
 * @param {object} options
 * @param {number} options.windowMs   - Time window in milliseconds (default: 60000)
 * @param {number} options.max        - Max requests per window per IP (default: 100)
 * @param {string} options.message    - Error message when limit exceeded
 * @returns {Function} Express middleware
 */
const createRateLimiter = ({ windowMs = 60000, max = 100, message = "Too many requests, please try again later." } = {}) => {
  return (req, res, next) => {
    const ip  = req.ip || req.connection.remoteAddress || "unknown";
    const key = `${ip}:${req.path}`;
    const now = Date.now();

    if (!requestCounts.has(key)) {
      requestCounts.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    const record = requestCounts.get(key);

    // Reset window if expired
    if (now > record.resetAt) {
      record.count   = 1;
      record.resetAt = now + windowMs;
      return next();
    }

    record.count++;

    if (record.count > max) {
      res.setHeader("Retry-After", Math.ceil((record.resetAt - now) / 1000));
      return res.status(429).json({ message });
    }

    next();
  };
};

// Pre-configured limiters for common use cases
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: "Too many login attempts. Please wait 15 minutes before trying again.",
});

const commentLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: "You are posting comments too quickly. Please slow down.",
});

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: "Too many requests. Please try again in a moment.",
});

export { createRateLimiter, authLimiter, commentLimiter, apiLimiter };

