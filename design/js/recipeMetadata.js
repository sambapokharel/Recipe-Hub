/**
 * RecipeHub - Recipe Metadata Display
 * Handles prep time, cook time, servings, and author info rendering.
 */

/**
 * Render the four meta cards (prep time, cook time, servings, rating)
 * @param {object} recipe
 */
function renderMetaCards(recipe) {
  const prepEl   = document.getElementById('recipe-prep-time');
  const cookEl   = document.getElementById('recipe-cook-time');
  const servEl   = document.getElementById('recipe-servings');
  const ratingEl = document.getElementById('recipe-avg-rating');

  if (prepEl)   prepEl.textContent   = formatDuration(recipe.preparationTime);
  if (cookEl)   cookEl.textContent   = formatDuration(recipe.cookingTime);
  if (servEl)   servEl.textContent   = recipe.servings ? recipe.servings + ' servings' : 'N/A';
  if (ratingEl) ratingEl.textContent = recipe.averageRating
    ? recipe.averageRating + ' / 5'
    : 'No ratings yet';
}

/**
 * Render author info (avatar, name, link)
 * @param {object} createdBy  - populated user object {fullName, profileImage}
 */
function renderAuthor(createdBy) {
  if (!createdBy) return;
  const img  = document.getElementById('recipe-author-img');
  const name = document.getElementById('recipe-author-name');
  const link = document.getElementById('recipe-author-link');

  if (img) {
    img.src = getProfileImg(createdBy.profileImage, createdBy.fullName);
    img.alt = createdBy.fullName || 'Author';
  }
  if (name) name.textContent = createdBy.fullName || 'Unknown';
  if (link) link.href = 'all-recipes.html?author=' + encodeURIComponent(createdBy.fullName || '');
}

/**
 * Render the recipe date and comment count in the header meta row
 * @param {object} recipe
 */
function renderHeaderMeta(recipe) {
  const dateEl    = document.getElementById('recipe-date');
  const countEl   = document.getElementById('recipe-comment-count');
  const ratingEl  = document.getElementById('recipe-rating-display');

  if (dateEl)   dateEl.innerHTML   = '&#128197; ' + formatDate(recipe.createdAt);
  if (countEl)  countEl.innerHTML  = '&#128172; ' + (recipe.commentCount || 0) + ' comments';
  if (ratingEl) ratingEl.innerHTML = '&#11088; '
    + (recipe.averageRating || 0)
    + ' (' + (recipe.ratings ? recipe.ratings.length : 0) + ' ratings)';
}
