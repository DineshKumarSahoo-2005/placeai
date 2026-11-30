const bcrypt = require("bcrypt");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const jwt = require("jsonwebtoken");

// Register a new user
const registerUser = async ({ name, email, password, role }) => {
  // Public registration is restricted to student and company
  const allowedRoles = ["student", "company"];

  if (!allowedRoles.includes(role)) {
    throw new AppError("Invalid registration role", 400);
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError("User with this email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });

  return user;
};

// Login existing user
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!process.env.JWT_SECRET) {
    throw new AppError("Authentication configuration error", 500);
  }

  const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

  return {
    user,
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
