
import crypto from "node:crypto";
import License from "../models/License.js";
import Wallet from "../models/Wallet.js";

function hashKey(key) {
  return crypto.createHash("sha256").update(key).digest("hex");
}

function generateKey() {
  const raw = crypto.randomBytes(8).toString("hex").toUpperCase();
  return "ALS-" + raw.match(/.{1,4}/g).join("-");
}

function getPlan(planType, days) {
  if (planType === "daily") {
    const count = Number(days);

    if (!Number.isInteger(count) || count < 3 || count > 3650) {
      return {
        error: "Gói theo ngày yêu cầu tối thiểu 3 ngày và tối đa 3650 ngày."
      };
    }

    return {
      days: count,
      amount: count * 50000
    };
  }

  if (planType === "yearly") {
    return {
      days: 365,
      amount: 10000000
    };
  }

  if (planType === "lifetime") {
    return {
      days: null,
      amount: 30000000
    };
  }

  return { error: "Gói bản quyền không hợp lệ." };
}

export async function getMyLicenses(req, res) {
  const items = await License.find({
    workspaceId: req.workspace._id
  })
    .select("-keyHash")
    .sort({ createdAt: -1 })
    .limit(30);

  const now = new Date();

  const active = items.find(item =>
    item.status === "active" &&
    item.activatedAt &&
    (!item.expiresAt || item.expiresAt > now)
  ) || null;

  const wallet = await Wallet.findOne({
    userId: req.user._id
  });

  res.json({
    active,
    items,
    walletBalance: wallet?.balance || 0
  });
}

export async function purchaseLicense(req, res) {
  const { planType, days } = req.body;
  const plan = getPlan(planType, days);

  if (plan.error) {
    return res.status(400).json({ message: plan.error });
  }

  const wallet = await Wallet.findOneAndUpdate(
    {
      userId: req.user._id,
      balance: { $gte: plan.amount }
    },
    {
      $inc: { balance: -plan.amount }
    },
    { new: true }
  );

  if (!wallet) {
    const existingWallet = await Wallet.findOne({
      userId: req.user._id
    });

    if (!existingWallet) {
      return res.status(400).json({
        message: "Bạn chưa có ví. Vui lòng tải lại trang hoặc liên hệ quản trị viên."
      });
    }

    return res.status(400).json({
      message: "Số dư ví không đủ để mua gói bản quyền.",
      walletBalance: existingWallet.balance,
      requiredAmount: plan.amount
    });
  }

  const key = generateKey();

  try {
    const license = await License.create({
      workspaceId: req.workspace._id,
      purchasedBy: req.user._id,
      keyHash: hashKey(key),
      planType,
      days: plan.days,
      amount: plan.amount,
      status: "issued"
    });

    return res.status(201).json({
      message: "Mua bản quyền thành công. Hãy lưu key và kích hoạt để bắt đầu sử dụng.",
      key,
      license: {
        id: license._id,
        planType: license.planType,
        days: license.days,
        amount: license.amount,
        status: license.status,
        purchasedAt: license.purchasedAt
      },
      walletBalance: wallet.balance
    });
  } catch (error) {
    // Hoàn tiền nếu không tạo được key
    await Wallet.updateOne(
      { userId: req.user._id },
      { $inc: { balance: plan.amount } }
    );

    console.error("Purchase license error:", error);

    return res.status(500).json({
      message: "Không thể tạo key. Số tiền đã được hoàn lại vào ví."
    });
  }
}

export async function activateLicense(req, res) {
  const key = String(req.body.key || "").trim().toUpperCase();

  if (!key) {
    return res.status(400).json({
      message: "Vui lòng nhập mã bản quyền."
    });
  }

  const now = new Date();

  const existing = await License.findOne({
    workspaceId: req.workspace._id,
    status: "active",
    activatedAt: { $ne: null },
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: now } }
    ]
  });

  if (existing) {
    return res.status(400).json({
      message: "Workspace đang có bản quyền còn hạn. Bạn có thể kích hoạt key mới sau khi bản quyền hiện tại hết hạn."
    });
  }

  const license = await License.findOne({
    workspaceId: req.workspace._id,
    keyHash: hashKey(key),
    status: "issued"
  });

  if (!license) {
    return res.status(400).json({
      message: "Key không hợp lệ, đã được sử dụng hoặc không thuộc Workspace này."
    });
  }

  let expiresAt = null;

  if (license.planType === "daily") {
    expiresAt = new Date(now.getTime() + license.days * 24 * 60 * 60 * 1000);
  } else if (license.planType === "yearly") {
    expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  }

  const activated = await License.findOneAndUpdate(
    {
      _id: license._id,
      status: "issued"
    },
    {
      $set: {
        status: "active",
        activatedAt: now,
        expiresAt
      }
    },
    { new: true }
  ).select("-keyHash");

  if (!activated) {
    return res.status(409).json({
      message: "Key đã được kích hoạt ở một yêu cầu khác."
    });
  }

  return res.json({
    message: "Kích hoạt bản quyền thành công. Bạn có thể sử dụng tất cả nhân vật AI.",
    license: activated
  });
}
