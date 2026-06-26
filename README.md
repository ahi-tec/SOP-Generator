# 🏭 SOP Generator

> Hệ thống quản lý và tạo tài liệu quy trình (SOP) thông minh với AI — dành cho môi trường sản xuất và vận hành công nghiệp.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-336791?logo=postgresql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)

---

## 📖 Giới thiệu

**SOP Generator** là ứng dụng web nội bộ giúp tự động hóa việc soạn thảo tài liệu quy trình chuẩn (SOP — Standard Operating Procedure), Hướng dẫn công việc (Work Instruction), Checklist kiểm tra và Tài liệu đào tạo thông qua mô hình ngôn ngữ lớn (Azure OpenAI).

Thay vì soạn thảo thủ công tốn nhiều giờ, người dùng chỉ cần cung cấp thông tin cơ bản qua wizard 5 bước, hệ thống sẽ tạo ra nội dung đầy đủ, chuẩn hóa theo mẫu của tổ chức, hỗ trợ đa ngôn ngữ và tích hợp quy trình phê duyệt.

---

## ✨ Tính năng

### 🤖 Tạo tài liệu bằng AI
- Wizard 5 bước: chọn loại → nhập thông tin → xem trước → chỉnh sửa → lưu
- Hỗ trợ 4 loại: **SOP**, **Work Instruction**, **Checklist**, **Training Guide**
- Ngôn ngữ: **Tiếng Việt**, **Tiếng Anh**, **Song ngữ**
- Upload tài liệu nguồn (DOCX, Excel) để AI tham chiếu

### 📋 Quản lý tài liệu
- Lọc theo trạng thái và phòng ban
- Lịch sử phiên bản đầy đủ
- Xuất DOCX và Excel
- Vòng đời: `DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → ARCHIVED`

### ✅ Quy trình phê duyệt
- Gửi phê duyệt theo phòng ban
- Tích hợp Power Automate (thông báo & callback)
- Timeline theo dõi trạng thái

### 👥 Phân quyền theo vai trò

| Vai trò | Quyền hạn |
|---------|-----------|
| **ADMIN** | Toàn quyền, quản lý người dùng và cấu hình hệ thống |
| **AUTHOR** | Tạo, chỉnh sửa, gửi phê duyệt tài liệu |
| **APPROVER** | Phê duyệt hoặc từ chối tài liệu |
| **VIEWER** | Chỉ xem tài liệu đã được phê duyệt |

### 🗂️ Mẫu tài liệu (Templates)
- Tạo template chuẩn hóa theo phòng ban
- Tái sử dụng cấu trúc cho nhiều tài liệu

### 🔗 Tích hợp
| Hệ thống | Mô tả |
|----------|-------|
| **Azure OpenAI** | Engine AI tạo nội dung (fallback: mock provider) |
| **Microsoft Entra ID** | Đăng nhập SSO (fallback: credentials) |
| **SharePoint** | Đọc tài liệu nguồn từ thư viện (fallback: mock) |
| **Power Automate** | Workflow phê duyệt tự động (fallback: mock) |

---

## 🛠️ Yêu cầu hệ thống

| Phần mềm | Phiên bản |
|----------|-----------|
| Node.js | **20+** |
| PostgreSQL | **14+** |
| npm | **9+** |

---

## 🚀 Cài đặt

### 1. Clone & cài dependencies

```bash
git clone https://github.com/ahi-tec/SOP-Generator.git
cd sop-generator
npm install
```

### 2. Cấu hình môi trường

```bash
cp .env.example .env
```

Chỉnh sửa `.env`:

```env
# Bắt buộc
DATABASE_URL="postgresql://postgres:password@localhost:5432/sop_generator"
AUTH_SECRET="<32-char-random-string>"
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST=true

# Azure OpenAI (tuỳ chọn — nếu không có sẽ dùng mock)
OPENAI_API_URL="https://your-endpoint/api/chat/completions"
OPENAI_AUTH_MODE="headers"
OPENAI_MODEL="gpt-4.1-mini"
CLIENT_ID=""
CLIENT_SECRET=""

# Microsoft Entra ID SSO (tuỳ chọn)
AUTH_MICROSOFT_ENTRA_ID=""
AUTH_MICROSOFT_ENTRA_SECRET=""
AUTH_MICROSOFT_ENTRA_TENANT_ID=""

# SharePoint (tuỳ chọn)
SHAREPOINT_TENANT_ID=""
SHAREPOINT_CLIENT_ID=""
SHAREPOINT_CLIENT_SECRET=""
SHAREPOINT_SITE_ID=""
SHAREPOINT_DRIVE_ID=""

# Power Automate (tuỳ chọn)
POWER_AUTOMATE_APPROVAL_URL=""
```

Tạo `AUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

<details>
<summary>Khởi động PostgreSQL bằng Docker</summary>

```bash
docker run -d \
  --name sop-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=sop_generator \
  -p 5432:5432 \
  postgres:16
```

</details>

### 3. Khởi tạo database

```bash
npm run db:migrate   # Chạy migration
npm run db:seed      # Seed tài khoản demo + dữ liệu mẫu
```

### 4. Chạy ứng dụng

```bash
npm run dev          # Development: http://localhost:3000
```

---

## 🔑 Tài khoản demo

| Email | Mật khẩu | Vai trò |
|-------|----------|---------|
| `admin@company.com` | `Admin@123` | ADMIN |

---

## 📦 Triển khai Production

```bash
npm run build

# Copy static assets (bắt buộc)
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
```

Copy thư mục `.next/standalone/` sang máy chủ đích, sau đó:

```bash
node server.js
```

> Máy chủ đích chỉ cần **Node.js 20+** — không cần npm hay `node_modules` đầy đủ.

---

## 🧑‍💻 Scripts

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Dev server với hot reload |
| `npm run build` | Build production |
| `npm start` | Chạy production server |
| `npm run lint` | Kiểm tra ESLint |
| `npm run typecheck` | Kiểm tra TypeScript |
| `npm run test` | Chạy unit tests (Vitest) |
| `npm run db:migrate` | Chạy Prisma migration |
| `npm run db:push` | Push schema (dev only) |
| `npm run db:seed` | Seed dữ liệu mẫu |
| `npm run db:studio` | Mở Prisma Studio (GUI) |
