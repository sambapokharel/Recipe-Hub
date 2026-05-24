/**
 * RecipeHub - Auth Service (Frontend)
 * Centralised login, register, logout and session helpers.
 * Moves all auth API calls out of inline HTML scripts.
 */

const AUTH_TOKEN_KEY = 'token';

/** Store JWT token in localStorage. */
function saveToken(token) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

/** Remove JWT token (logout). */
function clearToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
}

/** Get stored JWT token. */
function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

/** Returns true if a token exists. */
function isAuthenticated() {
  return !!getAuthToken();
}

/**
 * Decode JWT payload without verification (client-side only).
 * @returns {object|null}
 */
function getLoggedInUser() {
  const token = getAuthToken();
  if (!token) return null;
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
}

/**
 * Login via API and store token.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<object>} user data
 */
async function login(email, password) {
  const res = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Login failed');
  }
  const data = await res.json();
  if (data.token) saveToken(data.token);
  return data;
}

/**
 * Register via API.
 * @param {object} userData  { fullName, email, password }
 * @returns {Promise<object>}
 */
async function register(userData) {
  const res = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Registration failed');
  }
  const data = await res.json();
  if (data.token) saveToken(data.token);
  return data;
}

/**
 * Logout: clear token and redirect to login page.
 * @param {string} [redirectTo]
 */
function logout(redirectTo) {
  clearToken();
  window.location.href = redirectTo || 'login.html';
}

/**
 * Redirect to login if not authenticated.
 * @param {string} [redirectTo]  page to return to after login
 */
function requireAuth(redirectTo) {
  if (!isAuthenticated()) {
    const returnUrl = redirectTo || window.location.href;
    window.location.href = 'login.html?redirect=' + encodeURIComponent(returnUrl);
  }
}
