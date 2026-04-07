import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    bio: { type: String, default: "" },
    country: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    captain: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    score: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("Team", teamSchema);
