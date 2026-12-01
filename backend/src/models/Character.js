
import mongoose from "mongoose";

const schema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Workspace",
    required: true,
    index: true
  },

  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60
  },

  description: {
    type: String,
    default: "",
    maxlength: 1200
  },

  persona: {
    type: String,
    default: "Người dẫn livestream thân thiện, tự nhiên và duyên dáng.",
    maxlength: 3000
  },

  language: {
    type: String,
    default: "vi-VN"
  },

  voiceId: {
    type: String,
    default: ""
  },

  voiceName: {
    type: String,
    default: ""
  },

  avatarUrl: {
    type: String,
    default: ""
  },

  // Ảnh nền riêng của từng nhân vật
  backgroundUrl: {
    type: String,
    default: "",
    trim: true,
    maxlength: 2000
  },

  // Avatar ID trên nền tảng HeyGen LiveAvatar
  liveAvatarId: {
    type: String,
    default: "",
    trim: true
  },

  visualPrompt: {
    type: String,
    default: ""
  },

  mode: {
    type: String,
    enum: ["story", "seller", "hybrid"],
    default: "hybrid"
  },

  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

export default mongoose.model("Character", schema);
