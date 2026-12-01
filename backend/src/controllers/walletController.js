
import Wallet from "../models/Wallet.js";
import MoneyTransaction from "../models/MoneyTransaction.js";
import PlatformSetting from "../models/PlatformSetting.js";
import User from "../models/User.js";

const DEFAULT_DEPOSIT_BANK = {
  bankName: "Vietcombank",
  bankBin: "970436",
  bankAccount: "9964911351",
  accountHolder: "DINH SY HUY HOANG"
};

const setting = async (key, fallback = null) => {
  const item = await PlatformSetting.findOne({ key });
  return item?.value ?? fallback;
};

const getDepositBank = async () => {
  return await setting("depositBank", DEFAULT_DEPOSIT_BANK);
};

const makeVietQR = ({ amount, transferCode, bank }) => {
  const params = new URLSearchParams({
    amount: String(amount),
    addInfo: transferCode,
    accountName: bank.accountHolder
  });

  return `https://img.vietqr.io/image/${bank.bankBin}-${bank.bankAccount}-compact2.png?${params.toString()}`;
};

// MEMBER: thông tin ví
export async function summary(req, res) {
  const wallet = await Wallet.findOneAndUpdate(
    { userId: req.user._id },
    { $setOnInsert: { balance: 0 } },
    { upsert: true, new: true }
  );

  const transactions = await MoneyTransaction.find({
    userId: req.user._id
  })
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    wallet,
    transactions,
    referral: {
      code: req.user.referralCode,
      link: `${process.env.CLIENT_URL?.split(",")[0] || "http://localhost:5173"}/register?ref=${req.user.referralCode}`,
      commission: await setting("referralCommission", 30000),
      depositInstructions: await setting(
        "depositInstructions",
        "Quét mã QR để chuyển khoản. Vui lòng nhập đúng nội dung chuyển khoản."
      )
    },
    depositBank: await getDepositBank()
  });
}

// MEMBER: tạo yêu cầu nạp tiền và QR
export async function requestDeposit(req, res) {
  const amount = Number(req.body.amount);

  if (
    !Number.isSafeInteger(amount) ||
    amount < 10000 ||
    amount > 500000000
  ) {
    return res.status(400).json({
      message: "Số tiền nạp phải từ 10.000 đến 500.000.000 VNĐ"
    });
  }

  const bank = await getDepositBank();

  if (!bank?.bankBin || !bank?.bankAccount || !bank?.accountHolder) {
    return res.status(400).json({
      message: "Admin chưa cấu hình thông tin ngân hàng nhận tiền."
    });
  }

  const transaction = await MoneyTransaction.create({
    userId: req.user._id,
    type: "deposit",
    amount,
    status: "pending",
    note: "Yêu cầu nạp tiền"
  });

  // Mã chuyển khoản được tạo từ ID giao dịch, không cần sửa model.
  const transferCode =
    "NAP" + transaction._id.toString().slice(-10).toUpperCase();

  transaction.note = `Nội dung chuyển khoản: ${transferCode}`;
  await transaction.save();

  const qrUrl = makeVietQR({
    amount,
    transferCode,
    bank
  });

  res.status(201).json({
    transaction,
    payment: {
      amount,
      bankName: bank.bankName,
      bankAccount: bank.bankAccount,
      accountHolder: bank.accountHolder,
      transferCode,
      transferContent: transferCode,
      qrUrl
    },
    message: "Đã tạo yêu cầu nạp tiền. Hãy quét QR để chuyển khoản và chờ Admin xác nhận."
  });
}

// MEMBER: yêu cầu rút tiền
export async function requestWithdrawal(req, res) {
  const amount = Number(req.body.amount);
  const { bankName, bankAccount, accountHolder } = req.body;

  if (
    !Number.isSafeInteger(amount) ||
    amount < 50000 ||
    amount > 500000000
  ) {
    return res.status(400).json({
      message: "Số tiền rút phải từ 50.000 đến 500.000.000 VNĐ"
    });
  }

  if (!bankName || !bankAccount || !accountHolder) {
    return res.status(400).json({
      message: "Vui lòng nhập đầy đủ thông tin ngân hàng"
    });
  }

  const wallet = await Wallet.findOneAndUpdate(
    {
      userId: req.user._id,
      balance: { $gte: amount }
    },
    {
      $inc: { balance: -amount }
    },
    { new: true }
  );

  if (!wallet) {
    return res.status(400).json({
      message: "Số dư không đủ"
    });
  }

  try {
    const transaction = await MoneyTransaction.create({
      userId: req.user._id,
      type: "withdrawal",
      amount,
      status: "pending",
      bankName: String(bankName).slice(0, 80),
      bankAccount: String(bankAccount).slice(0, 80),
      accountHolder: String(accountHolder).slice(0, 100)
    });

    res.status(201).json({
      transaction,
      message: "Yêu cầu rút tiền đã gửi. Số tiền được giữ trong lúc chờ duyệt."
    });
  } catch (error) {
    await Wallet.updateOne(
      { userId: req.user._id },
      { $inc: { balance: amount } }
    );
    throw error;
  }
}

// ADMIN: danh sách giao dịch và thành viên
export async function adminList(req, res) {
  const items = await MoneyTransaction.find()
    .populate("userId", "username email")
    .sort({ createdAt: -1 })
    .limit(300);

  const users = await User.find()
    .select("username email role status referralCode createdAt")
    .sort({ createdAt: -1 })
    .limit(500);

  res.json({
    items,
    users,
    referralCommission: await setting("referralCommission", 30000),
    depositInstructions: await setting(
      "depositInstructions",
      "Quét mã QR để chuyển khoản. Vui lòng nhập đúng nội dung chuyển khoản."
    ),
    depositBank: await getDepositBank()
  });
}

// ADMIN: duyệt hoặc từ chối giao dịch
export async function adminReview(req, res) {
  const { status, note = "" } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      message: "Trạng thái không hợp lệ"
    });
  }

  const transaction = await MoneyTransaction.findOneAndUpdate(
    {
      _id: req.params.id,
      status: "pending"
    },
    {
      $set: {
        status,
        note: String(note).slice(0, 300) || undefined,
        reviewedBy: req.user._id,
        reviewedAt: new Date()
      }
    },
    { new: true }
  );

  if (!transaction) {
    return res.status(404).json({
      message: "Giao dịch không tồn tại hoặc đã được xử lý"
    });
  }

  if (transaction.type === "deposit" && status === "approved") {
    await Wallet.updateOne(
      { userId: transaction.userId },
      {
        $inc: {
          balance: transaction.amount,
          totalDeposited: transaction.amount
        }
      }
    );
  }

  if (transaction.type === "withdrawal" && status === "rejected") {
    await Wallet.updateOne(
      { userId: transaction.userId },
      { $inc: { balance: transaction.amount } }
    );
  }

  if (transaction.type === "withdrawal" && status === "approved") {
    await Wallet.updateOne(
      { userId: transaction.userId },
      { $inc: { totalWithdrawn: transaction.amount } }
    );
  }

  res.json({
    transaction,
    message: "Đã cập nhật giao dịch"
  });
}

// ADMIN: chỉnh hoa hồng giới thiệu
export async function updateCommission(req, res) {
  const amount = Number(req.body.amount);

  if (
    !Number.isSafeInteger(amount) ||
    amount < 0 ||
    amount > 10000000
  ) {
    return res.status(400).json({
      message: "Hoa hồng phải từ 0 đến 10.000.000 VNĐ"
    });
  }

  await PlatformSetting.findOneAndUpdate(
    { key: "referralCommission" },
    { $set: { value: amount } },
    { upsert: true, new: true }
  );

  res.json({ referralCommission: amount });
}

// ADMIN: lưu hướng dẫn nạp tiền và ngân hàng nhận tiền
export async function updateDepositInstructions(req, res) {
  const value = String(req.body.value || "")
    .trim()
    .slice(0, 1000);

  const currentBank = await getDepositBank();
  const inputBank = req.body.bank || {};

  const bank = {
    bankName: String(inputBank.bankName || currentBank.bankName || "").trim(),
    bankBin: String(inputBank.bankBin || currentBank.bankBin || "").trim(),
    bankAccount: String(inputBank.bankAccount || currentBank.bankAccount || "").trim(),
    accountHolder: String(
      inputBank.accountHolder || currentBank.accountHolder || ""
    ).trim().toUpperCase()
  };

  if (
    !bank.bankName ||
    !/^\d{6}$/.test(bank.bankBin) ||
    !bank.bankAccount ||
    !bank.accountHolder
  ) {
    return res.status(400).json({
      message: "Thông tin ngân hàng chưa hợp lệ. Mã BIN phải gồm 6 chữ số."
    });
  }

  await PlatformSetting.findOneAndUpdate(
    { key: "depositInstructions" },
    { $set: { value } },
    { upsert: true, new: true }
  );

  await PlatformSetting.findOneAndUpdate(
    { key: "depositBank" },
    { $set: { value: bank } },
    { upsert: true, new: true }
  );

  res.json({
    depositInstructions: value,
    depositBank: bank,
    message: "Đã lưu cấu hình ngân hàng"
  });
}

// ADMIN: cộng hoặc trừ số dư thành viên
export async function adminAdjust(req, res) {
  const amount = Number(req.body.amount);
  const direction = req.body.direction;

  if (
    !Number.isSafeInteger(amount) ||
    amount < 1 ||
    !["add", "subtract"].includes(direction)
  ) {
    return res.status(400).json({
      message: "Số tiền hoặc thao tác không hợp lệ"
    });
  }

  const wallet = await Wallet.findOneAndUpdate(
    { userId: req.params.userId },
    { $setOnInsert: { balance: 0 } },
    { upsert: true, new: true }
  );

  if (direction === "subtract" && wallet.balance < amount) {
    return res.status(400).json({
      message: "Số dư thành viên không đủ"
    });
  }

  wallet.balance += direction === "add" ? amount : -amount;
  await wallet.save();

  await MoneyTransaction.create({
    userId: req.params.userId,
    type: "admin_adjustment",
    amount,
    status: "approved",
    note: `Admin ${direction === "add" ? "cộng" : "trừ"} số dư: ${String(req.body.note || "").slice(0, 200)}`
  });

  res.json({ wallet });
}
