# Git Conventions — CMLS_WEB

Tài liệu quy ước sử dụng Git (Branch, Commit Message, Pull Request) cho dự án **CMLS_WEB**, tuân theo chuẩn [Conventional Commits 1.0.0](https://www.conventionalcommits.org/). Áp dụng bắt buộc cho **tất cả thành viên trong team và AI Agents**.

---

## 1. Quy ước tạo GitHub Issue

**Bắt buộc:** Trước khi bắt đầu code (khuyến khích) **hoặc ngay sau khi code xong** (trước khi tạo Pull Request), thành viên/AI Agent phải tạo một GitHub Issue để theo dõi công việc:

- **Tạo Issue mới tại:** [New issue](https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose)
- **Mẫu Issue chuẩn tham khảo:** [`feat(tour): implement smart search and filter api for tour catalog (TEMPLATE) #1`](https://github.com/DungHienSEP490/CMLS_WEB/issues/1)
- **Tiêu đề Issue:** viết theo chuẩn Conventional Commits `<type>(<scope>): <short-description>` (ví dụ: `feat(tour): implement smart search and filter api for tour catalog`).
- **Liên kết Issue:** dùng số `#<issue-number>` trong tên nhánh (tuỳ chọn, ví dụ `feat/12-tour-smart-search`), trong footer commit (`Closes #<issue-number>`) và trong mục `Related Issues` của Pull Request.

---

## 2. Chiến lược nhánh (Branching Workflow)

Dự án sử dụng 2 nhánh chính:

- `main`: Nhánh production (chỉ merge từ `dev` khi release, **không** push trực tiếp).
- `dev`: Nhánh tích hợp phát triển chính (**không** push trực tiếp; mọi thay đổi phải đi qua Pull Request).

### Quy trình bắt buộc khi bắt đầu một task mới

```bash
# 0. Tạo GitHub Issue theo template #1 tại:
#    https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose
#    (có thể tạo trước khi code hoặc ngay sau khi code xong trước khi mở PR)

# 1. Chuyển sang nhánh dev và kéo code mới nhất
git checkout dev
git pull origin dev

# 2. Tạo nhánh mới từ dev theo quy ước
git checkout -b feat/12-user-management-table

# 3. Code, kiểm tra lint & build, commit theo Conventional Commits
npm run lint
npm run build
git add -A
git commit -m "feat(users): add user management data table" -m "Closes #12"

# 4. Push nhánh lên remote và tạo Pull Request vào nhánh dev
git push -u origin feat/12-user-management-table
```

---

## 3. Quy ước đặt tên Branch

### Format

```text
<type>/<short-description>
<type>/<issue-number>-<short-description>
```

### Danh sách prefix

| Prefix | Mục đích | Ví dụ |
| --- | --- | --- |
| `feat/` | Tính năng mới | `feat/course-list-page`, `feat/12-login-api` |
| `fix/` | Sửa lỗi | `fix/sidebar-active-state`, `fix/45-table-sort` |
| `docs/` | Tài liệu | `docs/add-project-guides` |
| `refactor/` | Tái cấu trúc code (không đổi behavior) | `refactor/extract-api-client` |
| `style/` | Format code, chỉnh style không đổi logic | `style/format-auth-pages` |
| `test/` | Thêm hoặc sửa test | `test/add-login-form-tests` |
| `chore/` | Cấu hình, dependency, tooling | `chore/bump-vite-version` |
| `hotfix/` | Sửa lỗi khẩn cấp trên production | `hotfix/fix-blank-screen` |
| `release/` | Chuẩn bị phát hành phiên bản | `release/v1.0.0` |

### Quy tắc bắt buộc

- Dùng chữ thường (`lowercase`) và dấu gạch ngang (`-`), **không** dùng dấu gạch dưới (`_`) hay khoảng trắng.
- Ngắn gọn, **≤ 50 ký tự** sau prefix.
- **Không** đưa tên người hoặc ngày tháng vào tên nhánh (ví dụ sai: `feat/huy-2026-12-20-login`).

---

## 4. Quy ước Commit Message

### Format tổng quát

```text
<type>(<scope>): <subject>

<body>

<footer>
```

| Thành phần | Bắt buộc | Mô tả |
| --- | --- | --- |
| `type` | Có | Loại thay đổi (`feat`, `fix`, `docs`, …) |
| `scope` | Tuỳ chọn | Phạm vi bị ảnh hưởng (`auth`, `layout`, `ui`, `i18n`, `api`, …) |
| `subject` | Có | Tóm tắt ngắn gọn (≤ 50 ký tự, imperative mood, viết thường, không dấu chấm cuối) |
| `body` | Tuỳ chọn | Giải thích **WHAT** và **WHY** (không giải thích HOW), wrap tối đa 72 ký tự/dòng |
| `footer` | Tuỳ chọn | Liên kết issue (`Closes #12`, `Fixes #34`) hoặc `BREAKING CHANGE:` |

### Danh sách `type`

| Type | Khi nào dùng | Ví dụ cho CMLS_WEB |
| --- | --- | --- |
| `feat` | Thêm tính năng mới cho người dùng | `feat(auth): integrate login api with jwt` |
| `fix` | Sửa bug | `fix(sidebar): highlight active route on nested path` |
| `docs` | Chỉ sửa tài liệu (`.md`, comments) | `docs(guide): add project overview and git conventions` |
| `style` | Format code, whitespace, lint style — không đổi logic | `style(forms): format inputs with prettier` |
| `refactor` | Tái cấu trúc code — không thêm feature, không sửa bug | `refactor(table): extract pagination toolbar component` |
| `perf` | Cải thiện hiệu năng | `perf(dashboard): memoize chart series computation` |
| `test` | Thêm hoặc sửa test | `test(auth): add validation tests for sign-in schema` |
| `chore` | Việc bảo trì không ảnh hưởng code chạy (tooling, config) | `chore(deps): update react-router to 8.4.0` |
| `build` | Thay đổi build system, Vite, TypeScript config | `build(vite): configure proxy for backend api` |
| `ci` | Thay đổi CI/CD (GitHub Actions, workflow) | `ci(github): add lint and build check on pr` |
| `revert` | Hoàn tác một commit trước đó | `revert: feat(auth): integrate login api with jwt` |

> Nguyên tắc: Nếu không chắc loại nào, ưu tiên xem kỹ tác động lên người dùng; dùng `chore` khi chỉ liên quan bảo trì/cấu hình.

### Gợi ý `scope` cho CMLS_WEB

`auth`, `layout`, `sidebar`, `header`, `ui`, `dashboard`, `table`, `form`, `i18n`, `router`, `api`, `hooks`, `theme`, `template`, `deps`, `docs`, `ci`.

### Quy tắc viết Subject

**NÊN LÀM (DO):**
- Dùng thể mệnh lệnh (imperative mood): `add`, `fix`, `update`, `remove`, `refactor` — hoàn thành câu *"If applied, this commit will _____"*.
- Viết thường toàn bộ subject (trừ danh từ riêng/tên viết tắt nếu cần).
- **Không** có dấu chấm `.` ở cuối.
- Độ dài tối đa **50 ký tự**.

**KHÔNG NÊN LÀM (DON'T):**
- ❌ `Added login page` (quá khứ) → ✅ `add login page`
- ❌ `Fixes sidebar bug` (ngôi 3) → ✅ `fix sidebar collapse bug`
- ❌ `update readme.` (có dấu chấm) → ✅ `docs(readme): update setup instructions`
- ❌ `wip` / `fix` / `update files` (mơ hồ) → ✅ `fix(auth): handle empty token on session refresh`

---

## 5. Template cho từng loại Commit

### 5.1 `feat` — Thêm tính năng mới

```text
feat(<scope>): <add what feature>

<Giải thích vì sao cần tính năng này và vấn đề nó giải quyết.>
<Tuỳ chọn: ghi chú các thay đổi chính.>

Closes #<issue-number>
```

### 5.2 `fix` — Sửa lỗi

```text
fix(<scope>): <what bug is fixed>

<Mô tả lỗi và cách tái hiện nếu cần.>
Root cause: <nguyên nhân gốc.>
Fix: <cách xử lý.>

Fixes #<issue-number>
```

### 5.3 `refactor` — Tái cấu trúc

```text
refactor(<scope>): <what is refactored>

<Vì sao cần refactor (code smell, trùng lặp, khó mở rộng).>
<Hành vi đối với người dùng không thay đổi.>
```

### 5.4 `BREAKING CHANGE` — Thay đổi không tương thích ngược

Thêm dấu `!` sau `type`/`scope` **hoặc** thêm mục `BREAKING CHANGE:` ở footer:

```text
feat(api)!: change auth response payload structure

BREAKING CHANGE: authService.login() now returns { accessToken, user }
instead of raw token string. Update all callers accordingly.
```

---

## 6. Quy ước Pull Request (PR)

### Quy tắc chung
- **1 PR = 1 mục đích duy nhất** (không gom nhiều tính năng không liên quan vào cùng 1 PR).
- Giữ PR gọn nhẹ (**≤ 400 dòng diff** khi có thể; nếu lớn hơn hãy tách nhỏ).
- **Title PR** viết theo đúng format Conventional Commits (ví dụ: `feat(users): add user management page`).
- Target branch mặc định là **`dev`** (không tạo PR trực tiếp vào `main` trừ release/hotfix).
- Bắt buộc chạy thành công `npm run lint` và `npm run build` trước khi mở PR.

### PR Body Template

```markdown
## Mục tiêu / Why
<Mô tả ngắn vấn đề hoặc yêu cầu nghiệp vụ cần giải quyết>

## Thay đổi gì / What
- Thêm trang quản lý ... tại `src/pages/main/...`
- Đăng ký route trong `src/App.tsx` và menu sidebar
- Cập nhật bản dịch i18n cho 4 ngôn ngữ

## Cách kiểm tra / How to test
1. Chạy `npm run dev`
2. Truy cập đường dẫn `/...`
3. Kiểm tra giao diện Light/Dark mode và responsive
4. Chạy `npm run lint` và `npm run build` không có lỗi

## Screenshot (nếu có thay đổi UI)
<Đính kèm ảnh chụp màn hình Light & Dark mode>

## Related Issues
Closes #<issue-number>

## Checklist
- [ ] Đã tạo và liên kết GitHub Issue theo template `#1` ([New issue](https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose))
- [ ] Code tuân thủ quy ước trong `docs/PROJECT_OVERVIEW.md`
- [ ] Branch & Commit tuân thủ `docs/GIT_CONVENTIONS.md`
- [ ] Đã chạy `npm run lint` và `npm run build` thành công
- [ ] Đã cập nhật đầy đủ key i18n (nếu có UI text mới)
- [ ] Đã kiểm tra Light/Dark mode
```

---

## 7. Cheat Sheet nhanh

```text
BRANCH:  <type>/<short-description>          (lowercase, dấu -, <= 50 chars)
         feat/course-detail-page
         fix/table-filter-reset
         docs/update-api-guide

COMMIT:  <type>(<scope>): <subject>          (imperative, lowercase, no ".", <= 50 chars)
         feat(courses): add course creation modal
         fix(auth): redirect to signin on 401 response
         refactor(sidebar): simplify active route matching
         docs(readme): add environment setup steps
         chore(deps): add axios for api client

TYPES:   feat | fix | docs | style | refactor | perf | test | chore | build | ci | revert
```
