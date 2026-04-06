import express from "express";
import ActivityLog from "../models/ActivityLog.js";
import { authRequired, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Create activity log entry (internal use)
export async function logActivity(userId, action, details = "") {
  try {
    await ActivityLog.create({
      userId,
      action,
      details,
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}

// Get activity logs (admin only)
router.get("/", authRequired, requireRole("gm"), async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    ActivityLog.find({})
      .populate("userId", "username displayName")
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ActivityLog.countDocuments(),
  ]);

  res.json({
    logs: logs.map(log => ({
      id: log._id,
      user: {
        id: log.userId._id,
        username: log.userId.username,
        displayName: log.userId.displayName,
      },
      action: log.action,
      timestamp: log.timestamp,
      details: log.details,
    })),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export default router;