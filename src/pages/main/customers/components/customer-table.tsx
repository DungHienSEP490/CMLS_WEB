import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslations } from "@/i18n";
import { ArrowDownIcon, ArrowUpIcon, ChevronUpDownIcon } from "@/icons";
import { cn } from "@/utils";
import {
  type PaginationState,
  type SortingState,
  type Updater,
  useTable,
} from "@tanstack/react-table";
import { useMemo } from "react";
import type { Customer, CustomerSortField, SortDirection } from "../types";
import {
  customerColumns,
  customerTableFeatures,
  formatVnd,
  getStatusBadgeColor,
  getTierBadgeColor,
  isNearOrOverCreditLimit,
} from "../utils";

export interface CustomerTableProps {
  customers: Customer[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  page: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  sortBy: CustomerSortField;
  sortDir: SortDirection;
  onSortChange: (field: CustomerSortField) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const COLUMN_LABEL_KEYS: Record<string, string> = {
  customerCode: "table.code",
  name: "table.customer",
  tier: "table.tier",
  contact: "table.contact",
  creditLimit: "table.creditLimit",
  currentDebt: "table.currentDebt",
  paymentTermDays: "table.paymentTerm",
  status: "table.status",
};

const RIGHT_ALIGNED_COLUMNS = new Set([
  "creditLimit",
  "currentDebt",
  "paymentTermDays",
]);

function getHeaderCellClassName(columnId: string): string {
  switch (columnId) {
    case "customerCode":
      return "h-12 w-32 py-3 ps-5 pe-3 text-start sm:ps-6";
    case "name":
      return "h-12 max-w-72 min-w-56 px-4 py-3 text-start";
    case "tier":
      return "h-12 min-w-36 px-4 py-3 text-start";
    case "contact":
      return "h-12 min-w-44 px-4 py-3 text-start text-xs font-semibold tracking-wider whitespace-nowrap text-gray-600 uppercase dark:text-gray-300";
    case "creditLimit":
      return "h-12 min-w-36 px-4 py-3 text-end";
    case "currentDebt":
      return "h-12 min-w-36 px-4 py-3 text-end";
    case "paymentTermDays":
      return "h-12 min-w-28 px-4 py-3 text-end";
    case "status":
      return "h-12 min-w-36 py-3 ps-4 pe-5 text-start sm:pe-6";
    default:
      return "h-12 px-4 py-3 text-start";
  }
}

function getVisiblePages(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis-start" | "ellipsis-end")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis-start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ];
}

export default function CustomerTable({
  customers,
  isLoading,
  errorMessage,
  onRetry,
  page,
  pageSize,
  totalElements,
  totalPages,
  onPageChange,
  sortBy,
  sortDir,
  onSortChange,
  onResetFilters,
  hasActiveFilters,
}: CustomerTableProps) {
  const t = useTranslations("customers");

  const sorting = useMemo<SortingState>(
    () => [{ id: sortBy, desc: sortDir === "desc" }],
    [sortBy, sortDir],
  );

  const pagination = useMemo<PaginationState>(
    () => ({ pageIndex: page, pageSize }),
    [page, pageSize],
  );

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    if (next.pageIndex !== page) {
      onPageChange(next.pageIndex);
    }
  };

  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    const first = next[0];
    if (first) {
      onSortChange(first.id as CustomerSortField);
    }
  };

  const table = useTable({
    features: customerTableFeatures,
    data: customers,
    columns: customerColumns,
    getRowId: (row: Customer) => String(row.id),
    manualPagination: true,
    manualSorting: true,
    rowCount: totalElements,
    pageCount: totalPages,
    state: {
      pagination,
      sorting,
    },
    onPaginationChange: handlePaginationChange,
    onSortingChange: handleSortingChange,
  });

  const headerGroups = table.getHeaderGroups();
  const rows = table.getRowModel().rows;
  const safeTotalPages = Math.max(1, table.getPageCount());
  const currentPage = Math.min(page + 1, safeTotalPages);
  const pages = getVisiblePages(currentPage, safeTotalPages);

  return (
    <>
      <ScrollArea className="w-full">
        <Table className="w-full border-collapse">
          <TableHeader className="border-y border-gray-200/80 bg-gray-50 dark:border-gray-800 dark:bg-white/4">
            {headerGroups.map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const columnId = header.column.id;
                  const label = t(COLUMN_LABEL_KEYS[columnId] ?? columnId);
                  const canSort = header.column.getCanSort();
                  const isActive = sortBy === columnId;
                  const isRightAligned = RIGHT_ALIGNED_COLUMNS.has(columnId);

                  return (
                    <TableCell
                      key={header.id}
                      isHeader
                      className={getHeaderCellClassName(columnId)}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={() =>
                            onSortChange(columnId as CustomerSortField)
                          }
                          className={cn(
                            "group inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider whitespace-nowrap uppercase transition-colors",
                            isRightAligned && "flex-row-reverse",
                            isActive
                              ? "text-brand-600 dark:text-brand-400"
                              : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white",
                          )}
                        >
                          <span>{label}</span>
                          {isActive ? (
                            sortDir === "asc" ? (
                              <ArrowUpIcon className="size-3.5 shrink-0" />
                            ) : (
                              <ArrowDownIcon className="size-3.5 shrink-0" />
                            )
                          ) : (
                            <ChevronUpDownIcon className="size-3.5 shrink-0 opacity-60 group-hover:opacity-100" />
                          )}
                        </button>
                      ) : (
                        label
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {isLoading ? (
              Array.from({ length: Math.min(pageSize, 6) }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  <TableCell className="py-4 ps-5 pe-3 sm:ps-6">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="mt-1.5 h-3 w-32" />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <Skeleton className="h-5 w-24 rounded-lg" />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="mt-1.5 h-3 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <Skeleton className="ms-auto h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <Skeleton className="ms-auto h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <Skeleton className="ms-auto h-4 w-16" />
                  </TableCell>
                  <TableCell className="py-4 ps-4 pe-5 sm:pe-6">
                    <Skeleton className="h-5 w-24 rounded-lg" />
                  </TableCell>
                </TableRow>
              ))
            ) : errorMessage ? (
              <TableRow>
                <TableCell
                  colSpan={customerColumns.length}
                  className="px-6 py-12 text-center"
                >
                  <p className="text-sm font-medium text-red-600 dark:text-red-400">
                    {t("error.title")}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {errorMessage}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onRetry}
                    className="mt-4"
                  >
                    {t("error.retry")}
                  </Button>
                </TableCell>
              </TableRow>
            ) : rows.length > 0 ? (
              rows.map((row) => {
                const customer = row.original;
                const highDebt = isNearOrOverCreditLimit(customer);
                const zeroDebt = customer.currentDebt === 0;

                return (
                  <TableRow
                    key={row.id}
                    className="transition-colors odd:bg-white even:bg-gray-50/40 hover:bg-brand-50/35 dark:odd:bg-transparent dark:even:bg-white/1.5 dark:hover:bg-white/4"
                  >
                    <TableCell className="py-4 ps-5 pe-3 align-middle whitespace-nowrap sm:ps-6">
                      <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white/90">
                        {customer.customerCode}
                      </span>
                    </TableCell>

                    <TableCell className="max-w-72 px-4 py-4 align-middle">
                      <div className="min-w-0">
                        <p
                          title={customer.name}
                          className="truncate text-sm font-medium text-gray-900 dark:text-white/90"
                        >
                          {customer.name}
                        </p>
                        {customer.companyName && (
                          <p
                            title={customer.companyName}
                            className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400"
                          >
                            {customer.companyName}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-4 align-middle whitespace-nowrap">
                      <Badge
                        variant="light"
                        size="sm"
                        color={getTierBadgeColor(customer.tier)}
                      >
                        {t(`tiers.${customer.tier}`)}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 py-4 align-middle">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-gray-800 dark:text-gray-200">
                          {customer.contactPerson ?? "—"}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-gray-500 tabular-nums dark:text-gray-400">
                          {customer.phone}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-end align-middle text-sm font-medium whitespace-nowrap text-gray-700 tabular-nums dark:text-gray-300">
                      {formatVnd(customer.creditLimit)}
                    </TableCell>

                    <TableCell
                      className={cn(
                        "px-4 py-4 text-end align-middle text-sm whitespace-nowrap tabular-nums",
                        highDebt
                          ? "font-semibold text-red-600 dark:text-red-400"
                          : zeroDebt
                            ? "font-normal text-gray-400 dark:text-gray-500"
                            : "font-semibold text-gray-900 dark:text-white/90",
                      )}
                    >
                      {formatVnd(customer.currentDebt)}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-end align-middle text-sm whitespace-nowrap text-gray-600 tabular-nums dark:text-gray-300">
                      {customer.paymentTermDays > 0
                        ? t("table.termDays", {
                            days: customer.paymentTermDays,
                          })
                        : t("table.codTerm")}
                    </TableCell>

                    <TableCell className="py-4 ps-4 pe-5 align-middle whitespace-nowrap sm:pe-6">
                      <Badge
                        variant="light"
                        size="sm"
                        color={getStatusBadgeColor(customer.status)}
                      >
                        {t(`statuses.${customer.status}`)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={customerColumns.length}
                  className="px-6 py-12 text-center"
                >
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t("empty.title")}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {t("empty.description")}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="mt-4"
                    >
                      {t("filters.reset")}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ScrollArea>

      {/* Footer: Result summary + Pagination */}
      <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-gray-800">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("pagination.summary", {
            shown: rows.length,
            total: totalElements,
          })}
        </p>

        <Pagination className="mx-0 w-auto justify-start sm:justify-end">
          <PaginationContent className="gap-1.5">
            <PaginationItem>
              <PaginationPrevious
                href="#"
                size="icon"
                variant="outline"
                disabled={isLoading || !table.getCanPreviousPage()}
                onClick={(e) => {
                  e.preventDefault();
                  if (table.getCanPreviousPage()) table.previousPage();
                }}
              />
            </PaginationItem>

            {pages.map((item) => {
              if (item === "ellipsis-start" || item === "ellipsis-end") {
                return (
                  <PaginationItem key={item}>
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }
              return (
                <PaginationItem key={item}>
                  <PaginationLink
                    href="#"
                    size="icon"
                    variant="outline"
                    isActive={currentPage === item}
                    disabled={isLoading}
                    onClick={(e) => {
                      e.preventDefault();
                      table.setPageIndex(item - 1);
                    }}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                href="#"
                size="icon"
                variant="outline"
                disabled={isLoading || !table.getCanNextPage()}
                onClick={(e) => {
                  e.preventDefault();
                  if (table.getCanNextPage()) table.nextPage();
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </>
  );
}
