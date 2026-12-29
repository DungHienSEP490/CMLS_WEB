import {
  type Customer,
  type CustomerSortField,
  type CustomerStatusFilter,
  type CustomerTierFilter,
  FILTER_ALL,
  type SortDirection,
} from "@/pages/main/customers/types";
import type { PageResponse } from "@/types/api";
import { apiGet } from "./api-client";

export interface GetCustomersParams {
  search?: string;
  tier?: CustomerTierFilter;
  status?: CustomerStatusFilter;
  page?: number;
  size?: number;
  sortBy?: CustomerSortField;
  sortDir?: SortDirection;
}

export async function getCustomers(
  params: GetCustomersParams,
  signal?: AbortSignal,
): Promise<PageResponse<Customer>> {
  const response = await apiGet<PageResponse<Customer>>("/api/customers", {
    signal,
    params: {
      search: params.search?.trim() || undefined,
      tier: params.tier && params.tier !== FILTER_ALL ? params.tier : undefined,
      status:
        params.status && params.status !== FILTER_ALL
          ? params.status
          : undefined,
      page: params.page ?? 0,
      size: params.size ?? 20,
      sortBy: params.sortBy ?? "createdAt",
      sortDir: params.sortDir ?? "desc",
    },
  });

  return response.data;
}
