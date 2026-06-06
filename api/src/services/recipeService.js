import categoryModel from "../models/Category.js";
import RecipeModel from "../models/Recipe.js";
import CommentModel from "../models/Comment.js";
import UserModel from "../models/User.js";
import uploadImages from "../utils/file.js";
import { promptMessage } from "../constants/promptMessage.js";
import geminiReply from "../utils/gemini.js";
import cloudinary from "cloudinary";

// Reusable populate config — avoids repeating field lists
const RECIPE_POPULATE = [
  { path: "createdBy", select: "fullName profileImage bio" },
  { path: "category",  select: "name image" },
];

const RECIPE_LIST_POPULATE = [
  { path: "createdBy", select: "fullName profileImage" },
  { path: "category",  select: "name image" },
];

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
      ? JSON.parse(data.instructions) : data.instructions,
    preparationTime: Number(data.preparationTime),
    cookingTime: Number(data.cookingTime) || 0,
    servings: Number(data.servings),
    nutrients: data.nutrients
      ? (typeof data.nutrients === "string" ? JSON.parse(data.nutrients) : data.nutrients)
      : nutrientsResponse.split("\n").map((i) => i.trim()).filter(Boolean),
    tags: data.tags || [],
    category: data.category,
    createdBy: createdBy._id,
    image: { url: "", public_id: "" },
  });

  if (file) {
    const uploaded = await uploadImages(file, recipe._id.toString());
    recipe.image = { url: uploaded.secure_url, public_id: uploaded.public_id };
    await recipe.save();
  }

  return recipe.populate(RECIPE_POPULATE);
};

const update = async (data, file, user, recipeId) => {
  const recipe = await RecipeModel.findById(recipeId);
  if (!recipe) throw new Error("Recipe not found");
  if (!recipe.createdBy.equals(user._id)) throw new Error("You are not authorized to update this recipe");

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
    if (recipe.image?.public_id) await cloudinary.uploader.destroy(recipe.image.public_id);
    const uploaded = await uploadImages(file, recipe._id.toString());
    imageUpdate = { url: uploaded.secure_url, public_id: uploaded.public_id };
  }

  const payload = {
    ...(data.title        && { title: data.title }),
    ...(data.description  && { description: data.description }),
    ...(data.ingredients  && { ingredients: data.ingredients }),
    ...(data.instructions && { instructions: data.instructions }),
    ...(data.preparationTime !== undefined && { preparationTime: Number(data.preparationTime) }),
    ...(data.cookingTime     !== undefined && { cookingTime: Number(data.cookingTime) }),
    ...(data.servings        !== undefined && { servings: Number(data.servings) }),
    ...(data.nutrients && { nutrients: data.nutrients }),
    ...(data.tags      && { tags: data.tags }),
    ...(data.category  && { category: data.category }),
    image: imageUpdate,
  };

  return RecipeModel.findByIdAndUpdate(recipeId, payload, { new: true })
    .populate(RECIPE_LIST_POPULATE);
};

const rateRecipe = async (recipeId, rating, userId) => {
  const parsed = Number(rating);
  if (isNaN(parsed) || parsed < 1 || parsed > 5) throw new Error("Rating must be a number between 1 and 5");

  const recipe = await RecipeModel.findById(recipeId).select("ratings averageRating");
  if (!recipe) throw new Error("Recipe not found");

  const ratings = recipe.ratings || [];
  const idx = ratings.findIndex((r) => r.user.toString() === userId.toString());
  if (idx !== -1) ratings[idx].score = parsed;
  else ratings.push({ user: userId, score: parsed });

  const avg = Math.round((ratings.reduce((s, r) => s + r.score, 0) / ratings.length) * 10) / 10;

  return RecipeModel.findByIdAndUpdate(
    recipeId,
    { $set: { ratings, averageRating: avg } },
    { new: true }
  ).populate(RECIPE_LIST_POPULATE);
};

const getById = async (id) => {
  // Run recipe fetch and comment count in parallel for performance
  const [recipe, commentCount] = await Promise.all([
    RecipeModel.findById(id).populate(RECIPE_POPULATE),
    CommentModel.countDocuments({ recipe: id }),
  ]);
  if (!recipe) throw new Error("Recipe not found");
  return { ...recipe.toObject(), commentCount };
};

const getAll = async (page, limit) => {
  const skip = (page - 1) * limit;
  const [recipes, total] = await Promise.all([
    RecipeModel.find()
      .populate(RECIPE_LIST_POPULATE)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(), // lean() returns plain JS objects — faster for read-only
    RecipeModel.countDocuments(),
  ]);
  return { recipes, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

const getByName = async (name, page, limit) => {
  const skip = (page - 1) * limit;
  // Escape special regex chars to prevent injection, use partial match (no ^ anchor)
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const query   = { title: { $regex: escaped, $options: "i" } };
  const [recipes, total] = await Promise.all([
    RecipeModel.find(query).populate(RECIPE_LIST_POPULATE).skip(skip).limit(limit).lean(),
    RecipeModel.countDocuments(query),
  ]);
  if (recipes.length === 0) throw new Error("No recipes found");
  return { recipes, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

const getByUser = async (name, page, limit) => {
  const skip  = (page - 1) * limit;
  const users = await UserModel.find({ fullName: { $regex: `^${name}`, $options: "i" } }).select("_id");
  if (users.length === 0) throw new Error("User not found");
  const userIds = users.map((u) => u._id);
  const query   = { createdBy: { $in: userIds } };
  const [recipes, total] = await Promise.all([
    RecipeModel.find(query).populate(RECIPE_LIST_POPULATE).skip(skip).limit(limit).lean(),
    RecipeModel.countDocuments(query),
  ]);
  if (recipes.length === 0) throw new Error("No recipes found for this user");
  return { recipes, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

const deleteRecipe = async (id, user) => {
  const recipe = await RecipeModel.findById(id).select("createdBy image");
  if (!recipe) throw new Error("Recipe not found");
  if (!recipe.createdBy.equals(user._id) && !user.role?.includes("admin")) {
    throw new Error("You are not authorized to delete this recipe");
  }
  if (recipe.image?.public_id) await cloudinary.uploader.destroy(recipe.image.public_id);
  await Promise.all([
    RecipeModel.findByIdAndDelete(id),
    CommentModel.deleteMany({ recipe: id }),
  ]);
  return { message: "Recipe deleted successfully" };
};

const getMe = async (currUser, page, limit) => {
  const skip  = (page - 1) * limit;
  const query = { createdBy: currUser._id };
  const [recipes, total] = await Promise.all([
    RecipeModel.find(query)
      .populate("category", "name image")
      .populate("createdBy", "fullName profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    RecipeModel.countDocuments(query),
  ]);
  return { recipes, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

const getTopRecipes = async () => {
  return RecipeModel.find({ averageRating: { $gt: 0 } })
    .sort({ averageRating: -1 })
    .limit(5)
    .populate(RECIPE_LIST_POPULATE)
    .lean();
};

const getRelatedRecipes = async (recipeId, categoryId, limit = 4) => {
  return RecipeModel.find({ category: categoryId, _id: { $ne: recipeId } })
    .sort({ averageRating: -1 })
    .limit(limit)
    .populate(RECIPE_LIST_POPULATE)
    .lean();
};

const getUserRating = async (recipeId, userId) => {
  const recipe = await RecipeModel.findById(recipeId).select("ratings").lean();
  if (!recipe) throw new Error("Recipe not found");
  const found = recipe.ratings.find((r) => r.user.toString() === userId.toString());
  return found ? found.score : null;
};

export default {
  create, update, getById, rateRecipe,
  getAll, getByName, getByUser,
  deleteRecipe, getMe, getTopRecipes,
  getRelatedRecipes, getUserRating,
};

