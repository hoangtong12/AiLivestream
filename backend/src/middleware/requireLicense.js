
import License from "../models/License.js";

export async function requireLicense(req, res, next) {
  try {
    const now = new Date();

    const license = await License.findOne({
      workspaceId: req.workspace._id,
      status: "active",
      activatedAt: { $ne: null },
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } }
      ]
    }).sort({ expiresAt: -1 });

    if (!license) {
      return res.status(403).json({
        code: "LICENSE_REQUIRED",
        message: "Workspace chưa có bản quyền AI hợp lệ. Vui lòng mua và kích hoạt key để sử dụng."
      });
    }

    req.license = license;
    next();
  } catch (error) {
    console.error("License middleware error:", error);
    return res.status(500).json({
      message: "Không thể kiểm tra bản quyền"
    });
  }
}
