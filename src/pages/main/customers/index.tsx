import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslations } from "@/i18n";
import { ApiError } from "@/services/api-client";
import { getCustomers } from "@/services/customer.service";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import CustomerStats from "./components/customer-stats";
import CustomerTable from "./components/customer-table";
import CustomerToolbar from "./components/customer-toolbar";
import {
  type Customer,
  type CustomerSortField,
  CustomerStatus,
  type CustomerStatusFilter,
  CustomerTier,
  type CustomerTierFilter,
  FILTER_ALL,
  type SortDirection,
} from "./types";
import { CUSTOMER_SORT_FIELDS, PAGE_SIZE_OPTIONS } from "./utils";

const VALID_TIERS: CustomerTierFilter[] = [
  FILTER_ALL,
  CustomerTier.RETAIL,
  CustomerTier.CONTRACTOR,
  CustomerTier.AGENT,
];
const VALID_STATUSES: CustomerStatusFilter[] = [
  FILTER_ALL,
  CustomerStatus.ACTIVE,
  CustomerStatus.INACTIVE,
];

function parseTierParam(raw: string | null): CustomerTierFilter {
  return raw && VALID_TIERS.includes(raw as CustomerTierFilter)
    ? (raw as CustomerTierFilter)
    : FILTER_ALL;
}

function parseStatusParam(raw: string | null): CustomerStatusFilter {
  return raw && VALID_STATUSES.includes(raw as CustomerStatusFilter)
    ? (raw as CustomerStatusFilter)
    : FILTER_ALL;
}

function parseSortByParam(raw: string | null): CustomerSortField {
  return raw && CUSTOMER_SORT_FIELDS.includes(raw as CustomerSortField)
    ? (raw as CustomerSortField)
    : "createdAt";
}

function parseSortDirParam(raw: string | null): SortDirection {
  return raw === "asc" || raw === "desc" ? raw : "desc";
}

function parsePageParam(raw: string | null): number {
  const num = Number(raw);
  return Number.isInteger(num) && num >= 0 ? num : 0;
}

function parseSizeParam(raw: string | null): number {
  const num = Number(raw);
  return PAGE_SIZE_OPTIONS.includes(num as (typeof PAGE_SIZE_OPTIONS)[number])
    ? num
    : 20;
}

export default function CustomersPage() {
  const t = useTranslations("customers");
  const [searchParams, setSearchParams] = useSearchParams();

  const searchInputValue = searchParams.get("search") ?? "";
  const tierFilter = parseTierParam(searchParams.get("tier"));
  const statusFilter = parseStatusParam(searchParams.get("status"));
  const sortBy = parseSortByParam(searchParams.get("sortBy"));
  const sortDir = parseSortDirParam(searchParams.get("sortDir"));
  const page = parsePageParam(searchParams.get("page"));
  const pageSize = parseSizeParam(searchParams.get("size"));

  const [debouncedSearch, setDebouncedSearch] = useState(searchInputValue);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInputValue);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInputValue]);

  const updateParams = (updates: {
    search?: string;
    tier?: CustomerTierFilter;
    status?: CustomerStatusFilter;
    sortBy?: CustomerSortField;
    sortDir?: SortDirection;
    page?: number;
    size?: number;
  }) => {
    const next = new URLSearchParams(searchParams);

    if (updates.search !== undefined) {
      if (updates.search) next.set("search", updates.search);
      else next.delete("search");
    }

    if (updates.tier !== undefined) {
      if (updates.tier !== FILTER_ALL) next.set("tier", updates.tier);
      else next.delete("tier");
    }

    if (updates.status !== undefined) {
      if (updates.status !== FILTER_ALL) next.set("status", updates.status);
      else next.delete("status");
    }

    if (updates.sortBy !== undefined) {
      if (updates.sortBy !== "createdAt") next.set("sortBy", updates.sortBy);
      else next.delete("sortBy");
    }

    if (updates.sortDir !== undefined) {
      if (updates.sortDir !== "desc") next.set("sortDir", updates.sortDir);
      else next.delete("sortDir");
    }

    if (updates.size !== undefined) {
      if (updates.size !== 20) next.set("size", String(updates.size));
      else next.delete("size");
    }

    if (updates.page !== undefined) {
      if (updates.page > 0) next.set("page", String(updates.page));
      else next.delete("page");
    }

    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const controller = new AbortController();

    const loadCustomers = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await getCustomers(
          {
            search: debouncedSearch,
            tier: tierFilter,
            status: statusFilter,
            page,
            size: pageSize,
            sortBy,
            sortDir,
          },
          controller.signal,
        );
        setCustomers(result.items);
        setTotalElements(result.totalElements);
        setTotalPages(result.totalPages);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setCustomers([]);
        setTotalElements(0);
        setTotalPages(0);
        setErrorMessage(
          err instanceof ApiError ? err.message : t("error.fallback"),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadCustomers();

    return () => controller.abort();
  }, [
    debouncedSearch,
    tierFilter,
    statusFilter,
    page,
    pageSize,
    sortBy,
    sortDir,
    reloadTick,
    t,
  ]);

  const handleHeaderSortChange = (field: CustomerSortField) => {
    if (sortBy === field) {
      updateParams({ sortDir: sortDir === "asc" ? "desc" : "asc", page: 0 });
    } else {
      updateParams({ sortBy: field, sortDir: "asc", page: 0 });
    }
  };

  const hasActiveFilters =
    searchInputValue.trim() !== "" ||
    tierFilter !== FILTER_ALL ||
    statusFilter !== FILTER_ALL ||
    sortBy !== "createdAt" ||
    sortDir !== "desc";

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <>
      <PageMeta title={t("meta.title")} description={t("meta.description")} />
      <PageBreadcrumb pageTitle={t("title")} />

      <div className="space-y-6">
        <CustomerStats
          customers={customers}
          activeTier={tierFilter}
          onSelectTier={(tier) => updateParams({ tier, page: 0 })}
        />

        <Card className="w-full max-w-full min-w-0 gap-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-0 sm:p-0 dark:border-gray-800 dark:bg-white/3">
          <CustomerToolbar
            searchQuery={searchInputValue}
            onSearchChange={(search) => updateParams({ search, page: 0 })}
            tierFilter={tierFilter}
            onTierChange={(tier) => updateParams({ tier, page: 0 })}
            statusFilter={statusFilter}
            onStatusChange={(status) => updateParams({ status, page: 0 })}
            sortBy={sortBy}
            onSortByChange={(field) => updateParams({ sortBy: field, page: 0 })}
            sortDir={sortDir}
            onSortDirToggle={() =>
              updateParams({
                sortDir: sortDir === "asc" ? "desc" : "asc",
                page: 0,
              })
            }
            pageSize={pageSize}
            onPageSizeChange={(size) => updateParams({ size, page: 0 })}
            onResetFilters={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          <CardContent className="p-0">
            <CustomerTable
              customers={customers}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onRetry={() => setReloadTick((prev) => prev + 1)}
              page={page}
              pageSize={pageSize}
              totalElements={totalElements}
              totalPages={totalPages}
              onPageChange={(nextPage) => updateParams({ page: nextPage })}
              sortBy={sortBy}
              sortDir={sortDir}
              onSortChange={handleHeaderSortChange}
              onResetFilters={handleResetFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
