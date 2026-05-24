# Recipe Detail Feature — Documentation

## Overview

The Individual Recipe Detail page (`design/recipe-detail.html`) is the core content page of RecipeHub. It displays full recipe information, handles user interactions (rating, favouriting, commenting), and loads related recipes.

---

## URL

```
recipe-detail.html?id=<recipeId>
```

The `id` query parameter must be a valid MongoDB ObjectId.

---

## Page Sections

| Section | Description |
|---|---|
| Navbar | Sticky nav with search, auth state (login/logout/profile) |
| Skeleton Loader | Shown while recipe data is fetching |
| Error State | Shown on 404, 401, 403, or network errors |
| Recipe Header | Title, category, tags, author, date, comment count, rating |
| Recipe Image | Cloudinary-hosted image with fallback |
| Meta Cards | Prep time, cook time, servings, average rating |
| Ingredients | Bulleted list from `recipe.ingredients[]` |
| Nutrition | Bulleted list from `recipe.nutrients[]` (AI-generated) |
| Instructions | Numbered steps from `recipe.instructions[]` |
| Rating Section | Interactive 5-star input, pre-filled with user's existing rating |
| Related Recipes | Up to 4 recipes from the same category, lazy-loaded |
| Comments | Paginated list (10/page), post/edit/delete, char counter |

---

## API Endpoints Used

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/recipe/:id` | No | Fetch recipe details + commentCount |
| GET | `/api/recipe/:id/related?categoryId=` | No | Related recipes |
| GET | `/api/recipe/:id/my-rating` | Yes | User's existing rating |
| POST | `/api/recipe/:id/rate` | Yes | Submit/update rating |
| GET | `/api/favorites/:recipeId` | Yes | Check if favourited |
| POST | `/api/favorites/:recipeId` | Yes | Add to favourites |
| DELETE | `/api/favorites/:recipeId` | Yes | Remove from favourites |
| GET | `/api/recipes/:recipeId/comments?page=&limit=` | No | Load comments |
| POST | `/api/recipes/:recipeId/comments` | Yes | Post comment |
| PUT | `/api/recipes/:commentId` | Yes | Edit own comment |
| DELETE | `/api/recipes/:commentId` | Yes | Delete own comment |

---

## Frontend JS Modules

| File | Purpose |
|---|---|
| `js/api.js` | Centralised API client with fetch wrapper |
| `js/utils.js` | Shared helpers: formatDate, renderStars, showToast, escapeHtml |
| `js/auth.js` | Login, register, logout, requireAuth |
| `js/recipeDetail.js` | Render ingredients, nutrients, instructions, tags |
| `js/recipeMetadata.js` | Render meta cards, author, header meta |
| `js/favorite.js` | Favourite button with optimistic UI |
| `js/rating.js` | Interactive star rating component |
| `js/relatedRecipes.js` | Related recipes with skeleton loader |
| `js/comments.js` | Full comment CRUD with pagination |
| `js/imageHandler.js` | Image fallbacks and lazy loading |
| `js/lazyLoader.js` | IntersectionObserver-based section lazy loading |
| `js/errorHandler.js` | Contextual error messages and field validation |
| `js/submitGuard.js` | Prevent duplicate submissions, debounce, validation |

---

## Backend Changes

| File | Change |
|---|---|
| `models/Recipe.js` | Added `cookingTime`, `tags`, `totalTime` virtual, text index |
| `models/Comment.js` | Added `updatedAt`, `maxlength`, compound index |
| `services/recipeService.js` | `getRelatedRecipes`, `getUserRating`, `commentCount` in getById, `.lean()` optimisation |
| `services/commentService.js` | `getCommentCount`, structured pagination, `updatedAt` on edit |
| `services/favoriteService.js` | Fixed field names (`user`/`recipe`), recipe existence check |
| `controllers/recipeController.js` | Proper HTTP status codes, new handlers |
| `controllers/commentController.js` | `getCommentCount`, input validation, status codes |
| `routers/recipeRoute.js` | `/:id/related`, `/:id/my-rating` routes |
| `routers/commentRoute.js` | `/:recipeId/comments/count` route |
| `middlewares/sanitize.js` | NoSQL injection protection |
| `middlewares/rateLimiter.js` | Rate limiting for auth, comments, API |

---

## Security

- All write endpoints require JWT authentication
- Input sanitized via `sanitize.js` middleware (strips `$` operator keys)
- Rate limiting: 20 req/15min on auth, 10 req/min on comments, 120 req/min global
- Comment content validated: non-empty, max 1000 chars
- Rating validated: integer 1–5
- HTML escaped before DOM insertion to prevent XSS

---

## Performance

- `.lean()` on all list queries (plain JS objects, no Mongoose overhead)
- `Promise.all` for parallel DB queries in `getById`
- Related recipes and comments lazy-loaded via `IntersectionObserver`
- Image lazy loading via `data-src` + `IntersectionObserver`
- Compound index on `Comment(recipe, createdAt)` for fast pagination
