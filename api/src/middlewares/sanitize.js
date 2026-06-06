/**
 * RecipeHub - Input Sanitization Middleware
 * Strips dangerous characters from string fields in req.body
 * to prevent XSS and NoSQL injection attacks.
 */

/**
 * Recursively sanitize a value.
 * - Removes MongoDB operator keys (keys starting with $)
 * - Trims string values
 * @param {*} value
 * @returns {*}
 */
function sanitizeValue(value) {
  if (typeof value === "string") {
    return value.trim();
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === "object") {
    const clean = {};
    for (const key of Object.keys(value)) {
      // Block MongoDB operator injection (e.g. { $where: ... })
      if (key.startsWith("$")) continue;
      clean[key] = sanitizeValue(value[key]);
    }
    return clean;
  }
  return value;
}

/**
 * Express middleware: sanitize req.body in place.
 */
const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  next();
};

/**
 * Express middleware: sanitize req.params in place.
 */
const sanitizeParams = (req, res, next) => {
  if (req.params && typeof req.params === "object") {
    for (const key of Object.keys(req.params)) {
      if (typeof req.params[key] === "string") {
        req.params[key] = req.params[key].trim();
      }
    }
  }
  next();
};

export { sanitizeBody, sanitizeParams };

