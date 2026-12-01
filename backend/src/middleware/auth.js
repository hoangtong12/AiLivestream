import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Workspace from "../models/Workspace.js";

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Vui lòng đăng nhập" });
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user || user.status !== "active") return res.status(401).json({ message: "Tài khoản không hợp lệ hoặc đã bị khóa" });
    const workspace = await Workspace.findById(user.workspaceId);
    if (!workspace || workspace.status !== "active") return res.status(403).json({ message: "Workspace không hoạt động" });
    req.user = user;
    req.workspace = workspace;
    next();
  } catch {
    return res.status(401).json({ message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn" });
  }
}
