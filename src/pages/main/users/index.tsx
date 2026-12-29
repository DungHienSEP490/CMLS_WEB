import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertIcon,
  CheckCircleIcon,
  EyeIcon,
  KeyIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TruckDeliveryIcon,
  UsersIcon,
  XIcon,
} from "@/icons";
import { getInitials } from "@/utils";
import { useEffect, useRef, useState } from "react";
import { UserDetailDialog } from "./components/user-detail-dialog";
import { CreateUserDialog, EditUserDialog } from "./components/user-form-dialog";
import { UserStatusDialog } from "./components/user-status-dialog";
import { userApi } from "@/services/user.service";
import {
  USER_ROLE_LABELS,
  USER_STATUS_LABELS,
  type CreateUserPayload,
  type UpdateUserPayload,
  type UserDetail,
  type UserRole,
  type UserStatus,
  type UserSummary,
} from "./types";

const selectClassName =
  "h-10 cursor-pointer rounded-lg border border-slate-200 bg-white ps-3.5 pe-9 text-sm text-slate-700 shadow-theme-xs outline-hidden transition-colors duration-150 hover:border-slate-300 focus:border-slate-500 focus:ring-3 focus:ring-slate-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export default function UsersManagementPage() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMockMode, setIsMockMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    title: string;
    detail?: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const showToast = (
    variant: "success" | "error",
    title: string,
    detail?: string,
  ) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ variant, title, detail });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, variant === "error" ? 5000 : 4000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Filters
  const [keyword, setKeyword] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [status, setStatus] = useState<UserStatus | "">("");

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<UserDetail | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [statusDialog, setStatusDialog] = useState<{
    open: boolean;
    mode: "lock" | "unlock";
    user: UserSummary | null;
  }>({ open: false, mode: "lock", user: null });

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await userApi.list({
          keyword,
          role,
          status,
          page,
          size: 10,
        });
        if (!active) return;
        setUsers(res.data.items);
        setTotalPages(Math.max(1, res.data.totalPages));
        setTotalElements(res.data.totalElements);
        setIsMockMode(res.isMock);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách người dùng",
        );
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [keyword, role, status, page, refreshTick]);

  const triggerReload = () => {
    setLoading(true);
    setRefreshTick((t) => t + 1);
  };

  const openDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await userApi.getById(id);
      setSelectedDetail(res.data);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Không thể tải chi tiết người dùng";
      setError(msg);
      showToast("error", "Tải thông tin thất bại", msg);
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const openEdit = async (id: number) => {
    try {
      const res = await userApi.getById(id);
      setSelectedDetail(res.data);
      setEditOpen(true);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Không thể tải dữ liệu chỉnh sửa";
      setError(msg);
      showToast("error", "Tải dữ liệu thất bại", msg);
    }
  };

  const handleCreate = async (payload: CreateUserPayload) => {
    try {
      const res = await userApi.create(payload);
      setPage(0);
      triggerReload();
      showToast(
        "success",
        "Tạo tài khoản thành công",
        `Đã tạo tài khoản @${res.data.username} (${res.data.fullName}).`,
      );
    } catch (err) {
      showToast(
        "error",
        "Tạo tài khoản thất bại",
        err instanceof Error ? err.message : "Vui lòng kiểm tra lại thông tin.",
      );
      throw err;
    }
  };

  const handleUpdate = async (id: number, payload: UpdateUserPayload) => {
    try {
      const res = await userApi.update(id, payload);
      triggerReload();
      showToast(
        "success",
        "Cập nhật tài khoản thành công",
        `Đã lưu thông tin và vai trò cho @${res.data.username}.`,
      );
    } catch (err) {
      showToast(
        "error",
        "Cập nhật tài khoản thất bại",
        err instanceof Error ? err.message : "Vui lòng thử lại sau.",
      );
      throw err;
    }
  };

  const handleStatusConfirm = async (id: number, reason: string) => {
    try {
      if (statusDialog.mode === "lock") {
        const res = await userApi.lock(id, reason);
        triggerReload();
        showToast(
          "success",
          "Đã khóa tài khoản",
          `Tài khoản @${res.data.username} đã bị khóa và thu hồi phiên đăng nhập.`,
        );
      } else {
        const res = await userApi.unlock(id, reason);
        triggerReload();
        showToast(
          "success",
          "Đã mở khóa tài khoản",
          `Tài khoản @${res.data.username} đã được khôi phục quyền truy cập.`,
        );
      }
    } catch (err) {
      showToast(
        "error",
        statusDialog.mode === "lock"
          ? "Khóa tài khoản thất bại"
          : "Mở khóa tài khoản thất bại",
        err instanceof Error ? err.message : "Vui lòng thử lại sau.",
      );
      throw err;
    }
  };

  const activeCount = users.filter((u) => u.status === "ACTIVE").length;
  const lockedCount = users.filter((u) => u.status === "LOCKED").length;
  const driverCount = users.filter((u) => u.role === "DRIVER").length;

  return (
    <>
      <PageMeta
        title="Quản lý người dùng | CMLS"
        description="Quản lý tài khoản nhân viên nội bộ và tài xế trong hệ thống CMLS"
      />
      <PageBreadcrumb pageTitle="Quản lý người dùng" />

      {toast && (
        <div
          role={toast.variant === "error" ? "alert" : "status"}
          aria-live={toast.variant === "error" ? "assertive" : "polite"}
          className={`fixed inset-e-5 top-20 z-9999 flex max-w-sm items-start gap-3 rounded-xl border bg-white p-4 shadow-theme-lg animate-in fade-in slide-in-from-top-2 duration-200 dark:bg-gray-900 ${
            toast.variant === "error"
              ? "border-red-200 dark:border-red-500/30"
              : "border-emerald-200 dark:border-emerald-500/30"
          }`}
        >
          <span
            className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${
              toast.variant === "error"
                ? "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
            }`}
          >
            {toast.variant === "error" ? (
              <AlertIcon className="size-5" aria-hidden="true" />
            ) : (
              <CheckCircleIcon className="size-5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {toast.title}
            </p>
            {toast.detail && (
              <p className="mt-0.5 text-xs text-slate-600 dark:text-gray-300">
                {toast.detail}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => setToast(null)}
            className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-gray-800 dark:hover:text-white"
          >
            <XIcon className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="space-y-5">
        {isMockMode && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
          >
            <span>
              Chế độ dữ liệu mẫu (Mock User: <strong>admin</strong>) — thao tác
              tạo/sửa/khóa hoạt động trực tiếp và tự ghi nhận sang{" "}
              <strong>Nhật ký hệ thống (Audit Logs)</strong>.
            </span>
          </div>
        )}

        {/* KPI / Status Strip (Swiss Dense Dashboard) */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              setRole("");
              setStatus("");
              setPage(0);
            }}
            className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-start transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-gray-700"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Tổng tài khoản
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {totalElements}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-gray-800 dark:text-gray-300">
              <UsersIcon className="size-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatus(status === "ACTIVE" ? "" : "ACTIVE");
              setPage(0);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-start transition-colors duration-150 ${
              status === "ACTIVE"
                ? "border-emerald-400 bg-emerald-50/50 dark:border-emerald-500/50 dark:bg-emerald-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Đang hoạt động
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                {activeCount}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <CheckCircleIcon className="size-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStatus(status === "LOCKED" ? "" : "LOCKED");
              setPage(0);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-start transition-colors duration-150 ${
              status === "LOCKED"
                ? "border-red-400 bg-red-50/50 dark:border-red-500/50 dark:bg-red-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Đã khóa truy cập
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-red-600 tabular-nums dark:text-red-400">
                {lockedCount}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
              <LockIcon className="size-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole(role === "DRIVER" ? "" : "DRIVER");
              setPage(0);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-start transition-colors duration-150 ${
              role === "DRIVER"
                ? "border-orange-400 bg-orange-50/60 dark:border-orange-500/50 dark:bg-orange-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Đội ngũ tài xế
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#EA580C] tabular-nums dark:text-orange-400">
                {driverCount}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-orange-400">
              <TruckDeliveryIcon className="size-5" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Main Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Filter & Search Bar */}
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-80 lg:w-96">
                <SearchIcon
                  className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Tìm kiếm người dùng"
                  className="h-10 rounded-lg ps-9 pe-3 text-sm"
                  placeholder="Tìm username, họ tên, email, SĐT..."
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(0);
                  }}
                />
              </div>

              <select
                aria-label="Lọc theo vai trò"
                className={selectClassName}
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as UserRole | "");
                  setPage(0);
                }}
              >
                <option value="">Tất cả vai trò</option>
                {(Object.keys(USER_ROLE_LABELS) as UserRole[]).map((r) => (
                  <option key={r} value={r}>
                    {USER_ROLE_LABELS[r]}
                  </option>
                ))}
              </select>

              <select
                aria-label="Lọc theo trạng thái"
                className={selectClassName}
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as UserStatus | "");
                  setPage(0);
                }}
              >
                <option value="">Tất cả trạng thái</option>
                {(Object.keys(USER_STATUS_LABELS) as UserStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {USER_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>

              {(keyword || role || status) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => {
                    setKeyword("");
                    setRole("");
                    setStatus("");
                    setPage(0);
                  }}
                >
                  Đặt lại
                </Button>
              )}
            </div>

            <Button
              className="cursor-pointer bg-[#EA580C] text-white transition-colors duration-150 hover:bg-[#C2410C] dark:bg-[#EA580C] dark:hover:bg-[#C2410C]"
              onClick={() => setCreateOpen(true)}
            >
              <PlusIcon className="size-4" aria-hidden="true" />
              Tạo tài khoản
            </Button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {/* Data Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-gray-800">
            <Table>
              <TableHeader className="border-b border-slate-200 bg-slate-50/90 dark:border-gray-800 dark:bg-gray-900/60">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Nhân sự / Tài khoản
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Liên hệ
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Vai trò
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Trạng thái
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-end text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Thao tác
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-gray-800">
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-slate-500 dark:text-gray-400"
                    >
                      Đang tải danh sách người dùng...
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-slate-500 dark:text-gray-400"
                    >
                      Không tìm thấy tài khoản nào khớp với điều kiện lọc.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((u) => (
                    <TableRow
                      key={u.id}
                      className="transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-gray-800 dark:text-gray-200">
                            {getInitials(u.fullName)}
                          </span>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {u.fullName}
                            </p>
                            <p className="font-mono text-xs text-slate-500 dark:text-gray-400">
                              @{u.username}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm text-slate-700 dark:text-gray-300">
                        <p>{u.email}</p>
                        <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-gray-400">
                          {u.phone || "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Badge
                          variant="light"
                          color={
                            u.role === "ADMIN"
                              ? "primary"
                              : u.role === "ACCOUNTANT"
                                ? "info"
                                : u.role === "DRIVER"
                                  ? "warning"
                                  : "gray"
                          }
                          size="sm"
                        >
                          {USER_ROLE_LABELS[u.role]}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Badge
                          variant="light"
                          color={
                            u.status === "ACTIVE"
                              ? "success"
                              : u.status === "LOCKED"
                                ? "error"
                                : "gray"
                          }
                          size="sm"
                        >
                          {USER_STATUS_LABELS[u.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-end">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            size="xs"
                            variant="outline"
                            className="cursor-pointer"
                            aria-label={`Xem chi tiết ${u.fullName}`}
                            onClick={() => void openDetail(u.id)}
                          >
                            <EyeIcon className="size-3.5" aria-hidden="true" />
                            Chi tiết
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            className="cursor-pointer"
                            aria-label={`Chỉnh sửa ${u.fullName}`}
                            onClick={() => void openEdit(u.id)}
                          >
                            <PencilIcon
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Sửa
                          </Button>
                          {u.status === "ACTIVE" ? (
                            <Button
                              size="xs"
                              variant="destructive"
                              className="cursor-pointer"
                              aria-label={`Khóa tài khoản ${u.fullName}`}
                              onClick={() =>
                                setStatusDialog({
                                  open: true,
                                  mode: "lock",
                                  user: u,
                                })
                              }
                            >
                              <LockIcon
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Khóa
                            </Button>
                          ) : (
                            <Button
                              size="xs"
                              variant="default"
                              className="cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700"
                              aria-label={`Mở khóa tài khoản ${u.fullName}`}
                              onClick={() =>
                                setStatusDialog({
                                  open: true,
                                  mode: "unlock",
                                  user: u,
                                })
                              }
                            >
                              <KeyIcon
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Mở khóa
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-gray-400">
            <span className="tabular-nums">
              Tổng cộng <strong>{totalElements}</strong> tài khoản · Trang{" "}
              <strong>{page + 1}</strong> / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="cursor-pointer"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Trang trước
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="cursor-pointer"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Trang sau
              </Button>
            </div>
          </div>
        </div>
      </div>

      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
      />

      <UserDetailDialog
        open={detailOpen}
        onOpenChange={setDetailOpen}
        user={selectedDetail}
        loading={detailLoading}
      />

      <EditUserDialog
        key={selectedDetail?.id ?? "edit-user"}
        open={editOpen}
        onOpenChange={setEditOpen}
        user={selectedDetail}
        onSubmit={handleUpdate}
      />

      <UserStatusDialog
        key={`${statusDialog.mode}-${statusDialog.user?.id ?? "none"}`}
        open={statusDialog.open}
        onOpenChange={(open) =>
          setStatusDialog((prev) => ({ ...prev, open }))
        }
        user={statusDialog.user}
        mode={statusDialog.mode}
        onConfirm={handleStatusConfirm}
      />
    </>
  );
}
