import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useTranslations } from "@/i18n";
import { ArrowDownIcon, ArrowUpIcon, SearchIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import {
  type CustomerSortField,
  CustomerStatus,
  type CustomerStatusFilter,
  CustomerTier,
  type CustomerTierFilter,
  FILTER_ALL,
  type SortDirection,
} from "../types";
import { CUSTOMER_SORT_FIELDS, PAGE_SIZE_OPTIONS } from "../utils";

export interface CustomerToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  tierFilter: CustomerTierFilter;
  onTierChange: (tier: CustomerTierFilter) => void;
  statusFilter: CustomerStatusFilter;
  onStatusChange: (status: CustomerStatusFilter) => void;
  sortBy: CustomerSortField;
  onSortByChange: (field: CustomerSortField) => void;
  sortDir: SortDirection;
  onSortDirToggle: () => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const TIER_OPTIONS: CustomerTierFilter[] = [
  FILTER_ALL,
  CustomerTier.RETAIL,
  CustomerTier.CONTRACTOR,
  CustomerTier.AGENT,
];

const STATUS_OPTIONS: CustomerStatusFilter[] = [
  FILTER_ALL,
  CustomerStatus.ACTIVE,
  CustomerStatus.INACTIVE,
];

export default function CustomerToolbar({
  searchQuery,
  onSearchChange,
  tierFilter,
  onTierChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortByChange,
  sortDir,
  onSortDirToggle,
  pageSize,
  onPageSizeChange,
  onResetFilters,
  hasActiveFilters,
}: CustomerToolbarProps) {
  const t = useTranslations("customers");

  const getTierLabel = (tier: CustomerTierFilter): string => {
    switch (tier) {
      case FILTER_ALL:
        return t("filters.allTiers");
      case CustomerTier.RETAIL:
        return t("tiers.RETAIL");
      case CustomerTier.CONTRACTOR:
        return t("tiers.CONTRACTOR");
      case CustomerTier.AGENT:
        return t("tiers.AGENT");
    }
  };

  const getStatusLabel = (status: CustomerStatusFilter): string => {
    switch (status) {
      case FILTER_ALL:
        return t("filters.allStatuses");
      case CustomerStatus.ACTIVE:
        return t("statuses.ACTIVE");
      case CustomerStatus.INACTIVE:
        return t("statuses.INACTIVE");
    }
  };

  const selectClassName =
    "h-9 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200";

  return (
    <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 sm:px-6 dark:border-gray-800">
      {/* Row 1: Tier segmented pills + Status + Sort + Page size */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="tablist"
          aria-label={t("filters.tierAriaLabel")}
          className="inline-flex w-full flex-wrap items-center gap-1 rounded-xl bg-gray-100 p-1 sm:w-fit dark:bg-gray-900"
        >
          {TIER_OPTIONS.map((tier) => {
            const isActive = tierFilter === tier;
            return (
              <button
                key={tier}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTierChange(tier)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white/90",
                )}
              >
                {getTierLabel(tier)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="customer-status-filter"
              className="text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              {t("filters.statusLabel")}
            </label>
            <select
              id="customer-status-filter"
              value={statusFilter}
              onChange={(e) =>
                onStatusChange(e.target.value as CustomerStatusFilter)
              }
              className={selectClassName}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="customer-sort-by"
              className="text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              {t("sort.label")}
            </label>
            <select
              id="customer-sort-by"
              value={sortBy}
              onChange={(e) =>
                onSortByChange(e.target.value as CustomerSortField)
              }
              className={selectClassName}
            >
              {CUSTOMER_SORT_FIELDS.map((field) => (
                <option key={field} value={field}>
                  {t(`sort.fields.${field}`)}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="icon"
              onClick={onSortDirToggle}
              title={
                sortDir === "asc" ? t("sort.ascending") : t("sort.descending")
              }
              aria-label={
                sortDir === "asc" ? t("sort.ascending") : t("sort.descending")
              }
              className="size-9 shrink-0 text-gray-700 dark:text-gray-300"
            >
              {sortDir === "asc" ? (
                <ArrowUpIcon className="size-4" />
              ) : (
                <ArrowDownIcon className="size-4" />
              )}
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="customer-page-size"
              className="text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              {t("pagination.pageSize")}
            </label>
            <select
              id="customer-page-size"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className={selectClassName}
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Row 2: Search input + Reset */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="h-10 w-full sm:max-w-md">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="size-4.5 text-gray-400" />
          </InputGroupAddon>
          <InputGroupInput
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("filters.searchPlaceholder")}
            aria-label={t("filters.searchPlaceholder")}
          />
          {searchQuery && (
            <InputGroupAddon align="inline-end">
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label={t("filters.clearSearch")}
                className="rounded p-0.5 text-gray-400 transition-colors hover:text-gray-700 dark:hover:text-gray-200"
              >
                <XIcon className="size-4" />
              </button>
            </InputGroupAddon>
          )}
        </InputGroup>

        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="h-10 w-fit shrink-0 text-gray-700 dark:text-gray-300"
          >
            <XIcon className="size-4" />
            {t("filters.reset")}
          </Button>
        )}
      </div>
    </div>
  );
}
