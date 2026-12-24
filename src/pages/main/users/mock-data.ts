import { appendMockAuditLog } from "@/pages/main/audit-logs/mock-data";
import type { PageResponse } from "@/services/http";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserDetail,
  UserFilter,
  UserSummary,
} from "./types";

const initialUsers: UserDetail[] = [
  {
    id: 1,
    username: "admin",
    email: "admin@dunghien-vlxd.vn",
    fullName: "Nguyễn Văn Dũng",
    phone: "0905100001",
    avatarUrl: null,
    role: "ADMIN",
    status: "ACTIVE",
    lastLoginAt: "2026-12-24T08:00:00Z",
    createdById: null,
    createdByName: "Hệ thống",
    updatedById: null,
    updatedByName: null,
    createdAt: "2026-09-01T01:00:00Z",
    updatedAt: "2026-12-24T08:00:00Z",
    driverProfile: null,
  },
  {
    id: 2,
    username: "sales01",
    email: "sales01@dunghien-vlxd.vn",
    fullName: "Lê Thị Minh Anh",
    phone: "0905100002",
    avatarUrl: null,
    role: "SALES",
    status: "ACTIVE",
    lastLoginAt: "2026-12-24T07:45:00Z",
    createdById: 1,
    createdByName: "Nguyễn Văn Dũng",
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng",
    createdAt: "2026-09-05T02:00:00Z",
    updatedAt: "2026-12-20T09:15:00Z",
    driverProfile: null,
  },
  {
    id: 3,
    username: "dispatch01",
    email: "dispatch01@dunghien-vlxd.vn",
    fullName: "Trần Quốc Bảo",
    phone: "0905100003",
    avatarUrl: null,
    role: "DISPATCHER",
    status: "ACTIVE",
    lastLoginAt: "2026-12-24T06:30:00Z",
    createdById: 1,
    createdByName: "Nguyễn Văn Dũng",
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng",
    createdAt: "2026-09-05T02:30:00Z",
    updatedAt: "2026-12-22T04:00:00Z",
    driverProfile: null,
  },
  {
    id: 4,
    username: "accountant01",
    email: "ketoan@dunghien-vlxd.vn",
    fullName: "Phạm Thị Thu Hiền",
    phone: "0905100004",
    avatarUrl: null,
    role: "ACCOUNTANT",
    status: "ACTIVE",
    lastLoginAt: "2026-12-24T07:50:00Z",
    createdById: 1,
    createdByName: "Nguyễn Văn Dũng",
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng",
    createdAt: "2026-09-06T03:00:00Z",
    updatedAt: "2026-12-23T11:00:00Z",
    driverProfile: null,
  },
  {
    id: 5,
    username: "driver01",
    email: "driver01@dunghien-vlxd.vn",
    fullName: "Võ Văn Thành",
    phone: "0905100005",
    avatarUrl: null,
    role: "DRIVER",
    status: "ACTIVE",
    lastLoginAt: "2026-12-24T05:10:00Z",
    createdById: 1,
    createdByName: "Nguyễn Văn Dũng",
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng",
    createdAt: "2026-09-10T01:30:00Z",
    updatedAt: "2026-12-24T05:10:00Z",
    driverProfile: {
      id: 1,
      driverCode: "TX-001",
      licenseNumber: "430198001234",
      licenseClass: "C",
      licenseExpiryDate: "2029-05-15",
      availabilityStatus: "AVAILABLE",
      notes: "Chuyên chạy xe ben 10 tấn tuyến Hòa Xuân - Liên Chiểu",
    },
  },
  {
    id: 6,
    username: "driver02",
    email: "driver02@dunghien-vlxd.vn",
    fullName: "Đặng Minh Tuấn",
    phone: "0905100006",
    avatarUrl: null,
    role: "DRIVER",
    status: "LOCKED",
    lastLoginAt: "2026-12-18T09:00:00Z",
    createdById: 1,
    createdByName: "Nguyễn Văn Dũng",
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng",
    createdAt: "2026-09-12T04:00:00Z",
    updatedAt: "2026-12-19T08:00:00Z",
    driverProfile: {
      id: 2,
      driverCode: "TX-002",
      licenseNumber: "430199005678",
      licenseClass: "B2",
      licenseExpiryDate: "2028-11-20",
      availabilityStatus: "OFF_DUTY",
      notes: "Xe tải nhỏ giao hẻm nội thành",
    },
  },
];

const mockUsersStore: UserDetail[] = [...initialUsers];
let nextUserId = 7;
let nextDriverId = 3;

export function mockListUsers(filter: UserFilter): PageResponse<UserSummary> {
  const kw = filter.keyword?.trim().toLowerCase() ?? "";
  const filtered = mockUsersStore.filter((u) => {
    if (filter.role && u.role !== filter.role) return false;
    if (filter.status && u.status !== filter.status) return false;
    if (kw) {
      const hay = [u.username, u.fullName, u.email, u.phone ?? ""]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(kw)) return false;
    }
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

export function mockGetUser(id: number): UserDetail {
  const found = mockUsersStore.find((u) => u.id === id);
  if (!found) {
    throw new Error(`Không tìm thấy người dùng với ID: ${id}`);
  }
  return found;
}

export function mockCreateUser(payload: CreateUserPayload): UserDetail {
  if (
    mockUsersStore.some(
      (u) => u.username.toLowerCase() === payload.username.trim().toLowerCase(),
    )
  ) {
    throw new Error("Tên đăng nhập đã tồn tại");
  }
  if (
    mockUsersStore.some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase(),
    )
  ) {
    throw new Error("Email đã được sử dụng cho tài khoản khác");
  }

  const now = new Date().toISOString();
  const created: UserDetail = {
    id: nextUserId++,
    username: payload.username.trim(),
    email: payload.email.trim().toLowerCase(),
    fullName: payload.fullName.trim(),
    phone: payload.phone?.trim() || null,
    avatarUrl: null,
    role: payload.role,
    status: "ACTIVE",
    lastLoginAt: null,
    createdById: 1,
    createdByName: "Nguyễn Văn Dũng (Mock)",
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng (Mock)",
    createdAt: now,
    updatedAt: now,
    driverProfile:
      payload.role === "DRIVER" && payload.driverProfile
        ? {
            id: nextDriverId++,
            driverCode: payload.driverProfile.driverCode.trim(),
            licenseNumber: payload.driverProfile.licenseNumber.trim(),
            licenseClass: payload.driverProfile.licenseClass,
            licenseExpiryDate: payload.driverProfile.licenseExpiryDate || null,
            availabilityStatus: "AVAILABLE",
            notes: payload.driverProfile.notes?.trim() || null,
          }
        : null,
  };

  mockUsersStore.unshift(created);
  appendMockAuditLog({
    module: "USER",
    action: "CREATE_USER",
    entityType: "USER",
    entityId: created.id,
    oldValues: null,
    newValues: {
      username: created.username,
      email: created.email,
      fullName: created.fullName,
      role: created.role,
    },
    reason: null,
  });

  return created;
}

export function mockUpdateUser(
  id: number,
  payload: UpdateUserPayload,
): UserDetail {
  const idx = mockUsersStore.findIndex((u) => u.id === id);
  if (idx === -1) {
    throw new Error(`Không tìm thấy người dùng với ID: ${id}`);
  }
  const existing = mockUsersStore[idx];
  const roleChanged = existing.role !== payload.role;
  const oldValues = {
    fullName: existing.fullName,
    email: existing.email,
    phone: existing.phone,
    role: existing.role,
  };

  const updated: UserDetail = {
    ...existing,
    fullName: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone?.trim() || null,
    role: payload.role,
    updatedById: 1,
    updatedByName: "Nguyễn Văn Dũng (Mock)",
    updatedAt: new Date().toISOString(),
  };
  mockUsersStore[idx] = updated;

  appendMockAuditLog({
    module: "USER",
    action: roleChanged ? "REASSIGN_ROLE" : "UPDATE_USER",
    entityType: "USER",
    entityId: updated.id,
    oldValues,
    newValues: {
      fullName: updated.fullName,
      email: updated.email,
      phone: updated.phone,
      role: updated.role,
    },
    reason: payload.reason?.trim() || null,
  });

  return updated;
}

export function mockLockUser(id: number, reason: string): UserDetail {
  if (!reason.trim()) {
    throw new Error("Vui lòng nhập lý do khóa tài khoản");
  }
  const idx = mockUsersStore.findIndex((u) => u.id === id);
  if (idx === -1) {
    throw new Error(`Không tìm thấy người dùng với ID: ${id}`);
  }
  const existing = mockUsersStore[idx];
  if (existing.id === 1) {
    throw new Error("Bạn không thể tự khóa tài khoản của chính mình");
  }

  const updated: UserDetail = {
    ...existing,
    status: "LOCKED",
    updatedAt: new Date().toISOString(),
  };
  mockUsersStore[idx] = updated;

  appendMockAuditLog({
    module: "USER",
    action: "LOCK_USER",
    entityType: "USER",
    entityId: updated.id,
    oldValues: { status: existing.status },
    newValues: { status: "LOCKED", revokedRefreshTokens: 1 },
    reason: reason.trim(),
  });

  return updated;
}

export function mockUnlockUser(id: number, reason?: string): UserDetail {
  const idx = mockUsersStore.findIndex((u) => u.id === id);
  if (idx === -1) {
    throw new Error(`Không tìm thấy người dùng với ID: ${id}`);
  }
  const existing = mockUsersStore[idx];
  const updated: UserDetail = {
    ...existing,
    status: "ACTIVE",
    updatedAt: new Date().toISOString(),
  };
  mockUsersStore[idx] = updated;

  appendMockAuditLog({
    module: "USER",
    action: "UNLOCK_USER",
    entityType: "USER",
    entityId: updated.id,
    oldValues: { status: existing.status },
    newValues: { status: "ACTIVE" },
    reason: reason?.trim() || null,
  });

  return updated;
}
