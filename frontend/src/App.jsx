
import React, { useEffect, useState } from "react";
import {
  Routes, Route, Navigate, NavLink, useNavigate
} from "react-router-dom";
import {
  Activity, Bot, Video, ShoppingBag, Users, Settings, CreditCard,
  LogOut, Menu, X, Bell, Plus, ArrowUpRight, Radio, Mic2, Sparkles,
  ChevronRight, LayoutDashboard, ShieldCheck, Zap, CircleHelp, Eye,
  EyeOff, Mail, Lock, User, LoaderCircle, WandSparkles, Play,
  MessageCircle, AudioLines, Trash2, RefreshCw, Copy, KeyRound,
  CalendarClock, Pencil
} from "lucide-react";
import api from "./api";
import { WalletPage, ReferralPage, AdminPage } from "./AccountPages";

const token = () => localStorage.getItem("als_token");

const saveAuth = d => {
  localStorage.setItem("als_token", d.token);
  localStorage.setItem("als_user", JSON.stringify(d.user));
  localStorage.setItem("als_workspace", JSON.stringify(d.workspace));
};

const clearAuth = () => {
  ["als_token", "als_user", "als_workspace"].forEach(k =>
    localStorage.removeItem(k)
  );
};

const money = value =>
  new Intl.NumberFormat("vi-VN").format(Number(value || 0)) + "đ";

const dateText = value =>
  value ? new Date(value).toLocaleString("vi-VN") : "Không giới hạn";

function Brand() {
  return (
    <div className="brand">
      <div className="brand-logo"><Sparkles size={22} /></div>
      <div>
        <b>AI LiveSeller</b>
        <small>AI COMMERCE PLATFORM</small>
      </div>
    </div>
  );
}

function Auth({ register = false }) {
  const nav = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    workspaceName: "",
    password: "",
    confirmPassword: "",
    referralCode: new URLSearchParams(window.location.search).get("ref") || ""
  });

  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const change = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (register && form.password !== form.confirmPassword) {
      return setError("Mật khẩu xác nhận không khớp.");
    }

    setBusy(true);

    try {
      const { data } = await api.post(
        register ? "/auth/register" : "/auth/login",
        register
          ? form
          : { email: form.email, password: form.password }
      );

      saveAuth(data);
      nav("/dashboard");
    } catch (e) {
      setError(e.response?.data?.message || "Không thể kết nối máy chủ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <aside className="auth-art">
        <Brand />
        <div className="art-copy">
          <span className="eyebrow"><i /> THE FUTURE OF COMMERCE</span>
          <h1>Your AI.<br />Your Store.<br /><em>Unlimited Growth.</em></h1>
          <p>
            Để AI kể chuyện, trò chuyện và bán hàng cùng bạn —
            bằng tiếng Việt tự nhiên.
          </p>
          <div className="art-pills">
            <span><Bot /> AI Hosts</span>
            <span><Radio /> Smart Live</span>
            <span><Activity /> Live Intelligence</span>
          </div>
        </div>
        <div className="art-bottom">
          © 2026 AI LiveSeller · Built for the future
        </div>
      </aside>

      <main className="auth-main">
        <form className="auth-card" onSubmit={submit}>
          <div className="mobile-brand"><Brand /></div>
          <div className="auth-symbol"><ShieldCheck /></div>
          <h2>{register ? "Tạo tài khoản" : "Chào mừng trở lại"}</h2>
          <p>
            {register
              ? "Tạo workspace riêng và bắt đầu xây dựng AI host."
              : "Đăng nhập để tiếp tục vào AI Studio."}
          </p>

          {error && <div className="error">{error}</div>}

          {register && (
            <>
              <label>Tên người dùng</label>
              <div className="field">
                <User />
                <input
                  name="username"
                  placeholder="Tên của bạn"
                  value={form.username}
                  onChange={change}
                  minLength="3"
                  required
                />
              </div>
            </>
          )}

          <label>Email</label>
          <div className="field">
            <Mail />
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={change}
              required
            />
          </div>

          {register && (
            <>
              <label>Mã giới thiệu (nếu có)</label>
              <div className="field">
                <Users />
                <input
                  name="referralCode"
                  value={form.referralCode}
                  onChange={change}
                  placeholder="Nhập mã người mời"
                />
              </div>

              <label>Tên cửa hàng / Studio</label>
              <div className="field">
                <ShoppingBag />
                <input
                  name="workspaceName"
                  placeholder="My AI Studio"
                  value={form.workspaceName}
                  onChange={change}
                />
              </div>
            </>
          )}

          <label>Mật khẩu</label>
          <div className="field">
            <Lock />
            <input
              name="password"
              type={show ? "text" : "password"}
              placeholder="Tối thiểu 8 ký tự"
              value={form.password}
              onChange={change}
              minLength="8"
              required
            />
            <button
              type="button"
              className="plain-icon"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>

          {register && (
            <>
              <label>Xác nhận mật khẩu</label>
              <div className="field">
                <Lock />
                <input
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={change}
                  required
                  placeholder="Nhập lại mật khẩu"
                />
              </div>
            </>
          )}

          <button className="btn primary full" disabled={busy}>
            {busy
              ? <LoaderCircle className="spin" />
              : register ? "Tạo tài khoản" : "Đăng nhập"}
          </button>

          <div className="switch">
            {register ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
            <NavLink to={register ? "/login" : "/register"}>
              {register ? "Đăng nhập" : "Đăng ký ngay"}
            </NavLink>
          </div>

          <div className="secure">
            <ShieldCheck /> Xác thực bảo mật · Workspace riêng biệt
          </div>
        </form>
      </main>
    </div>
  );
}

const navGroups = [
  ["TỔNG QUAN", [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }
  ]],
  ["AI STUDIO", [
    { label: "Nhân vật AI", path: "/characters", icon: Bot },
    { label: "Giọng nói", path: "/voices", icon: Mic2 }
  ]],
  ["VẬN HÀNH", [
    { label: "Livestream", path: "/live", icon: Video },
    { label: "Sản phẩm", path: "/products", icon: ShoppingBag },
    { label: "Khách hàng", path: "/customers", icon: Users }
  ]],
  ["TÀI KHOẢN", [
    { label: "Ví của tôi", path: "/wallet", icon: CreditCard },
    { label: "Mời bạn bè", path: "/referrals", icon: Users },
    { label: "Gói dịch vụ", path: "/billing", icon: CreditCard },
    { label: "Cài đặt", path: "/settings", icon: Settings }
  ]],
  ["QUẢN TRỊ", [
    { label: "Admin", path: "/admin", icon: ShieldCheck }
  ]]
];

function Shell({ children, title = "Dashboard" }) {
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState(() =>
    JSON.parse(localStorage.getItem("als_user") || "{}")
  );
  const [ws, setWs] = useState(() =>
    JSON.parse(localStorage.getItem("als_workspace") || "{}")
  );

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => {
        setMe(data.user);
        setWs(data.workspace);
        localStorage.setItem("als_user", JSON.stringify(data.user));
        localStorage.setItem("als_workspace", JSON.stringify(data.workspace));
      })
      .catch(() => {});
  }, []);

  function logout() {
    clearAuth();
    location.href = "/login";
  }

  const isAdmin =
    JSON.parse(localStorage.getItem("als_user") || "{}").role === "admin";

  return (
    <div className="shell">
      <div
        className={`scrim ${open ? "show" : ""}`}
        onClick={() => setOpen(false)}
      />

      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="side-head">
          <Brand />
          <button
            className="plain-icon mobile-only"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace">
          <div className="ws-avatar">
            {(me.username || "A")[0].toUpperCase()}
          </div>
          <div>
            <b>{ws.name || "My Workspace"}</b>
            <small>WORKSPACE</small>
          </div>
          <ChevronRight />
        </div>

        <nav>
          {navGroups
            .filter(([group]) => group !== "QUẢN TRỊ" || isAdmin)
            .map(([group, items]) => (
              <section key={group}>
                <small className="nav-label">{group}</small>
                {items.map(it => {
                  const I = it.icon;
                  return (
                    <NavLink
                      onClick={() => setOpen(false)}
                      key={it.path}
                      to={it.path}
                      className={({ isActive }) =>
                        "nav-link " + (isActive ? "active" : "")
                      }
                    >
                      <I />
                      <span>{it.label}</span>
                    </NavLink>
                  );
                })}
              </section>
            ))}
        </nav>

        <div className="side-bottom">
          <div className="help-card">
            <CircleHelp />
            <b>Cần hỗ trợ?</b>
            <p>Trung tâm hỗ trợ AI LiveSeller.</p>
            <a href="mailto:support@example.com">
              Liên hệ hỗ trợ <ArrowUpRight />
            </a>
          </div>
          <button className="logout" onClick={logout}>
            <LogOut /> Đăng xuất
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
            className="plain-icon mobile-only"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <div className="crumb">
            Workspace <ChevronRight /> <b>{title}</b>
          </div>
          <div className="top-actions">
            <span className="online"><i /> System online</span>
            <button className="plain-icon"><Bell /></button>
            <div className="user-dot">
              {(me.username || "A")[0].toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content">
          {children}
          <footer>
            <span><ShieldCheck /> Workspace được bảo vệ</span>
            <span>AI LiveSeller · v1.0.0</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function Dashboard() {
  const [user, setUser] = useState({});
  const [ws, setWs] = useState({});

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        setWs(data.workspace);
      })
      .catch(() => {});
  }, []);

  return (
    <Shell>
      <div className="welcome">
        <div>
          <span className="eyebrow">✦ AI COMMERCE WORKSPACE</span>
          <h1>Xin chào, {user.username || "bạn"}!</h1>
          <p>Trung tâm điều khiển hệ thống AI livestream của bạn.</p>
        </div>
        <NavLink className="btn primary" to="/characters">
          <Plus /> Tạo nhân vật AI
        </NavLink>
      </div>

      <div className="banner">
        <div className="banner-icon"><Zap /></div>
        <div>
          <b>Chào mừng đến với AI LiveSeller</b>
          <p>
            Workspace <strong>{ws.name || "của bạn"}</strong> đã sẵn sàng.
            Hãy tạo nhân vật AI đầu tiên.
          </p>
        </div>
        <span>AI WORKSPACE</span>
      </div>

      <div className="section-title">
        <div>
          <h2>Tổng quan hoạt động</h2>
          <p>Chỉ số vận hành trong workspace.</p>
        </div>
      </div>

      <div className="stats">
        <Stat icon={Bot} title="Nhân vật AI" value="—" hint="Dữ liệu sẽ cập nhật khi tạo nhân vật" />
        <Stat icon={Video} title="Phiên livestream" value="0" hint="Chưa có phiên phát" />
        <Stat icon={ShoppingBag} title="Sản phẩm" value="0" hint="Phân hệ sẽ triển khai tiếp" />
        <Stat icon={MessageCircle} title="Tương tác" value="0" hint="Chưa có dữ liệu live" />
      </div>

      <div className="two-col">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>AI Studio</h3>
              <p>Tạo người dẫn AI có cá tính và giọng riêng.</p>
            </div>
            <span className="tag">READY</span>
          </div>

          <div className="empty">
            <div className="orb"><Bot /></div>
            <h3>Đưa host AI đầu tiên lên studio</h3>
            <p>
              Tạo nhân vật, viết persona, chọn giọng ElevenLabs
              và tạo ảnh chân dung AI.
            </p>
            <NavLink className="btn secondary" to="/characters">
              <Plus /> Tạo nhân vật
            </NavLink>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Thiết lập nền tảng</h3>
              <p>Các bước chuẩn bị ban đầu.</p>
            </div>
          </div>
          <div className="checklist">
            <Checklist icon={ShieldCheck} title="Workspace" desc={ws.name || "Đã tạo khi đăng ký"} done />
            <Checklist icon={Bot} title="Nhân vật AI" desc="Tạo một hoặc nhiều host" />
            <Checklist icon={AudioLines} title="Giọng nói" desc="Kết nối ElevenLabs API" />
            <Checklist icon={Radio} title="TikTok" desc="Chờ cấp quyền tích hợp" />
          </div>
        </section>
      </div>
    </Shell>
  );
}

function Stat({ icon: I, title, value, hint }) {
  return (
    <div className="stat">
      <div className="stat-icon"><I /></div>
      <b>{value}</b>
      <strong>{title}</strong>
      <small>{hint}</small>
    </div>
  );
}

function Checklist({ icon: I, title, desc, done }) {
  return (
    <div className="check-row">
      <div className="check-icon"><I /></div>
      <div>
        <b>{title}</b>
        <small>{desc}</small>
      </div>
      {done ? <ShieldCheck className="done" /> : <ChevronRight />}
    </div>
  );
}

function Characters() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [editingId, setEditingId] = useState("");

  const [license, setLicense] = useState(null);
  const [licenseItems, setLicenseItems] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [licenseLoading, setLicenseLoading] = useState(true);
  const [licenseError, setLicenseError] = useState("");
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [showLicense, setShowLicense] = useState(false);

  const [planType, setPlanType] = useState("daily");
  const [days, setDays] = useState("3");
  const [newKey, setNewKey] = useState("");
  const [activationKey, setActivationKey] = useState("");

  const blank = {
    name: "",
    description: "",
    persona: "Bạn là nữ host livestream người Việt thân thiện, duyên dáng, thông minh, nói tiếng Việt tự nhiên. Luôn lắng nghe khán giả, không bịa thông tin.",
    mode: "hybrid",
    voiceId: "",
    voiceName: "",
    visualPrompt: "",
    avatarUrl: "",
    backgroundUrl: ""
  };

  const [form, setForm] = useState(blank);

  const dailyDays = Math.max(3, Number(days) || 3);
  const price = planType === "daily"
    ? dailyDays * 50000
    : planType === "yearly"
      ? 10000000
      : 30000000;

  const activeLicense = Boolean(
    license &&
    license.status === "active" &&
    (!license.expiresAt || new Date(license.expiresAt).getTime() > Date.now())
  );

  async function loadCharacters() {
    setLoading(true);
    setErr("");

    try {
      const { data } = await api.get("/characters");
      setItems(data.items || []);
    } catch (e) {
      setErr(e.response?.data?.message || "Không tải được nhân vật.");
    } finally {
      setLoading(false);
    }
  }

  async function loadLicense() {
    setLicenseLoading(true);

    try {
      const { data } = await api.get("/licenses/me");
      setLicense(data.active || null);
      setLicenseItems(data.items || []);
      setWalletBalance(Number(data.walletBalance || 0));
      setLicenseError("");
    } catch (e) {
      setLicenseError(
        e.response?.data?.message || "Không tải được thông tin bản quyền."
      );
    } finally {
      setLicenseLoading(false);
    }
  }

  useEffect(() => {
    loadCharacters();
    loadLicense();
  }, []);

  function startCreate() {
    setEditingId("");
    setForm({ ...blank });
    setShowForm(true);
    setErr("");
  }

  function startEdit(character) {
    setEditingId(character._id);
    setForm({ ...blank, ...character });
    setShowForm(true);
    setErr("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveCharacter(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");

    try {
      if (editingId) {
        await api.patch(`/characters/${editingId}`, form);
      } else {
        await api.post("/characters", form);
      }

      setForm({ ...blank });
      setEditingId("");
      setShowForm(false);
      await loadCharacters();
    } catch (e) {
      setErr(e.response?.data?.message || "Lưu nhân vật thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function removeCharacter(id) {
    if (!window.confirm("Bạn có chắc muốn xóa nhân vật này?")) return;

    try {
      await api.delete(`/characters/${id}`);
      await loadCharacters();
    } catch (e) {
      setErr(e.response?.data?.message || "Không thể xóa nhân vật.");
    }
  }

  async function buyLicense() {
    if (planType === "daily" && (Number(days) < 3 || Number(days) > 3650)) {
      setLicenseError("Gói theo ngày phải từ 3 đến 3650 ngày.");
      return;
    }

    setLicenseBusy(true);
    setLicenseError("");
    setNewKey("");

    try {
      const { data } = await api.post("/licenses/purchase", {
        planType,
        ...(planType === "daily" ? { days: dailyDays } : {})
      });

      setNewKey(data.key || "");
      setWalletBalance(Number(data.walletBalance ?? walletBalance));
      await loadLicense();
    } catch (e) {
      setLicenseError(
        e.response?.data?.message || "Không thể mua bản quyền."
      );
    } finally {
      setLicenseBusy(false);
    }
  }

  async function activateLicense(e) {
    e.preventDefault();
    setLicenseBusy(true);
    setLicenseError("");

    try {
      const { data } = await api.post("/licenses/activate", {
        key: activationKey.trim()
      });

      setLicense(data.license || null);
      setActivationKey("");
      setNewKey("");
      await loadLicense();
    } catch (e) {
      setLicenseError(
        e.response?.data?.message || "Kích hoạt key thất bại."
      );
    } finally {
      setLicenseBusy(false);
    }
  }

  async function copyKey() {
    if (!newKey) return;

    try {
      await navigator.clipboard.writeText(newKey);
      window.alert("Đã sao chép key bản quyền.");
    } catch {
      window.alert("Không thể sao chép tự động. Hãy chọn key và sao chép thủ công.");
    }
  }

  function useCharacter(character) {
    if (!activeLicense) {
      setShowLicense(true);
      setLicenseError(
        "Bạn cần mua và kích hoạt bản quyền trước khi sử dụng nhân vật AI."
      );
      return;
    }

    localStorage.setItem("als_selected_character", character._id);
    navigate("/live");
  }

  function planName(item) {
    if (item.planType === "lifetime") return "Trọn đời";
    if (item.planType === "yearly") return "1 năm";
    return `${item.days} ngày`;
  }

  function statusName(status) {
    if (status === "active") return "Đang hoạt động";
    if (status === "issued") return "Chưa kích hoạt";
    if (status === "expired") return "Đã hết hạn";
    return "Đã thu hồi";
  }

  return (
    <Shell title="Nhân vật AI">
      <div className="page-head">
        <div>
          <span className="eyebrow">AI STUDIO / CHARACTERS</span>
          <h1>Nhân vật AI</h1>
          <p>
            Tạo, tùy chỉnh và sử dụng nhiều người dẫn ảo trong cùng Workspace.
          </p>
        </div>
        <button className="btn primary" onClick={startCreate}>
          <Plus /> Tạo nhân vật
        </button>
      </div>

      {err && <div className="error">{err}</div>}

      {/* BẢN QUYỀN */}
      <section className="panel license-card">
        <div className="panel-head">
          <div>
            <h3><ShieldCheck size={18} /> Bản quyền AI LiveSeller</h3>
            <p>
              Một key dùng được tất cả nhân vật AI trong Workspace của bạn.
            </p>
          </div>
          <span className={`tag ${activeLicense ? "license-tag-active" : ""}`}>
            {licenseLoading
              ? "ĐANG KIỂM TRA"
              : activeLicense
                ? "ĐANG HOẠT ĐỘNG"
                : "CHƯA KÍCH HOẠT"}
          </span>
        </div>

        {licenseLoading ? (
          <div className="license-status">
            <LoaderCircle className="spin" /> Đang kiểm tra bản quyền...
          </div>
        ) : activeLicense ? (
          <div className="license-status license-status-active">
            <div className="license-status-info">
              <div className="license-status-icon"><ShieldCheck /></div>
              <div>
                <b>Bản quyền đang hoạt động</b>
                <p>Gói {planName(license)}</p>
                <small>
                  {license.expiresAt
                    ? `Ngày hết hạn: ${dateText(license.expiresAt)}`
                    : "Bản quyền trọn đời · Không giới hạn thời gian"}
                </small>
              </div>
            </div>
            <button
              className="btn secondary"
              onClick={() => setShowLicense(!showLicense)}
            >
              <KeyRound /> Quản lý bản quyền
            </button>
          </div>
        ) : (
          <div className="license-status">
            <div>
              <b>Workspace chưa có bản quyền hoạt động</b>
              <p>Mua key và kích hoạt để mở khóa các tính năng AI.</p>
            </div>
            <button
              className="btn primary"
              onClick={() => setShowLicense(!showLicense)}
            >
              <KeyRound /> Mua / Kích hoạt key
            </button>
          </div>
        )}

        {showLicense && (
          <div className="license-panel">
            <div className="license-columns">
              <div className="license-box">
                <h3><CreditCard size={18} /> Mua bản quyền</h3>
                <p className="license-wallet">
                  Số dư ví hiện tại: <strong>{money(walletBalance)}</strong>
                </p>

                <label>Chọn gói bản quyền</label>
                <select
                  value={planType}
                  onChange={e => setPlanType(e.target.value)}
                >
                  <option value="daily">Theo ngày · 50.000đ / ngày</option>
                  <option value="yearly">1 năm · 10.000.000đ</option>
                  <option value="lifetime">Trọn đời · 30.000.000đ</option>
                </select>

                {planType === "daily" && (
                  <label>
                    Số ngày sử dụng (tối thiểu 3 ngày)
                    <input
                      type="number"
                      min="3"
                      max="3650"
                      value={days}
                      onChange={e => setDays(e.target.value)}
                    />
                  </label>
                )}

                <div className="license-price">
                  <span>Tổng thanh toán</span>
                  <strong>{money(price)}</strong>
                  {planType === "daily" && (
                    <small>{dailyDays} ngày × 50.000đ</small>
                  )}
                </div>

                <button
                  className="btn primary full"
                  disabled={
                    licenseBusy ||
                    walletBalance < price ||
                    (planType === "daily" &&
                      (Number(days) < 3 || Number(days) > 3650))
                  }
                  onClick={buyLicense}
                >
                  {licenseBusy
                    ? <LoaderCircle className="spin" />
                    : <CreditCard />}
                  Mua key bản quyền
                </button>

                {walletBalance < price && (
                  <div className="license-warning">
                    Số dư ví không đủ. Vui lòng nạp thêm tiền trước khi mua.
                  </div>
                )}
              </div>

              <div className="license-box">
                <h3><KeyRound size={18} /> Kích hoạt bản quyền</h3>
                <p>Nhập key đã mua để kích hoạt cho Workspace này.</p>

                <form onSubmit={activateLicense}>
                  <label>Mã key bản quyền</label>
                  <input
                    value={activationKey}
                    onChange={e => setActivationKey(e.target.value.toUpperCase())}
                    placeholder="ALS-XXXX-XXXX-XXXX-XXXX"
                    required
                  />
                  <button
                    className="btn secondary full"
                    disabled={licenseBusy || !activationKey.trim()}
                  >
                    {licenseBusy
                      ? <LoaderCircle className="spin" />
                      : <ShieldCheck />}
                    Kích hoạt key
                  </button>
                </form>
              </div>
            </div>

            {newKey && (
              <div className="new-license-key">
                <b><ShieldCheck size={18} /> Mua key thành công!</b>
                <p>
                  Hãy sao chép và lưu key này. Thời hạn chỉ bắt đầu
                  tính từ lúc bạn kích hoạt.
                </p>
                <div className="key-copy">
                  <code>{newKey}</code>
                  <button className="btn secondary" onClick={copyKey}>
                    <Copy /> Sao chép
                  </button>
                </div>
              </div>
            )}

            {licenseError && (
              <div className="error">{licenseError}</div>
            )}

            <div className="license-history">
              <h3><CalendarClock size={18} /> Lịch sử bản quyền</h3>
              {licenseItems.length === 0 ? (
                <p>Chưa có giao dịch bản quyền.</p>
              ) : (
                licenseItems.map(item => (
                  <div className="license-history-row" key={item._id}>
                    <div>
                      <b>Gói {planName(item)}</b>
                      <small>Mua lúc: {dateText(item.purchasedAt)}</small>
                    </div>
                    <div className="license-history-right">
                      <b>{money(item.amount)}</b>
                      <small>{statusName(item.status)}</small>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </section>

      {/* FORM TẠO / CHỈNH SỬA */}
      {showForm && (
        <form className="panel form-panel" onSubmit={saveCharacter}>
          <div className="panel-head">
            <div>
              <h3>{editingId ? "Chỉnh sửa nhân vật" : "Thiết lập nhân vật mới"}</h3>
              <p>Thông tin, hình ảnh và phong cách riêng của nhân vật.</p>
            </div>
            <span className="tag">{editingId ? "EDIT CHARACTER" : "NEW CHARACTER"}</span>
          </div>

          <div className="form-grid">
            <label>
              Tên nhân vật
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Ví dụ: Linh AI"
              />
            </label>

            <label>
              Chế độ vận hành
              <select
                value={form.mode}
                onChange={e => setForm({ ...form, mode: e.target.value })}
              >
                <option value="hybrid">Kết hợp kể chuyện + bán hàng</option>
                <option value="story">Kể chuyện và tương tác</option>
                <option value="seller">Tư vấn và bán hàng</option>
              </select>
            </label>

            <label className="wide">
              Mô tả nhân vật
              <textarea
                rows="3"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Ngoại hình, phong cách, tính cách, điểm nổi bật..."
              />
            </label>

            <label className="wide">
              Ảnh đại diện nhân vật (URL)
              <input
                value={form.avatarUrl}
                onChange={e => setForm({ ...form, avatarUrl: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
              />
            </label>

            <label className="wide">
              Ảnh nền nhân vật (URL)
              <input
                value={form.backgroundUrl}
                onChange={e => setForm({ ...form, backgroundUrl: e.target.value })}
                placeholder="https://example.com/background.jpg"
              />
            </label>

            {(form.avatarUrl || form.backgroundUrl) && (
              <div className="wide character-image-preview">
                {form.avatarUrl && (
                  <div>
                    <small>Ảnh đại diện</small>
                    <img src={form.avatarUrl} alt="Ảnh đại diện nhân vật" />
                  </div>
                )}
                {form.backgroundUrl && (
                  <div>
                    <small>Ảnh nền</small>
                    <img src={form.backgroundUrl} alt="Ảnh nền nhân vật" />
                  </div>
                )}
              </div>
            )}

            <label className="wide">
              Persona / chỉ dẫn cho AI
              <textarea
                rows="4"
                value={form.persona}
                onChange={e => setForm({ ...form, persona: e.target.value })}
              />
            </label>

            <label className="wide">
              Prompt tạo ảnh chân dung
              <textarea
                rows="3"
                value={form.visualPrompt}
                onChange={e => setForm({ ...form, visualPrompt: e.target.value })}
                placeholder="Photorealistic Asian virtual presenter, original fictional adult woman..."
              />
            </label>

            <label>
              ElevenLabs Voice ID
              <input
                value={form.voiceId}
                onChange={e => setForm({ ...form, voiceId: e.target.value })}
                placeholder="Dán Voice ID từ ElevenLabs"
              />
            </label>

            <label>
              Tên giọng
              <input
                value={form.voiceName}
                onChange={e => setForm({ ...form, voiceName: e.target.value })}
                placeholder="Tên voice"
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setShowForm(false);
                setEditingId("");
                setForm({ ...blank });
              }}
            >
              Hủy
            </button>
            <button disabled={busy} className="btn primary">
              {busy
                ? <LoaderCircle className="spin" />
                : <ShieldCheck />}
              {editingId ? "Lưu thay đổi" : "Lưu nhân vật"}
            </button>
          </div>
        </form>
      )}

      {/* DANH SÁCH NHÂN VẬT */}
      {loading ? (
        <div className="panel empty">
          <LoaderCircle className="spin" />
          <p>Đang tải nhân vật...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="panel empty">
          <div className="orb"><Bot /></div>
          <h3>Chưa có nhân vật AI</h3>
          <p>
            Tạo host đầu tiên. Bạn có thể tạo nhiều nhân vật trong cùng Workspace.
          </p>
          <button className="btn secondary" onClick={startCreate}>
            <Plus /> Tạo nhân vật đầu tiên
          </button>
        </div>
      ) : (
        <div className="character-grid">
          {items.map(c => (
            <div className="panel character" key={c._id}>
              <div
                className="character-art"
                style={c.backgroundUrl ? {
                  backgroundImage:
                    `linear-gradient(180deg, transparent, rgba(0,0,0,.25)), url("${c.backgroundUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center"
                } : {}}
              >
                {c.avatarUrl
                  ? <img src={c.avatarUrl} alt={c.name} />
                  : !c.backgroundUrl && <Bot />}
              </div>

              <div className="character-info">
                <span className="tag">{c.mode}</span>
                <h3>{c.name}</h3>
                <p>{c.description || c.persona || "Chưa có mô tả nhân vật."}</p>
                <small>
                  Voice: {c.voiceName || c.voiceId || "Chưa chọn"}
                </small>
              </div>

              <div className="character-actions">
                <button
                  className="btn primary"
                  onClick={() => useCharacter(c)}
                >
                  <Play /> Sử dụng
                </button>
                <button
                  className="btn secondary"
                  onClick={() => startEdit(c)}
                >
                  <Pencil /> Sửa
                </button>
                <button
                  className="btn danger"
                  onClick={() => removeCharacter(c._id)}
                >
                  <Trash2 /> Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}

function Voices() {
  const [voices, setVoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    setLoading(true);
    setErr("");

    try {
      const { data } = await api.get("/ai/voices");
      setVoices(data.items || []);
    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "Không lấy được danh sách voice. Kiểm tra ELEVENLABS_API_KEY."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell title="Giọng nói AI">
      <div className="page-head">
        <div>
          <span className="eyebrow">AI STUDIO / VOICES</span>
          <h1>Thư viện giọng nói</h1>
          <p>Danh sách voice từ tài khoản ElevenLabs được kết nối.</p>
        </div>
        <button className="btn primary" onClick={load}>
          <RefreshCw /> Tải danh sách voice
        </button>
      </div>

      {err && <div className="error">{err}</div>}

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>ElevenLabs Voice Library</h3>
            <p>API key chỉ được sử dụng ở backend.</p>
          </div>
          <span className="tag">{voices.length} VOICES</span>
        </div>

        {loading ? (
          <div className="empty">Đang kết nối ElevenLabs...</div>
        ) : voices.length === 0 ? (
          <div className="empty">
            <AudioLines />
            <h3>Chưa tải danh sách voice</h3>
            <p>
              Nhấn “Tải danh sách voice” sau khi cấu hình API key ở backend/.env.
            </p>
          </div>
        ) : (
          <div className="voice-list">
            {voices.map(v => (
              <div className="voice-row" key={v.voiceId}>
                <div className="check-icon"><AudioLines /></div>
                <div>
                  <b>{v.name}</b>
                  <small>{v.category} · {v.voiceId}</small>
                </div>
                {v.previewUrl && <audio controls src={v.previewUrl} />}
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

function LiveLab() {
  const [chars, setChars] = useState([]);
  const [characterId, setCharacterId] = useState("");
  const [mode, setMode] = useState("story");
  const [goal, setGoal] = useState(
    "Duy trì livestream tự nhiên, tạo chủ đề thú vị và hỏi khán giả để họ bình luận."
  );
  const [comments, setComments] = useState("");
  const [products, setProducts] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [audio, setAudio] = useState("");

  useEffect(() => {
    api.get("/characters")
      .then(({ data }) => {
        const list = data.items || [];
        setChars(list);

        const selectedId = localStorage.getItem("als_selected_character");
        const selected = list.find(c => c._id === selectedId);

        if (selected) {
          setCharacterId(selected._id);
        } else if (list[0]) {
          setCharacterId(list[0]._id);
        }
      })
      .catch(() => {});
  }, []);

  async function generate() {
    if (!characterId) {
      setErr("Vui lòng chọn nhân vật AI.");
      return;
    }

    let parsedProducts = [];

    try {
      parsedProducts = products ? JSON.parse(products) : [];
      if (!Array.isArray(parsedProducts)) {
        throw new Error("Dữ liệu sản phẩm phải là một mảng JSON.");
      }
    } catch (e) {
      setErr("JSON sản phẩm không hợp lệ: " + e.message);
      return;
    }

    setBusy(true);
    setErr("");
    setAudio("");

    try {
      const { data } = await api.post("/ai/generate", {
        characterId,
        mode,
        goal,
        comments: comments.split("\n").filter(Boolean),
        products: parsedProducts
      });

      setResult(data.result);
    } catch (e) {
      setErr(
        e.response?.data?.message ||
        e.message ||
        "Không tạo được nội dung. Kiểm tra OpenAI API và bản quyền."
      );
    } finally {
      setBusy(false);
    }
  }

  async function speak() {
    if (!result?.speech) return;

    const voiceId = chars.find(c => c._id === characterId)?.voiceId;
    if (!voiceId) {
      setErr("Nhân vật này chưa được thiết lập ElevenLabs Voice ID.");
      return;
    }

    setBusy(true);
    setErr("");

    try {
      const response = await api.post(
        "/ai/speak",
        { voiceId, text: result.speech },
        { responseType: "blob" }
      );

      setAudio(URL.createObjectURL(response.data));
    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "Không tạo được giọng đọc. Kiểm tra bản quyền, Voice ID và API key."
      );
    } finally {
      setBusy(false);
    }
  }

  const selectedCharacter = chars.find(c => c._id === characterId);

  return (
    <Shell title="AI Live Lab">
      <div className="page-head">
        <div>
          <span className="eyebrow">LIVE ENGINE / AI PLAYGROUND</span>
          <h1>AI Live Lab</h1>
          <p>
            Kiểm thử AI tạo lời thoại tiếng Việt trước khi đưa vào pipeline livestream.
          </p>
        </div>
        <span className="tag">AI LIVE ENGINE</span>
      </div>

      {selectedCharacter && (
        <div className="live-selected-character">
          {selectedCharacter.avatarUrl
            ? <img src={selectedCharacter.avatarUrl} alt={selectedCharacter.name} />
            : <Bot />}
          <div>
            <small>NHÂN VẬT ĐANG ĐƯỢC CHỌN</small>
            <b>{selectedCharacter.name}</b>
            <span>{selectedCharacter.description || "AI Host"}</span>
          </div>
        </div>
      )}

      <div className="two-col lab-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Điều khiển nội dung</h3>
              <p>Chọn host, mục tiêu và dữ liệu đầu vào.</p>
            </div>
            <WandSparkles />
          </div>

          <label>Nhân vật AI</label>
          <select
            value={characterId}
            onChange={e => setCharacterId(e.target.value)}
          >
            <option value="">Chọn nhân vật</option>
            {chars.map(c => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>

          <label>Chế độ</label>
          <select value={mode} onChange={e => setMode(e.target.value)}>
            <option value="story">Kể chuyện & tạo tương tác</option>
            <option value="seller">Tư vấn bán hàng</option>
            <option value="hybrid">Kết hợp</option>
          </select>

          <label>Mục tiêu livestream</label>
          <textarea rows="3" value={goal} onChange={e => setGoal(e.target.value)} />

          <label>Bình luận người xem (mỗi dòng một bình luận)</label>
          <textarea
            rows="3"
            value={comments}
            onChange={e => setComments(e.target.value)}
            placeholder={"Ví dụ: Chị kể tiếp đi\nSản phẩm giá bao nhiêu?"}
          />

          <label>Dữ liệu sản phẩm JSON (tùy chọn)</label>
          <textarea
            rows="4"
            value={products}
            onChange={e => setProducts(e.target.value)}
            placeholder={'[{"id":"p1","name":"Áo","price":"199.000đ","stock":"Còn hàng"}]'}
          />

          <button
            className="btn primary full"
            disabled={busy || !characterId}
            onClick={generate}
          >
            {busy
              ? <LoaderCircle className="spin" />
              : <WandSparkles />}
            Tạo lượt nói bằng ChatGPT
          </button>
        </section>

        <section className="panel result-panel">
          <div className="panel-head">
            <div>
              <h3>AI Host Output</h3>
              <p>Lời thoại và câu hỏi tiếp theo.</p>
            </div>
            <span className="tag">VI-VN</span>
          </div>

          {err && <div className="error">{err}</div>}

          {!result ? (
            <div className="empty">
              <div className="orb"><MessageCircle /></div>
              <h3>Chưa có nội dung</h3>
              <p>
                Chọn nhân vật và tạo lượt nói. AI sẽ dựa trên ngữ cảnh
                để tiếp tục câu chuyện hoặc tư vấn.
              </p>
            </div>
          ) : (
            <>
              <div className="speech">
                <small><AudioLines /> LỜI THOẠI AI</small>
                <p>{result.speech}</p>
              </div>

              <div className="question">
                <small>CÂU HỎI GỢI MỞ KHÁN GIẢ</small>
                <b>{result.audienceQuestion || "AI chưa tạo câu hỏi ở lượt này."}</b>
              </div>

              <div className="continuity">
                <small>GHI NHỚ MẠCH NỘI DUNG</small>
                <p>{result.continuity}</p>
              </div>

              <button
                className="btn secondary full"
                disabled={busy || !selectedCharacter?.voiceId}
                onClick={speak}
              >
                <Play /> Tạo giọng đọc ElevenLabs
              </button>

              {audio && (
                <audio className="audio-player" controls autoPlay src={audio} />
              )}
            </>
          )}
        </section>
      </div>
    </Shell>
  );
}

function Placeholder({ title }) {
  return (
    <Shell title={title}>
      <div className="panel empty">
        <div className="orb"><Sparkles /></div>
        <h2>{title}</h2>
        <p>Phân hệ này sẽ được triển khai ở giai đoạn tiếp theo.</p>
        <NavLink className="btn secondary" to="/dashboard">
          Về Dashboard
        </NavLink>
      </div>
    </Shell>
  );
}

function Guard({ children }) {
  return token() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={token() ? <Navigate to="/dashboard" /> : <Auth />}
      />
      <Route
        path="/register"
        element={token() ? <Navigate to="/dashboard" /> : <Auth register />}
      />
      <Route
        path="/dashboard"
        element={<Guard><Dashboard /></Guard>}
      />
      <Route
        path="/characters"
        element={<Guard><Characters /></Guard>}
      />
      <Route
        path="/voices"
        element={<Guard><Voices /></Guard>}
      />
      <Route
        path="/live"
        element={<Guard><LiveLab /></Guard>}
      />
      <Route
        path="/wallet"
        element={<Guard><Shell title="Ví của tôi"><WalletPage /></Shell></Guard>}
      />
      <Route
        path="/referrals"
        element={<Guard><Shell title="Mời bạn bè"><ReferralPage /></Shell></Guard>}
      />
      <Route
        path="/admin"
        element={<Guard><Shell title="Quản trị"><AdminPage /></Shell></Guard>}
      />

      {["products", "customers", "billing", "settings"].map(p => (
        <Route
          key={p}
          path={"/" + p}
          element={
            <Guard>
              <Placeholder
                title={{
                  products: "Sản phẩm",
                  customers: "Khách hàng",
                  billing: "Gói dịch vụ",
                  settings: "Cài đặt"
                }[p]}
              />
            </Guard>
          }
        />
      ))}

      <Route
        path="*"
        element={<Navigate to={token() ? "/dashboard" : "/login"} />}
      />
    </Routes>
  );
}
