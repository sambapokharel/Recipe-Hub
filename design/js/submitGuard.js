/**
 * RecipeHub - Submit Guard
 * Prevents duplicate form submissions (comments, ratings) using in-flight state.
 */

const _inFlight = {};

/**
 * Guard an async action so it cannot be triggered twice simultaneously.
 * @param {string}   key  - unique key for this action (e.g. 'post-comment', 'rate-recipe')
 * @param {Function} fn   - async function to execute
 * @param {HTMLElement} [btn] - optional button to disable during execution
 */
async function guardedSubmit(key, fn, btn) {
  if (_inFlight[key]) return; // already running — ignore duplicate click
  _inFlight[key] = true;

  const originalText = btn ? btn.textContent : null;
  if (btn) {
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
  }

  try {
    await fn();
  } finally {
    _inFlight[key] = false;
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      if (originalText) btn.textContent = originalText;
    }
  }
}

/**
 * Debounce a function — useful for search inputs.
 * @param {Function} fn
 * @param {number}   delay  ms
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timer;
  return function() {
    const args = arguments;
    const ctx  = this;
    clearTimeout(timer);
    timer = setTimeout(function() { fn.apply(ctx, args); }, delay);
  };
}

/**
 * Validate comment content before submission.
 * @param {string} content
 * @returns {{ valid: boolean, message: string }}
 */
function validateComment(content) {
  if (!content || content.trim().length === 0) {
    return { valid: false, message: 'Comment cannot be empty.' };
  }
  if (content.trim().length > 1000) {
    return { valid: false, message: 'Comment cannot exceed 1000 characters.' };
  }
  return { valid: true, message: '' };
}

/**
 * Validate a star rating value.
 * @param {number|null} rating
 * @returns {{ valid: boolean, message: string }}
 */
function validateRating(rating) {
  if (!rating) return { valid: false, message: 'Please select a star rating.' };
  const n = parseInt(rating, 10);
  if (isNaN(n) || n < 1 || n > 5) {
    return { valid: false, message: 'Rating must be between 1 and 5.' };
  }
  return { valid: true, message: '' };
}
