# RecipeHub — Full Project Bug Fix Summary

**Fixed by:** sambapokharel  
**Date:** May 2026  
**Total bugs fixed:** 23 across backend and frontend

---

## CRITICAL FIXES

### 1. Auth Token Key Mismatch — `authController.js`
- **Bug:** Backend returned `authToken` but frontend stored/read `token`
- **Fix:** Renamed response key to `token` in both login and register

### 2. Login Form Not Wired — `login.html`
- **Bug:** `action="#"` — form never submitted to API
- **Fix:** Added full JS handler with fetch, error display, loading state, redirect support

### 3. Signup Form Not Wired — `signup.html`
- **Bug:** `action="#"`, broken link to `loginforlaptop.html`, no password validation
- **Fix:** Added API handler, fixed link to `login.html`, added frontend validation

### 4. Favourite Service Field Mismatch — `favoriteService.js`
- **Bug:** Queried `{ userId, recipeId }` but Mongoose schema uses `{ user, recipe }`
- **Fix:** Corrected all field names to match schema

### 5. User Route Conflict — `userRoute.js`
- **Bug:** `GET /me` defined after `GET /:id` — Express treated "me" as an ID
- **Fix:** Moved `/me` routes before `/:id`

---

## BACKEND FIXES

### 6. Category Controller — `categoryController.js`
- `res.status(500).json(error.message)` → `res.status(500).json({ message })`
- `getAllCategories` returned 500 when empty → now returns `[]`

### 7. Category Routes — `categoryRoute.js`
- PUT and DELETE were unprotected — anyone could modify categories
- Added `auth` + `roleBasedAccess(ADMIN)` guards

### 8. Favorite Controller — `favoriteController.js`
- Used `req.user?.id || req.user?._id` inconsistently
- Fixed to always use `req.user._id`
- Added proper 409 for duplicate, 404 for not found

### 9. Auth Middleware — `auth.js`
- Manual cookie string split broke if token value contained `=`
- Fixed to use `req.cookies.authToken` from cookie-parser
- Changed plain text error responses to JSON

### 10. JWT Utility — `jwt.js`
- `console.log` leaked token payload and errors to server logs
- Removed the log statement

### 11. Auth Service — `authService.js`
- Used `throw {}` plain objects — not caught properly by error handlers
- Fixed to use `throw new Error()` with `err.statusCode`
- Added bcrypt salt rounds (10)
- Fixed duplicate email status from 500 to 409

### 12. User Service — `userService.js`
- Checked authorization before checking if user exists (would crash on null)
- Fixed order: existence check first, then authorization
- Fixed role check from `"ADMIN"` to `"admin"` to match schema enum
- Removed `console.log`

### 13. Recipe Service — `recipeService.js`
- `getByName` used `^` anchor — only matched titles starting with query
- Fixed to partial match with regex special char escaping
- `getMe` missing `createdBy` populate
- Fixed to include `createdBy` in populate

### 14. Comment Service — `commentService.js`
- `getCurrentUserComments` missing `user` populate
- Fixed to populate `user` with `fullName` and `profileImage`

### 15. CORS — `app.js`
- Only allowed single origin from `.env`
- Fixed to allow `localhost:3000`, `127.0.0.1:3000`, `localhost:5500` for development

---

## FRONTEND FIXES

### 16. All Recipes — `all-recipes.html`
- Recipe card link used `?recipeId=` → fixed to `?id=`
- Search was client-side only → replaced with backend API search
- Filter buttons used hardcoded `category` field → replaced with real API calls
- Added auth-aware navbar (login/logout/profile)
- Added URL `?search=` param reading on page load

### 17. Favourites — `favourites.html`
- All 7 cards were hardcoded static HTML
- Replaced with real `GET /api/favorites` API call
- Added remove favourite button, empty state, login prompt
- Fixed broken footer image path `assets/images/` → `assets/Images/`

### 18. Add Recipe — `add-recipe.html`
- Form had `action="#"` — never submitted
- Added full API handler with `FormData` for image upload
- Added dynamic ingredient/step rows
- Added category dropdown from API
- Added auth guard (redirects to login if not logged in)
- Fixed page title from "Document" to "Add Recipe - RecipeHub"
- Fixed image paths

### 19. Profile Page — `profilepage.html`
- All data was hardcoded (fake images, fake names)
- Added real API calls for user profile, recipe count, favourite count
- Added logout button
- Fixed broken image paths

### 20. Homepage — `index.html`
- 6 hardcoded recipe cards with fake data
- Replaced with real `GET /api/recipe/top` API call
- Added auth-aware navbar

### 21. Image Paths — Multiple files
- `assets/images/` (lowercase) → `assets/Images/` (correct case)
- Affected: `add-recipe.html`, `favourites.html`, `profilepage.html`

---

## SUMMARY TABLE

| # | File | Bug | Fix |
|---|---|---|---|
| 1 | authController.js | `authToken` key mismatch | Renamed to `token` |
| 2 | login.html | No form handler | Added fetch + error handling |
| 3 | signup.html | No handler, broken link | Added handler, fixed link |
| 4 | favoriteService.js | Wrong field names | Fixed to `user`/`recipe` |
| 5 | userRoute.js | `/me` after `/:id` | Moved `/me` first |
| 6 | categoryController.js | Wrong error format | Fixed to `{ message }` |
| 7 | categoryRoute.js | Unprotected PUT/DELETE | Added auth + admin guard |
| 8 | favoriteController.js | Inconsistent userId | Fixed to `req.user._id` |
| 9 | auth.js | Cookie parse bug | Used `req.cookies.authToken` |
| 10 | jwt.js | Token leak in logs | Removed console.log |
| 11 | authService.js | Plain object throws | Used `new Error()` |
| 12 | userService.js | Auth before existence check | Fixed order + role check |
| 13 | recipeService.js | Anchored regex, missing populate | Fixed regex + populate |
| 14 | commentService.js | Missing user populate | Added user populate |
| 15 | app.js | Single CORS origin | Allow multiple dev origins |
| 16 | all-recipes.html | Wrong link param, client search | Fixed `?id=`, backend search |
| 17 | favourites.html | Hardcoded cards | Real API + remove button |
| 18 | add-recipe.html | No form handler | Full API + FormData upload |
| 19 | profilepage.html | Hardcoded data | Real API calls |
| 20 | index.html | Hardcoded cards | Real top recipes API |
| 21 | Multiple | Wrong image paths | Fixed case sensitivity |
