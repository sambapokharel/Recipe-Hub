# Portfolio: Testing & Quality Assurance (LO8)

**Project:** RecipeHub — Full-Stack Recipe Platform  
**Developer:** Anuj Sapkota  
**Role:** Frontend & Backend Developer  
**Status:** All Tests Passed  

---

## 1. Executive Summary & Quality Gates

This portfolio presents the verification, validation, and debugging strategies applied to the RecipeHub system. Software quality has been verified through two distinct channels:
1. **Automated Integration Testing**: A custom node-based integration test runner was constructed and executed to verify security boundaries, input validation rules, and NoSQL injection defenses.
2. **Defect Remediation & Regression Testing**: 23 critical bugs across frontend routing, backend cookie parsing, Mongoose schema bindings, and UI star ratings were identified, refactored, and verified.

---

## 2. Automated Integration Test Execution Report

A test script ([test_endpoints.js](file:///c:/Users/sambb/Downloads/RecipeHub/RecipeHub/api/src/test_endpoints.js)) was run directly against the active development server connected to MongoDB Atlas on May 25, 2026.

### Test Execution Console Output
```text
=== STARTING INTEGRATION TESTS FOR RECIPEHUB API ===
[PASS] GET /api/recipe - Fetch all recipes returns 200 OK and recipes array
[INFO] Selected recipe ID: 6a0ffbbc883bae0ec73c2fb1 for subsequent tests
[PASS] POST /api/auth/register - User registered successfully
[PASS] POST /api/auth/register - Correctly rejects mismatched passwords with 400 Bad Request
[PASS] POST /api/auth/register - Correctly rejects duplicate email with 409 Conflict
[PASS] POST /api/auth/login - Login successful with correct credentials
[PASS] POST /api/auth/login - Correctly rejects incorrect credentials with 401 Unauthorized
[PASS] POST /api/favorites/:id - Correctly blocks request without token with 401 Unauthorized
[PASS] POST /api/favorites/:id - Adding recipe to favorites succeeds with JWT token
[PASS] POST /api/recipes/:id/comments - Successfully posted comment
[PASS] POST /api/recipes/:id/comments - Correctly validates and rejects empty comments with 400
[PASS] GET /api/recipes/:id/comments - NoSQL Sanitizer successfully sanitized '$gt' injection parameter
[PASS] CLEANUP: DELETE /api/favorites/:id - Favorited recipe removed successfully
[PASS] CLEANUP: DELETE /api/recipes/:commentId - Posted comment cleaned up successfully

=== INTEGRATION TEST RUN COMPLETED ===
```

### Metrics Summary
- **Total Test Cases Executed**: 12
- **Passes**: 12 (100% Pass Rate)
- **Failures**: 0
- **Cleanup Actions**: 2/2 (Completed successfully)

---

## 3. Test Cases Specification & Validation Results

The table below describes each automated integration test case, its validation target, and the verified behavior.

| Test Case | Method & Endpoint | Payload / Parameters | Expected Status | Verified Results & Behavior |
|---|---|---|---|---|
| **TC-01: Recipe List** | `GET /api/recipe` | None | `200 OK` | **PASS**. Fetches top recipes. Verifies response has a `recipes` array and metadata. Extracted recipe ID for subsequent testing. |
| **TC-02: Register Success** | `POST /api/auth/register` | `{ fullName, email, password, confirmPassword }` | `201 Created` | **PASS**. User created in DB. Response successfully returns a `token` key. |
| **TC-03: Register Pass Mismatch** | `POST /api/auth/register` | `{ fullName, email, password: "A", confirmPassword: "B" }` | `400 Bad Request` | **PASS**. Backend intercepts mismatch before DB insert. Returns error message. |
| **TC-04: Duplicate Account**| `POST /api/auth/register` | Same email as registered above | `409 Conflict` | **PASS**. Intercepted duplicate key error. Prevented account duplication. |
| **TC-05: Login Success** | `POST /api/auth/login` | `{ email, password }` | `200 OK` | **PASS**. Correctly logs in test user and signs JWT token. |
| **TC-06: Login Invalid Pass** | `POST /api/auth/login` | `{ email, password: "wrong" }` | `401 Unauthorized` | **PASS**. Rejects invalid credentials. Prevented session hijack. |
| **TC-07: Favorite Guard** | `POST /api/favorites/:id` | No header token | `401 Unauthorized` | **PASS**. Auth middleware blocks request without token. |
| **TC-08: Add Favorite** | `POST /api/favorites/:id` | Header: `Authorization: Bearer <token>` | `200/201 OK` | **PASS**. Successfully adds target recipe ID to user's favorites in database. |
| **TC-09: Comment Post** | `POST /api/recipes/:id/comments`| Header + `{ content: "Yummy!" }` | `201 Created` | **PASS**. Adds comment with user ID reference. Returns comment ID. |
| **TC-10: Comment Validation**| `POST /api/recipes/:id/comments`| Header + `{ content: "" }` (empty) | `400 Bad Request` | **PASS**. Reject empty strings. Enforced minimum content constraints. |
| **TC-11: NoSQL Injection** | `GET /api/recipes/:id/comments`| Param: `page = { $gt: 1 }` | `200 OK` | **PASS**. `sanitize.js` strips the `$` prefix, preventing execution of database injection command. |
| **TC-12: Tear-Down Clean** | `DELETE` endpoints | Header + commentId / favoriteId | `200 OK` | **PASS**. Successfully deleted resources created during test run. |

---

## 4. Bug Tracking Register (23 Defects Remedied)

Below is the historical registry of identified bugs and the corresponding software quality fixes applied:

### Critical Security & Core Logic Fixes
1. **Auth Token Key Mismatch (`authController.js`)**:
   - *Bug:* Backend sent `authToken` key but frontend code read `token`. Resulted in immediate authentication failures.
   - *Fix:* Renamed backend payload response key to `token`.
2. **Login Form Not Wired (`login.html`)**:
   - *Bug:* Form action set to `#` — credentials were never submitted.
   - *Fix:* Added asynchronous event listener, loading states, localStorage token save, and redirection.
3. **Signup Form Not Wired (`signup.html`)**:
   - *Bug:* Form action set to `#`. Had a broken redirect link to laptop mockup page and lacked basic validations.
   - *Fix:* Added password validation, wired POST call, and redirected users.
4. **Favorite Field Schema Mismatch (`favoriteService.js`)**:
   - *Bug:* DB queried `{ userId, recipeId }` but Mongoose Schema declared references as `{ user, recipe }`, leading to query errors.
   - *Fix:* Corrected query queries to use `user` and `recipe` variables.
5. **Express Route Conflict (`userRoute.js`)**:
   - *Bug:* Route `GET /me` was defined after dynamic path `GET /:id`, causing Express to parse `"me"` as a database ID.
   - *Fix:* Moved the static `/me` endpoint above dynamic parameters.

### Backend Data Integrity Fixes
6. **Category Error Format (`categoryController.js`)**:
   - *Bug:* Error handling returned raw exception strings instead of json formats.
   - *Fix:* Standardized responses to `{ message: error.message }`.
7. **Category Route Access Safeguard (`categoryRoute.js`)**:
   - *Bug:* Write operations (`PUT`, `DELETE`) were un-guarded, allowing arbitrary deletions.
   - *Fix:* Appended `auth` and `roleBasedAccess(ADMIN)` guards.
8. **Favorite Owner Reference (`favoriteController.js`)**:
   - *Bug:* Inconsistently fetched `req.user?.id` versus `req.user?._id`.
   - *Fix:* Refactored to utilize the standardized `req.user._id` from auth token payload.
9. **Auth Cookie String Parse Failure (`auth.js`)**:
   - *Bug:* Manual parsing split on `=` sign, breaking if token contents contained equality marks.
   - *Fix:* Configured `cookie-parser` middleware and read using `req.cookies.authToken`.
10. **Credentials Log Leak (`jwt.js`)**:
    - *Bug:* Developer console statements printed active JWT payloads, exposing secret signatures.
    - *Fix:* Cleaned up debugging logs.
11. **Promise Reject Failure (`authService.js`)**:
    - *Bug:* Code threw plain objects `throw {}` which bypassed global Express catch blocks.
    - *Fix:* Standardized throwing using `throw new Error()` with custom `statusCode` attributes.
12. **Null User Crash Guard (`userService.js`)**:
    - *Bug:* Authorization checks were executed prior to proving user existence, triggering null crashes.
    - *Fix:* Reordered checks: check existence first, verify identity second.
13. **Regex Search Vulnerability (`recipeService.js`)**:
    - *Bug:* Name searches used rigid `^` anchors, and did not escape regex query characters.
    - *Fix:* Replaced anchor query with partial search and regex character escape helpers.
14. **Comment Reference Populate (`commentService.js`)**:
    - *Bug:* Forgot to populate user profiles on loaded lists, resulting in blank comment cards.
    - *Fix:* Added `.populate("user", "fullName profileImage")`.
15. **Dev CORS Policy (`app.js`)**:
    - *Bug:* Permitted single origin from environment variables, blocking local frontend execution.
    - *Fix:* Upgraded CORS config to dynamic check of a list of development ports.

### Frontend UI & Rendering Fixes
16. **Broken Recipe Links (`all-recipes.html`)**:
    - *Bug:* Grid cards referenced `?recipeId=id` but details page checked `?id=id`.
    - *Fix:* Updated query param mapping on recipe grid generators.
17. **Static Favorites Grid (`favourites.html`)**:
    - *Bug:* Displayed 7 hardcoded recipe cards rather than actual DB favorite links.
    - *Fix:* Swapped static nodes with actual dynamic API generator.
18. **Add Recipe Form Integration (`add-recipe.html`)**:
    - *Bug:* Form was not wired to the API and could not accept multi-step list formatting.
    - *Fix:* Programmed FormData construction with Cloudinary upload attachment.
19. **Hardcoded User Profile page (`profilepage.html`)**:
    - *Bug:* Hardcoded image and stats.
    - *Fix:* Integrated `GET /api/user/me` details to dynamically load counters.
20. **Homepage Hardcoded Grid (`index.html`)**:
    - *Bug:* Featured section populated with static mockup cards.
    - *Fix:* Connected homepage to `GET /api/recipe/top` database query.
21. **Asset Path Casing Mismatches (Multiple UI Files)**:
    - *Bug:* Referred to `/assets/images/` which failed on case-sensitive Linux server environments.
    - *Fix:* Replaced paths to target `/assets/Images/` to respect file casing.
22. **Broken Star Rating Display (`recipe-detail.html`)**:
    - *Bug:* Unicode BLACK STAR symbol loaded as blue boxes on Windows Chrome setups.
    - *Fix:* Switched symbol to actual star emoji and added an emoji-fallback font stack in CSS.
23. **Star Rating Highlighting Action (`recipe-detail.html`)**:
    - *Bug:* Flex layout `row-reverse` structure broke CSS selector sibling tracking.
    - *Fix:* Created a `highlightStars()` JavaScript handler triggered on input state transitions.

---

## 5. QA Verification Summary

The remediations and tests detailed above demonstrate a highly stable product. Through a combination of **automated regression test cases** and **remediation validation**, the core business logic of RecipeHub matches code specifications:
- **Authentication**: Solid JWT verification prevents unauthorized access on actions.
- **Sanitization**: Middleware guards block NoSQL Injection scripts in URL page/limit queries.
- **Visuals & UI**: The user experience (star highlights, dynamic profiles) was verified and corrected.
