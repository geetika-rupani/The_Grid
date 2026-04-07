import express from "express";
import Challenge from "../models/Challenge.js";
import Team from "../models/Team.js";
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import { authRequired, requireRole } from "../middleware/auth.js";
import { hashFlag } from "../utils/flag.js";

const router = express.Router();

router.use(authRequired, requireRole("admin"));

router.get("/stats", async (_req, res) => {
  const [teamCount, userCount, challengeCount, submissionCount] =
    await Promise.all([
      Team.countDocuments(),
      User.countDocuments({ role: "player" }),
      Challenge.countDocuments({ isActive: true }),
      Submission.countDocuments(),
    ]);

  res.json({
    stats: { teamCount, userCount, challengeCount, submissionCount },
  });
});

router.get("/challenges", async (_req, res) => {
  const list = await Challenge.find({}).sort({ createdAt: -1 }).lean();
  res.json({
    challenges: list.map((item) => ({
      id: item._id,
      name: item.name,
      category: item.category,
      value: item.value,
      description: item.description,
      isActive: item.isActive,
    })),
  });
});

router.post("/challenges", async (req, res) => {
  const { name, category, value, description, flag } = req.body;
  if (!name || !category || !value || !flag) {
    return res
      .status(400)
      .json({ message: "name, category, value, and flag are required." });
  }

  const challenge = await Challenge.create({
    name,
    category,
    value: Number(value),
    description: description || "",
    flagHash: hashFlag(flag),
    isActive: true,
  });

  res.status(201).json({
    challenge: {
      id: challenge._id,
      name: challenge.name,
      category: challenge.category,
      value: challenge.value,
      description: challenge.description,
      isActive: challenge.isActive,
    },
  });
});

router.put("/challenges/:id", async (req, res) => {
  const { name, category, value, description, flag, isActive } = req.body;
  const update = {
    ...(name !== undefined ? { name } : {}),
    ...(category !== undefined ? { category } : {}),
    ...(value !== undefined ? { value: Number(value) } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
  };

  if (flag) {
    update.flagHash = hashFlag(flag);
  }

  const challenge = await Challenge.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  }).lean();

  if (!challenge) {
    return res.status(404).json({ message: "Challenge not found." });
  }

  res.json({
    challenge: {
      id: challenge._id,
      name: challenge.name,
      category: challenge.category,
      value: challenge.value,
      description: challenge.description,
      isActive: challenge.isActive,
    },
  });
});

router.delete("/challenges/:id", async (req, res) => {
  const deleted = await Challenge.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Challenge not found." });
  }

  await Submission.deleteMany({ challenge: deleted._id });

  res.json({ message: "Challenge deleted." });
});

// Get all users
router.get("/users", async (_req, res) => {
  try {
    const users = await User.find({})
      .populate("team", "name")
      .select("-passwordHash");

    res.json({ users });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Failed to get users." });
  }
});

// Ban/unban user
router.patch("/ban-user", async (req, res) => {
  const { userId, isBanned } = req.body;

  if (!userId || isBanned === undefined) {
    return res.status(400).json({ message: "User ID and ban status are required." });
  }

  try {
    const user = await User.findByIdAndUpdate(userId, { isBanned }, { new: true });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({
      message: `User ${isBanned ? "banned" : "unbanned"} successfully.`,
      user: {
        id: user._id,
        username: user.username,
        isBanned: user.isBanned,
      },
    });
  } catch (error) {
    console.error("Ban user error:", error);
    res.status(500).json({ message: "Failed to update user ban status." });
  }
});

// Get submissions
router.get("/submissions", async (_req, res) => {
  try {
    const submissions = await Submission.find({})
      .populate("user", "username displayName")
      .populate("team", "name")
      .populate("challenge", "name category value")
      .sort({ createdAt: -1 });

    res.json({ submissions });
  } catch (error) {
    console.error("Get submissions error:", error);
    res.status(500).json({ message: "Failed to get submissions." });
  }
});

// Game control (placeholder for start/stop/reset)
router.post("/game-control", async (req, res) => {
  const { action } = req.body; // start, stop, reset

  if (!["start", "stop", "reset"].includes(action)) {
    return res.status(400).json({ message: "Invalid action. Must be start, stop, or reset." });
  }

  // Implement game control logic here
  // For now, just return success

  res.json({ message: `Game ${action} action executed.` });
});

export default router;
