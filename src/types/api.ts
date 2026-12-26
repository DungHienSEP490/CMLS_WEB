export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
  fieldErrors?: Record<string, string>;
  timestamp: string;
  path?: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
