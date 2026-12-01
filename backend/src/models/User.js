import mongoose from "mongoose";

const schema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  role: { type: String, enum: ["user","admin"], default: "user" },
  status: { type: String, enum: ["active","blocked"], default: "active" },
  referralCode: { type: String, unique: true, sparse: true, index: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  lastLogin: Date
}, { timestamps: true });

export default mongoose.model("User", schema);
