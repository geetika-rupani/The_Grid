import express from "express";
import Team from "../models/Team.js";
import User from "../models/User.js";
import Challenge from "../models/Challenge.js";
import Submission from "../models/Submission.js";
import { authRequired, requireRole } from "../middleware/auth.js";
import { hashFlag } from "../utils/flag.js";

const router = express.Router();

// All captain routes require authentication and captain role
router.use(authRequired);
router.use(requireRole("captain"));

// Create team
router.post("/team/create", async (req, res) => {
  const { name, slug, bio, country, avatarUrl } = req.body;

  if (!name || !slug) {
    return res.status(400).json({ message: "Team name and slug are required." });
  }

  try {
    // Check if slug already exists
    const existingTeam = await Team.findOne({ slug: slug.toLowerCase() });
    if (existingTeam) {
      return res.status(409).json({ message: "Team slug already exists." });
    }

    const team = await Team.create({
      name: name.trim(),
      slug: slug.toLowerCase().trim(),
      bio: bio || "",
      country: country || "",
      avatarUrl: avatarUrl || "",
      captain: req.user._id,
      members: [req.user._id],
      score: 0,
    });

    // Update user team
    await User.findByIdAndUpdate(req.user._id, { team: team._id });

    res.status(201).json({
      message: "Team created successfully.",
      team: {
        id: team._id,
        name: team.name,
        slug: team.slug,
        captain: team.captain,
        members: team.members,
        score: team.score,
      },
    });
  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({ message: "Failed to create team." });
  }
});

// Invite member
router.post("/team/invite", async (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ message: "Username is required." });
  }

  try {
    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.team) {
      return res.status(400).json({ message: "User is already in a team." });
    }

    const team = await Team.findById(req.user.team);
    if (!team || team.captain.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You are not the captain of this team." });
    }

    team.members.push(user._id);
    await team.save();

    await User.findByIdAndUpdate(user._id, { team: team._id });

    res.json({ message: "User invited to team successfully." });
  } catch (error) {
    console.error("Invite member error:", error);
    res.status(500).json({ message: "Failed to invite member." });
  }
});

// Remove member
router.delete("/team/remove-member", async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "User ID is required." });
  }

  try {
    const team = await Team.findById(req.user.team);
    if (!team || team.captain.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You are not the captain of this team." });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot remove yourself from the team." });
    }

    team.members = team.members.filter(id => id.toString() !== userId);
    await team.save();

    await User.findByIdAndUpdate(userId, { team: null });

    res.json({ message: "Member removed from team successfully." });
  } catch (error) {
    console.error("Remove member error:", error);
    res.status(500).json({ message: "Failed to remove member." });
  }
});

// Get team details
router.get("/team/details", async (req, res) => {
  try {
    const team = await Team.findById(req.user.team)
      .populate("captain", "username displayName")
      .populate("members", "username displayName");

    if (!team) {
      return res.status(404).json({ message: "Team not found." });
    }

    res.json({
      team: {
        id: team._id,
        name: team.name,
        slug: team.slug,
        bio: team.bio,
        country: team.country,
        avatarUrl: team.avatarUrl,
        captain: team.captain,
        members: team.members,
        score: team.score,
        createdAt: team.createdAt,
      },
    });
  } catch (error) {
    console.error("Get team details error:", error);
    res.status(500).json({ message: "Failed to get team details." });
  }
});

// Submit flag on behalf of team
router.post("/team/submit-flag", async (req, res) => {
  const { challengeId, flag } = req.body;

  if (!challengeId || !flag) {
    return res.status(400).json({ message: "Challenge ID and flag are required." });
  }

  try {
    const challenge = await Challenge.findById(challengeId);
    if (!challenge || !challenge.isActive) {
      return res.status(404).json({ message: "Challenge not found or inactive." });
    }

    const team = await Team.findById(req.user.team);
    if (!team) {
      return res.status(404).json({ message: "Team not found." });
    }

    // Check if already solved
    const existingSubmission = await Submission.findOne({
      challenge: challengeId,
      team: team._id,
      isCorrect: true,
    });

    if (existingSubmission) {
      return res.status(400).json({ message: "Challenge already solved by your team." });
    }

    const isCorrect = await hashFlag(flag) === challenge.flagHash;

    const submission = await Submission.create({
      challenge: challengeId,
      user: req.user._id,
      team: team._id,
      isCorrect,
    });

    if (isCorrect) {
      team.score += challenge.value;
      await team.save();
    }

    res.json({
      message: isCorrect ? "Flag accepted!" : "Incorrect flag.",
      isCorrect,
      points: isCorrect ? challenge.value : 0,
    });
  } catch (error) {
    console.error("Submit flag error:", error);
    res.status(500).json({ message: "Failed to submit flag." });
  }
});

export default router;