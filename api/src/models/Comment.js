import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, "Comment content is required"],
    trim: true,
    minlength: [1, "Comment cannot be empty"],
    maxlength: [1000, "Comment cannot exceed 1000 characters"],
  },
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Recipe",
    required: [true, "Recipe is required"],
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index for fast paginated comment lookups per recipe
commentSchema.index({ recipe: 1, createdAt: -1 });

const commentModel = mongoose.model("Comment", commentSchema);

export default commentModel;

