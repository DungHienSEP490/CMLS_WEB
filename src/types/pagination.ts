export type SortDirection = "asc" | "desc";

export type PaginationParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: SortDirection;
};
