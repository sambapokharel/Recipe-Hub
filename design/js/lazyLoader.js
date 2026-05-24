/**
 * RecipeHub - Lazy Loader
 * Uses IntersectionObserver to defer loading of heavy sections
 * (related recipes, comments) until they scroll into view.
 */

/**
 * Observe a container element and call loader() once when it enters the viewport.
 * @param {string}   elementId  - ID of the element to observe
 * @param {Function} loader     - async function to call when visible
 * @param {object}   [options]  - IntersectionObserver options
 */
function lazyLoad(elementId, loader, options) {
  const el = document.getElementById(elementId);
  if (!el) return;

  // If IntersectionObserver not supported, load immediately
  if (!('IntersectionObserver' in window)) {
    loader();
    return;
  }

  const observer = new IntersectionObserver(function(entries, obs) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        obs.unobserve(entry.target);
        loader();
      }
    });
  }, Object.assign({ rootMargin: '300px', threshold: 0 }, options || {}));

  observer.observe(el);
}

/**
 * Lazy-load the related recipes section.
 * @param {string} recipeId
 * @param {string} categoryId
 */
function lazyLoadRelatedRecipes(recipeId, categoryId) {
  lazyLoad('related-recipes-grid', function() {
    if (typeof loadRelatedRecipes === 'function') {
      loadRelatedRecipes(recipeId, categoryId);
    }
  });
}

/**
 * Lazy-load the comments section.
 * @param {string} recipeId
 */
function lazyLoadComments(recipeId) {
  lazyLoad('comments-section', function() {
    if (typeof initComments === 'function') {
      initComments(recipeId);
    }
  });
}

/**
 * Lazy-load any img elements with a data-src attribute.
 * Replaces data-src with src when the image enters the viewport.
 */
function lazyLoadImages() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('img[data-src]').forEach(function(img) {
      img.src = img.dataset.src;
    });
    return;
  }

  const imgObserver = new IntersectionObserver(function(entries, obs) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        obs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  document.querySelectorAll('img[data-src]').forEach(function(img) {
    imgObserver.observe(img);
  });
}
