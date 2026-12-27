# Tổng quan dự án & Hướng dẫn phát triển — CMLS_WEB

Tài liệu này cung cấp cái nhìn tổng quan về kiến trúc mã nguồn, quy ước kỹ thuật và quy trình triển khai tính năng mới cho dự án **CMLS_WEB**, áp dụng chung cho **mọi thành viên trong team và các AI Coding Agent**.

> Xem [coding rules](../rules/coding/README.md), [quy ước Git](./GIT_CONVENTIONS.md) và [entry point cho AI Agent](../AGENTS.md).

---

## 1. Tech Stack & Công cụ

| Nhóm | Công nghệ | Phiên bản / Ghi chú |
| --- | --- | --- |
| Core UI | React + TypeScript | React 19, TypeScript ~6, React Compiler (`babel-plugin-react-compiler`) |
| Build Tool | Vite | Vite 8, `vite-plugin-svgr` (import SVG thành React component với `?react`) |
| Styling | Tailwind CSS | Tailwind CSS v4 (cấu hình tập trung trong `src/index.css`) |
| UI Primitives | Base UI (`@base-ui/react`) | Xây dựng component trong `src/components/ui/` kèm `cva` và `cn()` |
| Routing | React Router | `react-router` v8 (import trực tiếp từ `react-router`, không dùng `react-router-dom`) |
| Forms & Validation | React Hook Form + Zod | `@hookform/resolvers` + `zod` + `Field` primitives |
| Data Table | TanStack Table | `@tanstack/react-table` v9 |
| Server State | TanStack Query | `@tanstack/react-query` v5, dùng chung một QueryClient |
| Charts & Calendar | ApexCharts, FullCalendar | `react-apexcharts`, `@fullcalendar/react`, `flatpickr` |
| Maps | Leaflet, MapLibre, jsVectorMap | Tích hợp sẵn cho các widget bản đồ |
| i18n | i18next + react-i18next | Hỗ trợ 4 ngôn ngữ (`en`, `ar` RTL, `es`, `de`), cú pháp ICU |
| Code Quality | Oxlint + ESLint + Prettier | `prettier-plugin-tailwindcss` tự động sắp xếp class Tailwind |

Hiện tại codebase đang ở giai đoạn **base UI template (client-only SPA)** trên nền TailAdmin React, sẵn sàng để phát triển các module nghiệp vụ và tích hợp Backend API.

---

## 2. Cài đặt & Lệnh làm việc

```bash
# Cài đặt dependencies
npm install

# Chạy dev server (http://localhost:5173)
npm run dev

# Kiểm tra TypeScript + Build production
npm run build

# Kiểm tra TypeScript mà không bundle
npm run typecheck

# Chạy test core API (không cần backend)
npm test

# Kiểm tra lint (Oxlint + ESLint)
npm run lint

# Tự động sửa lỗi lint có thể fix
npm run lint:fix

# Format toàn bộ mã nguồn với Prettier
npm run format

# Kiểm tra định dạng mà không ghi đè file
npm run format:check
```

**Yêu cầu bắt buộc:** Trước khi commit hoặc tạo Pull Request, luôn chạy thành công cả `npm run lint` và `npm run build`.

---

## 3. Cấu trúc thư mục `src/`

```text
src/
├── main.tsx                     # Entry point: StrictMode → BrowserRouter → ThemeProvider
│                                #   → HelmetProvider → I18nProvider → QueryClientProvider → TooltipProvider → App
├── App.tsx                      # Nguồn đăng ký Route DUY NHẤT của toàn ứng dụng
├── index.css                    # Toàn bộ cấu hình Tailwind v4 (@theme, @utility, dark mode, overrides)
│
├── components/
│   ├── layout/
│   │   └── app-layout/          # Shell chính của Dashboard (header, sidebar, <Outlet />)
│   │       ├── header/          # Thanh Header
│   │       └── sidebar/         # Sidebar & file data.tsx khai báo danh sách menu
│   ├── shared/                  # Widget tái sử dụng qua nhiều trang
│   │   ├── header/              # Notification, ThemeToggler, UserDropdown
│   │   ├── component-card.tsx   # Card bọc section nội dung
│   │   ├── page-breadcrumb.tsx  # Breadcrumb tiêu đề trang
│   │   ├── page-meta.tsx        # Title & meta tags (react-helmet-async)
│   │   └── scroll-to-top.tsx    # Tự cuộn lên đầu khi đổi route
│   └── ui/                      # Base UI primitives (button, dialog, input, table, select, field, …)
│                                # Import trực tiếp theo từng file, KHÔNG có barrel index.ts
│
├── pages/                       # Các trang/chức năng theo nhóm (chỉ để phân loại, không tự sinh URL)
│   ├── main/                    # Các chức năng chính trong Dashboard
│   │   ├── dashboard/ecommerce/
│   │   ├── calendar/
│   │   ├── forms/form-elements/
│   │   ├── pages/{blank,error-404}/
│   │   ├── profile/
│   │   └── tables/basic-tables/
│   └── others/                  # Auth, Charts, UI Elements tham khảo
│       ├── auth/{layout.tsx,sign-in,sign-up}
│       ├── charts/{bar-chart,line-chart}
│       └── ui-elements/{alerts,avatars,badges,buttons,images,videos}
│
├── contexts/                    # React Context dùng chung (hiện có ThemeProvider / useTheme)
├── hooks/                       # Custom hooks dùng chung (use-mobile.ts, use-vector-map-theme.ts)
├── i18n/                        # Cấu hình i18next, I18nProvider, hooks (useTranslations, useLocale, …)
├── messages/                    # File ngôn ngữ: en.json (fallback), ar.json, es.json, de.json
├── icons/                       # Shared SVG icon components (export qua src/icons/index.tsx)
└── utils/                       # Helper dùng chung: cn.ts, get-initials.ts
```

- **Path Alias:** `@/*` ánh xạ trực tiếp tới `src/*` (cấu hình trong `vite.config.ts` và `tsconfig.app.json`).

---

## 4. Quy ước kỹ thuật & Kiến trúc cốt lõi

### 4.1 Đặt tên & Export
- **Tên file và thư mục:** `lower-kebab-case` (ví dụ: `course-list.tsx`, `user-modal.tsx`).
- **Tên Component:** `PascalCase` (ví dụ: `CourseListPage`, `UserModal`).
- **Export:**
  - Các trang (`pages/.../index.tsx` hoặc `page.tsx`): dùng **default export** (hoặc export qua barrel nếu nhóm trang đó đang dùng barrel như `pages/others/auth`).
  - Các UI primitive (`components/ui/*`), shared components, hooks, utils: dùng **named export**.

### 4.2 Routing (`src/App.tsx`)
- `src/App.tsx` là **nguồn chân lý duy nhất** cho route. Cấu trúc thư mục trong `pages/` không tự tạo URL.
- Hiện có 3 nhóm layout trong `App.tsx`:
  1. **`AppLayout`**: toàn bộ trang nội bộ có Sidebar + Header.
  2. **`AuthLayout`** (`pages/others/auth/layout.tsx`): các trang đăng nhập/đăng ký (`/signin`, `/signup`).
  3. **Full-width / không layout**: trang lỗi (`/error-404`, fallback `*`).
- Luôn import `Link`, `useNavigate`, `useParams`, `Outlet` từ `"react-router"` (không dùng `"react-router-dom"`).

### 4.3 UI Components, Styling & Theme
- Import primitives trực tiếp từ `@/components/ui/<tên-file>`, ví dụ:
  ```tsx
  import { Button } from "@/components/ui/button";
  import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
  ```
- Mở rộng component mới dựa trên Base UI + `cva` + `cn()` từ `@/utils/cn`. Không tự cài thêm thư viện UI khác (MUI, AntD, Chakra…) nếu không được team thống nhất.
- **Dialog / Modal:** dùng `@/components/ui/dialog` dạng controlled (`open` / `onOpenChange`). Không có `Modal` hay `useModal`.
- **Styling:**
  - Mọi custom token/utility của Tailwind v4 đặt trong `src/index.css` (`@theme`, `@utility`). Không tạo `tailwind.config.*`, CSS Modules hay CSS-in-JS.
  - Luôn hỗ trợ **Dark Mode** bằng prefix `dark:` cho nền, chữ, viền và trạng thái hover/focus.
  - Hỗ trợ **RTL** bằng logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).
- **Chỉ đưa component lên `components/shared/` hoặc `components/ui/`** khi nó thực sự được tái sử dụng ở từ 2 route/feature trở lên. Component chỉ phục vụ 1 tính năng phải đặt ngay trong thư mục của tính năng đó.

### 4.4 Forms & Tables
- **Forms:** Dùng `react-hook-form` + `zod` (`zodResolver`) + đặt `schema.ts` ngay trong thư mục feature + sử dụng `Field`, `FieldLabel`, `FieldError` từ `@/components/ui/field`. Xem mẫu tại `src/pages/others/auth/sign-in/`.
- **Tables:** Dùng `@tanstack/react-table` **v9**. Tham khảo pattern sẵn có tại `src/pages/main/tables/basic-tables/`.

### 4.5 Đa ngôn ngữ (i18n)
- Không khởi tạo lại `i18next` (đã mount 1 lần trong `src/main.tsx`).
- Dùng hook từ `@/i18n`:
  ```tsx
  import { useTranslations } from "@/i18n";

  const t = useTranslations("sidebar.items");
  ```
- Mọi chuỗi hiển thị cho người dùng mới tạo phải được thêm đầy đủ vào **tất cả các file** trong `src/messages/` (`en.json`, `ar.json`, `es.json`, `de.json`).

### 4.6 Icons & Static Assets
- Dùng icon chung từ `@/icons`. Nếu cần icon mới dùng chung, thêm component `.tsx` nhận `IconProps` và export trong `src/icons/index.tsx`.
- Icon chỉ dùng riêng trong 1 feature đặt tại `icons.tsx` trong thư mục feature đó. Tránh viết inline `<svg>` lặp đi lặp lại trong trang.
- Ảnh tĩnh đặt trong `public/images/...` và tham chiếu bằng đường dẫn gốc `/images/...`.

---

## 5. Quy trình phát triển một tính năng mới (Playbook)

Khi nhận một task/feature mới (ví dụ: *Quản lý khóa học `/courses`*), thành viên hoặc AI Agent thực hiện tuần tự các bước sau:

### Bước 1: Tạo GitHub Issue & nhánh mới từ `dev`
- **Tạo GitHub Issue** (trước khi code hoặc ngay sau khi code xong trước khi mở PR) tại [New issue](https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose) theo mẫu chuẩn [`feat(tour): implement smart search and filter api for tour catalog (TEMPLATE) #1`](https://github.com/DungHienSEP490/CMLS_WEB/issues/1).
- Tạo nhánh mới từ `dev` (có thể gắn số Issue vào tên nhánh):

```bash
git checkout dev
git pull origin dev
git checkout -b feat/12-course-management
```

### Bước 2: Tạo cấu trúc thư mục feature (Colocation)
Tạo thư mục theo tên feature trong `src/pages/main/<feature-name>/` và đặt toàn bộ file liên quan cạnh nhau:

```text
src/pages/main/courses/
├── index.tsx          # Entry component của trang (default export)
├── types.ts           # Kiểu dữ liệu TypeScript của feature
├── schema.ts          # Zod schema cho form tạo/sửa (nếu có)
├── data.ts            # Mock data tạm thời (nếu chưa nối API)
└── components/        # Sub-components riêng của trang courses
    ├── course-table.tsx
    └── course-form-dialog.tsx
```

Trong `index.tsx`, luôn bọc tiêu đề trang bằng `PageMeta` (và `PageBreadcrumb` nếu là trang con):
```tsx
import PageBreadcrumb from "@/components/shared/page-breadcrumb";
import PageMeta from "@/components/shared/page-meta";

export default function CoursesPage() {
  return (
    <>
      <PageMeta title="Courses" description="Manage courses in CMLS" />
      <PageBreadcrumb pageTitle="Courses" />
      {/* Nội dung trang */}
    </>
  );
}
```

### Bước 3: Đăng ký Route trong `src/App.tsx`
Khai báo URL trong [ROUTE_PATHS](../src/config/paths.ts), sau đó import trang từ barrel của feature và đăng ký route trong đúng layout tại [App.tsx](../src/App.tsx). [HomePage](../src/pages/main/home/index.ts) là ví dụ: URL `/home` dùng `AppLayout`, còn URL `/` vẫn là dashboard hiện tại.

```tsx
import { ROUTE_PATHS } from "@/config/paths";
import { HomePage } from "@/pages/main/home";

// Bên trong AppLayout
<Route path={ROUTE_PATHS.home} element={<HomePage />} />;
```

[ProtectedRoute / GuestRoute](../src/routes/guards/index.ts) là layout guards cho các route con. Khi nối auth thật, truyền trạng thái từ cùng một session store: `loading`, `guest` hoặc `authenticated`. Gắn `ProtectedRoute` bên ngoài nhóm cần đăng nhập và `GuestRoute` bên ngoài nhóm chỉ dành cho khách. `ProtectedRoute` giữ path/query/hash trong `redirectTo`; `GuestRoute` và form đăng nhập dùng [getPostLoginRedirect](../src/routes/redirect-to.ts) để loại URL ngoài app hoặc quay lại trang auth. Hiện chưa gắn guards vào route tree để không khóa dashboard và form demo.

### Bước 4: Cập nhật Sidebar Navigation & i18n (nếu cần hiển thị trên menu)
1. Thêm mục điều hướng vào `src/components/layout/app-layout/sidebar/data.tsx`.
2. Thêm key tương ứng (`sidebar.items.<key>`) vào đủ 4 file trong `src/messages/{en,ar,es,de}.json`.

### Bước 5: Tích hợp Backend API & State (khi mở rộng dự án)
Core API dùng [http.ts](../src/lib/http.ts) và các kiểu [ApiResponse/ErrorResponse](../src/types/api-response.ts), [PageResponse/PaginationParams](../src/types/pagination.ts). Khi nối backend, sao chép [.env.example](../.env.example) thành `.env.local` rồi đặt `VITE_API_BASE_URL`. SPA không cần biến này nếu chưa gọi API.

Trong module API theo domain, dùng `http.get<ApiResponse<T>>(url)` hoặc `http.post<ApiResponse<T>>(url, body)` khi cần Axios response đầy đủ; `response.data` là envelope và `response.data.data` là payload. Axios nhận `params` trong config và nhận object JSON hoặc `FormData` làm body. Với endpoint trả envelope, có thể dùng `http.data<T>(url, config)` để lấy payload và xử lý `success: false` tập trung. Kết quả là `T | undefined` vì Jackson có thể bỏ trường `data` (ví dụ `okMessage`). Ví dụ:

```ts
return http.data<PageResponse<Course>>("courses", {
  params: { page: 0, size: 20 },
  signal,
});
```

`PageResponse<T>` giữ nguyên `items` và metadata của Spring Data; `page` bắt đầu từ 0. [ApiError](../src/lib/api-error.ts) lấy `status` từ HTTP và giữ `code` cùng `fieldErrors` nếu backend trả về. Hủy request qua `AbortSignal` giữ nguyên lý do hủy.

[HttpClient](../src/lib/http.ts) export mặc định một Axios instance như template và gửi `Accept-Language` theo ngôn ngữ hiện tại. Client không gửi cookie, kể cả khi gọi API cùng origin. Khi có session thật, truyền `auth` vào `createHttpClient` để gửi access token qua `Authorization: Bearer ...` và xử lý 401. Các request cùng token dùng chung một refresh; mỗi request chỉ thử lại một lần. Adapter auth chịu trách nhiệm gọi refresh mà không gửi Bearer cũ, lưu token mới nếu session chưa đổi, và xử lý session hết hạn. Có thể truyền `onForbidden` cho HTTP 403. Client mặc định chưa gắn session, không tự toast hay redirect.

[QueryClient](../src/lib/query-client.ts) dùng `staleTime` 30 giây, giữ cache không còn observer trong 5 phút và không tự refetch khi focus cửa sổ. Query chỉ retry tối đa một lần cho lỗi mạng, timeout hoặc HTTP 5xx; mutation không tự retry. Khi viết query hook, truyền `signal` sang HTTP client và để `queryFn` trả dữ liệu xác định hoặc ném lỗi (không trả `undefined`).

[auth.api.ts](../src/apis/auth.api.ts) là mẫu khai báo API theo domain. Với `VITE_API_BASE_URL` kết thúc bằng `/api/`, mẫu khai báo ba request POST: `/api/auth/login`, `/api/auth/register` và `/api/auth/refresh`. Login/register không gửi access token; refresh gửi refresh token thô qua `Authorization: Bearer ...`, không có body hay cookie. Mẫu giả định login/refresh trả cặp token và register trả envelope thành công có thể không có `data`. Cần đối chiếu path, payload và response với backend trước khi nối vào form; module không tự gọi API hay lưu token.

### Bước 6: Kiểm tra chất lượng trước khi commit
```bash
npm run format
npm run lint
npm run build
```
Kiểm tra trực quan trên trình duyệt (`npm run dev`):
- Không có lỗi console / TypeScript / ESLint.
- Giao diện hiển thị tốt ở cả **Light Mode** và **Dark Mode**.
- Responsive hoạt động ổn trên Desktop và Mobile.

### Bước 7: Commit, tạo Issue (nếu chưa tạo) & Tạo Pull Request
- Nếu chưa tạo Issue ở Bước 1, tạo ngay tại [New issue](https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose) theo template `#1`.
- Commit theo chuẩn trong [GIT_CONVENTIONS.md](./GIT_CONVENTIONS.md), gắn `Closes #<issue-number>`, push nhánh và tạo PR vào nhánh `dev`.

---

## 6. Checklist nhanh cho thành viên & AI Agents

Trước khi báo hoàn thành task, đảm bảo đã đáp ứng đủ các mục sau:

- [ ] Đã tạo GitHub Issue (trước hoặc ngay sau khi code xong) tại [New issue](https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose) theo mẫu `feat(tour): implement smart search and filter api for tour catalog (TEMPLATE) #1`.
- [ ] Đã checkout từ `dev` mới nhất và đặt tên nhánh đúng chuẩn `<type>/<short-description>`.
- [ ] Không cài thêm thư viện ngoài khi chưa cần thiết hoặc chưa hỏi ý kiến team.
- [ ] Code đặt đúng vị trí (colocate trong `src/pages/...`, chỉ đưa vào `shared`/`ui` khi tái sử dụng).
- [ ] Đã đăng ký route trong `src/App.tsx` và cập nhật sidebar + 4 file `src/messages/*.json` nếu có UI text mới.
- [ ] Có hỗ trợ Dark Mode (`dark:`) và không phá vỡ layout/RTL.
- [ ] Đã chạy `npm run lint` và `npm run build` đều **pass (exit code 0)**.
- [ ] Commit message tuân thủ Conventional Commits 1.0.0 (`<type>(<scope>): <subject>`).
