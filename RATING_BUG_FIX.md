# Bug Fix Report — Star Rating Component

**File:** `design/recipe-detail.html`
**Date:** May 24, 2026
**Fixed by:** sambapokharel
**Commit:** `fix(recipe-details): fix star rating display - replace broken HTML entity with emoji, add JS highlightStars, fix CSS sibling selector and font rendering`

---

## Problem 1 — Star Icon Rendered as Blue Box

### What Was Seen
The star icons in the rating section appeared as a **blue outlined box** instead of a star shape on Windows/Chrome browsers.

### Root Cause
The HTML entity `&#9733;` (Unicode U+2605 BLACK STAR) was being used. This character is a plain text symbol that relies on the system font to render. On Windows with Chrome, the browser's emoji renderer intercepts it and tries to render it as a color emoji — resulting in a broken blue box when no matching emoji glyph is found in the loaded font.

### Before
```html
<label for="s5" title="5 stars">&#9733;</label>
```

### After
```html
<label for="s5" title="5 stars" aria-label="5 stars">&#11088;</label>
```

### Fix Applied
- Replaced `&#9733;` (★ plain text star) with `&#11088;` (⭐ the actual star emoji, Unicode U+2B50)
- Added an explicit emoji font stack in CSS so the character always renders correctly across all browsers and operating systems

---

## Problem 2 — Stars Did Not Highlight When Clicked

### What Was Seen
When a user clicked on a star, the star did **not change color** to yellow/orange. The rating appeared to be selected (radio button checked) but there was no visual feedback.

### Root Cause
The CSS `input:checked ~ label` sibling selector was not working reliably. The reason:
- The `.star-row` uses `flex-direction: row-reverse` to display stars right-to-left (5 → 1)
- The CSS `~` general sibling combinator selects elements that come **after** in the DOM
- In a `row-reverse` flex layout, the visual order is reversed but the DOM order is not — so the CSS selector was highlighting the wrong stars or none at all
- There was also no JavaScript fallback to handle the color change

### Before
```css
.star-row input:checked ~ label,
.star-row label:hover,
.star-row label:hover ~ label { color: #f59e0b; }
```
```js
document.querySelectorAll('input[name="user-rating"]').forEach(function(r) {
  r.addEventListener('change', function() {
    submitBtn.disabled = false;
    // ❌ No visual highlight applied
  });
});
```

### After
```css
.star-row input:checked ~ label { color: #f59e0b; }
.star-row label:hover,
.star-row label:hover ~ label { color: #f59e0b; }
```
```js
document.querySelectorAll('input[name="user-rating"]').forEach(function(r) {
  r.addEventListener('change', function() {
    highlightStars(parseInt(this.value)); // ✅ direct color update
    submitBtn.disabled = false;
  });
});

// New function — directly sets color on each label
function highlightStars(value) {
  for (var i = 1; i <= 5; i++) {
    var label = document.querySelector('label[for="s' + i + '"]');
    if (label) {
      label.style.color = i <= value ? '#f59e0b' : '#d1d5db';
    }
  }
}
```

### Fix Applied
- Added `highlightStars(value)` JavaScript function that directly sets `style.color` on each label — bypasses the unreliable CSS sibling selector entirely
- Called `highlightStars()` on every radio `change` event

---

## Problem 3 — Pre-filled Rating Not Highlighted on Page Load

### What Was Seen
When a logged-in user who had already rated a recipe opened the recipe detail page, the stars were **not pre-highlighted** to show their existing rating — even though the correct radio button was being checked.

### Root Cause
The `setupRating()` function fetched the user's existing rating from the API and checked the correct radio input (`radio.checked = true`), but never called any function to visually update the star colors. The CSS `input:checked` rule alone was insufficient due to the same sibling selector issue described in Problem 2.

### Before
```js
try {
  const data = await apiFetch('/api/recipe/' + recipeId + '/my-rating');
  if (data.rating) {
    const radio = document.getElementById('s' + data.rating);
    if (radio) radio.checked = true; // ✅ checks radio
    submitBtn.disabled = false;
    // ❌ stars not visually highlighted
  }
} catch(e) {}
```

### After
```js
try {
  const data = await apiFetch('/api/recipe/' + recipeId + '/my-rating');
  if (data.rating) {
    const radio = document.getElementById('s' + data.rating);
    if (radio) {
      radio.checked = true;
      highlightStars(data.rating); // ✅ visually highlights stars
    }
    submitBtn.disabled = false;
    submitBtn.textContent = 'Update Rating';
  }
} catch(e) {}
```

### Fix Applied
- Called `highlightStars(data.rating)` immediately after setting `radio.checked = true`
- Also updated the submit button text to `Update Rating` when a prior rating exists — better UX

---

## Problem 4 — Submit Button Hidden for Logged-In Users

### What Was Seen
In some cases the Submit Rating button was not visible even for logged-in users.

### Root Cause
The original code only hid the star input and showed the login message for non-logged-in users, but did not explicitly ensure the submit button was visible for logged-in users.

### Fix Applied
- Added `submitBtn.classList.add('hidden')` only for non-logged-in users
- Ensured the button is always visible and enabled for authenticated users once a star is selected

---

## CSS Improvements Made

| Property | Before | After | Reason |
|---|---|---|---|
| `font-size` | `2rem` | `2.2rem` | Slightly larger for better tap target |
| `gap` | `.25rem` | `.35rem` | More spacing between stars |
| `font-family` | not set | `"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif` | Forces emoji rendering |
| `transform` on hover | none | `scale(1.2)` | Visual feedback on hover |
| `user-select` | not set | `none` | Prevents text selection on click |

---

## Summary Table

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | Star shows as blue box | `&#9733;` rendered by emoji engine as broken glyph | Changed to `&#11088;` + emoji font stack |
| 2 | Stars don't highlight on click | CSS `~` sibling selector broken in `row-reverse` flex | Added `highlightStars()` JS function |
| 3 | Pre-filled rating not shown | `radio.checked` set but no visual update called | Called `highlightStars()` after pre-fill |
| 4 | Submit button hidden | Missing visibility logic for logged-in users | Added explicit show/hide logic |
