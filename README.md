# RentMate — Frontend

> Ứng dụng web giao diện người dùng cho **RentMate** — nền tảng quản lý và cho thuê phòng trọ thông minh dành cho **Người thuê**, **Chủ trọ** và **Quản trị viên**.

- **Môn học:** SE100 — Phát triển phần mềm hướng đối tượng (Trường Đại học Công nghệ Thông tin — UIT, ĐHQG TP.HCM)
- **Nhóm thực hiện:** Nhóm 15 (3 Frontend, 2 Backend)
- **Repo đồng hành:** [UITRentMate/backend](https://github.com/UITRentMate/backend)
- **Figma Prototype:** [RentMate UI Design](https://www.figma.com/design/aDrOkzbnQFP94a7EEBeq6u/RentMate)

---

## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Tính năng chính](#2-tính-năng-chính)
3. [Công nghệ sử dụng](#3-công-nghệ-sử-dụng)
4. [Bắt đầu nhanh (Getting Started)](#4-bắt-đầu-nhanh-getting-started)
5. [Cách sử dụng & Scripts](#5-cách-sử-dụng--scripts)
6. [Cấu trúc thư mục](#6-cấu-trúc-thư-mục)
7. [Kiểm thử (Testing)](#7-kiểm-thử-testing)
8. [HTTP Security Headers khi triển khai Production](#8-http-security-headers-khi-triển-khai-production)
9. [Định hướng phát triển (Roadmap)](#9-định-hướng-phát-triển-roadmap)
10. [Quy tắc đóng góp](#10-quy-tắc-đóng-góp)
11. [Giấy phép & Bản quyền](#11-giấy-phép--bản-quyền)

---

## 1. Tổng quan

**RentMate Frontend** số hóa toàn bộ vòng đời thuê trọ — từ tìm kiếm phòng trên bản đồ, đặt lịch xem, gửi yêu cầu thuê, ký/xác nhận hợp đồng, nộp biên nhận cọc, theo dõi chỉ số điện nước & hóa đơn hàng tháng, báo cáo sự cố, khiếu nại, cho tới kết nối bạn ở ghép và trò chuyện realtime.

Ứng dụng hoạt động hoàn toàn với dữ liệu trực tiếp từ [RentMate Backend](https://github.com/UITRentMate/backend) (không dùng mock fallback) và được thiết kế theo hướng tối giản, rõ ràng cho người dùng không chuyên kỹ thuật.

> **Ảnh chụp màn hình / Demo:** *(Bổ sung GIF hoặc ảnh chụp màn hình bản release tại đây sau khi nghiệm thu.)*

---

## 2. Tính năng chính

### Người thuê & Khách tìm phòng
- Khám phá phòng trọ theo danh sách và **bản đồ tương tác OpenStreetMap** (lọc theo quận, giá, diện tích, tiện ích, khu vực trên bản đồ).
- Lưu phòng quan tâm bền vững qua `localStorage` tách theo từng tài khoản và đồng bộ giữa các tab.
- Đặt lịch xem phòng (modal trực tiếp), gửi yêu cầu thuê, xem lịch sử và hủy yêu cầu.
- Quản lý vòng đời hợp đồng điện tử: xác nhận điều khoản, nộp biên nhận tiền cọc, gia hạn, trả phòng & theo dõi thanh lý hoàn cọc.
- Theo dõi chỉ số điện nước, hóa đơn (chờ thanh toán, đã trả một phần, quá hạn, điều chỉnh), tải chứng từ thanh toán và xem lịch sử đối soát.
- Quản lý người ở cùng, nhận/gửi lời mời ở cùng, báo cáo sự cố kèm ảnh và gửi khiếu nại.
- **Tìm bạn ở ghép & Nhóm ở ghép:** chấm điểm tương thích, gửi/duyệt lời mời kết nối, lập nhóm tìm phòng.
- **Trò chuyện realtime** (Socket.IO), **thông báo tức thời** và **Trợ lý AI** (tìm phòng bằng ngôn ngữ tự nhiên, SSE streaming, lưu lịch sử hội thoại).

### Chủ trọ
- Dashboard tổng quan công việc ưu tiên, quản lý khu trọ & phòng (ảnh, tiện ích, tọa độ, giá).
- Duyệt lịch xem phòng, yêu cầu thuê, xác nhận biên nhận cọc, bàn giao chỉ số đầu kỳ (E0/W0).
- Quản lý cư dân & xuất biểu mẫu **CT01** (ExcelJS phía backend).
- Ghi chỉ số điện nước hàng loạt, lập/phát hành hóa đơn, điều chỉnh, theo dõi công nợ và nhắc thanh toán.
- Tiếp nhận & hoàn tất xử lý sự cố sửa chữa, phản hồi yêu cầu gia hạn / trả phòng / thanh lý.

### Quản trị viên
- Tổng quan hệ thống, duyệt hồ sơ xác minh chủ trọ (KYC), quản lý tài khoản, khóa/mở tin đăng phòng.
- Tiếp nhận, yêu cầu bổ sung bằng chứng và giải quyết khiếu nại.
- Tra cứu nhật ký kiểm toán bất biến (Audit Logs).

---

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ / Thư viện | Phiên bản (`package.json`) |
| :--- | :--- | :---: |
| **UI Library** | [React](https://react.dev/) & React DOM | `^19.0.0` |
| **Ngôn ngữ** | [TypeScript](https://www.typescriptlang.org/) | `~5.8.0` |
| **Bundler / Dev Server** | [Vite](https://vite.dev/) | `^8.0.0` |
| **Styling & Font** | [Tailwind CSS v4](https://tailwindcss.com/) · Plus Jakarta Sans | `^4.0.0` |
| **Routing & State** | React Router DOM · TanStack React Query | `^7.18.5` · `^5.105.3` |
| **HTTP & Realtime** | Axios · Socket.IO Client | `^1.21.0` · `^4.8.4` |
| **Bản đồ & Animation** | Leaflet / React-Leaflet / Supercluster · GSAP | `^1.9.4` · `^3.15.1` |
| **Icons** | Lucide React | `^1.89.0` |

---

## 4. Bắt đầu nhanh (Getting Started)

### Điều kiện tiên quyết
- **Node.js** `>= 20.19.0` (khuyến nghị Node.js v24.x LTS) và **npm** `>= 10.0.0`.
- Máy chủ [RentMate Backend](https://github.com/UITRentMate/backend) đang chạy (mặc định `http://localhost:5000`).

### Các bước cài đặt

```bash
# 1. Clone mã nguồn
git clone https://github.com/UITRentMate/frontend.git
cd frontend

# 2. Cài đặt dependencies đúng phiên bản lockfile
npm ci

# 3. Tạo file biến môi trường cục bộ
cp .env.example .env.local
# Windows PowerShell:
# Copy-Item .env.example .env.local

# 4. Khởi chạy development server
npm run dev
```

### Biến môi trường (`.env.local`)

Tham khảo mẫu tại [.env.example](.env.example):

| Biến | Giá trị mẫu | Mô tả |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:5000/api/v1` | URL gốc REST API của Backend |
| `VITE_SOCKET_URL` | `http://localhost:5000` | Origin máy chủ Socket.IO *(tùy chọn)* |
| `VITE_SOCKET_PATH` | `/socket.io` | Đường dẫn bắt tay Socket.IO *(mặc định `/socket.io`)* |

> **Lưu ý bảo mật:** Không đặt khóa bí mật (API key, JWT secret, mật khẩu DB) vào biến `VITE_*` hoặc commit file `.env.local` lên Git.

Ứng dụng khởi chạy mặc định tại **`http://localhost:5173`**.

---

## 5. Cách sử dụng & Scripts

| Lệnh | Mục đích |
| :--- | :--- |
| `npm run dev` | Khởi chạy Vite dev server tại `http://localhost:5173` (HMR) |
| `npm run typecheck` | Kiểm tra kiểu TypeScript (`tsc -b`) |
| `npm run build` | Typecheck và build bản production vào `dist/` (`tsc -b && vite build`) |
| `npm run preview` | Xem trước bản build production tại máy cục bộ |
| `npm test` | Chạy bộ unit test (`node --test tests/*.test.mjs`) |

---

## 6. Cấu trúc thư mục

Áp dụng kiến trúc **Hybrid (Page-Based Routing + Feature-Based Modules)**:

```text
frontend/
├── public/                 # Tài nguyên tĩnh (favicon, icons)
├── src/
│   ├── api/                # Định nghĩa endpoint REST API tập trung
│   ├── assets/             # Hình ảnh, SVG tĩnh bundle qua Vite
│   ├── components/         # UI components dùng chung (Button, Modal, Toast...)
│   ├── context/            # React context toàn cục (AuthContext)
│   ├── features/           # Các module nghiệp vụ tự đóng gói (rooms, contracts, roommates...)
│   ├── hooks/              # Custom hooks dùng chung
│   ├── layouts/            # Layout header/footer (Navbar, Footer)
│   ├── lib/                # Cấu hình Axios, React Query, format, GSAP
│   ├── pages/              # Các trang ánh xạ trực tiếp với routes
│   ├── routes/             # Định tuyến và guard theo vai trò (`AppRoutes.tsx`, `paths.ts`)
│   ├── styles/             # Global CSS & design tokens Tailwind v4 (`index.css`)
│   ├── types/              # Định nghĩa TypeScript dùng chung
│   ├── utils/              # Hàm tiện ích thuần (validation, storage, session sync)
│   └── main.tsx            # Điểm khởi chạy ứng dụng React
├── tests/                  # Unit tests cho validators, mappers, helpers
├── docs/                   # Tài liệu kiến trúc & hợp đồng dữ liệu
├── .env.example            # Mẫu cấu hình môi trường
├── package.json            # Dependencies và npm scripts
└── vite.config.ts          # Cấu hình Vite & Tailwind CSS plugin
```

Chi tiết quy chuẩn kiến trúc xem tại [docs/folder_structure.md](docs/folder_structure.md).

---

## 7. Kiểm thử (Testing)

Chạy kiểm tra toàn diện trước khi mở Pull Request:

```bash
npm run typecheck
npm run build
npm test
```

Hiện tại bộ test tự động bao gồm **127 unit test** cho validators, mappers (hợp đồng, hóa đơn, thanh lý, sự cố, ở ghép, admin), helpers định dạng, session sync và `localStorage` phòng đã lưu.

---

## 8. HTTP Security Headers khi triển khai Production

Frontend đã khai báo `<meta name="referrer" content="no-referrer" />` trong `index.html` làm lớp dự phòng. Khi triển khai bản production sau reverse proxy hoặc nền tảng static hosting (Nginx, Cloudflare, Vercel, Netlify...), nên cấu hình bổ sung các HTTP response headers sau:

| Header | Giá trị khuyến nghị | Mục đích |
| :--- | :--- | :--- |
| `Content-Security-Policy` | Xem mẫu bên dưới | Giới hạn nguồn script, style, font, ảnh và kết nối API/WebSocket |
| `X-Frame-Options` | `DENY` | Ngăn nhúng ứng dụng vào iframe (chống clickjacking) |
| `Referrer-Policy` | `no-referrer` | Không gửi header `Referer` (bảo vệ signed URL, đường dẫn chứa ID/PII) |
| `X-Content-Type-Options` | `nosniff` | Ngăn trình duyệt tự đoán MIME type |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Bắt buộc kết nối qua HTTPS (bật sau khi xác nhận TLS ổn định) |

Ví dụ cấu hình `Content-Security-Policy` tham khảo (thay `<api-origin>` và `<ws-origin>` bằng domain backend thực tế):

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: blob: https://res.cloudinary.com https://api.cloudinary.com https://tile.openstreetmap.org https://images.unsplash.com;
connect-src 'self' <api-origin> <ws-origin> https://api.cloudinary.com https://nominatim.openstreetmap.org;
frame-ancestors 'none';
base-uri 'self';
form-action 'self';
```

> **Lưu ý:** Cần giữ Cloudinary (`api.cloudinary.com`, `res.cloudinary.com`) và OpenStreetMap tile hosts (`tile.openstreetmap.org`) trong `img-src` để ảnh giấy tờ/phòng trọ và bản đồ hoạt động bình thường. Nếu triển khai subdomain tile khác của OpenStreetMap, bổ sung host tương ứng (ví dụ `https://*.tile.openstreetmap.org`).

---

## 9. Định hướng phát triển (Roadmap)

- Đồng bộ danh sách phòng đã lưu (favorites) lên cơ sở dữ liệu Backend cho đa thiết bị.
- Bổ sung liên kết hợp đồng mới (`newContractId`) trên màn hình gia hạn sau khi tải lại trang.
- Mở rộng bộ kiểm thử E2E tự động (Playwright) cho các luồng quan trọng của cả 3 vai trò.

---

## 10. Quy tắc đóng góp

- Quy trình nhánh, Pull Request và review checklist: xem [CONTRIBUTING.md](CONTRIBUTING.md).
- Quy tắc làm việc cho AI Coding Assistants: xem [AGENT.md](AGENT.md).

---

## 11. Giấy phép & Bản quyền

Dự án phục vụ mục đích học tập cho môn **SE100 — Phát triển phần mềm hướng đối tượng** (UIT — ĐHQG TP.HCM), **Nhóm 15**. Vui lòng liên hệ nhóm trước khi sử dụng cho mục đích thương mại.
