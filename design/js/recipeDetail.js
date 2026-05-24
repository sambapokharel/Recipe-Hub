/**
 * RecipeHub - Recipe Detail Page Module
 * Extracted rendering functions for ingredients, nutrition, instructions.
 */

/**
 * Render the ingredients list into #ingredients-list
 * @param {string[]} ingredients
 */
function renderIngredients(ingredients) {
  const el = document.getElementById('ingredients-list');
  if (!el) return;
  if (!ingredients || ingredients.length === 0) {
    el.innerHTML = '<li class="text-gray-400 italic text-sm">No ingredients listed.</li>';
    return;
  }
  el.innerHTML = ingredients.map(function(item) {
    return '<li class="flex items-start gap-2 text-sm">'
      + '<span class="text-orange-400 mt-0.5 flex-shrink-0">&#8226;</span>'
      + '<span>' + escapeHtml(item) + '</span>'
      + '</li>';
  }).join('');
}

/**
 * Render the nutrition list into #nutrients-list
 * @param {string[]} nutrients
 */
function renderNutrients(nutrients) {
  const el = document.getElementById('nutrients-list');
  if (!el) return;
  if (!nutrients || nutrients.length === 0) {
    el.innerHTML = '<li class="text-gray-400 italic text-sm">No nutrition info available.</li>';
    return;
  }
  el.innerHTML = nutrients.map(function(item) {
    return '<li class="flex items-start gap-2 text-sm">'
      + '<span class="text-green-500 mt-0.5 flex-shrink-0">&#10003;</span>'
      + '<span>' + escapeHtml(item) + '</span>'
      + '</li>';
  }).join('');
}

/**
 * Render step-by-step instructions into #instructions-list
 * @param {string[]} instructions
 */
function renderInstructions(instructions) {
  const el = document.getElementById('instructions-list');
  if (!el) return;
  if (!instructions || instructions.length === 0) {
    el.innerHTML = '<li class="text-gray-400 italic text-sm">No instructions provided.</li>';
    return;
  }
  el.innerHTML = instructions.map(function(step, i) {
    return '<li class="flex gap-4">'
      + '<span class="flex-shrink-0 w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">'
      + (i + 1)
      + '</span>'
      + '<p class="text-gray-700 leading-relaxed pt-1 text-sm">' + escapeHtml(step) + '</p>'
      + '</li>';
  }).join('');
}

/**
 * Render recipe tags into #recipe-tags
 * @param {string[]} tags
 */
function renderTags(tags) {
  const el = document.getElementById('recipe-tags');
  if (!el) return;
  if (!tags || tags.length === 0) return;
  el.innerHTML = tags.map(function(tag) {
    return '<a href="all-recipes.html?tag=' + encodeURIComponent(tag) + '"'
      + ' class="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full hover:bg-orange-100 hover:text-orange-600 transition-colors">'
      + '#' + escapeHtml(tag)
      + '</a>';
  }).join('');
}
