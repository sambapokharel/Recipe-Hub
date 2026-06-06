import CommentModel from "../models/Comment.js";
import RecipeModel from "../models/Recipe.js";
import UserModel from "../models/User.js";
import mongoose from "mongoose";

const create = async (recipeId, userId, content) => {
  if (!mongoose.Types.ObjectId.isValid(recipeId)) {
    throw new Error("Invalid recipe ID");
  }

  const recipe = await RecipeModel.findById(recipeId);
  if (!recipe) throw new Error("Recipe not found");

  const user = await UserModel.findById(userId);
  if (!user) throw new Error("User not found");

  const comment = await CommentModel.create({ content, recipe: recipeId, user: userId });

  return CommentModel.findById(comment._id).populate("user", "fullName profileImage");
};

const getByRecipeId = async (recipeId, page = 1, limit = 10) => {
  if (!mongoose.Types.ObjectId.isValid(recipeId)) {
    throw new Error("Invalid recipe ID");
  }

  const skip = (page - 1) * limit;
  const [comments, total] = await Promise.all([
    CommentModel.find({ recipe: recipeId })
      .populate("user", "fullName profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    CommentModel.countDocuments({ recipe: recipeId }),
  ]);

  return {
    comments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
};

const getCommentCount = async (recipeId) => {
  if (!mongoose.Types.ObjectId.isValid(recipeId)) {
    throw new Error("Invalid recipe ID");
  }
  return CommentModel.countDocuments({ recipe: recipeId });
};

const update = async (commentId, userId, newContent) => {
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new Error("Invalid comment ID");
  }

  const comment = await CommentModel.findById(commentId);
  if (!comment) throw new Error("Comment not found");

  if (!comment.user.equals(userId)) {
    throw new Error("You are not authorized to update this comment");
  }

  comment.content = newContent;
  comment.updatedAt = new Date();
  await comment.save();

  return CommentModel.findById(comment._id).populate("user", "fullName profileImage");
};

const remove = async (commentId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new Error("Invalid comment ID");
  }

  const comment = await CommentModel.findById(commentId);
  if (!comment) throw new Error("Comment not found");

  if (!comment.user.equals(userId)) {
    throw new Error("You are not authorized to delete this comment");
  }

  await CommentModel.findByIdAndDelete(commentId);
  return { message: "Comment deleted successfully" };
};

const getCurrentUserComments = async (currUser, page, limit) => {
  const skip  = (page - 1) * limit;
  const query = { user: currUser._id };

  const [comments, total] = await Promise.all([
    CommentModel.find(query)
      .populate("recipe", "title image")
      .populate("user", "fullName profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    CommentModel.countDocuments(query),
  ]);

  return {
    comments,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

export default {
  create,
  getByRecipeId,
  getCommentCount,
  update,
  remove,
  getCurrentUserComments,
};

