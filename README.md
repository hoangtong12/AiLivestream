# AI LiveSeller — SaaS starter

Nền tảng multi-tenant để tạo nhân vật AI, chọn giọng ElevenLabs, tạo nội dung livestream bằng OpenAI và quản lý các phiên live.

## Có sẵn
- React/Vite dark dashboard tiếng Việt.
- Express/MongoDB/JWT auth + Workspace isolation.
- CRUD nhân vật AI và hồ sơ giọng nói.
- Đăng ký/đăng nhập thành viên, tự khởi tạo Admin qua biến môi trường.
- Ví VNĐ: yêu cầu nạp/rút, lịch sử giao dịch, Admin duyệt giao dịch.
- Mã/link giới thiệu riêng; hoa hồng mặc định 30.000 VNĐ và Admin chỉnh được.
- OpenAI Responses API cho hai chế độ `story` và `seller`, sinh lời thoại và câu hỏi tương tác.
- ElevenLabs TTS, danh sách voice, phát audio MP3 qua backend.
- Tạo ảnh chân dung nhân vật bằng OpenAI Images API (nếu tài khoản/API model được cấp quyền).
- TikTok integration adapter placeholder có kiểm tra cấu hình; không giả vờ đã kết nối LIVE.
- Streaming worker skeleton; yêu cầu tích hợp đầu ra/RTMP chính thức được nền tảng cho phép.

## Yêu cầu
- Node.js 20+
- MongoDB local hoặc MongoDB Atlas
- OpenAI API key
- ElevenLabs API key
- FFmpeg chỉ cần khi phát triển streaming worker

## Cài đặt Windows CMD

### 1. Backend
```cmd
cd /d E:\AI-LiveSeller\backend
copy .env.example .env
npm install
```
Mở `backend/.env`, điền `MONGODB_URI`, `JWT_SECRET`, `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`.
Không đưa `.env` lên GitHub.

```cmd
npm run dev
```
API: http://localhost:5000/api
Health: http://localhost:5000/api/health

### 2. Frontend (CMD mới)
```cmd
cd /d E:\AI-LiveSeller\frontend
copy .env.example .env
npm install
npm run dev
```
Mở http://localhost:5173

### 3. Streaming worker (chỉ khi cần)
```cmd
cd /d E:\AI-LiveSeller\streaming-worker
copy .env.example .env
npm install
npm run dev
```
Worker hiện là nền tảng xử lý job, chưa tự phát TikTok LIVE. Cần quyền/đầu ra chính thức được TikTok cấp và cấu hình encoder hợp lệ.

## API chính
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET|POST /api/characters`
- `PATCH|DELETE /api/characters/:id`
- `GET /api/voices`
- `POST /api/ai/generate`
- `POST /api/ai/speak`
- `POST /api/ai/avatar`
- `GET /api/integrations/tiktok/status`

Mọi route nghiệp vụ yêu cầu Bearer JWT. Admin dùng `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` trong `backend/.env`; backend tự tạo/nâng quyền tài khoản đó khi khởi động. Hãy đổi mật khẩu mẫu trước khi chạy.

Ví tiền hiện dùng quy trình nạp thủ công: người dùng gửi yêu cầu, chuyển khoản theo hướng dẫn mà Admin cung cấp riêng, Admin xác nhận trong trang quản trị. Chưa tích hợp cổng thanh toán tự động hoặc webhook ngân hàng. Rút tiền sẽ trừ/giữ số dư khi gửi yêu cầu; Admin từ chối thì hoàn lại.

API ví: `GET /api/wallet/me`, `POST /api/wallet/deposit`, `POST /api/wallet/withdraw`. Admin: `GET /api/wallet/admin/overview`, `PATCH /api/wallet/admin/transactions/:id`, `PATCH /api/wallet/admin/referral-commission`, `POST /api/wallet/admin/users/:userId/adjust`. Tất cả truy vấn nhân vật đều lọc theo `workspaceId` lấy từ JWT, không nhận workspaceId tùy ý từ client.

## Chế độ AI
- `story`: kể chuyện nhiều lượt, có continuity notes và câu hỏi gợi mở khán giả.
- `seller`: tư vấn bán hàng dựa trên product context do cửa hàng nhập.
- `hybrid`: phối hợp kể chuyện và bán hàng.

AI không được tự bịa giá/tồn kho/đơn hàng. Cần cung cấp dữ liệu thật trong `context.products`.
OpenAI key và ElevenLabs key chỉ lưu ở backend. Không đặt key trong biến `VITE_*`.

## Avatar
Tạo ảnh chân dung qua OpenAI Images API là ảnh tĩnh. Muốn nhân vật chuyển động, đồng bộ môi và xuất video liên tục cần tích hợp thêm dịch vụ Digital Human/Live Portrait chuyên dụng, hoặc pipeline video được cấp phép. Chỉ dùng hình ảnh/giọng nói có quyền sử dụng; không mô phỏng người thật khi chưa có sự đồng ý.

## TikTok
TikTok LIVE API/khả năng đọc comment, điều khiển live hoặc Shop phụ thuộc quyền, chương trình đối tác và phê duyệt. Adapter trong dự án là điểm kết nối, không bypass login, không scrape, không giả lập quyền. Khi được cấp quyền, implement adapter theo tài liệu chính thức và thông tin API thực tế.

## Bảo mật trước production
- Thay JWT_SECRET bằng chuỗi ngẫu nhiên dài.
- Dùng HTTPS, CORS domain cụ thể, rate limit.
- Dùng object storage cho audio/avatar, không lưu binary lớn trong MongoDB.
- Thêm billing/webhook, quota, audit log, secrets vault, job isolation.
- Thiết lập giới hạn chi phí OpenAI/ElevenLabs theo tenant.
- Chưa dùng để nhận thanh toán hoặc phát live production trước khi kiểm thử và hoàn thiện TikTok authorization.
