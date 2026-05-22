import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../config/db.js";

// Helper function to create JWT Token
const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "super_secret_jwt_key_12345", { expiresIn: '7d' });
};

// @desc    Register a new user
// @route   POST /api/user/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error("Please provide name, email and password.");
    }

    // Checking if user already exists
    const exists = await db.User.findOne({ email });
    if (exists) {
      res.status(400);
      throw new Error("User already exists with this email.");
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400);
      throw new Error("Please enter a valid email address.");
    }

    // Password length validation
    if (password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters long.");
    }

    // Hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Creating User
    const user = await db.User.create({
      name,
      email,
      password: hashedPassword,
      cartData: {},
      role: 'User'
    });

    const token = createToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/user/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Please provide email and password.");
    }

    const user = await db.User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error("User does not exist.");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400);
      throw new Error("Invalid credentials.");
    }

    const token = createToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Admin login
// @route   POST /api/user/admin
// @access  Public
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const adminEmail = process.env.ADMIN_EMAIL || "admin@forever.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123forever";

    if (email === adminEmail && password === adminPassword) {
      // Sign token as admin
      const token = jwt.sign(
        { email, isAdmin: true },
        process.env.JWT_SECRET || "super_secret_jwt_key_12345",
        { expiresIn: '1d' }
      );
      res.json({ success: true, token });
    } else {
      res.status(401);
      throw new Error("Invalid admin credentials.");
    }

  } catch (error) {
    next(error);
  }
};

export { loginUser, registerUser, adminLogin };
