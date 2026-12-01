import mongoose from "mongoose";

const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  characterId: { type: mongoose.Schema.Types.ObjectId, ref: "Character", required: true },
  title: { type: String, required: true },
  mode: { type: String, enum: ["story","seller","hybrid"], default: "hybrid" },
  status: { type: String, enum: ["draft","scheduled","ready","running","stopped","failed"], default: "draft" },
  continuity: { type: String, default: "" },
  startedAt: Date,
  endedAt: Date
}, { timestamps: true });

export default mongoose.model("LiveSession", schema);
