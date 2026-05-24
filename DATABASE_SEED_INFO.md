# RecipeHub Database Seed Information

## ✅ Database Successfully Seeded!

Your MongoDB database has been populated with sample data for testing and development.

## 📊 Seeded Data Summary

### 👥 Users (4 total)

| Name | Email | Password | Role | Bio |
|------|-------|----------|------|-----|
| Admin User | admin@recipehub.com | password123 | Admin, User | RecipeHub Administrator |
| John Doe | john@example.com | password123 | User | Food enthusiast and home chef |
| Jane Smith | jane@example.com | password123 | User | Professional chef specializing in Nepali cuisine |
| Mike Wilson | mike@example.com | password123 | User | Cooking is my passion! |

### 📁 Categories (6 total)

1. **Appetizers** - Starters and small bites
2. **Main Course** - Full meals and entrees
3. **Desserts** - Sweet treats
4. **Drinks** - Beverages and refreshments
5. **Nepali Cuisine** - Traditional Nepali dishes
6. **Vegetarian** - Plant-based recipes

### 🍳 Recipes (8 total)

1. **Traditional Nepali Momo** (Nepali Cuisine)
   - Steamed chicken dumplings
   - Rating: 4.7/5 ⭐
   - Created by: Jane Smith

2. **Dal Bhat - Nepali Staple** (Main Course)
   - Lentil soup with rice
   - Rating: 5/5 ⭐⭐⭐⭐⭐
   - Created by: Jane Smith

3. **Sel Roti - Sweet Rice Bread** (Desserts)
   - Traditional ring-shaped sweet bread
   - Rating: 4.5/5 ⭐
   - Created by: John Doe

4. **Chatamari - Nepali Pizza** (Appetizers)
   - Rice flour crepe with toppings
   - Rating: 4/5 ⭐
   - Created by: Jane Smith

5. **Yomari - Sweet Dumpling** (Desserts)
   - Steamed dumplings with molasses filling
   - Rating: 5/5 ⭐⭐⭐⭐⭐
   - Created by: Jane Smith

6. **Vegetable Stir Fry** (Vegetarian)
   - Healthy mixed vegetables
   - Rating: 4/5 ⭐
   - Created by: John Doe

7. **Mango Lassi** (Drinks)
   - Refreshing yogurt-based drink
   - Rating: 4.5/5 ⭐
   - Created by: Mike Wilson

8. **Chicken Curry** (Main Course)
   - Rich and flavorful curry
   - Rating: 4.7/5 ⭐
   - Created by: John Doe

## 🔐 Test Login Credentials

Use these credentials to test the application:

**Admin Account:**
- Email: `admin@recipehub.com`
- Password: `password123`
- Access: Full admin privileges

**Regular Users:**
- Email: `john@example.com` | Password: `password123`
- Email: `jane@example.com` | Password: `password123`
- Email: `mike@example.com` | Password: `password123`

## 🧪 Testing the Application

### 1. Login
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@recipehub.com",
  "password": "password123"
}
```

### 2. Get All Recipes
```bash
GET http://localhost:5000/api/recipe
Authorization: Bearer <your-token>
```

### 3. Get Categories
```bash
GET http://localhost:5000/api/category
Authorization: Bearer <your-token>
```

### 4. Get User Profile
```bash
GET http://localhost:5000/api/user/me
Authorization: Bearer <your-token>
```

## 🔄 Re-seeding the Database

If you need to reset the database with fresh data:

```bash
cd api
npm run seed
```

This will:
1. Clear all existing data
2. Create fresh users, categories, and recipes
3. Reset all ratings and relationships

## 📝 Notes

- All users have the same password: `password123`
- Passwords are securely hashed with bcrypt
- Recipes include realistic ingredients, instructions, and nutritional info
- Each recipe has ratings from multiple users
- Images use placeholder URLs (can be replaced with real Cloudinary uploads)

## 🚀 Next Steps

1. **Login** with any test account
2. **Browse recipes** on the frontend
3. **Create new recipes** with image uploads
4. **Rate and comment** on existing recipes
5. **Test admin features** with the admin account

---

**Database:** MongoDB Atlas (Cloud)  
**Connection:** ✅ Connected  
**Status:** ✅ Seeded and Ready
