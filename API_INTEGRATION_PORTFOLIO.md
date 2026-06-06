# Portfolio: API Integration (Hard Skill)

**Project:** RecipeHub — Full-Stack Recipe Platform  
**Developer:** Anuj Sapkota  
**Role:** Frontend & Backend Developer  
**Status:** Integrated, Verified, and Documented  

---

## 1. Executive Summary

This portfolio showcases the integration of RESTful APIs between the JavaScript-based single-page frontend (`design/`) and the Node.js/Express backend (`api/`). 

### Core Skill Objectives Met:
- **API Architecture Design**: Constructed end-to-end data pipelines for user authorization, recipe discovery, interactive comments, star ratings, and favoriting.
- **Frontend Integration**: Handled asynchronous API operations, stored session tokens, injected dynamic data into the DOM, and provided loading fallbacks.
- **Backend Service Implementation**: Developed Express routers, middlewares for validation, controllers to process request payloads, and integration with MongoDB Atlas and Cloudinary.
- **Security & Data Sanitization**: Enforced JWT verification, sanitized incoming parameters against NoSQL Injection, and applied rate-limiting.

---

## 2. API Communication Architecture

The following sequence diagram illustrates the communication flow during an authenticated user operation (such as adding a comment to a recipe).

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Browser UI (design/js)
    participant API as Express Router (api/src)
    participant Auth as Auth Middleware (auth.js)
    participant Controller as Comment Controller (commentController.js)
    participant DB as MongoDB Atlas

    User->>Frontend: Clicks "Submit Comment"
    Note over Frontend: Validate content locally (non-empty, <1000 chars)
    Frontend->>API: POST /api/recipes/:id/comments<br/>Headers: { Authorization: "Bearer <token>" }<br/>Body: { content: "Yummy!" }
    Note over API: sanitize.js middleware strips unsafe keys ($)
    Note over API: rateLimiter.js counts comments/min limit
    API->>Auth: Verify JWT Token in Authorization header
    alt Token is invalid or missing
        Auth-->>Frontend: 401 Unauthorized (JSON)
        Frontend-->>User: Show login prompt modal
    else Token is valid (inject req.user)
        Auth->>Controller: Route to createComment()
        Controller->>DB: CommentModel.create({ content, recipe, user })
        DB-->>Controller: Returns saved comment doc
        Controller-->>Frontend: 201 Created (Comment Object JSON)
        Frontend->>Frontend: Prepend comment to DOM & increment count
        Frontend-->>User: Display success toast & clear textarea
    end
```

---

## 3. Endpoints Documentation (API Registry)

The RecipeHub backend exposes endpoints categorized into five key domains. All routes are prefixed with `/api`.

### A. Authentication Services (`/api/auth`)
| HTTP Method | Endpoint | Request Body | Success Status | Error Statuses | Purpose |
|---|---|---|---|---|---|
| `POST` | `/register` | `{ fullName, email, password, confirmPassword }` | `201 Created` | `400 Bad Request` (mismatch)<br>`409 Conflict` (duplicate email) | Registers user & returns JWT |
| `POST` | `/login` | `{ email, password }` | `200 OK` | `400 Bad Request` (missing)<br>`401 Unauthorized` (incorrect) | Logs user in & returns JWT |

### B. Recipe Management (`/api/recipe`)
| HTTP Method | Endpoint | Query / Path Params | Success Status | Auth Required | Purpose |
|---|---|---|---|---|---|
| `GET` | `/` | `?page=1&limit=15` | `200 OK` | No | Fetches a paginated list of recipes |
| `GET` | `/:id` | Path: `id` (ObjectId) | `200 OK` | No | Fetches single recipe details |
| `GET` | `/:id/related` | `?categoryId=<catId>` | `200 OK` | No | Fetches related recipes (same category) |
| `POST` | `/` | Multipart: `{ title, description, image, category... }` | `201 Created` | **Yes** (Admin/User) | Creates a new recipe with image upload |
| `DELETE`| `/:id` | Path: `id` | `200 OK` | **Yes** (Owner/Admin) | Deletes recipe and associated comments |

### C. Comments System (`/api/recipes`)
| HTTP Method | Endpoint | Path / Body | Success Status | Auth Required | Purpose |
|---|---|---|---|---|---|
| `GET` | `/:recipeId/comments` | Path: `recipeId` | `200 OK` | No | Fetches paginated comments |
| `POST` | `/:recipeId/comments` | Body: `{ content }` | `201 Created` | **Yes** | Adds user comment to a recipe |
| `DELETE`| `/:commentId` | Path: `commentId` | `200 OK` | **Yes** (Owner) | Deletes a comment |

---

## 4. Code Snippets & Implementation Details

### A. Frontend API Client: Centralized Axios-like Fetch Wrapper
The frontend uses a reusable fetch client [api.js](file:///c:/Users/sambb/Downloads/RecipeHub/RecipeHub/design/js/api.js) that automatically appends the Bearer token and handles response formats.

```javascript
// design/js/api.js
const API_BASE_URL = 'http://localhost:5000';

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  // Set default headers
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  // Automatically attach Bearer token if it exists in local storage
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  // Convert body to string if it's an object and not FormData
  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  // Parse response JSON safely
  let data;
  try {
    data = await response.json();
  } catch (e) {
    data = null;
  }

  if (!response.ok) {
    const errorMsg = data?.message || `HTTP error! Status: ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
```

### B. Frontend Controller Integration: Submitting Comments
This code snippet from [comments.js](file:///c:/Users/sambb/Downloads/RecipeHub/RecipeHub/design/js/comments.js) shows how the UI binds the submission form, blocks double submits via guards, calls the API fetch client, and handles success/error:

```javascript
// design/js/comments.js snippet
async function handleCommentSubmit(event) {
  event.preventDefault();
  
  const textarea = document.getElementById('comment-text');
  const content = textarea.value.trim();
  
  if (!content) {
    showToast('Comment text cannot be empty', 'error');
    return;
  }
  
  // SubmitGuard blocks multiple rapid clicks and manages loading state
  if (SubmitGuard.isSubmitting('comment-form')) return;
  SubmitGuard.start('comment-form', 'Submitting...', 'submit-comment-btn');

  try {
    const recipeId = new URLSearchParams(window.location.search).get('id');
    const comment = await apiFetch(`/api/recipes/${recipeId}/comments`, {
      method: 'POST',
      body: { content }
    });
    
    // Clear textarea and re-enable button
    textarea.value = '';
    SubmitGuard.stop('comment-form', 'Submit Comment', 'submit-comment-btn');
    
    showToast('Comment posted successfully!', 'success');
    
    // Render the new comment immediately in the DOM (Optimistic/Immediate UI update)
    renderNewComment(comment);
    incrementCommentCount();
    
  } catch (error) {
    SubmitGuard.stop('comment-form', 'Submit Comment', 'submit-comment-btn');
    showToast(error.message, 'error');
  }
}
```

### C. Backend Route Layer & Guard Middlewares
In `api/src/routers/commentRoute.js`, routes are declared with authentication guards (`auth`) and rate limiters (`commentLimiter`) to safeguard API integrity:

```javascript
// api/src/routers/commentRoute.js
import express from "express";
import commentController from "../controllers/commentController.js";
import auth from "../middlewares/auth.js";
import { commentLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

// Public read comments
router.get("/:recipeId/comments", commentController.getCommentsByRecipeId);
router.get("/:recipeId/comments/count", commentController.getCommentCount);

// Protected write comments (requires JWT verification + rate limiting)
router.post("/:recipeId/comments", auth, commentLimiter, commentController.createComment);
router.put("/:commentId", auth, commentLimiter, commentController.updateComment);
router.delete("/:commentId", auth, commentController.deleteComment);

export default router;
```

---

## 5. Security & Data Validation Safeguards

### A. Redundant Token Flow (JWT + Cookies + Headers)
For maximum flexibility, the API supports hybrid authentication:
1. **Frontend Request Header**: JWT read from `localStorage` is sent in the `Authorization: Bearer <token>` header.
2. **HttpOnly Cookie**: The backend register/login controllers set an HTTP-Only cookie `authToken` to protect against Cross-Site Scripting (XSS) token theft. The [auth.js](file:///c:/Users/sambb/Downloads/RecipeHub/RecipeHub/api/src/middlewares/auth.js) middleware checks both channels.

```javascript
// api/src/middlewares/auth.js
import jwt from "jsonwebtoken";
import config from "../config/config.js";

const auth = (req, res, next) => {
  // Check Authorization Header first, fallback to Cookie
  let token = req.cookies?.authToken;
  const authHeader = req.headers["authorization"];

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded; // Inject payload into req object
    next();
  } catch (ex) {
    res.status(401).json({ message: "Invalid or expired token." });
  }
};
export default auth;
```

### B. NoSQL Injection Prevention Middleware
To prevent database injection attacks (e.g. querying with `{ $gt: "" }`), the API runs a sanitization middleware on all inputs, recursively stripping out properties starting with `$` or using forbidden operators.

```javascript
// api/src/middlewares/sanitize.js snippet
const clean = (obj) => {
  if (obj && typeof obj === 'object') {
    Object.keys(obj).forEach(key => {
      if (key.startsWith('$')) {
        delete obj[key]; // Strip out operators
      } else {
        clean(obj[key]); // Recurse
      }
    });
  }
};
```

---

## 6. Verification and Validation Evidence
The entire API suite has been verified using a programmatically triggered mock-client integration test script ([test_endpoints.js](file:///c:/Users/sambb/Downloads/RecipeHub/RecipeHub/api/src/test_endpoints.js)). 

For the complete testing logs, validation scenarios, and QA summary, please refer to the accompanying [TESTING_QA_PORTFOLIO.md](file:///c:/Users/sambb/Downloads/RecipeHub/RecipeHub/TESTING_QA_PORTFOLIO.md).
