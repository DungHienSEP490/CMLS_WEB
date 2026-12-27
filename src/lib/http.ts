import { z } from "zod";

import { apiBaseUrlSchema, env } from "@/config/env";
import type { ApiResponse } from "@/types/api-response";

import { ApiError } from "./api-error";

type QueryValue = string | number | boolean | null | undefined;

type HttpRequestOptions = Omit<RequestInit, "body"> & {
  params?: Record<string, QueryValue>;
} & (
    { json?: never; body?: BodyInit | null } | { json: unknown; body?: never }
  );

const DEFAULT_TIMEOUT_MS = 30_000;

const errorFields = {
  code: z.string(),
  message: z.string().optional(),
  fieldErrors: z.record(z.string()).optional(),
};

const envelopeSchema = z.object({
  ...errorFields,
  success: z.boolean(),
  data: z.unknown().optional(),
  timestamp: z.string(),
  path: z.string().optional(),
});

const httpErrorSchema = z.object(errorFields).partial();

export function createHttpClient({
  baseUrl,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}: { baseUrl?: string; timeoutMs?: number } = {}) {
  const base =
    baseUrl === undefined
      ? undefined
      : new URL(apiBaseUrlSchema.parse(baseUrl));
  if (base && !base.pathname.endsWith("/")) base.pathname += "/";

  async function send(endpoint: string, options: HttpRequestOptions) {
    if (!base) {
      throw new Error("Set VITE_API_BASE_URL before calling the backend.");
    }

    const url = new URL(endpoint.replace(/^\//, ""), base);
    if (
      URL.canParse(endpoint) ||
      endpoint.startsWith("//") ||
      url.origin !== base.origin ||
      !url.pathname.startsWith(base.pathname)
    ) {
      throw new TypeError(
        "API endpoints must stay within the configured base URL.",
      );
    }

    const {
      params,
      json,
      body,
      headers: requestHeaders,
      signal,
      ...init
    } = options;
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value != null) url.searchParams.set(key, String(value));
    }

    const headers = new Headers(requestHeaders);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    if (json !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const timeout = AbortSignal.timeout(timeoutMs);
    const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const request = new Request(url, {
      ...init,
      headers,
      body: json === undefined ? body : JSON.stringify(json),
      signal: requestSignal,
    });

    let response: Response;
    let text: string;
    try {
      response = await fetch(request);
      text = await response.text();
    } catch (cause) {
      if (requestSignal.aborted) {
        if (timeout.aborted && requestSignal.reason === timeout.reason) {
          throw new ApiError("timeout", "The API request timed out.", {
            cause,
          });
        }
        requestSignal.throwIfAborted();
      }
      throw new ApiError("network", "The API request could not be completed.", {
        cause,
      });
    }

    let payload: unknown;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (cause) {
        if (response.ok) {
          throw new ApiError(
            "invalid-response",
            "Expected a JSON API response.",
            {
              cause,
              status: response.status,
            },
          );
        }
      }
    }

    if (!response.ok) {
      const { data: error } = httpErrorSchema.safeParse(payload);
      throw new ApiError("http", error?.message || `HTTP ${response.status}`, {
        status: response.status,
        code: error?.code,
        fieldErrors: error?.fieldErrors,
        details: payload,
      });
    }

    return { status: response.status, payload };
  }

  return {
    // Use T = void for endpoints that return no content.
    async request<T = unknown>(
      endpoint: string,
      options: HttpRequestOptions = {},
    ) {
      const { payload } = await send(endpoint, options);
      return payload as T;
    },

    async data<T = unknown>(
      endpoint: string,
      options: HttpRequestOptions = {},
    ): Promise<T | undefined> {
      const { status, payload } = await send(endpoint, options);
      const parsed = envelopeSchema.safeParse(payload);
      if (!parsed.success) {
        throw new ApiError(
          "invalid-response",
          "Expected an API response envelope.",
          { status },
        );
      }
      if (!parsed.data.success) {
        throw new ApiError("api", parsed.data.message || parsed.data.code, {
          status,
          code: parsed.data.code,
          fieldErrors: parsed.data.fieldErrors,
          details: payload,
        });
      }

      return parsed.data.data as ApiResponse<T>["data"];
    },
  };
}

export const http = createHttpClient({ baseUrl: env.VITE_API_BASE_URL });
