export const CustomerTier = {
  RETAIL: "RETAIL",
  CONTRACTOR: "CONTRACTOR",
  AGENT: "AGENT",
} as const;

export type CustomerTier = (typeof CustomerTier)[keyof typeof CustomerTier];

export const CustomerStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;

export type CustomerStatus =
  (typeof CustomerStatus)[keyof typeof CustomerStatus];

export const FILTER_ALL = "ALL" as const;

export type CustomerTierFilter = typeof FILTER_ALL | CustomerTier;

export type CustomerStatusFilter = typeof FILTER_ALL | CustomerStatus;

/**
 * Matches CustomerService.ALLOWED_SORT_FIELDS in CMLS_BE
 */
export type CustomerSortField =
  | "id"
  | "customerCode"
  | "name"
  | "tier"
  | "creditLimit"
  | "currentDebt"
  | "paymentTermDays"
  | "status"
  | "createdAt"
  | "updatedAt";

export type SortDirection = "asc" | "desc";

/**
 * Matches Backend DTO: com.fpt.cmls.modules.customer.dto.CustomerListItemResponse
 */
export interface Customer {
  id: number;
  customerCode: string;
  name: string;
  companyName: string | null;
  taxCode: string | null;
  tier: CustomerTier;
  phone: string;
  email: string | null;
  contactPerson: string | null;
  billingAddress: string | null;
  creditLimit: number;
  /** Read-only projection derived from debt_ledger_entries in Backend/DB */
  currentDebt: number;
  paymentTermDays: number;
  status: CustomerStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
