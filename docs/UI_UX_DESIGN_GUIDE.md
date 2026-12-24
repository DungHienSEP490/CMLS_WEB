# Hướng dẫn Thiết kế UI/UX & Design System — CMLS_WEB

Tài liệu quy chuẩn UI/UX cho dự án **CMLS — Hệ thống Quản lý Kinh doanh Vật liệu Xây dựng & Vận tải Thông minh**, được xây dựng dựa trên skill **UI/UX Pro Max** (`nextlevelbuilder/ui-ux-pro-max-skill`) kết hợp với stack thực tế của dự án (**React 19 · Vite 8 · Tailwind CSS v4 · Base UI · TanStack Table v9 · ApexCharts · React Hook Form + Zod**).

> **Nguồn chân lý Design System tự động sinh từ UI/UX Pro Max:**
> - Master Spec: [design-system/cmls/MASTER.md](../design-system/cmls/MASTER.md)
> - W3C Design Tokens: [design-system/cmls/tokens.json](../design-system/cmls/tokens.json)
> - CSS Variables: [design-system/cmls/tokens.css](../design-system/cmls/tokens.css)
> - Quy tắc ghi đè theo trang: nếu có `design-system/cmls/pages/<page-name>.md`, ưu tiên quy tắc trong file trang đó trước `MASTER.md`.

---

## 1. Định hướng thẩm mỹ & Layout cho CMLS

- **Ngành hàng / Bối cảnh:** Vật liệu xây dựng & Vận tải (Construction / Industrial Logistics ERP).
- **Phong cách chủ đạo:** **Minimalism & Swiss Style** — sắc nét, độ tương phản cao, ưu tiên tốc độ quét dữ liệu (scan speed), độ dày thông tin cao (**Density 8/10**), không lạm dụng hiệu ứng trang trí hay gradient lòe loẹt.
- **Bố cục chuẩn (App Shell Pattern):**
  ```text
  Sidebar + Top Header
    └── PageBreadcrumb + Primary Action Button (góc trên bên phải)
        ├── KPI / Status Strip (3–4 chỉ số tóm tắt, tuỳ trang)
        ├── Filter & Search Bar (tìm kiếm + lọc nhanh + nút đặt lại)
        ├── Primary Data Table (bọc overflow-x-auto, phân trang rõ ràng)
        └── Detail / Form / Confirm Dialog (hoặc Drawer cho dữ liệu dài)
  ```
- **Driver Portal (di động/tablet):** ưu tiên chạm 1 tay, vùng bấm tối thiểu **44×44px**, khoảng cách giữa các nút ≥ **8px**, chữ lớn rõ ràng dưới ánh nắng công trường.

---

## 2. Hệ màu ngữ nghĩa & Dark Mode

### Bảng màu thương hiệu gợi ý (Industrial Grey + Safety Orange)

| Vai trò | Hex | Token gợi ý | Ứng dụng trong CMLS |
| --- | --- | --- | --- |
| **Primary / Slate** | `#64748B` | `--color-primary` | Nút phụ, thanh điều hướng, viền focus, tiêu đề bảng |
| **Accent / CTA (Safety Orange)** | `#EA580C` | `--color-accent` | Nút hành động chính (Tạo đơn, Điều phối chuyến, Chốt sổ) |
| **Background (Light)** | `#F8FAFC` | `--color-background` | Nền trang tổng thể |
| **Surface / Card (Light)** | `#FFFFFF` | `--color-card` | Thẻ nội dung, bảng dữ liệu, modal |
| **Foreground / Body Text** | `#334155` | `--color-foreground` | Văn bản chính (tương phản ≥ 4.5:1) |
| **Muted Text** | `#475569` | `--color-muted-foreground` | Nhãn phụ, metadata, timestamp |
| **Border** | `#E2E8F0` | `--color-border` | Đường kẻ bảng, viền card/input |
| **Destructive / Danger** | `#DC2626` | `--color-destructive` | Khóa tài khoản, Hủy đơn, Hủy phiếu thu (`VOIDED`), vượt hạn mức 100% |

### Màu trạng thái nghiệp vụ thống nhất toàn hệ thống (`Badge` trong `@/components/ui/badge`)

| Ngữ nghĩa | Màu `Badge` | Ví dụ trạng thái CMLS |
| --- | --- | --- |
| Thành công / Hoạt động | `success` | `ACTIVE`, `DELIVERED`, `COMPLETED`, `POSTED`, `AVAILABLE`, `CONFIRMED` |
| Cảnh báo / Chờ xử lý | `warning` | `PENDING_APPROVAL`, `IN_TRANSIT`, `PENDING_HANDOVER`, `WARNING_80`, `MAINTENANCE` |
| Lỗi / Chặn / Nguy hiểm | `error` | `LOCKED`, `FAILED`, `CANCELLED`, `VOIDED`, `EXCEEDED_100`, `DISPUTED` |
| Thông tin / Đang xử lý | `info` | `IN_DELIVERY`, `ACCEPTED`, `SENT`, `SCHEDULED`, `ACCOUNTANT` |
| Trung tính / Nháp | `gray` | `DRAFT`, `NEW`, `INACTIVE`, `OFF_DUTY` |
| Nhấn mạnh vai trò/hệ thống | `primary` | `ADMIN`, phân hệ chính trên Audit Log |

> **Bắt buộc:** Mọi thành phần giao diện mới phải có đủ class `dark:` (`dark:bg-gray-900`, `dark:border-gray-800`, `dark:text-white/90`) và không bao giờ dùng màu đơn thuần để truyền đạt thông tin (luôn kèm nhãn chữ rõ ràng).

---

## 3. Typography, Spacing & Định dạng dữ liệu Việt Nam

- **Font chữ chuẩn tiếng Việt (đã cấu hình trong `index.html` & `src/index.css`):**
  - **UI & Nội dung (`--font-sans` / `--font-outfit`):** **`Be Vietnam Pro`** — thiết kế riêng cho dấu tiếng Việt, cực sắc nét ở mật độ bảng ERP, không bao giờ lỗi dấu chồng (`ế`, `ộ`, `ử`, `ậ`, `đ`) như font `Outfit` mặc định của template.
  - **Mã chứng từ, Số tiền, Thời gian, JSON (`--font-mono`):** **`JetBrains Mono`** + `tabular-nums` (`font-mono tabular-nums`) giúp các cột số tiền VND, mã `DH-202612-0001`, SĐT, biển số xe thẳng hàng tuyệt đối và vẫn hỗ trợ đầy đủ tiếng Việt.
  - Cỡ chữ nội dung cơ bản: **14px–16px** (`text-sm` cho bảng mật độ cao, `text-base` cho nội dung chính), line-height `1.5`, **không** dùng chữ `< 12px` cho dữ liệu cần đọc.
- **Mật độ khoảng cách (Density 8/10 — Dashboard):**
  - Khoảng cách icon – chữ: `4px–8px` (`gap-1.5` / `gap-2`).
  - Padding cell bảng: `px-4 py-3` hoặc `px-4 py-3.5`.
  - Padding card/panel: `p-5` (`20px`) hoặc `p-6` (`24px`), khoảng cách giữa các section `space-y-5`.
- **Chuẩn hiển thị dữ liệu Việt Nam:**
  - **Tiền tệ VND nguyên:** `new Intl.NumberFormat("vi-VN").format(amount) + " ₫"`, luôn **căn phải** (`text-end tabular-nums`) trong bảng.
  - **Ngày giờ:** luôn hiển thị theo múi giờ **`Asia/Ho_Chi_Minh` (UTC+7)** (`toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })`).

---

## 4. Quy tắc UX cốt lõi theo 10 mức ưu tiên (từ UI/UX Pro Max)

### Ưu tiên 1 — Accessibility (CRITICAL)
- Độ tương phản chữ/nền tối thiểu **4.5:1** (cả Light & Dark mode).
- Mọi nút chỉ có icon phải có `aria-label` hoặc `<span className="sr-only">`; icon trang trí dùng `aria-hidden="true"`.
- **Không** xóa `focus-visible` ring; hỗ trợ điều hướng bằng bàn phím (`Tab`, `Enter`, `Escape` đóng modal).
- Mọi `select`/`input` không có label hiển thị trực tiếp (như thanh filter) phải có `aria-label`.

### Ưu tiên 2 — Touch & Interaction (CRITICAL)
- Mọi phần tử bấm được phải có `cursor-pointer` và phản hồi trực quan mượt (`transition-colors duration-150` hoặc `200ms`).
- Mọi nút gửi API (`Tạo`, `Lưu`, `Khóa`, `Chốt sổ`) phải có trạng thái `disabled={isSubmitting}` và đổi text (`Đang lưu...`) để chống double-submit.

### Ưu tiên 3 — Forms & Validation (HIGH)
- Dùng **React Hook Form + Zod** kèm `Field`, `FieldLabel`, `FieldError` từ `@/components/ui/field`.
- **Validate inline** cạnh từng trường (`aria-invalid={!!errors.field}`), không chỉ báo lỗi chung bằng toast.
- **Giữ nguyên dữ liệu người dùng đã nhập** khi submit lỗi từ server (chỉ hiển thị banner lỗi + map `fieldErrors`, tuyệt đối không gọi `reset()` làm mất dữ liệu đang gõ).
- Các hành động nhạy cảm (**Khóa tài khoản**, **Hủy đơn**, **Hủy phiếu thu**, **Mở lại kỳ kế toán**, **Đổi xe/tài xế**) bắt buộc mở Dialog xác nhận và yêu cầu nhập **Lý do (`reason`)** để ghi `audit_logs`.

### Ưu tiên 4 — Data Tables & Responsive (HIGH)
- Luôn bọc bảng trong `<div className="overflow-x-auto">` để không gây cuộn ngang toàn trang trên mobile/tablet (`375px`, `768px`, `1024px`, `1440px`).
- Luôn thể hiện đủ 4 trạng thái: **Loading**, **Empty state** (kèm hướng dẫn/nút đặt lại bộ lọc), **Error state**, và **Data state** kèm phân trang (`Tổng cộng X bản ghi · Trang a / b`).
- Căn trái cho chữ/mã, căn giữa cho badge ngắn, căn phải (`text-end`) cho số tiền/khối lượng và cột thao tác.

### Ưu tiên 5 — Charts & Dashboard (`ApexCharts`)
- **Xu hướng doanh thu / sản lượng theo ngày-tháng:** dùng **Line Chart** hoặc **Area Chart** (không quá 5–6 series).
- **So sánh hạn mức tín dụng / tiến độ giao hàng:** dùng **Progress Bar / Bullet / Bar Chart** kèm nhãn phần trăm cụ thể.
- **Phân tích tuổi nợ FIFO (`0–30`, `31–60`, `61–90`, `>90` ngày):** dùng **Stacked Bar Chart** kết hợp bảng chi tiết có thể bấm lọc.
- Luôn có Tooltip rõ đơn vị (`₫`, `m³`, `tấn`, `chuyến`) và Legend đọc được ở cả Light/Dark mode.

### Ưu tiên 6 — Icons & Anti-Patterns (Cấm dùng)
- ❌ **Không dùng Emoji thay icon** (dùng SVG component trong `@/icons`).
- ❌ **Không dùng gradient tím/hồng kiểu AI generic** trên trang quản trị vận hành.
- ❌ **Không dùng `scale` khi hover gây giật layout** (layout shift / CLS).
- ❌ **Không dùng Raw Hex rải rác** trong component khi đã có token Tailwind trong `src/index.css`.
- ❌ **Không ẩn label form vào placeholder**.

---

## 5. Cách dùng Skill `ui-ux-pro-max` khi code trang mới

Skill đã được cài đặt sẵn trên máy tại `C:\Users\Huy Tran\.gemini\config\skills\ui-ux-pro-max\`. Khi thành viên hoặc AI Agent thiết kế một phân hệ mới (ví dụ: *Bảng điều phối chuyến*, *Sổ công nợ*, *Cổng tài xế*):

```powershell
$skill = "C:\Users\Huy Tran\.gemini\config\skills\ui-ux-pro-max\scripts\search.py"

# 1. Tạo hướng dẫn riêng (page override) cho 1 trang cụ thể
python $skill "logistics fleet dispatch board schedule" --design-system --density 8 --persist --page "dispatch-board" -p "CMLS" --output-dir "d:\SP27\CMLS_WEB"

# 2. Tra cứu nhanh UX / Biểu đồ / Stack React
python $skill "error summary validation" --domain ux
python $skill "stacked bar debt aging" --domain chart
python $skill "table virtualization performance" --stack react
```

---

## 6. Checklist UI/UX trước khi tạo Pull Request

- [ ] Tuân thủ layout chuẩn App Shell, khoảng cách gọn gàng (Density 8/10), không dùng emoji làm icon.
- [ ] Có đủ 4 trạng thái (Loading, Empty, Error, Data) và không mất dữ liệu form khi lỗi submit.
- [ ] Số tiền VND format `vi-VN` căn phải (`tabular-nums`); thời gian theo `Asia/Ho_Chi_Minh`.
- [ ] Kiểm tra tốt cả **Light Mode** và **Dark Mode** (tương phản chữ ≥ 4.5:1).
- [ ] Kiểm tra responsive ở `375px`, `768px`, `1024px`, `1440px` — không vỡ layout, không cuộn ngang toàn trang.
- [ ] Có `aria-label` cho icon buttons / filter selects, `focus-visible` rõ ràng cho điều hướng bàn phím.
- [ ] Chạy `npm run lint` và `npm run build` pass hoàn toàn.
