import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { authRequired } from "../middleware/auth.js";
import { logActivity } from "./activityLogs.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  const { username, displayName, password } = req.body;

  console.log("Signup attempt:", { username, displayName, hasPassword: !!password });

  if (!username || !displayName || !password) {
    return res
      .status(400)
      .json({ message: "Username, display name, and password are required." });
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
    // Check if username already exists
    const existingUser = await User.findOne({
      username: username.toLowerCase(),
    });

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Username already exists." });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      username: username.toLowerCase(),
      displayName: displayName.trim(),
      passwordHash,
      role: "player", // Default role
      team: null, // No team initially
    });

    console.log("User created successfully:", user.username);

    // Log activity
    await logActivity(user._id, "signup", `User ${user.username} signed up`);

    return res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        team: user.team,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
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

  if (!user) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  // Create session
  req.session.userId = user._id.toString();

  // Log activity
  await logActivity(user._id, "login", `User ${user.username} logged in`);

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
  // Log activity before destroying session
  await logActivity(req.user._id, "logout", `User ${req.user.username} logged out`);

  req.session.destroy((err) => {
    if (err) {
      console.error("Session destroy error:", err);
      return res.status(500).json({ message: "Failed to logout." });
    }
    res.clearCookie("connect.sid");
    return res.json({ message: "Logged out successfully." });
  });
});

export default router;
