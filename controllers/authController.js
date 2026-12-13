const bcrypt = require("bcrypt");
const { createUser, findUserByEmail } = require("../models/userModel");
const generateToken = require("../utils/generateToken");
const appEvents = require("../events/eventEmitter");

const SALT_ROUNDS = 10;

/**
 * Validate basic email format.
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * POST /api/auth/signup
 * Register a new user with default role "user".
 */
async function signup(req, res) {
  try {
    const { username, email, password, role } = req.body;

    // Prevent users from assigning themselves an elevated role
    if (role !== undefined && role !== "user") {
      return res.status(403).json({
        message: "Forbidden. You cannot assign yourself an admin role.",
      });
    }

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Username, email, and password are required.",
      });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    // Check if an account already exists with this email
    const existingUser = await findUserByEmail(cleanEmail);
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // Hash the password before saving to MongoDB
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser = await createUser({
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      role: "user", // Always enforce default role
    });

    const userResponse = {
      id: newUser._id.toString(),
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
    };

    appEvents.emit("userRegistered", userResponse);

    return res.status(201).json({
      message: "User registered successfully",
      user: userResponse,
    });
  } catch (error) {
    // Handle MongoDB duplicate key error in case of concurrent requests
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    console.error("Signup error:", error.message);
    return res.status(500).json({
      message: "Internal server error during signup.",
    });
  }
}

/**
 * POST /api/auth/login
 * Authenticate an existing user and return a signed JWT.
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await findUserByEmail(cleanEmail);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Compare plain password with stored bcrypt hash
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user);

    const userResponse = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    };

    appEvents.emit("userLoggedIn", userResponse);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      message: "Internal server error during login.",
    });
  }
}

module.exports = {
  signup,
  login,
};
