
import mongoose from "mongoose";

const schema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workspace",
    required: true,
    index: true
  },
  purchasedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  keyHash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  planType: {
    type: String,
    enum: ["daily", "yearly", "lifetime"],
    required: true
  },
  days: {
    type: Number,
    default: null
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ["issued", "active", "expired", "revoked"],
    default: "issued",
    index: true
  },
  purchasedAt: {
    type: Date,
    default: Date.now
  },
  activatedAt: {
    type: Date,
    default: null
  },
  expiresAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

export default mongoose.model("License", schema);
