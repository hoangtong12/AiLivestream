import dns from "node:dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

import "express-async-errors";
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import { protect } from "./middleware/auth.js";
import authRoutes from "./routes/authRoutes.js";
import characterRoutes from "./routes/characterRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";
import liveAvatarRoutes from "./routes/liveAvatarRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import User from "./models/User.js";
import Workspace from "./models/Workspace.js";
import bcrypt from "bcryptjs";
import licenseRoutes from "./routes/licenseRoutes.js";

const app = express();
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(s => s.trim()), credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: "draft-7", legacyHeaders: false });
app.use("/api", limiter);
app.get("/api/health", (req, res) => res.json({ success: true, service: "AI LiveSeller API", status: "running", time: new Date().toISOString() }));
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/characters", protect, characterRoutes);
app.use("/api/licenses", protect, licenseRoutes);
app.use("/api/ai", protect, aiRoutes);
app.use("/api/integrations", protect, integrationRoutes);
app.use("/api/liveavatar", protect, liveAvatarRoutes);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Lỗi máy chủ" });
});
app.use((req, res) => res.status(404).json({ message: "API endpoint không tồn tại" }));

const port = process.env.PORT || 5000;
async function ensureAdmin(){
  const email=String(process.env.ADMIN_EMAIL||"").trim().toLowerCase();
  const password=String(process.env.ADMIN_PASSWORD||"");
  if(!email||!password)return;
  let admin=await User.findOne({email});
  if(admin){admin.role="admin";admin.password=await bcrypt.hash(password,12);await admin.save();return}
  const username=String(process.env.ADMIN_USERNAME||"admin").trim();
  const workspace=await Workspace.create({name:"AI LiveSeller Admin",owner:new (await import("mongoose")).default.Types.ObjectId(),slug:`admin-${Date.now().toString(36)}`}).catch(()=>null);
  if(!workspace)return;
  admin=await User.create({username,email,password:await bcrypt.hash(password,12),workspaceId:workspace._id,role:"admin",referralCode:`ADMIN${Date.now().toString(36).toUpperCase()}`});
  workspace.owner=admin._id;await workspace.save();
  const {default:Wallet}=await import("./models/Wallet.js");await Wallet.create({userId:admin._id,balance:0});
  console.log("Admin account initialized from environment");
}
connectDB().then(async()=>{await ensureAdmin();app.listen(port, () => console.log(`AI LiveSeller API listening on ${port}`))}).catch(err => {
  console.error("Startup failed:", err);
  process.exit(1);
});
