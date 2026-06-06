import authService from "../services/authService.js";
import jwt from "../utils/jwt.js";

const registerUser = async (req, res) => {
  try {
    const input = req.body;

    if (!input.confirmPassword)
      return res.status(400).json({ message: "Confirm Password is required!" });

    if (input.confirmPassword !== input.password)
      return res.status(400).json({ message: "Passwords do not match!" });

    const registeredUser = await authService.register(input);
    // Use "token" key so frontend localStorage.getItem('token') works correctly
    const token = jwt.createJwt(registeredUser);

    res.cookie("authToken", token, { maxAge: 86400 * 1000 * 7, httpOnly: true });
    res.status(201).json({ ...registeredUser, token });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const input = req.body;
    const loggedUser = await authService.login(input);
    // Use "token" key so frontend localStorage.getItem('token') works correctly
    const token = jwt.createJwt(loggedUser);

    res.cookie("authToken", token, { maxAge: 86400 * 1000 * 7, httpOnly: true });
    res.status(200).json({ ...loggedUser, token });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export default { registerUser, loginUser };

