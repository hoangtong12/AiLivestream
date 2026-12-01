
import React, { useEffect, useState } from "react";
import api from "./api";

const money = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const styles = {
  page: { color: "#e8eaf2", display: "grid", gap: 20 },
  heading: { margin: 0, fontSize: 26, fontWeight: 800 },
  muted: { color: "#9299ad", fontSize: 13 },
  card: {
    background: "#151a27",
    border: "1px solid #293044",
    borderRadius: 16,
    padding: 20
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    background: "#0e1320",
    border: "1px solid #343d53",
    borderRadius: 9,
    color: "#fff",
    padding: "12px 13px",
    outline: "none",
    marginTop: 7
  },
  button: {
    border: 0,
    borderRadius: 9,
    padding: "12px 18px",
    background: "#8b5cf6",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer"
  },
  secondary: {
    border: "1px solid #343d53",
    borderRadius: 9,
    padding: "10px 14px",
    background: "#20283a",
    color: "#fff",
    cursor: "pointer"
  },
  label: { display: "block", marginTop: 14, fontSize: 13, color: "#aeb5c7" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  cell: { padding: "12px 9px", borderBottom: "1px solid #293044", textAlign: "left" }
};

function Message({ children, error = false }) {
  if (!children) return null;
  return (
    <div style={{
      padding: 12,
      borderRadius: 9,
      background: error ? "#3b2029" : "#18352d",
      color: error ? "#ffb4c0" : "#9af0c5",
      fontSize: 13
    }}>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        style={styles.input}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || ""}
      />
    </label>
  );
}

function Stat({ title, value }) {
  return (
    <div style={styles.card}>
      <div style={styles.muted}>{title}</div>
      <div style={{ fontSize: 23, fontWeight: 800, marginTop: 9 }}>
        {value}
      </div>
    </div>
  );
}

function TransactionTable({ items = [] }) {
  if (!items.length) {
    return <p style={styles.muted}>Chưa có giao dịch nào.</p>;
  }

  const statusText = {
    pending: "Đang chờ",
    approved: "Đã duyệt",
    rejected: "Từ chối"
  };

  const typeText = {
    deposit: "Nạp tiền",
    withdrawal: "Rút tiền",
    referral: "Giới thiệu",
    admin_adjustment: "Điều chỉnh"
  };

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={styles.table}>
        <thead>
          <tr>
            {["Thời gian", "Loại", "Số tiền", "Trạng thái", "Ghi chú"].map((x) => (
              <th key={x} style={styles.cell}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item._id}>
              <td style={styles.cell}>
                {new Date(item.createdAt).toLocaleString("vi-VN")}
              </td>
              <td style={styles.cell}>{typeText[item.type] || item.type}</td>
              <td style={styles.cell}>{money(item.amount)}</td>
              <td style={styles.cell}>{statusText[item.status] || item.status}</td>
              <td style={styles.cell}>{item.note || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ========================
// TRANG VÍ THÀNH VIÊN
// ========================
export function WalletPage() {
  const [data, setData] = useState(null);
  const [depositAmount, setDepositAmount] = useState("100000");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [payment, setPayment] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const response = await api.get("/wallet/me");
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Không tải được thông tin ví.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createDeposit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setPayment(null);
    setLoading(true);

    try {
      const response = await api.post("/wallet/deposit", {
        amount: Number(depositAmount)
      });

      setPayment(response.data.payment);
      setMessage(response.data.message || "Đã tạo yêu cầu nạp tiền.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không tạo được yêu cầu nạp.");
    } finally {
      setLoading(false);
    }
  };

  const createWithdrawal = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/wallet/withdraw", {
        amount: Number(withdrawAmount),
        bankName,
        bankAccount,
        accountHolder
      });

      setMessage(response.data.message || "Đã gửi yêu cầu rút tiền.");
      setWithdrawAmount("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không tạo được yêu cầu rút tiền.");
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return <div style={styles.page}><p>Đang tải thông tin ví...</p><Message error>{error}</Message></div>;
  }

  const wallet = data.wallet || {};

  return (
    <div style={styles.page}>
      <div>
        <h1 style={styles.heading}>Ví tiền</h1>
        <p style={styles.muted}>Quản lý số dư, nạp tiền và rút tiền của bạn.</p>
      </div>

      <Message>{message}</Message>
      <Message error={error}>{error}</Message>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
        gap: 14
      }}>
        <Stat title="Số dư hiện tại" value={money(wallet.balance)} />
        <Stat title="Tổng đã nạp" value={money(wallet.totalDeposited)} />
        <Stat title="Tổng đã rút" value={money(wallet.totalWithdrawn)} />
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))",
        gap: 16
      }}>
        <section style={styles.card}>
          <h3 style={{ marginTop: 0 }}>Nạp tiền vào ví</h3>
          <p style={styles.muted}>
            Nhập số tiền cần nạp. Hệ thống sẽ tạo mã QR chuyển khoản riêng cho bạn.
          </p>

          <form onSubmit={createDeposit}>
            <Field
              label="Số tiền nạp (VNĐ)"
              type="number"
              value={depositAmount}
              onChange={setDepositAmount}
              placeholder="Ví dụ: 100000"
            />
            <button style={{ ...styles.button, marginTop: 16 }} disabled={loading}>
              {loading ? "Đang tạo..." : "Tạo yêu cầu nạp"}
            </button>
          </form>
        </section>

        <section style={styles.card}>
          <h3 style={{ marginTop: 0 }}>Rút tiền</h3>
          <p style={styles.muted}>
            Số tiền rút tối thiểu 50.000 VNĐ. Admin sẽ xử lý yêu cầu của bạn.
          </p>

          <form onSubmit={createWithdrawal}>
            <Field
              label="Số tiền muốn rút (VNĐ)"
              type="number"
              value={withdrawAmount}
              onChange={setWithdrawAmount}
              placeholder="Ví dụ: 50000"
            />
            <Field label="Ngân hàng nhận" value={bankName} onChange={setBankName} placeholder="Tên ngân hàng" />
            <Field label="Số tài khoản nhận" value={bankAccount} onChange={setBankAccount} placeholder="Số tài khoản" />
            <Field label="Tên chủ tài khoản" value={accountHolder} onChange={setAccountHolder} placeholder="Tên chủ tài khoản" />
            <button style={{ ...styles.button, marginTop: 16 }} disabled={loading}>
              {loading ? "Đang gửi..." : "Gửi yêu cầu rút"}
            </button>
          </form>
        </section>
      </div>

      {payment && (
        <section style={{
          ...styles.card,
          border: "1px solid #8b5cf6",
          textAlign: "center"
        }}>
          <h2 style={{ marginTop: 0 }}>Quét mã QR để nạp tiền</h2>
          <p style={styles.muted}>Sử dụng ứng dụng ngân hàng để quét mã bên dưới.</p>

          <div style={{
            display: "inline-block",
            background: "#fff",
            borderRadius: 14,
            padding: 12,
            maxWidth: "100%"
          }}>
            <img
              src={payment.qrUrl}
              alt="Mã QR chuyển khoản VietQR"
              style={{ width: 280, maxWidth: "100%", display: "block" }}
            />
          </div>

          <div style={{ margin: "20px auto", maxWidth: 420, textAlign: "left" }}>
            <p><strong>Ngân hàng:</strong> {payment.bankName}</p>
            <p><strong>Số tài khoản:</strong> {payment.bankAccount}</p>
            <p><strong>Chủ tài khoản:</strong> {payment.accountHolder}</p>
            <p><strong>Số tiền:</strong> {money(payment.amount)}</p>
            <p><strong>Nội dung chuyển khoản:</strong></p>
            <div style={{
              background: "#0e1320",
              padding: 13,
              borderRadius: 9,
              color: "#c4a7ff",
              fontWeight: 800,
              wordBreak: "break-all"
            }}>
              {payment.transferContent}
            </div>
            <button
              type="button"
              style={{ ...styles.secondary, marginTop: 10 }}
              onClick={() => navigator.clipboard?.writeText(payment.transferContent)}
            >
              Sao chép nội dung chuyển khoản
            </button>
          </div>

          <Message>
            Sau khi chuyển khoản, vui lòng chờ Admin kiểm tra và xác nhận.
            Ví chỉ được cộng tiền sau khi giao dịch được duyệt.
          </Message>

          <button
            style={{ ...styles.secondary, marginTop: 16 }}
            onClick={() => setPayment(null)}
          >
            Đóng mã QR
          </button>
        </section>
      )}

      <section style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Lịch sử giao dịch</h3>
        <TransactionTable items={data.transactions || []} />
      </section>
    </div>
  );
}

// ========================
// TRANG GIỚI THIỆU
// ========================
export function ReferralPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/wallet/me")
      .then((response) => setData(response.data))
      .catch((err) => setError(err.response?.data?.message || "Không tải được dữ liệu giới thiệu."));
  }, []);

  const referral = data?.referral || {};

  return (
    <div style={styles.page}>
      <div>
        <h1 style={styles.heading}>Giới thiệu bạn bè</h1>
        <p style={styles.muted}>Chia sẻ liên kết để mời thành viên mới tham gia.</p>
      </div>

      <Message error>{error}</Message>

      <section style={styles.card}>
        <p style={styles.muted}>Mã giới thiệu của bạn</p>
        <h2>{referral.code || "Đang tải..."}</h2>

        <p style={styles.muted}>Liên kết giới thiệu</p>
        <div style={{
          background: "#0e1320",
          borderRadius: 9,
          padding: 13,
          wordBreak: "break-all"
        }}>
          {referral.link || "Đang tải..."}
        </div>

        <button
          style={{ ...styles.button, marginTop: 14 }}
          disabled={!referral.link}
          onClick={() => navigator.clipboard?.writeText(referral.link)}
        >
          Sao chép liên kết
        </button>

        <div style={{ marginTop: 22 }}>
          <p style={styles.muted}>Hoa hồng giới thiệu hiện tại</p>
          <h2 style={{ color: "#a78bfa" }}>{money(referral.commission)}</h2>
        </div>
      </section>
    </div>
  );
}

// ========================
// TRANG QUẢN TRỊ
// ========================
export function AdminPage() {
  const [data, setData] = useState(null);
  const [commission, setCommission] = useState("30000");
  const [instructions, setInstructions] = useState("");
  const [bank, setBank] = useState({
    bankName: "Vietcombank",
    bankBin: "970436",
    bankAccount: "9964911351",
    accountHolder: "DINH SY HUY HOANG"
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [adjustUser, setAdjustUser] = useState("");
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustDirection, setAdjustDirection] = useState("add");

  const load = async () => {
    try {
      const response = await api.get("/wallet/admin/overview");
      const result = response.data;
      setData(result);
      setCommission(String(result.referralCommission ?? 30000));
      setInstructions(result.depositInstructions || "");
      setBank(result.depositBank || {
        bankName: "Vietcombank",
        bankBin: "970436",
        bankAccount: "9964911351",
        accountHolder: "DINH SY HUY HOANG"
      });
    } catch (err) {
      setError(err.response?.data?.message || "Không tải được dữ liệu Admin.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateBank = (key, value) => {
    setBank((old) => ({ ...old, [key]: value }));
  };

  const saveCommission = async () => {
    setError("");
    setMessage("");
    try {
      await api.patch("/wallet/admin/referral-commission", {
        amount: Number(commission)
      });
      setMessage("Đã lưu mức hoa hồng giới thiệu.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không lưu được hoa hồng.");
    }
  };

  const saveBank = async () => {
    setError("");
    setMessage("");
    try {
      await api.patch("/wallet/admin/deposit-instructions", {
        value: instructions,
        bank
      });
      setMessage("Đã lưu thông tin ngân hàng nhận tiền.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không lưu được cấu hình ngân hàng.");
    }
  };

  const review = async (id, status) => {
    const confirmText = status === "approved"
      ? "Xác nhận duyệt giao dịch này?"
      : "Xác nhận từ chối giao dịch này?";

    if (!window.confirm(confirmText)) return;

    setError("");
    setMessage("");

    try {
      await api.patch(`/wallet/admin/transactions/${id}`, { status });
      setMessage("Đã cập nhật trạng thái giao dịch.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không cập nhật được giao dịch.");
    }
  };

  const adjustBalance = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post(`/wallet/admin/users/${adjustUser}/adjust`, {
        amount: Number(adjustAmount),
        direction: adjustDirection,
        note: "Điều chỉnh từ trang quản trị"
      });

      setMessage("Đã điều chỉnh số dư thành viên.");
      setAdjustAmount("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Không điều chỉnh được số dư.");
    }
  };

  if (!data) {
    return (
      <div style={styles.page}>
        <h1 style={styles.heading}>Quản trị</h1>
        <Message error>{error}</Message>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div>
        <h1 style={styles.heading}>Quản trị hệ thống</h1>
        <p style={styles.muted}>Quản lý ngân hàng nhận tiền, hoa hồng và giao dịch thành viên.</p>
      </div>

      <Message>{message}</Message>
      <Message error>{error}</Message>

      <section style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Cấu hình ngân hàng nhận tiền</h3>
        <p style={styles.muted}>
          Thông tin này sẽ được dùng để tạo mã QR nạp tiền cho thành viên.
        </p>

        <Field
          label="Ngân hàng"
          value={bank.bankName || ""}
          onChange={(v) => updateBank("bankName", v)}
        />
        <Field
          label="Mã BIN ngân hàng"
          value={bank.bankBin || ""}
          onChange={(v) => updateBank("bankBin", v)}
        />
        <Field
          label="Số tài khoản nhận tiền"
          value={bank.bankAccount || ""}
          onChange={(v) => updateBank("bankAccount", v)}
        />
        <Field
          label="Tên chủ tài khoản"
          value={bank.accountHolder || ""}
          onChange={(v) => updateBank("accountHolder", v.toUpperCase())}
        />
        <Field
          label="Hướng dẫn nạp tiền"
          value={instructions}
          onChange={setInstructions}
          placeholder="Quét mã QR và nhập đúng nội dung chuyển khoản..."
        />

        <button style={{ ...styles.button, marginTop: 18 }} onClick={saveBank}>
          Lưu cấu hình ngân hàng
        </button>
      </section>

      <section style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Hoa hồng giới thiệu</h3>
        <Field
          label="Hoa hồng mỗi thành viên (VNĐ)"
          type="number"
          value={commission}
          onChange={setCommission}
        />
        <button style={{ ...styles.button, marginTop: 16 }} onClick={saveCommission}>
          Lưu hoa hồng
        </button>
      </section>

      <section style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Điều chỉnh số dư thành viên</h3>
        <form onSubmit={adjustBalance}>
          <label style={styles.label}>
            Chọn thành viên
            <select
              style={styles.input}
              value={adjustUser}
              onChange={(e) => setAdjustUser(e.target.value)}
              required
            >
              <option value="">-- Chọn thành viên --</option>
              {(data.users || []).map((user) => (
                <option key={user._id} value={user._id}>
                  {user.username || user.email} ({user.email})
                </option>
              ))}
            </select>
          </label>

          <label style={styles.label}>
            Thao tác
            <select
              style={styles.input}
              value={adjustDirection}
              onChange={(e) => setAdjustDirection(e.target.value)}
            >
              <option value="add">Cộng tiền</option>
              <option value="subtract">Trừ tiền</option>
            </select>
          </label>

          <Field
            label="Số tiền (VNĐ)"
            type="number"
            value={adjustAmount}
            onChange={setAdjustAmount}
          />

          <button style={{ ...styles.button, marginTop: 16 }} disabled={!adjustUser}>
            Xác nhận điều chỉnh
          </button>
        </form>
      </section>

      <section style={styles.card}>
        <h3 style={{ marginTop: 0 }}>Quản lý giao dịch</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Thành viên", "Loại", "Số tiền", "Trạng thái", "Thao tác"].map((x) => (
                  <th key={x} style={styles.cell}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data.items || []).map((item) => (
                <tr key={item._id}>
                  <td style={styles.cell}>
                    {item.userId?.username || item.userId?.email || "Thành viên"}
                    <div style={styles.muted}>{item.userId?.email}</div>
                  </td>
                  <td style={styles.cell}>
                    {item.type === "deposit" ? "Nạp tiền" :
                      item.type === "withdrawal" ? "Rút tiền" : item.type}
                  </td>
                  <td style={styles.cell}>{money(item.amount)}</td>
                  <td style={styles.cell}>
                    {item.status === "pending" ? "Đang chờ" :
                      item.status === "approved" ? "Đã duyệt" : "Từ chối"}
                  </td>
                  <td style={styles.cell}>
                    {item.status === "pending" && (
                      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                        <button
                          style={{ ...styles.button, background: "#16865d", padding: "8px 10px" }}
                          onClick={() => review(item._id, "approved")}
                        >
                          Duyệt
                        </button>
                        <button
                          style={{ ...styles.button, background: "#a33d51", padding: "8px 10px" }}
                          onClick={() => review(item._id, "rejected")}
                        >
                          Từ chối
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
