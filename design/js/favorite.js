/**
 * RecipeHub - Favorite / Bookmark functionality
 * Handles add/remove favorite with optimistic UI update.
 */

/**
 * Initialise the favorite button for a recipe page.
 * @param {string} recipeId
 */
async function initFavoriteBtn(recipeId) {
  const btn = document.getElementById('favorite-btn');
  if (!btn) return;

  // Not logged in — redirect to login on click
  if (!isLoggedIn()) {
    btn.addEventListener('click', function() {
      showToast('Please log in to save recipes.', 'info');
      setTimeout(function() { window.location.href = 'login.html'; }, 1200);
    });
    return;
  }

  // Check current favorite state
  try {
    const data = await apiFetch('/api/favorites/' + recipeId);
    setFavoriteState(btn, data.favorited);
  } catch (e) {
    // silently ignore — default to not favorited
  }

  btn.addEventListener('click', async function() {
    const isFav = btn.dataset.favorited === 'true';
    // Optimistic update
    setFavoriteState(btn, !isFav);
    try {
      if (isFav) {
        await apiFetch('/api/favorites/' + recipeId, { method: 'DELETE' });
        showToast('Removed from favourites.', 'info');
      } else {
        await apiFetch('/api/favorites/' + recipeId, { method: 'POST' });
        showToast('Saved to favourites!', 'success');
      }
    } catch (err) {
      // Revert on failure
      setFavoriteState(btn, isFav);
      showToast(err.message, 'error');
    }
  });
}

/**
 * Update the favorite button visual state.
 * @param {HTMLElement} btn
 * @param {boolean} isFav
 */
function setFavoriteState(btn, isFav) {
  btn.dataset.favorited = String(isFav);
  const icon = document.getElementById('fav-icon');
  const text = document.getElementById('fav-text');
  if (icon) icon.textContent = isFav ? '\u2665' : '\u2661';
  if (text) text.textContent = isFav ? 'Saved' : 'Save';
  if (isFav) {
    btn.classList.add('text-red-500', 'border-red-300', 'bg-red-50');
    btn.classList.remove('text-gray-600');
  } else {
    btn.classList.remove('text-red-500', 'border-red-300', 'bg-red-50');
    btn.classList.add('text-gray-600');
  }
}
