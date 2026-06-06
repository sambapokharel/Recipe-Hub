import categoryService from "../services/categoryService.js";

const createCategory = async (req, res) => {
  try {
    const data = await categoryService.createCategory(req.body, req.file);
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await categoryService.getAllCategories();
    // Always return array — even if empty — so frontend doesn't break
    res.status(200).json(categories);
  } catch (error) {
    // "No categories found" is not a server error — return empty array
    if (error.message === "No categories found") {
      return res.status(200).json([]);
    }
    res.status(500).json({ message: error.message });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    res.status(200).json(category);
  } catch (error) {
    const status = error.message.includes("not found") ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const data = await categoryService.updateCategory(req.params.id, req.file, req.body);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    await categoryService.deleteCategory(req.params.id);
    res.status(200).json({ message: "Category deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCategoryByName = async (req, res) => {
  try {
    const data = await categoryService.getByName(req.params.name);
    res.status(200).json(data);
  } catch (error) {
    const status = error.message.includes("No categories") ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
};

export default {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryByName,
};

