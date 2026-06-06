import express from "express";
import categoryController from "../controllers/categoryController.js";
import auth from "../middlewares/auth.js";
import roleBasedAccess from "../middlewares/roleBasedAccess.js";
import { ADMIN } from "../constants/role.js";

const router = express.Router();

// Public routes
router.get("/",            categoryController.getAllCategories);
router.get("/name/:name",  categoryController.getCategoryByName);
router.get("/:id",         categoryController.getCategoryById);

// Admin-only routes
router.post("/",    auth, roleBasedAccess(ADMIN), categoryController.createCategory);
router.put("/:id",  auth, roleBasedAccess(ADMIN), categoryController.updateCategory);
router.delete("/:id", auth, roleBasedAccess(ADMIN), categoryController.deleteCategory);

export default router;

