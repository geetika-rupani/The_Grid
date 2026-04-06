import User from "../models/User.js";

export async function authRequired(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized: no session." });
  }

  try {
    const user = await User.findById(req.session.userId).populate("team", "name slug");
    if (!user) {
      return res.status(401).json({ message: "Unauthorized: user not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res
        .status(403)
        .json({ message: "Forbidden: insufficient permissions." });
    }
    next();
  };
}
