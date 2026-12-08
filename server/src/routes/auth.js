import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models.js";
import { protect } from "../middleware.js";

const r = Router();

const token = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured on the API service");
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const safe = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

r.post("/register", async (req, res, next) => {
  try {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
    }

    // Correct email validation: use regex character classes, not escaped backslashes.
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return res.status(409).json({ message: "This email is already registered. Please log in instead." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });

    // Sign before responding; missing JWT configuration is reported as a server error.
    const accessToken = token(user._id);
    return res.status(201).json({ token: accessToken, user: safe(user) });
  } catch (error) {
    console.error("Registration failed:", {
      name: error?.name,
      code: error?.code,
      message: error?.message,
      // Stack is useful in Render logs; never log request body or password.
      stack: error?.stack,
    });

    if (error?.code === 11000) {
      return res.status(409).json({ message: "This email is already registered. Please log in instead." });
    }

    if (error?.name === "ValidationError") {
      return res.status(400).json({ message: "Some registration details are invalid." });
    }

    if (
      error?.name === "MongoServerSelectionError" ||
      error?.name === "MongooseServerSelectionError" ||
      error?.name === "MongoNetworkError"
    ) {
      return res.status(503).json({ message: "Database is temporarily unavailable. Please try again shortly." });
    }

    return next(error);
  }
});

r.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    return res.json({ token: token(user._id), user: safe(user) });
  } catch (error) {
    return next(error);
  }
});

r.get("/me", protect, (req, res) => res.json({ user: safe(req.user) }));

r.patch("/me", protect, async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
    }
    req.user.name = name;
    await req.user.save();
    return res.json({ user: safe(req.user) });
  } catch (error) {
    return next(error);
  }
});

export default r;
