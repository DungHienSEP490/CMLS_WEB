import type { UserRole } from "@/pages/main/users/types";

export type AuditModule =
  | "AUTH"
  | "USER"
  | "CUSTOMER"
  | "MATERIAL"
  | "PRICING"
  | "QUOTATION"
  | "ORDER"
  | "DEBT"
  | "FLEET"
  | "DISPATCH"
  | "DRIVER_PORTAL"
  | "REPORTING"
  | "AI_ASSISTANT";

export interface AuditLogItem {
  id: number;
  actorUserId: number | null;
  actorUsername: string | null;
  actorFullName: string | null;
  actorRole: UserRole | null;
  module: AuditModule;
  action: string;
  entityType: string;
  entityId: number | null;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  reason: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface AuditLogFilter {
  actorUserId?: number | "";
  module?: AuditModule | "";
  action?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  size?: number;
}

export const AUDIT_MODULE_LABELS: Record<AuditModule, string> = {
  AUTH: "Xác thực",
  USER: "Người dùng",
  CUSTOMER: "Khách hàng",
  MATERIAL: "Vật liệu & Kho",
  PRICING: "Bảng giá",
  QUOTATION: "Báo giá",
  ORDER: "Đơn hàng",
  DEBT: "Công nợ & Tài chính",
  FLEET: "Đội xe & Tài xế",
  DISPATCH: "Điều phối chuyến",
  DRIVER_PORTAL: "Cổng tài xế",
  REPORTING: "Báo cáo",
  AI_ASSISTANT: "Trợ lý AI",
};
