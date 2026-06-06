import commentService from "../services/commentService.js";

const createComment = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const { content }  = req.body;
    const userId       = req.user._id;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const comment = await commentService.create(recipeId, userId, content.trim());
    res.status(201).json(comment);
  } catch (error) {
    const status = error.message.includes("not found") ? 404
      : error.message.includes("Invalid") ? 400
      : 500;
    res.status(status).json({ message: error.message });
  }
};

const getCommentsByRecipeId = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const page  = parseInt(req.query.page)  || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50); // cap at 50
    const data  = await commentService.getByRecipeId(recipeId, page, limit);
    res.status(200).json(data);
  } catch (error) {
    const status = error.message.includes("Invalid") ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

const getCommentCount = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const count = await commentService.getCommentCount(recipeId);
    res.status(200).json({ count });
  } catch (error) {
    const status = error.message.includes("Invalid") ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
};

const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { content }   = req.body;
    const userId        = req.user._id;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const updated = await commentService.update(commentId, userId, content.trim());
    res.status(200).json(updated);
  } catch (error) {
    const status = error.message.includes("not authorized") ? 403
      : error.message.includes("not found") ? 404
      : error.message.includes("Invalid") ? 400
      : 500;
    res.status(status).json({ message: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId        = req.user._id;

    const result = await commentService.remove(commentId, userId);
    res.status(200).json(result);
  } catch (error) {
    const status = error.message.includes("not authorized") ? 403
      : error.message.includes("not found") ? 404
      : error.message.includes("Invalid") ? 400
      : 500;
    res.status(status).json({ message: error.message });
  }
};

const getLoggedInUserComments = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 15;
    const data  = await commentService.getCurrentUserComments(req.user, page, limit);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default {
  createComment,
  getCommentsByRecipeId,
  getCommentCount,
  updateComment,
  deleteComment,
  getLoggedInUserComments,
};

