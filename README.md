# AI SOP Generator

> Hệ thống tạo và quản lý tài liệu quy trình (SOP) thông minh với AI — dành cho môi trường sản xuất và vận hành công nghiệp.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-336791?logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Giới thiệu

**AI SOP Generator** là ứng dụng web nội bộ giúp tự động hóa việc soạn thảo tài liệu quy trình chuẩn (SOP), Hướng dẫn công việc (Work Instruction), Checklist kiểm tra và Tài liệu đào tạo thông qua mô hình ngôn ngữ lớn (Azure OpenAI).

Thay vì mất nhiều giờ soạn thảo thủ công, người dùng chỉ cần cung cấp thông tin cơ bản qua 5 bước đơn giản — hệ thống tạo ra nội dung chuẩn, đúng mẫu, đa ngôn ngữ, và tích hợp quy trình phê duyệt.

> **Tài liệu này dành cho bản build sẵn (pre-built).** Bạn không cần cài đặt Node.js development tools, chỉ cần Node.js runtime và PostgreSQL.

---

## Tính năng

### 🤖 Tạo tài liệu bằng AI
- Wizard 5 bước: chọn loại → nhập thông tin → nội dung nguồn → xem trước → lưu
- 4 loại tài liệu: **SOP**, **Work Instruction**, **Checklist**, **Training Guide**
- Ngôn ngữ: **Tiếng Việt**, **Tiếng Anh**, **Song ngữ**
- Upload file DOCX / Excel làm tài liệu tham chiếu cho AI

### 📋 Quản lý tài liệu
- Danh sách tài liệu với bộ lọc theo trạng thái và phòng ban
- Lịch sử phiên bản đầy đủ (version history)
- Xuất file **Word (.docx)** và **Excel (.xlsx)**
- Vòng đời: `DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → ARCHIVED`

### ✅ Quy trình phê duyệt
- Gửi tài liệu cho người phê duyệt theo phòng ban
- Tích hợp **Power Automate** để gửi thông báo và nhận kết quả
- Timeline theo dõi lịch sử phê duyệt / từ chối

### 👥 Phân quyền theo vai trò

| Vai trò | Quyền hạn |
|---------|-----------|
| **ADMIN** | Toàn quyền — quản lý người dùng, phòng ban, cấu hình |
| **AUTHOR** | Tạo, chỉnh sửa, gửi phê duyệt tài liệu |
| **APPROVER** | Phê duyệt hoặc từ chối tài liệu |
| **VIEWER** | Chỉ xem tài liệu đã được phê duyệt |

### 🔗 Tích hợp (tùy chọn)

| Hệ thống | Mô tả | Khi chưa cấu hình |
|----------|-------|-------------------|
| Azure OpenAI | Tạo nội dung SOP bằng AI | Dùng **Mock AI** (nội dung mẫu) |
| Microsoft Entra ID | Đăng nhập SSO | Dùng **đăng nhập bằng mật khẩu** |
| SharePoint | Đồng bộ tài liệu | Dùng **Mock SharePoint** |
| Power Automate | Workflow phê duyệt | Dùng **Mock workflow** |

---

## Yêu cầu hệ thống

| Phần mềm | Phiên bản tối thiểu |
|----------|---------------------|
| **Node.js** | 20 LTS trở lên |
| **PostgreSQL** | 14 trở lên |

> Không cần npm, không cần cài thêm package — tất cả đã được đóng gói trong bản build.

---

## Cài đặt

### Bước 1 — Tải bản build

Tải và giải nén file release (VD: `sop-generator-v1.x.zip`). Cấu trúc sau khi giải nén:

```
sop-generator/
├── .next/              ← Ứng dụng đã biên dịch
├── node_modules/       ← Runtime dependencies (đã đóng gói)
├── public/             ← Ảnh, icons tĩnh
├── prisma/             ← Schema và migration database
├── server.js           ← Entry point khởi động server
├── package.json
└── .env.example        ← Mẫu cấu hình
```

### Bước 2 — Chuẩn bị PostgreSQL

Tạo database mới:

```sql
CREATE DATABASE sop_generator;
```

<details>
<summary>Dùng Docker (nếu chưa có PostgreSQL)</summary>

```bash
docker run -d \
  --name sop-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=sop_generator \
  -p 5432:5432 \
  --restart unless-stopped \
  postgres:16
```

</details>

### Bước 3 — Tạo file cấu hình

Sao chép file mẫu:

```bash
# Linux / macOS
cp .env.example .env

# Windows
copy .env.example .env
```

Mở file `.env` và điền thông tin:

```env
# ── Bắt buộc ─────────────────────────────────────────────────────────────────
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/sop_generator"
AUTH_SECRET="<chuỗi ngẫu nhiên 32+ ký tự — xem hướng dẫn bên dưới>"
AUTH_URL="http://your-server-ip-or-domain:3000"
AUTH_TRUST_HOST=true

# ── Azure OpenAI (bỏ trống để dùng Mock AI) ──────────────────────────────────
# OPENAI_API_URL="https://your-endpoint/api/chat/completions"
# OPENAI_AUTH_MODE="headers"
# OPENAI_MODEL="gpt-4.1-mini"
# CLIENT_ID="your-client-id"
# CLIENT_SECRET="your-client-secret"

# ── Microsoft Entra ID SSO (bỏ trống để dùng đăng nhập mật khẩu) ─────────────
# AUTH_MICROSOFT_ENTRA_ID="your-entra-client-id"
# AUTH_MICROSOFT_ENTRA_SECRET="your-entra-secret"
# AUTH_MICROSOFT_ENTRA_TENANT_ID="your-tenant-id"
```

**Tạo `AUTH_SECRET`:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Bước 4 — Khởi tạo cơ sở dữ liệu

```bash
# Tạo tất cả bảng trong database
node node_modules/.bin/prisma migrate deploy --schema=./prisma/schema.prisma

# Tạo dữ liệu mẫu (tài khoản demo, phòng ban, template)
node node_modules/.bin/prisma db seed
```

> Nếu gặp lỗi seed, dùng lệnh thay thế:
> ```bash
> node node_modules/.bin/tsx prisma/seed.ts
> ```

### Bước 5 — Khởi động ứng dụng

```bash
node server.js
```

Mở trình duyệt: **http://your-server:3000**

---

## Tài khoản đăng nhập ban đầu

Sau khi seed, ba tài khoản demo được tạo sẵn:

| Email | Mật khẩu | Vai trò |
|-------|----------|---------|
| `admin@company.com` | `Admin@123` | ADMIN |
| `author@company.com` | `Author@123` | AUTHOR |
| `approver@company.com` | `Approver@123` | APPROVER |

> ⚠️ **Đổi mật khẩu ngay sau lần đăng nhập đầu tiên** qua menu **🔑 Đổi mật khẩu** ở sidebar.

---

## Cấu hình nâng cao

### Chạy trên cổng khác

```bash
PORT=8080 node server.js
```

### Chạy như service (systemd — Linux)

Tạo file `/etc/systemd/system/sop-generator.service`:

```ini
[Unit]
Description=AI SOP Generator
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/sop-generator
ExecStart=/usr/bin/node server.js
Restart=on-failure
EnvironmentFile=/opt/sop-generator/.env

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable sop-generator
sudo systemctl start sop-generator
```

### Chạy trên Windows như background process

```powershell
# Cài pm2 một lần
npm install -g pm2

# Khởi động
cd C:\sop-generator
pm2 start server.js --name sop-generator

# Tự khởi động khi reboot
pm2 save
pm2 startup
```

---

## Hướng dẫn sử dụng

### Đăng nhập

Truy cập `http://your-server:3000` → nhập email và mật khẩu.

---

### Tạo tài liệu SOP bằng AI

1. Nhấn **"✨ Tạo SOP mới"** trên Dashboard hoặc chọn menu **Tạo tài liệu**
2. **Bước 1** — Chọn loại: SOP / Work Instruction / Checklist / Training Guide
3. **Bước 2** — Nhập tiêu đề, phòng ban, ngôn ngữ, đối tượng áp dụng
4. **Bước 3** — Mô tả nội dung quy trình hoặc upload file tham khảo (DOCX / Excel)
5. **Bước 4** — Xem trước kết quả AI, chỉnh sửa nếu cần
6. **Bước 5** — Lưu dưới dạng bản nháp hoặc gửi phê duyệt ngay

> Nếu chưa cấu hình Azure OpenAI, hệ thống tự động dùng **Mock AI** — tạo nội dung mẫu để demo và kiểm thử.

---

### Gửi phê duyệt

1. Mở tài liệu ở trạng thái **DRAFT**
2. Nhấn **"Gửi phê duyệt"**
3. Xác nhận người phê duyệt (tự động lấy từ cài đặt phòng ban)
4. Nhấn **"Xác nhận gửi"**

> ⚠️ Phòng ban phải có ít nhất 1 người dùng với vai trò APPROVER được phân công tại **Cài đặt → Phòng ban**.

---

### Phê duyệt tài liệu _(dành cho APPROVER)_

1. Vào menu **Phê duyệt** — xem danh sách yêu cầu đang chờ
2. Nhấn vào yêu cầu để đọc nội dung tài liệu
3. Chọn **"Phê duyệt"** hoặc **"Từ chối"** (bắt buộc nhập lý do khi từ chối)

---

### Xuất tài liệu

Từ trang chi tiết tài liệu → nhấn **Xuất** → chọn:
- **Word (.docx)** — tài liệu có định dạng đầy đủ
- **Excel (.xlsx)** — bảng dữ liệu có cấu trúc

---

### Quản lý người dùng _(dành cho ADMIN)_

**Cài đặt → Người dùng:**
- Tạo tài khoản mới, gán vai trò
- Bật / tắt quyền tạo tài liệu (`canCreateDocuments`) cho từng AUTHOR
- Reset mật khẩu

---

### Quản lý phòng ban _(dành cho ADMIN)_

**Cài đặt → Phòng ban:**
- Tạo phòng ban với mã code (VD: `QC`, `PRD`, `WH`)
- Phân công người dùng APPROVER cho từng phòng ban
- Một phòng ban có thể có nhiều APPROVER

---

## Cập nhật phiên bản mới

1. Dừng server đang chạy
2. **Backup database** trước khi cập nhật:
   ```bash
   pg_dump sop_generator > backup_$(date +%Y%m%d).sql
   ```
3. Giải nén bản build mới vào thư mục cũ (ghi đè)
4. **Giữ nguyên file `.env`** — không ghi đè file cấu hình
5. Chạy migration nếu có thay đổi schema:
   ```bash
   node node_modules/.bin/prisma migrate deploy --schema=./prisma/schema.prisma
   ```
6. Khởi động lại server

---

## Xử lý sự cố

### Server không khởi động được
- Kiểm tra PostgreSQL đang chạy và `DATABASE_URL` đúng
- Kiểm tra `AUTH_SECRET` đã được đặt (tối thiểu 32 ký tự)
- Xem log lỗi khi chạy `node server.js`

### Không đăng nhập được — lỗi "Internal Server Error"
- Đảm bảo `AUTH_TRUST_HOST=true` có trong `.env`
- Kiểm tra `AUTH_URL` trỏ đúng địa chỉ server (bao gồm cổng nếu không phải 80/443)

### CSS / giao diện không hiển thị
- Kiểm tra thư mục `.next/static/` và `public/` tồn tại trong package
- Đây là dấu hiệu bản build bị thiếu file tĩnh

### AI không tạo được nội dung
- Kiểm tra `OPENAI_API_URL`, `CLIENT_ID`, `CLIENT_SECRET` đã đúng
- Nếu server cần proxy: thêm `HTTPS_PROXY=http://proxy:port` vào `.env`
- Nếu dùng self-signed cert: thêm `NODE_TLS_REJECT_UNAUTHORIZED=0`
- Khi chưa cấu hình: hệ thống tự dùng Mock AI, không báo lỗi
