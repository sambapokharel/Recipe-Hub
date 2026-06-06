import express from "express";
import connectDB from "./config/database.js";
import config from "./config/config.js";
import logger from "./middlewares/logger.js";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import authRoute from "./routers/authRoute.js";
import recipeRoute from "./routers/recipeRoute.js";
import categoryRoute from "./routers/categoryRoute.js";
import favoriteRoute from "./routers/favoriteRoute.js";
import userRoute from "./routers/userRoute.js";
import commentRoute from "./routers/commentRoute.js";
import adminRoute from "./routers/adminRoute.js";
import connectCloudinary from "./config/cloudinary.js";
import multer from "multer";
import cors from "cors";
import auth from "./middlewares/auth.js";
import { sanitizeBody, sanitizeParams } from "./middlewares/sanitize.js";
import { authLimiter, commentLimiter, apiLimiter } from "./middlewares/rateLimiter.js";

const app = express();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

connectDB();
connectCloudinary();

// ── Global middleware ─────────────────────────────────────────────
app.use(bodyParser.json());
app.use(cookieParser());
app.use(logger);
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    const allowed = [
      config.appUrl,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://localhost:5500",
      "http://127.0.0.1:5500",
    ].filter(Boolean);
    if (allowed.includes(origin)) return callback(null, true);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

// Sanitize all incoming request bodies and params
app.use(sanitizeBody);
app.use(sanitizeParams);

// Global API rate limiter
app.use("/api", apiLimiter);

// ── Utility routes ────────────────────────────────────────────────
app.get("/favicon.ico", (req, res) => res.status(204).end());

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to RecipeHub API",
    version: "1.0.0",
    endpoints: {
      auth:       "/api/auth",
      recipes:    "/api/recipe",
      categories: "/api/category",
      favorites:  "/api/favorites",
      users:      "/api/user",
      comments:   "/api/recipes",
      admin:      "/api/admin",
    },
  });
});

// ── Routes ────────────────────────────────────────────────────────

// Auth — stricter rate limit on login/register
app.use("/api/auth", authLimiter, authRoute);

// Recipes
app.use("/api/recipe", upload.single("image"), recipeRoute);

// Categories
app.use("/api/category", upload.single("image"), categoryRoute);

// Favorites
app.use("/api/favorites", favoriteRoute);

// User profile
app.use("/api/user", auth, upload.single("profileImage"), userRoute);

// Comments — rate limit on write operations handled per-route in commentRoute
app.use("/api/recipes", commentRoute);

// Admin
app.use("/api/admin", auth, adminRoute);

// ── Start server ──────────────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`Server running at port: ${config.port}....`);
});

