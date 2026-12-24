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
import { userApi } from "@/pages/main/users/service";
import type { UserSummary } from "@/pages/main/users/types";
import { useCallback, useEffect, useState } from "react";
import { AuditLogDetailDialog } from "./components/audit-log-detail-dialog";
import { auditLogApi } from "./service";
import {
  AUDIT_MODULE_LABELS,
  type AuditLogItem,
  type AuditModule,
} from "./types";

const selectClassName =
  "h-11 rounded-[10px] border border-gray-300 bg-white px-3.5 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isMockMode, setIsMockMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [actorUserId, setActorUserId] = useState<number | "">("");
  const [module, setModule] = useState<AuditModule | "">("");
  const [action, setAction] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Detail modal
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  useEffect(() => {
    void userApi
      .list({ page: 0, size: 100 })
      .then((res) => setUsers(res.data.items))
      .catch(() => {});
  }, []);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await auditLogApi.list({
        actorUserId,
        module,
        action,
        fromDate,
        toDate,
        page,
        size: 10,
      });
      setLogs(res.data.items);
      setTotalPages(Math.max(1, res.data.totalPages));
      setTotalElements(res.data.totalElements);
      setIsMockMode(res.isMock);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải nhật ký hệ thống",
      );
    } finally {
      setLoading(false);
    }
  }, [actorUserId, module, action, fromDate, toDate, page]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  const hasFilters = Boolean(
    actorUserId || module || action || fromDate || toDate,
  );

  return (
    <>
      <PageMeta
        title="Nhật ký hệ thống (Audit Logs) | CMLS"
        description="Tra cứu và lọc nhật ký kiểm toán các thao tác tài chính, kho vận và điều phối"
      />
      <PageBreadcrumb pageTitle="Nhật ký hệ thống (Audit Logs)" />

      <div className="space-y-5">
        {isMockMode && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            Đang hiển thị dữ liệu mẫu (Mock Mode). Quyền truy cập thực tế trên
            Backend áp dụng cho <strong>ADMIN</strong> và{" "}
            <strong>ACCOUNTANT</strong>.
          </div>
        )}

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Filter bar */}
          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Lọc theo người thực hiện"
              className={selectClassName}
              value={actorUserId}
              onChange={(e) => {
                setActorUserId(e.target.value ? Number(e.target.value) : "");
                setPage(0);
              }}
            >
              <option value="">Tất cả người dùng</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} (@{u.username})
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo phân hệ"
              className={selectClassName}
              value={module}
              onChange={(e) => {
                setModule(e.target.value as AuditModule | "");
                setPage(0);
              }}
            >
              <option value="">Tất cả phân hệ</option>
              {(Object.keys(AUDIT_MODULE_LABELS) as AuditModule[]).map((m) => (
                <option key={m} value={m}>
                  {AUDIT_MODULE_LABELS[m]}
                </option>
              ))}
            </select>

            <Input
              placeholder="Loại hành động (vd: LOCK_USER, VOID...)"
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(0);
              }}
            />

            <Input
              type="date"
              aria-label="Từ ngày"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(0);
              }}
            />

            <div className="flex items-center gap-2">
              <Input
                type="date"
                aria-label="Đến ngày"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(0);
                }}
              />
              {hasFilters && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setActorUserId("");
                    setModule("");
                    setAction("");
                    setFromDate("");
                    setToDate("");
                    setPage(0);
                  }}
                >
                  Xóa
                </Button>
              )}
            </div>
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
                    Thời gian
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Người thực hiện
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Phân hệ
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Hành động & Đối tượng
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Lý do
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase dark:text-gray-400"
                  >
                    Chi tiết
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      Đang tải nhật ký hệ thống...
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      Không có bản ghi nhật ký nào khớp bộ lọc.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow
                      key={log.id}
                      className="hover:bg-gray-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <TableCell className="px-4 py-3.5 text-xs whitespace-nowrap text-gray-600 dark:text-gray-300">
                        {new Date(log.createdAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-sm">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {log.actorFullName || "Hệ thống"}
                        </p>
                        {log.actorUsername && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            @{log.actorUsername}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3.5">
                        <Badge
                          variant="light"
                          color={
                            log.module === "DEBT"
                              ? "error"
                              : log.module === "DISPATCH"
                                ? "warning"
                                : log.module === "MATERIAL"
                                  ? "info"
                                  : "primary"
                          }
                          size="sm"
                        >
                          {AUDIT_MODULE_LABELS[log.module]}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-sm">
                        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                          {log.action}
                        </code>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {log.entityType}
                          {log.entityId ? ` #${log.entityId}` : ""}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-xs truncate px-4 py-3.5 text-sm text-gray-600 dark:text-gray-300">
                        {log.reason || "—"}
                      </TableCell>
                      <TableCell className="px-4 py-3.5 text-end">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => setSelectedLog(log)}
                        >
                          Xem JSON
                        </Button>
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
              Tổng cộng <strong>{totalElements}</strong> bản ghi · Trang{" "}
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

      <AuditLogDetailDialog
        open={selectedLog !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedLog(null);
        }}
        log={selectedLog}
      />
    </>
  );
}
