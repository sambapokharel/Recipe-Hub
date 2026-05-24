/**
 * RecipeHub - User Rating Component
 * Interactive 5-star rating with pre-fill of existing user rating.
 */

/**
 * Initialise the star rating section.
 * @param {string} recipeId
 */
async function initRating(recipeId) {
  const submitBtn = document.getElementById('submit-rating-btn');
  const loginMsg  = document.getElementById('rating-login-msg');
  const starInput = document.getElementById('star-input');

  if (!submitBtn) return;

  // Not logged in
  if (!isLoggedIn()) {
    if (starInput) starInput.style.pointerEvents = 'none';
    if (loginMsg)  loginMsg.classList.remove('hidden');
    submitBtn.classList.add('hidden');
    return;
  }

  // Load existing rating for this user
  try {
    const data = await apiFetch('/api/recipe/' + recipeId + '/my-rating');
    if (data.rating) {
      const radio = document.getElementById('s' + data.rating);
      if (radio) radio.checked = true;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Update Rating';
    }
  } catch (e) { /* no prior rating */ }

  // Enable submit when a star is selected
  document.querySelectorAll('input[name="user-rating"]').forEach(function(radio) {
    radio.addEventListener('change', function() {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Rating';
    });
  });

  submitBtn.addEventListener('click', async function() {
    const selected = document.querySelector('input[name="user-rating"]:checked');
    if (!selected) { showToast('Please select a star rating.', 'error'); return; }

    const rating = parseInt(selected.value, 10);
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const updated = await apiFetch('/api/recipe/' + recipeId + '/rate', {
        method: 'POST',
        body: JSON.stringify({ rating: rating }),
      });

      // Update displayed average
      const avgEl    = document.getElementById('recipe-avg-rating');
      const headerEl = document.getElementById('recipe-rating-display');
      if (avgEl)    avgEl.textContent    = updated.averageRating + ' / 5';
      if (headerEl) headerEl.innerHTML   = '&#11088; ' + updated.averageRating
        + ' (' + (updated.ratings ? updated.ratings.length : 0) + ' ratings)';

      showToast('Rating submitted! Thank you.', 'success');
      submitBtn.textContent = 'Rating Saved \u2713';
    } catch (err) {
      showToast(err.message, 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Rating';
    }
  });
}
