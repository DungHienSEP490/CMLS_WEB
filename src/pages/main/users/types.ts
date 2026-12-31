export type UserRole =
  | "ADMIN"
  | "SALES"
  | "DISPATCHER"
  | "ACCOUNTANT"
  | "DRIVER";

export type UserStatus = "ACTIVE" | "LOCKED" | "INACTIVE";

export type DriverLicenseClass = "B2" | "C" | "D" | "E" | "FC";

export type DriverAvailabilityStatus = "AVAILABLE" | "OFF_DUTY" | "INACTIVE";

export interface DriverSummary {
  id: number;
  driverCode: string;
  licenseNumber: string;
  licenseClass: DriverLicenseClass;
  licenseExpiryDate: string | null;
  availabilityStatus: DriverAvailabilityStatus;
  notes: string | null;
}

export interface UserSummary {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserDetail extends UserSummary {
  createdById: number | null;
  createdByName: string | null;
  updatedById: number | null;
  updatedByName: string | null;
  driverProfile: DriverSummary | null;
}

export interface DriverProfilePayload {
  driverCode: string;
  licenseNumber: string;
  licenseClass: DriverLicenseClass;
  licenseExpiryDate?: string | null;
  notes?: string | null;
}

export interface CreateUserPayload {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  driverProfile?: DriverProfilePayload | null;
}

export interface UpdateUserPayload {
  fullName: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  reason?: string | null;
}

export interface UserFilter {
  keyword?: string;
  role?: UserRole | "";
  status?: UserStatus | "";
  page?: number;
  size?: number;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Quản trị viên",
  SALES: "Kinh doanh",
  DISPATCHER: "Điều phối",
  ACCOUNTANT: "Kế toán",
  DRIVER: "Tài xế",
};

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: "Đang hoạt động",
  LOCKED: "Đã khóa",
  INACTIVE: "Ngừng hoạt động",
};
