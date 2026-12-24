import type { AuditLogItem, AuditModule } from "./types";

const initialAuditLogs: AuditLogItem[] = [
  {
    id: 105,
    actorUserId: 4,
    actorUsername: "accountant01",
    actorFullName: "Phạm Thị Thu Hiền",
    actorRole: "ACCOUNTANT",
    module: "DEBT",
    action: "VOID_PAYMENT",
    entityType: "PAYMENT",
    entityId: 18,
    oldValues: { status: "POSTED", amount: 45000000 },
    newValues: { status: "VOIDED", reversalEntryType: "ADJUSTMENT_DEBIT" },
    reason: "Khách hàng chuyển nhầm tài khoản, lập lại phiếu thu mới",
    ipAddress: "192.168.1.24",
    createdAt: "2026-12-24T07:35:00Z",
  },
  {
    id: 104,
    actorUserId: 3,
    actorUsername: "dispatch01",
    actorFullName: "Trần Quốc Bảo",
    actorRole: "DISPATCHER",
    module: "DISPATCH",
    action: "REASSIGN_TRIP",
    entityType: "DELIVERY_TRIP",
    entityId: 42,
    oldValues: { vehiclePlate: "43C-123.45", driverCode: "TX-001" },
    newValues: { vehiclePlate: "43C-678.90", driverCode: "TX-002" },
    reason: "Xe 43C-123.45 cần kiểm tra phanh khẩn cấp",
    ipAddress: "192.168.1.18",
    createdAt: "2026-12-24T05:20:00Z",
  },
  {
    id: 103,
    actorUserId: 1,
    actorUsername: "admin",
    actorFullName: "Nguyễn Văn Dũng",
    actorRole: "ADMIN",
    module: "MATERIAL",
    action: "STOCK_ADJUSTMENT",
    entityType: "MATERIAL",
    entityId: 3,
    oldValues: { stockQuantity: 420.5 },
    newValues: { stockQuantity: 415.0, stockDelta: -5.5 },
    reason: "Hao hụt kiểm kê cát xây dựng cuối tuần",
    ipAddress: "192.168.1.10",
    createdAt: "2026-12-23T10:15:00Z",
  },
  {
    id: 102,
    actorUserId: 1,
    actorUsername: "admin",
    actorFullName: "Nguyễn Văn Dũng",
    actorRole: "ADMIN",
    module: "USER",
    action: "CREATE_USER",
    entityType: "USER",
    entityId: 6,
    oldValues: null,
    newValues: {
      username: "driver02",
      role: "DRIVER",
      driverCode: "TX-002",
      licenseClass: "C",
    },
    reason: "Tạo tài khoản tài xế mới cho đội xe ben",
    ipAddress: "192.168.1.10",
    createdAt: "2026-12-22T08:00:00Z",
  },
  {
    id: 101,
    actorUserId: 4,
    actorUsername: "accountant01",
    actorFullName: "Phạm Thị Thu Hiền",
    actorRole: "ACCOUNTANT",
    module: "DEBT",
    action: "APPROVE_CREDIT_LIMIT",
    entityType: "CREDIT_APPROVAL_REQUEST",
    entityId: 7,
    oldValues: { status: "PENDING", projectedDebt: 340000000 },
    newValues: { status: "APPROVED", creditLimit: 300000000 },
    reason: "Khách hàng Minh Phát cam kết thanh toán trước ngày 30/12",
    ipAddress: "192.168.1.24",
    createdAt: "2026-12-21T09:40:00Z",
  },
];

export const mockAuditLogsStore: AuditLogItem[] = [...initialAuditLogs];

let nextAuditId = 106;

export function appendMockAuditLog(params: {
  module: AuditModule;
  action: string;
  entityType: string;
  entityId: number | null;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  reason: string | null;
}): AuditLogItem {
  const entry: AuditLogItem = {
    id: nextAuditId++,
    actorUserId: 1,
    actorUsername: "admin",
    actorFullName: "Nguyễn Văn Dũng (Mock)",
    actorRole: "ADMIN",
    module: params.module,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    oldValues: params.oldValues,
    newValues: params.newValues,
    reason: params.reason,
    ipAddress: "127.0.0.1",
    createdAt: new Date().toISOString(),
  };
  mockAuditLogsStore.unshift(entry);
  return entry;
}
