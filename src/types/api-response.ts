export type ApiResponse<T> = {
  success: boolean;
  code: string;
  message?: string;
  data?: T;
  fieldErrors?: Record<string, string>;
  timestamp: string;
  path?: string;
};

export type ErrorResponse = ApiResponse<never> & { success: false };
