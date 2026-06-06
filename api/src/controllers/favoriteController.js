import {
  addFavoriteService,
  removeFavoriteService,
  getFavoritesService,
  checkFavoriteService,
} from "../services/favoriteService.js";

// JWT middleware always sets req.user._id — use that consistently
const getUserId = (req) => req.user._id;

export const addFavorite = async (req, res) => {
  try {
    const userId   = getUserId(req);
    const { recipeId } = req.params;
    const favorite = await addFavoriteService(userId, recipeId);
    res.status(201).json(favorite);
  } catch (err) {
    const status = err.message.includes("not found") ? 404
      : err.message.includes("already") ? 409
      : 400;
    res.status(status).json({ message: err.message });
  }
};

export const removeFavorite = async (req, res) => {
  try {
    const userId   = getUserId(req);
    const { recipeId } = req.params;
    await removeFavoriteService(userId, recipeId);
    res.status(200).json({ message: "Removed from favorites" });
  } catch (err) {
    const status = err.message.includes("not found") ? 404 : 400;
    res.status(status).json({ message: err.message });
  }
};

export const getFavorites = async (req, res) => {
  try {
    const userId   = getUserId(req);
    const favorites = await getFavoritesService(userId);
    res.status(200).json(favorites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const checkFavorite = async (req, res) => {
  try {
    const userId   = getUserId(req);
    const { recipeId } = req.params;
    const exists   = await checkFavoriteService(userId, recipeId);
    res.status(200).json({ favorited: exists });
  } catch (err) {
    const status = err.message.includes("Invalid") ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

