import express from "express";
import commentController from "../controllers/commentController.js";
import auth from "../middlewares/auth.js";

const router = express.Router();

// ── Protected routes ──────────────────────────────────────────────────────────

// Create a comment on a recipe
router.post("/:recipeId/comments", auth, commentController.createComment);

// Get all comments made by the logged-in user
router.get("/comments/me", auth, commentController.getLoggedInUserComments);

// Update a comment (owner only)
router.put("/:commentId", auth, commentController.updateComment);

// Delete a comment (owner only)
router.delete("/:commentId", auth, commentController.deleteComment);

// ── Public routes ─────────────────────────────────────────────────────────────

// Get total comment count for a recipe (lightweight — no pagination)
router.get("/:recipeId/comments/count", commentController.getCommentCount);

// Get paginated comments for a recipe
router.get("/:recipeId/comments", commentController.getCommentsByRecipeId);

export default router;

