import express from "express";
import userController from "../controllers/userController.js";

const router = express.Router();

// /me must be defined BEFORE /:id — otherwise Express treats "me" as an ID param
router.get("/me", userController.getCurrentUser);
router.put("/me", userController.updateUser);

// Delete by ID (admin or self)
router.delete("/:id", userController.deleteUser);

export default router;

