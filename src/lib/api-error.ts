import type { ErrorResponse } from "@/types/api-response";

type ApiErrorKind = "http" | "api" | "network" | "timeout" | "invalid-response";

type ApiErrorOptions = ErrorOptions & {
  status?: number;
  code?: string;
  fieldErrors?: ErrorResponse["fieldErrors"];
  details?: unknown;
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: ErrorResponse["fieldErrors"];
  readonly details?: unknown;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options: ApiErrorOptions = {},
  ) {
    super(message, options);
    this.name = "ApiError";
    this.kind = kind;
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
    this.details = options.details;
  }
}
