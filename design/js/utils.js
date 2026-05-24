/**
 * RecipeHub Frontend Utilities
 * Shared helper functions used across all pages.
 */

/** Format a date into relative time or absolute date string. */
function formatDate(dateInput) {
  const date = new Date(dateInput);
  const diffMs = Date.now() - date;
  const diffMins  = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays  = Math.floor(diffHours / 24);

  if (diffMins  < 1)  return "just now";
  if (diffMins  < 60) return `${diffMins} minute${diffMins  !== 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours  !== 1 ? "s" : ""} ago`;
  if (diffDays  < 7)  return `${diffDays} day${diffDays     !== 1 ? "s" : ""} ago`;

  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

/** Format minutes into a human-readable duration. */
function formatDuration(minutes) {
  if (!minutes || minutes <= 0) return "N/A";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

/**
 * Render filled/empty star HTML for a given rating.
 * @param {number} rating  0–5
 * @returns {string} HTML string
 */
function renderStars(rating) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    '<span class="text-yellow-400" aria-label="' + rating + ' out of 5 stars">' +
    "★".repeat(full) +
    (half ? "½" : "") +
    '<span class="text-gray-300">' + "★".repeat(empty) + "</span>" +
    "</span>"
  );
}

/** Escape HTML to prevent XSS when inserting user-generated content. */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Return a profile image URL, falling back to a generated avatar. */
function getProfileImageUrl(profileImage, fullName) {
  if (profileImage && profileImage.url) return profileImage.url;
  const initials = encodeURIComponent((fullName || "?").trim().slice(0, 2).toUpperCase());
  return `https://ui-avatars.com/api/?name=${initials}&background=f97316&color=fff&size=64`;
}

/** Return a recipe image URL, falling back to a local placeholder. */
function getRecipeImageUrl(image) {
  return (image && image.url) ? image.url : "assets/Images/Food1.jpg";
}

/**
 * Show a brief toast notification at the bottom of the screen.
 * @param {string} message
 * @param {"success"|"error"|"info"} type
 * @param {number} duration  ms
 */
function showToast(message, type, duration) {
  type     = type     || "info";
  duration = duration || 3000;

  const existing = document.getElementById("rh-toast");
  if (existing) existing.remove();

  const colors = { success: "bg-green-600", error: "bg-red-600", info: "bg-gray-800" };
  const toast  = document.createElement("div");
  toast.id        = "rh-toast";
  toast.role      = "alert";
  toast.className = [
    "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
    "px-5 py-3 rounded-lg text-white text-sm shadow-lg",
    "transition-opacity duration-300",
    colors[type] || colors.info,
  ].join(" ");
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(function () {
    toast.style.opacity = "0";
    setTimeout(function () { toast.remove(); }, 300);
  }, duration);
}

/** Returns true if a JWT token exists in localStorage. */
function isLoggedIn() {
  return !!localStorage.getItem("token");
}

/**
 * Decode the JWT payload (client-side only, no signature verification).
 * @returns {object|null}
 */
function getCurrentUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch (_) {
    return null;
  }
}
