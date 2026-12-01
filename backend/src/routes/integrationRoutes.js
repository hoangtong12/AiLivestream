import { Router } from "express";
const router = Router();

router.get("/tiktok/status", (req, res) => {
  const configured = Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET);
  const enabled = process.env.TIKTOK_LIVE_ENABLED === "true";
  res.json({
    provider: "TikTok",
    configured,
    enabled,
    status: enabled && configured ? "credentials_configured_pending_authorization_check" : "not_connected",
    message: "Cần đăng ký ứng dụng, được TikTok cấp quyền phù hợp và triển khai OAuth/API chính thức. Không có quyền LIVE thì hệ thống không thể tự phát hoặc đọc bình luận."
  });
});

export default router;
