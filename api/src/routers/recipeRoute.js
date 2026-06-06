import express from "express";
import recipeController from "../controllers/recipeController.js";
import auth from "../middlewares/auth.js";

const router = express.Router();

// ── Protected routes ──────────────────────────────────────────────────────────
router.post("/",        auth, recipeController.createRecipe);
router.post("/:id/rate", auth, recipeController.rateRecipe);
router.put("/:id",      auth, recipeController.updateRecipe);
router.delete("/:id",   auth, recipeController.deleteRecipe);

// Get logged-in user's rating for a specific recipe
router.get("/:id/my-rating", auth, recipeController.getUserRating);

// Get logged-in user's own recipes
router.get("/me", auth, recipeController.getCurrentUserRecipes);

// ── Public routes ─────────────────────────────────────────────────────────────
router.get("/",              recipeController.getAllRecipes);
router.get("/top",           recipeController.getTopRecipes);
router.get("/user/:name",    recipeController.getByUser);
router.get("/name/:name",    recipeController.getByName);

// Related recipes for a given recipe — ?categoryId=<id>&limit=<n>
router.get("/:id/related",   recipeController.getRelatedRecipes);

// Single recipe by ID — must be last to avoid swallowing /me, /top, etc.
router.get("/:id",           recipeController.getRecipeById);

export default router;

