import userService from "../services/userService.js";

// Update current logged-in user (uses req.user._id — no /:id param needed)
const updateUser = async (req, res) => {
  try {
    const currUserId = req.user._id;
    const data = await userService.update(
      currUserId.toString(),
      currUserId.toString(),
      req.body,
      req.file
    );
    res.status(200).json(data);
  } catch (error) {
    const status = error.statusCode || 500;
    res.status(status).json({ message: error.message });
  }
};

// Delete user by ID (admin or self)
const deleteUser = async (req, res) => {
  try {
    const currUser = req.user;
    const userId   = req.params.id;
    await userService.remove(userId, currUser);
    res.status(200).json({ message: "User successfully removed." });
  } catch (error) {
    const status = error.statusCode || 500;
    res.status(status).json({ message: error.message });
  }
};

// Get current logged-in user profile
const getCurrentUser = async (req, res) => {
  try {
    const data = await userService.getMe(req.user._id);
    res.status(200).json(data);
  } catch (error) {
    const status = error.statusCode || 500;
    res.status(status).json({ message: error.message });
  }
};

export default { updateUser, deleteUser, getCurrentUser };

