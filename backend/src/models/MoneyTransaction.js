import mongoose from "mongoose";

const schema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },

  type: {
    type: String,
    enum: ["deposit", "withdrawal", "referral", "admin_adjustment"],
    required: true
  },

  amount: {
    type: Number,
    required: true,
    min: 1
  },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  note: {
    type: String,
    default: ""
  },

  transferCode: {
    type: String,
    unique: true,
    sparse: true
  },

  bankName: String,
  bankAccount: String,
  accountHolder: String,

  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  reviewedAt: Date,

  idempotencyKey: {
    type: String,
    unique: true,
    sparse: true
  }
}, { timestamps: true });

export default mongoose.model("MoneyTransaction", schema);