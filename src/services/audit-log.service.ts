import { mockAuditLogsStore } from "@/pages/main/audit-logs/mock-data";
import type {
  AuditLogFilter,
  AuditLogItem,
} from "@/pages/main/audit-logs/types";
import { ApiError, apiGet, USE_MOCK_API } from "@/services/api-client";
import type { PageResponse } from "@/types/api";

function mockListAuditLogs(filter: AuditLogFilter): PageResponse<AuditLogItem> {
  const actionKw = filter.action?.trim().toLowerCase() ?? "";
  const fromTs = filter.fromDate
    ? new Date(`${filter.fromDate}T00:00:00+07:00`).getTime()
    : null;
  const toTs = filter.toDate
    ? new Date(`${filter.toDate}T23:59:59+07:00`).getTime()
    : null;

  const filtered = mockAuditLogsStore.filter((item) => {
    if (filter.actorUserId && item.actorUserId !== Number(filter.actorUserId)) {
      return false;
    }
    if (filter.module && item.module !== filter.module) return false;
    if (actionKw && !item.action.toLowerCase().includes(actionKw)) return false;
    const itemTs = new Date(item.createdAt).getTime();
    if (fromTs !== null && itemTs < fromTs) return false;
    if (toTs !== null && itemTs > toTs) return false;
    return true;
  });

  const page = filter.page ?? 0;
  const size = filter.size ?? 10;
  const start = page * size;
  const items = filtered.slice(start, start + size);
  const totalPages = Math.max(1, Math.ceil(filtered.length / size));

  return {
    items,
    page,
    size,
    totalElements: filtered.length,
    totalPages,
    first: page === 0,
    last: page >= totalPages - 1,
  };
}

export const auditLogApi = {
  async list(
    filter: AuditLogFilter,
  ): Promise<{ data: PageResponse<AuditLogItem>; isMock: boolean }> {
    if (USE_MOCK_API) {
      return { data: mockListAuditLogs(filter), isMock: true };
    }

    try {
      const res = await apiGet<PageResponse<AuditLogItem>>("/api/audit-logs", {
        params: {
          actorUserId: filter.actorUserId || undefined,
          module: filter.module || undefined,
          action: filter.action?.trim() || undefined,
          fromDate: filter.fromDate
            ? new Date(`${filter.fromDate}T00:00:00+07:00`).toISOString()
            : undefined,
          toDate: filter.toDate
            ? new Date(`${filter.toDate}T23:59:59+07:00`).toISOString()
            : undefined,
          page: filter.page ?? 0,
          size: filter.size ?? 10,
          sortBy: "createdAt",
          sortDir: "desc",
        },
      });
      return { data: res.data, isMock: false };
    } catch (err) {
      const isNetworkOrUnauth =
        err instanceof TypeError ||
        (err instanceof ApiError &&
          (err.code === "NETWORK_ERROR" || err.status === 401));
      if (isNetworkOrUnauth) {
        return { data: mockListAuditLogs(filter), isMock: true };
      }
      throw err;
    }
  },
};
