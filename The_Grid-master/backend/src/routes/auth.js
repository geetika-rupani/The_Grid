import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authRequired } from "../middleware/auth.js";
import { logActivity } from "./activityLogs.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  const { username, email, displayName, password, role = "player" } = req.body;

  if (!username || !email || !displayName || !password) {
    return res
      .status(400)
      .json({ message: "Username, email, display name, and password are required." });
  }

  const validRoles = ["player", "captain"];
  if (!validRoles.includes(role)) {
    return res
      .status(400)
      .json({ message: "Invalid role. Must be 'player' or 'captain'." });
  }

  if (username.length < 3) {
    return res
      .status(400)
      .json({ message: "Username must be at least 3 characters long." });
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res
      .status(400)
      .json({ message: "Username can only contain letters, numbers, and underscores." });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters long." });
  }

  try {
    // Check if username or email already exists
    const existingUser = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: email.toLowerCase() }
      ]
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Username or email already exists." });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      displayName: displayName.trim(),
      passwordHash,
      role: role, // Use the role from request
      team: null, // No team initially
    });

    const token = jwt.sign(
      { sub: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    return res.status(201).json({
      token,
      message: "Account created successfully.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        team: user.team,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return res
      .status(500)
      .json({ message: "Failed to create account. Please try again." });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required." });
  }

  const user = await User.findOne({
    username: username.toLowerCase(),
  }).populate("team", "name slug");

  if (!user || user.isBanned) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  const token = jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  // Log activity
  await logActivity(user._id, "login", `User ${user.username} logged in`);

  return res.json({
    token,
    user: {
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      team: user.team,
    },
  });
});

router.get("/me", authRequired, async (req, res) => {
  const user = req.user;
  return res.json({
    user: {
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      team: user.team,
    },
  });
});

router.post("/logout", authRequired, async (req, res) => {
  await logActivity(req.user._id, "logout", `User ${req.user.username} logged out`);
  return res.json({ message: "Logged out successfully." });
});

export default router;
