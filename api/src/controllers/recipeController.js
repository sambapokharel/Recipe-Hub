import recipeService from "../services/recipeService.js";

const createRecipe = async (req, res) => {
  try {
    const data = await recipeService.create(req.body, req.file, req.user);
    res.status(201).json(data);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "You already have a recipe with that title." });
    }
    res.status(500).json({ message: error.message });
  }
};

const updateRecipe = async (req, res) => {
  try {
    const data = await recipeService.update(req.body, req.file, req.user, req.params.id);
    res.status(200).json(data);
  } catch (error) {
    const status = error.message.includes("not authorized") ? 403
      : error.message.includes("not found") ? 404
      : 500;
    res.status(status).json({ message: error.message });
  }
};

const getRecipeById = async (req, res) => {
  try {
    const recipe = await recipeService.getById(req.params.id);
    res.status(200).json(recipe);
  } catch (error) {
    const status = error.message.includes("not found") ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
};

const rateRecipe = async (req, res) => {
  try {
    const updated = await recipeService.rateRecipe(req.params.id, req.body.rating, req.user._id);
    res.status(200).json(updated);
  } catch (error) {
    const status = error.message.includes("not found") ? 404
      : error.message.includes("between 1 and 5") ? 400
      : 500;
    res.status(status).json({ message: error.message });
  }
};

const getAllRecipes = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 15;
    const data  = await recipeService.getAll(page, limit);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getByName = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 15;
    const data  = await recipeService.getByName(req.params.name, page, limit);
    res.status(200).json(data);
  } catch (error) {
    const status = error.message.includes("No recipes") ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
};

const getByUser = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 15;
    const data  = await recipeService.getByUser(req.params.name, page, limit);
    res.status(200).json(data);
  } catch (error) {
    const status = error.message.includes("not found") ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
};

const deleteRecipe = async (req, res) => {
  try {
    const data = await recipeService.deleteRecipe(req.params.id, req.user);
    res.status(200).json(data);
  } catch (error) {
    const status = error.message.includes("not authorized") ? 403
      : error.message.includes("not found") ? 404
      : 500;
    res.status(status).json({ message: error.message });
  }
};

const getCurrentUserRecipes = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 15;
    const data  = await recipeService.getMe(req.user, page, limit);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTopRecipes = async (req, res) => {
  try {
    const data = await recipeService.getTopRecipes();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRelatedRecipes = async (req, res) => {
  try {
    const { id } = req.params;
    const { categoryId } = req.query;
    const limit = parseInt(req.query.limit) || 4;

    if (!categoryId) {
      return res.status(400).json({ message: "categoryId query parameter is required" });
    }

    const recipes = await recipeService.getRelatedRecipes(id, categoryId, limit);
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserRating = async (req, res) => {
  try {
    const rating = await recipeService.getUserRating(req.params.id, req.user._id);
    res.status(200).json({ rating });
  } catch (error) {
    const status = error.message.includes("not found") ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
};

export default {
  createRecipe,
  updateRecipe,
  getRecipeById,
  rateRecipe,
  getByUser,
  getByName,
  getAllRecipes,
  deleteRecipe,
  getCurrentUserRecipes,
  getTopRecipes,
  getRelatedRecipes,
  getUserRating,
};

