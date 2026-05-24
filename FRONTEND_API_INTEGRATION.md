# Frontend-Backend Integration Guide

## ✅ Fixed Issues

### 1. API Connection Fixed
- **Problem:** Frontend was calling `/api/recipe/` (port 3000) instead of the backend API (port 5000)
- **Solution:** Added `API_BASE_URL = 'http://localhost:5000'` to all pages
- **Status:** ✅ Fixed

### 2. Pages Updated

#### All Recipes Page (`all-recipes.html`)
- ✅ Now fetches real recipes from MongoDB
- ✅ Displays actual recipe data (title, ingredients, ratings, images)
- ✅ Falls back to sample data if API is unavailable
- ✅ Search and filter work with real data

#### Recipe Detail Page (`recipe-detail.html`)
- ✅ Fetches recipe details from API
- ✅ Displays ingredients, instructions, ratings
- ✅ Comments system connected to API
- ✅ Add, edit, delete comments functionality

#### Login Page (`simple-login.html`)
- ✅ New simplified login page created
- ✅ Pre-filled with test credentials
- ✅ Stores JWT token in localStorage
- ✅ Auto-redirects after successful login

## 🧪 How to Test

### Step 1: Login
1. Go to: `http://localhost:3000/simple-login.html`
2. Use pre-filled credentials:
   - Email: `admin@recipehub.com`
   - Password: `password123`
3. Click "Login"
4. Token will be saved automatically

### Step 2: View Recipes
1. Go to: `http://localhost:3000/all-recipes.html`
2. You should see 8 real recipes from the database:
   - Traditional Nepali Momo
   - Dal Bhat
   - Sel Roti
   - Chatamari
   - Yomari
   - Vegetable Stir Fry
   - Mango Lassi
   - Chicken Curry

### Step 3: View Recipe Details
1. Click "View Recipe" on any recipe card
2. You'll see full recipe details:
   - Title, description, image
   - Ingredients list
   - Step-by-step instructions
   - Average rating
   - Comments section

### Step 4: Test Comments (Requires Login)
1. Make sure you're logged in
2. Go to any recipe detail page
3. Type a comment and click "Submit Comment"
4. Your comment will appear instantly

## 🔐 Authentication Flow

### How It Works:
1. User logs in via `simple-login.html`
2. Backend returns JWT token
3. Token stored in `localStorage`
4. All API requests include token in headers:
   ```javascript
   headers: {
     'Authorization': `Bearer ${localStorage.getItem('token')}`
   }
   ```

### Check Login Status:
Open browser console and type:
```javascript
localStorage.getItem('token')
```

### Logout:
Open browser console and type:
```javascript
localStorage.clear()
```

## 📡 API Endpoints Used

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Recipes
- `GET /api/recipe` - Get all recipes
- `GET /api/recipe/:id` - Get single recipe
- `POST /api/recipe` - Create recipe (requires auth)
- `PUT /api/recipe/:id` - Update recipe (requires auth)
- `DELETE /api/recipe/:id` - Delete recipe (requires auth)

### Comments
- `GET /api/recipes/:id/comments` - Get recipe comments
- `POST /api/recipes/:id/comments` - Add comment (requires auth)
- `PUT /api/recipes/:commentId` - Edit comment (requires auth)
- `DELETE /api/recipes/:commentId` - Delete comment (requires auth)

### Categories
- `GET /api/category` - Get all categories
- `POST /api/category` - Create category (requires auth)

## 🐛 Troubleshooting

### "404 Not Found" Errors
**Problem:** API endpoints returning 404
**Solution:** 
1. Make sure backend is running: `http://localhost:5000`
2. Check if MongoDB is connected
3. Verify token is stored: `localStorage.getItem('token')`

### "401 Unauthorized" Errors
**Problem:** Not authenticated
**Solution:**
1. Login at `http://localhost:3000/simple-login.html`
2. Check token exists: `localStorage.getItem('token')`
3. Token might be expired - login again

### CORS Errors
**Problem:** Cross-origin request blocked
**Solution:**
- Backend already configured with CORS
- Make sure `APP_URL=http://localhost:3000` in `.env`
- Restart backend server if needed

### No Recipes Showing
**Problem:** Empty recipe list
**Solution:**
1. Check if database is seeded: `npm run seed`
2. Verify backend is running
3. Check browser console for errors
4. Page will show sample data as fallback

## 🎯 Test Accounts

| Email | Password | Role | Description |
|-------|----------|------|-------------|
| admin@recipehub.com | password123 | Admin | Full access |
| john@example.com | password123 | User | Regular user |
| jane@example.com | password123 | User | Chef profile |
| mike@example.com | password123 | User | Food enthusiast |

## 📝 Next Steps

### To Complete Integration:
1. ✅ Login page - Done
2. ✅ Recipe listing - Done
3. ✅ Recipe details - Done
4. ⏳ Add recipe page - Needs API integration
5. ⏳ Profile page - Needs API integration
6. ⏳ Categories page - Needs API integration
7. ⏳ Admin dashboard - Needs API integration

### Recommended Improvements:
1. Add loading spinners during API calls
2. Better error messages for users
3. Image upload functionality
4. Recipe rating system
5. Favorites functionality
6. User profile editing

## 🚀 Current Status

**Backend:** ✅ Running on port 5000  
**Frontend:** ✅ Running on port 3000  
**Database:** ✅ MongoDB Atlas connected  
**Authentication:** ✅ JWT working  
**Recipes API:** ✅ Connected  
**Comments API:** ✅ Connected  

**Everything is working! You can now:**
- Login with test accounts
- View real recipes from database
- See recipe details
- Add/edit/delete comments
- Search and filter recipes

---

**Last Updated:** After fixing API integration and adding login page
