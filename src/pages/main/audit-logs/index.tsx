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
  CalendarIcon,
  DollarIcon,
  EyeIcon,
  ListIcon,
  MovingBoxIcon,
  SearchIcon,
  TruckDeliveryIcon,
} from "@/icons";
import { auditLogApi } from "@/services/audit-log.service";
import { userApi } from "@/services/user.service";
import type { UserSummary } from "@/pages/main/users/types";
import { useEffect, useRef, useState } from "react";
import { AuditLogDetailDialog } from "./components/audit-log-detail-dialog";
import {
  AUDIT_MODULE_LABELS,
  type AuditLogItem,
  type AuditModule,
} from "./types";

const selectClassName =
  "h-10 cursor-pointer rounded-lg border border-slate-200 bg-white ps-3.5 pe-9 text-sm text-slate-700 shadow-theme-xs outline-hidden transition-colors duration-150 hover:border-slate-300 focus:border-slate-500 focus:ring-3 focus:ring-slate-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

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
  const fromDateRef = useRef<HTMLInputElement>(null);
  const toDateRef = useRef<HTMLInputElement>(null);

  const openDatePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    if (typeof el.showPicker === "function") {
      try {
        el.showPicker();
      } catch {
        // Fallback: browser handles focus/click natively
      }
    }
  };

  // Detail modal
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  useEffect(() => {
    void userApi
      .list({ page: 0, size: 100 })
      .then((res) => setUsers(res.data.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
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
        if (!active) return;
        setLogs(res.data.items);
        setTotalPages(Math.max(1, res.data.totalPages));
        setTotalElements(res.data.totalElements);
        setIsMockMode(res.isMock);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải nhật ký hệ thống",
        );
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [actorUserId, module, action, fromDate, toDate, page]);

  const hasFilters = Boolean(
    actorUserId || module || action || fromDate || toDate,
  );

  const debtCount = logs.filter((l) => l.module === "DEBT").length;
  const dispatchCount = logs.filter((l) => l.module === "DISPATCH").length;
  const materialCount = logs.filter((l) => l.module === "MATERIAL").length;

  return (
    <>
      <PageMeta
        title="Nhật ký hệ thống (Audit Logs) | CMLS"
        description="Tra cứu và lọc nhật ký kiểm toán các thao tác tài chính, kho vận và điều phối"
      />
      <PageBreadcrumb pageTitle="Nhật ký hệ thống (Audit Logs)" />

      <div className="space-y-5">
        {isMockMode && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
          >
            Chế độ dữ liệu mẫu (Mock Mode) — trên Backend, API{" "}
            <code className="font-mono">/api/audit-logs</code> áp dụng cho{" "}
            <strong>ADMIN</strong> và <strong>ACCOUNTANT</strong>.
          </div>
        )}

        {/* Critical Audited Modules KPI Strip */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              setModule("");
              setPage(0);
            }}
            className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-start transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Tổng bản ghi
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
                {totalElements}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-gray-800 dark:text-gray-300">
              <ListIcon className="size-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setModule(module === "DEBT" ? "" : "DEBT");
              setPage(0);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-start transition-colors duration-150 ${
              module === "DEBT"
                ? "border-red-400 bg-red-50/60 dark:border-red-500/50 dark:bg-red-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Tài chính & Công nợ
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-red-600 tabular-nums dark:text-red-400">
                {debtCount}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
              <DollarIcon className="size-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setModule(module === "DISPATCH" ? "" : "DISPATCH");
              setPage(0);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-start transition-colors duration-150 ${
              module === "DISPATCH"
                ? "border-orange-400 bg-orange-50/60 dark:border-orange-500/50 dark:bg-orange-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Điều phối chuyến
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#EA580C] tabular-nums dark:text-orange-400">
                {dispatchCount}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-orange-50 text-[#EA580C] dark:bg-orange-500/15 dark:text-orange-400">
              <TruckDeliveryIcon className="size-5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setModule(module === "MATERIAL" ? "" : "MATERIAL");
              setPage(0);
            }}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-start transition-colors duration-150 ${
              module === "MATERIAL"
                ? "border-sky-400 bg-sky-50/60 dark:border-sky-500/50 dark:bg-sky-500/10"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-gray-800 dark:bg-white/[0.03]"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Vật liệu & Tồn kho
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-sky-700 tabular-nums dark:text-sky-400">
                {materialCount}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <MovingBoxIcon className="size-5" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Main Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Filter bar */}
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-gray-400">
                Người thực hiện
              </label>
              <select
                aria-label="Lọc theo người thực hiện"
                className={`${selectClassName} w-full`}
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
            </div>

            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-gray-400">
                Phân hệ
              </label>
              <select
                aria-label="Lọc theo phân hệ"
                className={`${selectClassName} w-full`}
                value={module}
                onChange={(e) => {
                  setModule(e.target.value as AuditModule | "");
                  setPage(0);
                }}
              >
                <option value="">Tất cả phân hệ</option>
                {(Object.keys(AUDIT_MODULE_LABELS) as AuditModule[]).map(
                  (m) => (
                    <option key={m} value={m}>
                      {AUDIT_MODULE_LABELS[m]}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-gray-400">
                Loại hành động
              </label>
              <div className="relative">
                <SearchIcon
                  className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Lọc theo loại hành động"
                  className="h-10 rounded-lg ps-9 pe-3 text-sm"
                  placeholder="vd: LOCK_USER, VOID_PAYMENT..."
                  value={action}
                  onChange={(e) => {
                    setAction(e.target.value);
                    setPage(0);
                  }}
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-gray-400">
                Từ ngày
              </label>
              <div className="relative">
                <Input
                  ref={fromDateRef}
                  type="date"
                  aria-label="Từ ngày"
                  className="h-10 cursor-pointer rounded-lg ps-3 pe-9 text-sm"
                  value={fromDate}
                  onClick={() => openDatePicker(fromDateRef)}
                  onChange={(e) => {
                    setFromDate(e.target.value);
                    setPage(0);
                  }}
                />
                <button
                  type="button"
                  aria-label="Mở lịch chọn từ ngày"
                  onClick={() => openDatePicker(fromDateRef)}
                  className="absolute inset-e-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                >
                  <CalendarIcon className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-500 dark:text-gray-400">
                  Đến ngày
                </label>
                {hasFilters && (
                  <button
                    type="button"
                    className="cursor-pointer text-xs font-medium text-[#EA580C] hover:underline"
                    onClick={() => {
                      setActorUserId("");
                      setModule("");
                      setAction("");
                      setFromDate("");
                      setToDate("");
                      setPage(0);
                    }}
                  >
                    Xóa bộ lọc
                  </button>
                )}
              </div>
              <div className="relative">
                <Input
                  ref={toDateRef}
                  type="date"
                  aria-label="Đến ngày"
                  className="h-10 cursor-pointer rounded-lg ps-3 pe-9 text-sm"
                  value={toDate}
                  onClick={() => openDatePicker(toDateRef)}
                  onChange={(e) => {
                    setToDate(e.target.value);
                    setPage(0);
                  }}
                />
                <button
                  type="button"
                  aria-label="Mở lịch chọn đến ngày"
                  onClick={() => openDatePicker(toDateRef)}
                  className="absolute inset-e-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                >
                  <CalendarIcon className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-gray-800">
            <Table>
              <TableHeader className="border-b border-slate-200 bg-slate-50/90 dark:border-gray-800 dark:bg-gray-900/60">
                <TableRow>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Thời gian
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Người thực hiện
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Phân hệ
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Hành động & Đối tượng
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-start text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Lý do
                  </TableCell>
                  <TableCell
                    isHeader
                    className="px-4 py-3 text-end text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-gray-400"
                  >
                    Chi tiết
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 dark:divide-gray-800">
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-slate-500 dark:text-gray-400"
                    >
                      Đang tải nhật ký hệ thống...
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-slate-500 dark:text-gray-400"
                    >
                      Không có bản ghi nhật ký nào khớp bộ lọc.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow
                      key={log.id}
                      className="transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <TableCell className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums dark:text-gray-300">
                        {new Date(log.createdAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {log.actorFullName || "Hệ thống"}
                        </p>
                        {log.actorUsername && (
                          <p className="font-mono text-xs text-slate-500 dark:text-gray-400">
                            @{log.actorUsername}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3">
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
                      <TableCell className="px-4 py-3 text-sm">
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-medium text-slate-800 dark:bg-gray-800 dark:text-gray-200">
                          {log.action}
                        </code>
                        <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-gray-400">
                          {log.entityType}
                          {log.entityId ? ` #${log.entityId}` : ""}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-xs truncate px-4 py-3 text-sm text-slate-600 dark:text-gray-300">
                        {log.reason || "—"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-end">
                        <Button
                          size="xs"
                          variant="outline"
                          className="cursor-pointer"
                          aria-label={`Xem chi tiết nhật ký #${log.id}`}
                          onClick={() => setSelectedLog(log)}
                        >
                          <EyeIcon className="size-3.5" aria-hidden="true" />
                          Chi tiết
                        </Button>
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
              Tổng cộng <strong>{totalElements}</strong> bản ghi · Trang{" "}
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
