/**
 * RecipeHub - Image Handler
 * Centralised image error handling and lazy loading for recipe images.
 */

const FALLBACK_RECIPE_IMG  = 'assets/Images/Food1.jpg';
const FALLBACK_PROFILE_IMG = 'https://ui-avatars.com/api/?background=f97316&color=fff&size=64&name=?';

/**
 * Attach onerror fallback to all recipe images on the page.
 * Call once after dynamic content is rendered.
 */
function attachImageFallbacks() {
  document.querySelectorAll('img[data-recipe-img]').forEach(function(img) {
    img.addEventListener('error', function() {
      if (img.src !== FALLBACK_RECIPE_IMG) {
        img.src = FALLBACK_RECIPE_IMG;
      }
    });
  });

  document.querySelectorAll('img[data-profile-img]').forEach(function(img) {
    img.addEventListener('error', function() {
      const name = img.dataset.name || '?';
      const fallback = 'https://ui-avatars.com/api/?name='
        + encodeURIComponent(name.slice(0, 2).toUpperCase())
        + '&background=f97316&color=fff&size=64';
      if (img.src !== fallback) img.src = fallback;
    });
  });
}

/**
 * Return a safe recipe image URL with fallback.
 * @param {object|null} image  - {url: string}
 * @returns {string}
 */
function safeRecipeImg(image) {
  return (image && image.url && image.url.trim()) ? image.url : FALLBACK_RECIPE_IMG;
}

/**
 * Return a safe profile image URL with generated avatar fallback.
 * @param {object|null} profileImage - {url: string}
 * @param {string} fullName
 * @returns {string}
 */
function safeProfileImg(profileImage, fullName) {
  if (profileImage && profileImage.url && profileImage.url.trim()) {
    return profileImage.url;
  }
  const initials = encodeURIComponent(
    (fullName || '?').trim().slice(0, 2).toUpperCase()
  );
  return 'https://ui-avatars.com/api/?name=' + initials + '&background=f97316&color=fff&size=64';
}

/**
 * Set up IntersectionObserver-based lazy loading for images with data-src.
 */
function initLazyImages() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: load all immediately
    document.querySelectorAll('img[data-src]').forEach(function(img) {
      img.src = img.dataset.src;
    });
    return;
  }

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  document.querySelectorAll('img[data-src]').forEach(function(img) {
    observer.observe(img);
  });
}
