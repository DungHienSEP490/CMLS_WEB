export type SortDirection = "asc" | "desc";

export type PaginationParams = {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: SortDirection;
};

export type PageResponse<T> = {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};
