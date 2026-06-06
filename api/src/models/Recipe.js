import mongoose from "mongoose";

const recipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  description: { type: String, trim: true },
  ingredients: [{ type: String, trim: true }],
  instructions: {
    type: [String],
    required: [true, "Instructions are required"],
  },
  preparationTime: {
    type: Number,
    required: [true, "Preparation time is required"],
    min: 0,
  }, // in minutes
  cookingTime: { type: Number, default: 0, min: 0 }, // in minutes
  servings: {
    type: Number,
    required: [true, "Servings is required"],
    min: 1,
  },
  nutrients: [{ type: String, trim: true }],
  tags: [{ type: String, trim: true, lowercase: true }],
  image: {
    url: { type: String, default: "" },
    public_id: { type: String, default: "" },
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Category is required"],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
  },
  ratings: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User is required"],
      },
      score: {
        type: Number,
        required: [true, "Score is required"],
        min: 1,
        max: 5,
      },
    },
  ],
  averageRating: { type: Number, default: 0 },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

// Virtual: total time = prep + cook
recipeSchema.virtual("totalTime").get(function () {
  return (this.preparationTime || 0) + (this.cookingTime || 0);
});

// Include virtuals when converting to JSON/Object
recipeSchema.set("toJSON",   { virtuals: true });
recipeSchema.set("toObject", { virtuals: true });

// Unique recipe title per user
recipeSchema.index({ title: 1, createdBy: 1 }, { unique: true });

// Full-text search index on title, description and tags
recipeSchema.index({ title: "text", description: "text", tags: "text" });

const recipeModel = mongoose.model("Recipe", recipeSchema);

export default recipeModel;

