import mongoose from "mongoose";
import Favorite from "../models/Favorite.js";
import Recipe from "../models/Recipe.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const addFavoriteService = async (userId, recipeId) => {
  if (!isValidObjectId(recipeId)) throw new Error("Invalid recipeId");

  const recipeExists = await Recipe.findById(recipeId);
  if (!recipeExists) throw new Error("Recipe not found");

  const already = await Favorite.findOne({ user: userId, recipe: recipeId });
  if (already) throw new Error("Recipe already favorited");

  const favorite = await Favorite.create({ user: userId, recipe: recipeId });
  return Favorite.findById(favorite._id).populate(
    "recipe",
    "title image averageRating preparationTime servings"
  );
};

export const removeFavoriteService = async (userId, recipeId) => {
  if (!isValidObjectId(recipeId)) throw new Error("Invalid recipeId");

  const removed = await Favorite.findOneAndDelete({ user: userId, recipe: recipeId });
  if (!removed) throw new Error("Favorite not found");

  return removed;
};

export const getFavoritesService = async (userId) => {
  return Favorite.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate(
      "recipe",
      "title image averageRating preparationTime servings createdBy category"
    );
};

export const checkFavoriteService = async (userId, recipeId) => {
  if (!isValidObjectId(recipeId)) throw new Error("Invalid recipeId");

  const exists = await Favorite.findOne({ user: userId, recipe: recipeId });
  return !!exists;
};

