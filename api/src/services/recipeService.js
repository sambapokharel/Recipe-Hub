import categoryModel from "../models/Category.js";
import RecipeModel from "../models/Recipe.js";
import CommentModel from "../models/Comment.js";
import UserModel from "../models/User.js";
import uploadImages from "../utils/file.js";
import { promptMessage } from "../constants/promptMessage.js";
import geminiReply from "../utils/gemini.js";
import cloudinary from "cloudinary";

const create = async (data, file, createdBy) => {
  const categoryExists = await categoryModel.findById(data.category);
  if (!categoryExists) throw new Error("Category not found");

  const nutrientsPrompt = promptMessage.PROMPT_RECIPE_NUTRIENTS
    .replace("$s", data.title)
    .replace("$s", data.description || "")
    .replace("$s", data.preparationTime)
    .replace("$s", data.servings)
    .replace("$s", data.ingredients)
    .replace("$s", data.instructions)
    .replace("$s", categoryExists.name);

  const descriptionPrompt = promptMessage.PROMPT_RECIPE_DESCRIPTION
    .replace("$s", data.title)
    .replace("$s", data.preparationTime)
    .replace("$s", data.servings)
    .replace("$s", data.ingredients)
    .replace("$s", data.instructions)
    .replace("$s", categoryExists.name);

  const [nutrientsResponse, descriptionResponse] = await Promise.all([
    geminiReply(nutrientsPrompt),
    geminiReply(descriptionPrompt),
  ]);

  if (typeof data.ingredients === "string") {
    try { data.ingredients = JSON.parse(data.ingredients); }
    catch { data.ingredients = data.ingredients.split(",").map((i) => i.trim()); }
  }

  if (typeof data.tags === "string") {
    try { data.tags = JSON.parse(data.tags); }
    catch { data.tags = data.tags.split(",").map((t) => t.trim().toLowerCase()); }
  }

  const recipe = await RecipeModel.create({
    title: data.title,
    description: data.description ?? descriptionResponse,
    ingredients: data.ingredients,
    instructions: typeof data.instructions === "string"
      ? JSON.parse(data.instructions)
      : data.instructions,
    preparationTime: Number(data.preparationTime),
    cookingTime: Number(data.cookingTime) || 0,
    servings: Number(data.servings),
    nutrients: data.nutrients
      ? (typeof data.nutrients === "string" ? JSON.parse(data.nutrients) : data.nutrients)
      : nutrientsResponse.split("\n").map((item) => item.trim()).filter(Boolean),
    tags: data.tags || [],
    category: data.category,
    createdBy: createdBy._id,
    image: { url: "", public_id: "" },
  });

  if (file) {
    const uploadedImage = await uploadImages(file, recipe._id.toString());
    recipe.image = { url: uploadedImage.secure_url, public_id: uploadedImage.public_id };
    await recipe.save();
  }

  return recipe.populate([
    { path: "createdBy", select: "fullName profileImage" },
    { path: "category", select: "name image" },
  ]);
};

const update = async (data, file, user, recipeId) => {
  const recipe = await RecipeModel.findById(recipeId);
  if (!recipe) throw new Error("Recipe not found");

  if (!recipe.createdBy.equals(user._id)) {
    throw new Error("You are not authorized to update this recipe");
  }

  if (typeof data.ingredients === "string") {
    try { data.ingredients = JSON.parse(data.ingredients); }
    catch { data.ingredients = data.ingredients.split(",").map((i) => i.trim()); }
  }

  if (typeof data.tags === "string") {
    try { data.tags = JSON.parse(data.tags); }
    catch { data.tags = data.tags.split(",").map((t) => t.trim().toLowerCase()); }
  }

  let imageUpdate = recipe.image;
  if (file) {
    if (recipe.image?.public_id) {
      await cloudinary.uploader.destroy(recipe.image.public_id);
    }
    const uploadedImage = await uploadImages(file, recipe._id.toString());
    imageUpdate = { url: uploadedImage.secure_url, public_id: uploadedImage.public_id };
  }

  const updatePayload = {
    ...(data.title && { title: data.title }),
    ...(data.description && { description: data.description }),
    ...(data.ingredients && { ingredients: data.ingredients }),
    ...(data.instructions && { instructions: data.instructions }),
    ...(data.preparationTime !== undefined && { preparationTime: Number(data.preparationTime) }),
    ...(data.cookingTime !== undefined && { cookingTime: Number(data.cookingTime) }),
    ...(data.servings !== undefined && { servings: Number(data.servings) }),
    ...(data.nutrients && { nutrients: data.nutrients }),
    ...(data.tags && { tags: data.tags }),
    ...(data.category && { category: data.category }),
    image: imageUpdate,
  };

  return RecipeModel.findByIdAndUpdate(recipeId, updatePayload, { new: true })
    .populate("createdBy", "fullName profileImage")
    .populate("category", "name image");
};

const rateRecipe = async (recipeId, rating, userId) => {
  const parsedRating = Number(rating);
  if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new Error("Rating must be a number between 1 and 5");
  }

  const recipe = await RecipeModel.findById(recipeId);
  if (!recipe) throw new Error("Recipe not found");

  const ratings = recipe.ratings || [];
  const existingIndex = ratings.findIndex(
    (r) => r.user.toString() === userId.toString()
  );

  if (existingIndex !== -1) {
    ratings[existingIndex].score = parsedRating;
  } else {
    ratings.push({ user: userId, score: parsedRating });
  }

  const avgRating =
    Math.round((ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length) * 10) / 10;

  return RecipeModel.findByIdAndUpdate(
    recipeId,
    { $set: { ratings, averageRating: avgRating } },
    { new: true }
  )
    .populate("createdBy", "fullName profileImage")
    .populate("category", "name image");
};

const getById = async (id) => {
  const recipe = await RecipeModel.findById(id)
    .populate("createdBy", "fullName profileImage bio")
    .populate("category", "name image");

  if (!recipe) throw new Error("Recipe not found");

  const commentCount = await CommentModel.countDocuments({ recipe: id });
  return { ...recipe.toObject(), commentCount };
};

const getAll = async (page, limit) => {
  const skip = (page - 1) * limit;
  const [recipes, total] = await Promise.all([
    RecipeModel.find()
      .populate("createdBy", "fullName profileImage")
      .populate("category", "name image")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    RecipeModel.countDocuments(),
  ]);

  return {
    recipes,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getByName = async (name, page, limit) => {
  const skip = (page - 1) * limit;
  const query = { title: { $regex: name, $options: "i" } };

  const [recipes, total] = await Promise.all([
    RecipeModel.find(query)
      .populate("createdBy", "fullName profileImage")
      .populate("category", "name image")
      .skip(skip)
      .limit(limit),
    RecipeModel.countDocuments(query),
  ]);

  if (recipes.length === 0) throw new Error("No recipes found");

  return {
    recipes,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getByUser = async (name, page, limit) => {
  const skip = (page - 1) * limit;
  const users = await UserModel.find({ fullName: { $regex: `^${name}`, $options: "i" } });
  if (users.length === 0) throw new Error("User not found");

  const userIds = users.map((u) => u._id);
  const query = { createdBy: { $in: userIds } };

  const [recipes, total] = await Promise.all([
    RecipeModel.find(query)
      .populate("createdBy", "fullName profileImage")
      .populate("category", "name image")
      .skip(skip)
      .limit(limit),
    RecipeModel.countDocuments(query),
  ]);

  if (recipes.length === 0) throw new Error("No recipes found for this user");

  return {
    recipes,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const deleteRecipe = async (id, user) => {
  const recipe = await RecipeModel.findById(id);
  if (!recipe) throw new Error("Recipe not found");

  if (!recipe.createdBy.equals(user._id) && !user.role?.includes("admin")) {
    throw new Error("You are not authorized to delete this recipe");
  }

  if (recipe.image?.public_id) {
    await cloudinary.uploader.destroy(recipe.image.public_id);
  }

  // Cascade delete comments when recipe is deleted
  await Promise.all([
    RecipeModel.findByIdAndDelete(id),
    CommentModel.deleteMany({ recipe: id }),
  ]);

  return { message: "Recipe deleted successfully" };
};

const getMe = async (currUser, page, limit) => {
  const skip = (page - 1) * limit;
  const query = { createdBy: currUser._id };

  const [recipes, total] = await Promise.all([
    RecipeModel.find(query)
      .populate("category", "name image")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    RecipeModel.countDocuments(query),
  ]);

  return {
    recipes,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getTopRecipes = async () => {
  return RecipeModel.find({ averageRating: { $gt: 0 } })
    .sort({ averageRating: -1 })
    .limit(5)
    .populate("createdBy", "fullName profileImage")
    .populate("category", "name image");
};

const getRelatedRecipes = async (recipeId, categoryId, limit = 4) => {
  return RecipeModel.find({ category: categoryId, _id: { $ne: recipeId } })
    .sort({ averageRating: -1 })
    .limit(limit)
    .populate("createdBy", "fullName profileImage")
    .populate("category", "name image");
};

const getUserRating = async (recipeId, userId) => {
  const recipe = await RecipeModel.findById(recipeId).select("ratings");
  if (!recipe) throw new Error("Recipe not found");

  const found = recipe.ratings.find((r) => r.user.toString() === userId.toString());
  return found ? found.score : null;
};

export default {
  create,
  update,
  getById,
  rateRecipe,
  getAll,
  getByName,
  getByUser,
  deleteRecipe,
  getMe,
  getTopRecipes,
  getRelatedRecipes,
  getUserRating,
};
