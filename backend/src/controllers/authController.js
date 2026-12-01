import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Workspace from "../models/Workspace.js";
import Wallet from "../models/Wallet.js";
import MoneyTransaction from "../models/MoneyTransaction.js";
import PlatformSetting from "../models/PlatformSetting.js";

const tokenFor = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const referralCode = () => `ALS${Math.random().toString(36).slice(2,9).toUpperCase()}`;
const slug = value => `${value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "studio"}-${Date.now().toString(36)}`;

export async function register(req, res) {
  let user;
  try {
    const username = String(req.body.username || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const workspaceName = String(req.body.workspaceName || `${username} Studio`).trim().slice(0, 100);
    const referralInput = String(req.body.referralCode || "").trim().toUpperCase();
    if (username.length < 3 || username.length > 30) return res.status(400).json({ message: "Tên người dùng phải từ 3 đến 30 ký tự" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Email không hợp lệ" });
    if (password.length < 8 || password.length > 72) return res.status(400).json({ message: "Mật khẩu phải từ 8 đến 72 ký tự" });
    if (await User.exists({ email })) return res.status(409).json({ message: "Email đã được sử dụng" });

    let referrer = null;
    if (referralInput) { referrer = await User.findOne({ referralCode: referralInput, status: "active" }); if (!referrer) return res.status(400).json({ message: "Mã giới thiệu không hợp lệ" }); }
    user = await User.create({ username, email, password: await bcrypt.hash(password, 12), workspaceId: new mongoose.Types.ObjectId(), referralCode: referralCode(), referredBy: referrer?._id || null });
    await Wallet.create({ userId: user._id, balance: 0 });
    const workspace = await Workspace.create({ name: workspaceName, owner: user._id, slug: slug(username) });
    user.workspaceId = workspace._id;
    await user.save();
    if (referrer) {
      const config = await PlatformSetting.findOne({ key: "referralCommission" });
      const commission = Number(config?.value ?? process.env.DEFAULT_REFERRAL_COMMISSION ?? 30000);
      if (commission > 0) {
        await Wallet.findOneAndUpdate({ userId: referrer._id }, { $inc: { balance: commission } }, { upsert: true });
        await MoneyTransaction.create({ userId: referrer._id, type: "referral", amount: commission, status: "approved", note: `Hoa hồng giới thiệu thành viên ${username} (${email})` });
      }
    }

    return res.status(201).json({
      token: tokenFor(user._id),
      user: { id: user._id, username, email, role: user.role, referralCode: user.referralCode },
      workspace: { id: workspace._id, name: workspace.name, plan: workspace.plan }
    });
  } catch (e) {
    if (user) await User.findByIdAndDelete(user._id).catch(() => {});
    console.error("register:", e);
    return res.status(500).json({ message: "Không thể tạo tài khoản" });
  }
}

export async function login(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Email hoặc mật khẩu không chính xác" });
    if (user.status !== "active") return res.status(403).json({ message: "Tài khoản đã bị khóa" });
    const workspace = await Workspace.findById(user.workspaceId);
    if (!workspace || workspace.status !== "active") return res.status(403).json({ message: "Workspace không hoạt động" });
    user.lastLogin = new Date();
    await user.save();
    return res.json({
      token: tokenFor(user._id),
      user: { id: user._id, username: user.username, email: user.email, role: user.role, referralCode: user.referralCode },
      workspace: { id: workspace._id, name: workspace.name, plan: workspace.plan }
    });
  } catch (e) {
    console.error("login:", e);
    return res.status(500).json({ message: "Không thể đăng nhập" });
  }
}

export async function me(req, res) {
  res.json({
    user: { id: req.user._id, username: req.user.username, email: req.user.email, role: req.user.role, referralCode: req.user.referralCode },
    workspace: { id: req.workspace._id, name: req.workspace.name, plan: req.workspace.plan, status: req.workspace.status }
  });
}
