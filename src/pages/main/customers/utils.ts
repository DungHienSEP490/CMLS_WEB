import {
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
} from "@tanstack/react-table";
import {
  type Customer,
  type CustomerSortField,
  CustomerStatus,
  CustomerTier,
} from "./types";

const vndFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
});

export function formatVnd(amount: number): string {
  return `${vndFormatter.format(amount)} ₫`;
}

export function isNearOrOverCreditLimit(customer: Customer): boolean {
  if (customer.creditLimit <= 0) return false;
  return customer.currentDebt >= customer.creditLimit * 0.8;
}

export type CustomerBadgeColor =
  | "info"
  | "primary"
  | "warning"
  | "success"
  | "gray";

export function getTierBadgeColor(tier: CustomerTier): CustomerBadgeColor {
  switch (tier) {
    case CustomerTier.RETAIL:
      return "info";
    case CustomerTier.CONTRACTOR:
      return "warning";
    case CustomerTier.AGENT:
      return "primary";
  }
}

export function getStatusBadgeColor(
  status: CustomerStatus,
): CustomerBadgeColor {
  switch (status) {
    case CustomerStatus.ACTIVE:
      return "success";
    case CustomerStatus.INACTIVE:
      return "gray";
  }
}

export const CUSTOMER_SORT_FIELDS: CustomerSortField[] = [
  "createdAt",
  "updatedAt",
  "id",
  "customerCode",
  "name",
  "tier",
  "creditLimit",
  "currentDebt",
  "paymentTermDays",
  "status",
];

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export const customerTableFeatures = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
});

export const customerColumnHelper = createColumnHelper<
  typeof customerTableFeatures,
  Customer
>();

export const customerColumns = customerColumnHelper.columns([
  customerColumnHelper.accessor("customerCode", {
    id: "customerCode",
    enableSorting: true,
  }),
  customerColumnHelper.accessor("name", {
    id: "name",
    enableSorting: true,
  }),
  customerColumnHelper.accessor("tier", {
    id: "tier",
    enableSorting: true,
  }),
  customerColumnHelper.accessor("phone", {
    id: "contact",
    enableSorting: false,
  }),
  customerColumnHelper.accessor("creditLimit", {
    id: "creditLimit",
    enableSorting: true,
  }),
  customerColumnHelper.accessor("currentDebt", {
    id: "currentDebt",
    enableSorting: true,
  }),
  customerColumnHelper.accessor("paymentTermDays", {
    id: "paymentTermDays",
    enableSorting: true,
  }),
  customerColumnHelper.accessor("status", {
    id: "status",
    enableSorting: true,
  }),
]);
