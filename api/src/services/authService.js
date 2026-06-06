import userModel from "../models/User.js";
import bcrypt from "bcryptjs";

const register = async (data) => {
  const existing = await userModel.findOne({ email: data.email });
  if (existing) {
    const err = new Error("An account with this email already exists.");
    err.statusCode = 409;
    throw err;
  }

  const hashedPassword = bcrypt.hashSync(data.password, 10);
  const userData = await userModel.create({
    fullName: data.fullName,
    email: data.email,
    password: hashedPassword,
  });

  const userObj = userData.toObject();
  delete userObj.password;
  return userObj;
};

const login = async (data) => {
  if (!data.email || !data.password) {
    const err = new Error("Please provide both email and password.");
    err.statusCode = 400;
    throw err;
  }

  const userData = await userModel.findOne({ email: data.email });
  if (!userData) {
    const err = new Error("Incorrect email or password.");
    err.statusCode = 401;
    throw err;
  }

  const isPasswordMatch = bcrypt.compareSync(data.password, userData.password);
  if (!isPasswordMatch) {
    const err = new Error("Incorrect email or password.");
    err.statusCode = 401;
    throw err;
  }

  const userObj = userData.toObject();
  delete userObj.password;
  return userObj;
};

export default { register, login };

