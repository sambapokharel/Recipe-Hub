/**
 * RecipeHub - Related Recipes Section
 * Fetches and renders recipes from the same category.
 */

/**
 * Load and render related recipes.
 * @param {string} recipeId   - current recipe ID (excluded from results)
 * @param {string} categoryId - category to fetch from
 */
async function loadRelatedRecipes(recipeId, categoryId) {
  const grid  = document.getElementById('related-recipes-grid');
  const empty = document.getElementById('related-empty');
  if (!grid) return;

  // Show skeleton placeholders while loading
  grid.innerHTML = [1,2,3,4].map(function() {
    return '<div class="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">'
      + '<div class="skeleton h-28 w-full"></div>'
      + '<div class="p-3 space-y-2">'
      + '<div class="skeleton h-4 w-3/4 rounded"></div>'
      + '<div class="skeleton h-3 w-1/3 rounded"></div>'
      + '</div></div>';
  }).join('');

  try {
    const related = await apiFetch(
      '/api/recipe/' + recipeId + '/related?categoryId=' + categoryId + '&limit=4'
    );

    if (!related || related.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.classList.remove('hidden');
      return;
    }

    grid.innerHTML = related.map(function(r) {
      const totalTime = (r.preparationTime || 0) + (r.cookingTime || 0);
      return '<a href="recipe-detail.html?id=' + r._id + '"'
        + ' class="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">'
        + '<img src="' + getRecipeImg(r.image) + '" alt="' + escapeHtml(r.title) + '"'
        + ' class="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"'
        + ' onerror="this.src=\'assets/Images/Food1.jpg\'" />'
        + '<div class="p-3">'
        + '<p class="text-sm font-semibold text-gray-800 leading-tight line-clamp-2">' + escapeHtml(r.title) + '</p>'
        + '<div class="flex items-center justify-between mt-1">'
        + '<span class="text-xs text-gray-400">&#11088; ' + (r.averageRating || 0) + '</span>'
        + (totalTime > 0 ? '<span class="text-xs text-gray-400">&#9201; ' + formatDuration(totalTime) + '</span>' : '')
        + '</div>'
        + '</div></a>';
    }).join('');
  } catch (e) {
    grid.innerHTML = '';
    if (empty) empty.classList.remove('hidden');
  }
}
