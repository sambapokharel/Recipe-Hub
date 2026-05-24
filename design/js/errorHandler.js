/**
 * RecipeHub - Error Handler
 * Centralised error display and API error classification.
 */

/**
 * Show the error state panel with a contextual message.
 * @param {Error|string} err
 */
function handlePageError(err) {
  const msg = (err && err.message) ? err.message : String(err || 'Something went wrong.');
  const status = err && err.status;

  let userMsg = msg;
  if (status === 404) userMsg = 'This recipe does not exist or has been removed.';
  else if (status === 401) userMsg = 'You need to log in to view this page.';
  else if (status === 403) userMsg = 'You do not have permission to view this recipe.';
  else if (status >= 500)  userMsg = 'Server error. Please try again in a moment.';

  const skeleton = document.getElementById('skeleton-loader');
  const content  = document.getElementById('recipe-content');
  const errState = document.getElementById('error-state');
  const errMsg   = document.getElementById('error-message');

  if (skeleton) skeleton.classList.add('hidden');
  if (content)  content.classList.add('hidden');
  if (errState) errState.classList.remove('hidden');
  if (errMsg)   errMsg.textContent = userMsg;

  // Log original error for debugging
  console.error('[RecipeHub] Page error:', msg, err);
}

/**
 * Wrap an async function and route errors to handlePageError.
 * @param {Function} fn
 * @returns {Function}
 */
function withErrorHandling(fn) {
  return async function() {
    try {
      await fn.apply(this, arguments);
    } catch (err) {
      handlePageError(err);
    }
  };
}

/**
 * Show an inline form validation error below a field.
 * @param {string} fieldId
 * @param {string} message
 */
function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.add('border-red-400', 'focus:ring-red-300');
  let errEl = document.getElementById(fieldId + '-error');
  if (!errEl) {
    errEl = document.createElement('p');
    errEl.id = fieldId + '-error';
    errEl.className = 'text-xs text-red-500 mt-1';
    field.parentNode.insertBefore(errEl, field.nextSibling);
  }
  errEl.textContent = message;
}

/**
 * Clear inline form validation error for a field.
 * @param {string} fieldId
 */
function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  if (field) field.classList.remove('border-red-400', 'focus:ring-red-300');
  const errEl = document.getElementById(fieldId + '-error');
  if (errEl) errEl.remove();
}
