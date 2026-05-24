# MongoDB Connection Issue - Fix Guide

## ⚠️ Current Problem

The backend server cannot connect to MongoDB Atlas. This is causing the server to crash.

## 🔍 Possible Causes

1. **IP Address Not Whitelisted** (Most Common)
   - MongoDB Atlas blocks connections from unauthorized IP addresses
   - Your current IP needs to be added to the whitelist

2. **Incorrect Credentials**
   - Username or password might be wrong
   - Database user might not have proper permissions

3. **Network Issues**
   - Firewall blocking MongoDB Atlas
   - Internet connection problems

## ✅ Solution Steps

### Option 1: Whitelist Your IP in MongoDB Atlas (Recommended)

1. **Go to MongoDB Atlas**
   - Visit: https://cloud.mongodb.com/
   - Login with your credentials

2. **Navigate to Network Access**
   - Click on "Network Access" in the left sidebar
   - Click "Add IP Address"

3. **Add Your Current IP**
   - Click "Add Current IP Address"
   - OR click "Allow Access from Anywhere" (0.0.0.0/0) for testing
   - Click "Confirm"

4. **Wait 1-2 Minutes**
   - Changes take a moment to propagate

5. **Restart the Backend**
   ```bash
   cd api
   npm run dev
   ```

### Option 2: Use a Different MongoDB Atlas Cluster

If you have another cluster or want to create a new one:

1. Create a new cluster in MongoDB Atlas
2. Create a database user
3. Get the connection string
4. Update `.env` file:
   ```
   MONGODB_URL=your-new-connection-string
   ```

### Option 3: Install MongoDB Locally

If you want to use local MongoDB:

1. **Install MongoDB Community Edition**
   - Download from: https://www.mongodb.com/try/download/community
   - Install with default settings

2. **Start MongoDB Service**
   - Windows: MongoDB should start automatically
   - Or run: `net start MongoDB`

3. **Update `.env` file**
   ```
   MONGODB_URL=mongodb://localhost:27017
   DB_NAME=recipehub
   ```

4. **Seed the Database**
   ```bash
   cd api
   npm run seed
   ```

## 🧪 Test Connection

After fixing, test the connection:

```bash
cd api
npm run dev
```

You should see:
```
Server running at port: 5000....
Database Connected at port: 27017
```

## 📝 Current Configuration

**Connection String:**
```
mongodb+srv://69anjal_db_user:Anjal123@cluster0.mbta4lz.mongodb.net/
```

**Database Name:** `recipehub`

## 🚀 Quick Fix (Temporary)

For immediate testing, you can:

1. Go to MongoDB Atlas
2. Network Access → Add IP Address
3. Select "Allow Access from Anywhere" (0.0.0.0/0)
4. Restart backend server

**⚠️ Warning:** "Allow from Anywhere" is not secure for production!

## 💡 Alternative: Use Mock Data

If you can't fix MongoDB right now, the frontend has fallback data:

- Frontend will still work
- Shows sample recipes
- No database operations (can't save/edit)

## 📞 Need Help?

Common error messages and solutions:

**"MongoServerSelectionError"**
→ IP not whitelisted or network issue

**"Authentication failed"**
→ Wrong username/password

**"ECONNREFUSED"**
→ MongoDB service not running (local) or firewall blocking

---

**Status:** Waiting for MongoDB connection fix
**Frontend:** ✅ Running on port 3000
**Backend:** ⏳ Waiting for database connection
