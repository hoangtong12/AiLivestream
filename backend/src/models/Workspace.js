import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  slug: { type: String, required: true, unique: true },
  plan: { type: String, enum: ["free","starter","pro","business"], default: "free" },
  status: { type: String, enum: ["active","suspended"], default: "active" },
  settings: {
    language: { type: String, default: "vi" },
    timezone: { type: String, default: "Asia/Ho_Chi_Minh" }
  }
}, { timestamps: true });

export default mongoose.model("Workspace", schema);
