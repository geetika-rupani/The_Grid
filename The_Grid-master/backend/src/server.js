import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import session from "express-session";
import MongoStore from "connect-mongo";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import challengeRoutes from "./routes/challenges.js";
import scoreboardRoutes from "./routes/scoreboard.js";
import teamRoutes from "./routes/teams.js";
import adminRoutes from "./routes/admin.js";
import activityLogRoutes from "./routes/activityLogs.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback-secret-change-in-prod",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
    }),
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 12 * 60 * 60 * 1000, // 12 hours
    },
  }),
);
app.use(
  cors({
    origin: process.env.FRONTEND_URL?.split(",").map((x) => x.trim()) || [
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/scoreboard", scoreboardRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/activity-logs", activityLogRoutes);

app.use((err, _req, res) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error." });
});

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
