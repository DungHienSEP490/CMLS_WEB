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
import { useCallback, useEffect, useState } from "react";
import { UserDetailDialog } from "./components/user-detail-dialog";
import { CreateUserDialog, EditUserDialog } from "./components/user-form-dialog";
import { UserStatusDialog } from "./components/user-status-dialog";
import { userApi } from "./service";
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
  "h-11 rounded-[10px] border border-gray-300 bg-white px-3.5 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export default function UsersManagementPage() {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMockMode, setIsMockMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userApi.list({
        keyword,
        role,
        status,
        page,
        size: 10,
      });
      setUsers(res.data.items);
      setTotalPages(Math.max(1, res.data.totalPages));
      setTotalElements(res.data.totalElements);
      setIsMockMode(res.isMock);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải danh sách người dùng",
      );
    } finally {
      setLoading(false);
    }
  }, [keyword, role, status, page]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const openDetail = async (id: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await userApi.getById(id);
      setSelectedDetail(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải chi tiết người dùng",
      );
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
      setError(
        err instanceof Error ? err.message : "Không thể tải dữ liệu chỉnh sửa",
      );
    }
  };

  const handleCreate = async (payload: CreateUserPayload) => {
    await userApi.create(payload);
    setPage(0);
    await fetchUsers();
  };

  const handleUpdate = async (id: number, payload: UpdateUserPayload) => {
    await userApi.update(id, payload);
    await fetchUsers();
  };

  const handleStatusConfirm = async (id: number, reason: string) => {
    if (statusDialog.mode === "lock") {
      await userApi.lock(id, reason);
    } else {
      await userApi.unlock(id, reason);
    }
    await fetchUsers();
  };

  return (
    <>
      <PageMeta
        title="Quản lý người dùng | CMLS"
        description="Quản lý tài khoản nhân viên nội bộ và tài xế trong hệ thống CMLS"
      />
      <PageBreadcrumb pageTitle="Quản lý người dùng" />

      <div className="space-y-5">
        {isMockMode && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            Đang hiển thị dữ liệu mẫu (Mock User: <strong>admin</strong>) do
            Backend hoặc phiên đăng nhập chưa kết nối. Mọi thao tác tạo/sửa/khóa
            đều hoạt động và ghi nhận trực tiếp sang trang{" "}
            <strong>Nhật ký hệ thống (Audit Logs)</strong>.
          </div>
        )}

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Toolbar & Filters */}
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="w-full sm:w-72">
                <Input
                  placeholder="Tìm tên đăng nhập, họ tên, email, SĐT..."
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
                  onClick={() => {
                    setKeyword("");
                    setRole("");
                    setStatus("");
                    setPage(0);
                  }}
                >
                  Đặt lại bộ lọc
                </Button>
              )}
            </div>

            <Button onClick={() => setCreateOpen(true)}>
              + Tạo tài khoản
            </Button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <Table>
              <TableHeader className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Người dùng
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Liên hệ
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Vai trò
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Trạng thái
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Thao tác
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      Đang tải danh sách người dùng...
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      Không tìm thấy tài khoản nào khớp với điều kiện lọc.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((u) => (
                    <TableRow
                      key={u.id}
                      className="hover:bg-gray-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <TableCell className="px-4 py-3.5">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {u.fullName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          @{u.username}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                        <p>{u.email}</p>
                        <p className="text-xs text-gray-400">
                          {u.phone || "—"}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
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
                      <TableCell className="px-4 py-3.5">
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
                      <TableCell className="px-4 py-3.5 text-end">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => void openDetail(u.id)}
                          >
                            Chi tiết
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => void openEdit(u.id)}
                          >
                            Sửa / Vai trò
                          </Button>
                          {u.status === "ACTIVE" ? (
                            <Button
                              size="xs"
                              variant="destructive"
                              onClick={() =>
                                setStatusDialog({
                                  open: true,
                                  mode: "lock",
                                  user: u,
                                })
                              }
                            >
                              Khóa
                            </Button>
                          ) : (
                            <Button
                              size="xs"
                              variant="default"
                              onClick={() =>
                                setStatusDialog({
                                  open: true,
                                  mode: "unlock",
                                  user: u,
                                })
                              }
                            >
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
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500 dark:text-gray-400">
            <span>
              Tổng cộng <strong>{totalElements}</strong> tài khoản · Trang{" "}
              {page + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Trang trước
              </Button>
              <Button
                size="sm"
                variant="outline"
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
        open={editOpen}
        onOpenChange={setEditOpen}
        user={selectedDetail}
        onSubmit={handleUpdate}
      />

      <UserStatusDialog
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
