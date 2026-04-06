import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: ["login", "challenge_submission", "team_creation"],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    details: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

activityLogSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.model("ActivityLog", activityLogSchema);