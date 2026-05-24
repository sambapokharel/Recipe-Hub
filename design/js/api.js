/**
 * RecipeHub API Client
 * Centralised fetch wrapper — single source of truth for all API calls.
 */

const API_BASE_URL = "http://localhost:5000";

/** Returns the stored JWT token from localStorage. */
function getToken() {
  return localStorage.getItem("token");
}

/**
 * Core fetch wrapper with structured error handling.
 * @param {string} endpoint
 * @param {RequestInit} options
 * @returns {Promise<any>}
 */
async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  // Let browser set Content-Type boundary for FormData
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch (_) { /* non-JSON body */ }
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

// ── Recipe API ────────────────────────────────────────────────────────────────
const recipeApi = {
  getById:     (id)                    => request(`/api/recipe/${id}`),
  getAll:      (page = 1, limit = 15)  => request(`/api/recipe?page=${page}&limit=${limit}`),
  getTop:      ()                      => request("/api/recipe/top"),
  getRelated:  (id, categoryId, limit = 4) =>
    request(`/api/recipe/${id}/related?categoryId=${categoryId}&limit=${limit}`),
  getByName:   (name, page = 1, limit = 15) =>
    request(`/api/recipe/name/${encodeURIComponent(name)}?page=${page}&limit=${limit}`),
  getByUser:   (name, page = 1, limit = 15) =>
    request(`/api/recipe/user/${encodeURIComponent(name)}?page=${page}&limit=${limit}`),
  getMyRecipes:(page = 1, limit = 15)  => request(`/api/recipe/me?page=${page}&limit=${limit}`),
  rate:        (id, rating)            => request(`/api/recipe/${id}/rate`, { method: "POST", body: JSON.stringify({ rating }) }),
  getMyRating: (id)                    => request(`/api/recipe/${id}/my-rating`),
  create:      (formData)              => request("/api/recipe", { method: "POST", body: formData }),
  update:      (id, formData)          => request(`/api/recipe/${id}`, { method: "PUT", body: formData }),
  delete:      (id)                    => request(`/api/recipe/${id}`, { method: "DELETE" }),
};

// ── Comment API ───────────────────────────────────────────────────────────────
const commentApi = {
  getByRecipe:    (recipeId, page = 1, limit = 10) =>
    request(`/api/recipes/${recipeId}/comments?page=${page}&limit=${limit}`),
  getCount:       (recipeId) => request(`/api/recipes/${recipeId}/comments/count`),
  create:         (recipeId, content) =>
    request(`/api/recipes/${recipeId}/comments`, { method: "POST", body: JSON.stringify({ content }) }),
  update:         (commentId, content) =>
    request(`/api/recipes/${commentId}`, { method: "PUT", body: JSON.stringify({ content }) }),
  delete:         (commentId) => request(`/api/recipes/${commentId}`, { method: "DELETE" }),
  getMyComments:  (page = 1, limit = 15) =>
    request(`/api/recipes/comments/me?page=${page}&limit=${limit}`),
};

// ── Favorite API ──────────────────────────────────────────────────────────────
const favoriteApi = {
  add:    (recipeId) => request(`/api/favorites/${recipeId}`, { method: "POST" }),
  remove: (recipeId) => request(`/api/favorites/${recipeId}`, { method: "DELETE" }),
  getAll: ()         => request("/api/favorites"),
  check:  (recipeId) => request(`/api/favorites/${recipeId}`),
};

// ── Auth API ──────────────────────────────────────────────────────────────────
const authApi = {
  login:    (email, password) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (data) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
};

// ── User API ──────────────────────────────────────────────────────────────────
const userApi = {
  getMe:    ()         => request("/api/user/me"),
  updateMe: (formData) => request("/api/user/me", { method: "PUT", body: formData }),
};

// ── Category API ──────────────────────────────────────────────────────────────
const categoryApi = {
  getAll:  () => request("/api/category"),
  getById: (id) => request(`/api/category/${id}`),
};
