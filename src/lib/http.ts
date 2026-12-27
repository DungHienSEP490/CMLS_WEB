import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { z } from "zod";

import { apiBaseUrlSchema, env } from "@/config/env";
import type { ApiResponse } from "@/types/api-response";

import { ApiError } from "./api-error";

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

  const client = axios.create({
    baseURL: base?.href,
    timeout: timeoutMs,
    allowAbsoluteUrls: false,
    headers: { Accept: "application/json" },
    transformResponse(payload: unknown, _headers, status) {
      if (this.responseType && this.responseType !== "json") return payload;
      if (payload === "") return undefined;
      if (typeof payload !== "string") return payload;
      try {
        return JSON.parse(payload) as unknown;
      } catch (cause) {
        if (status !== undefined && status >= 200 && status < 300) {
          throw new ApiError(
            "invalid-response",
            "Expected a JSON API response.",
            {
              cause,
              status,
            },
          );
        }
        return undefined;
      }
    },
  });

  client.interceptors.request.use((config) => {
    if (!base) {
      throw new Error("Set VITE_API_BASE_URL before calling the backend.");
    }

    const endpoint = config.url ?? "";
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

    config.baseURL = base.href;
    config.url = url.pathname.slice(base.pathname.length) + url.search;
    return config;
  });

  client.interceptors.response.use(undefined, (cause: unknown) => {
    if (!axios.isAxiosError<unknown>(cause)) throw cause;

    if (axios.isCancel(cause)) {
      const signal = cause.config?.signal;
      if (signal?.aborted && "reason" in signal) throw signal.reason;
      throw cause;
    }

    if (
      cause.code === AxiosError.ECONNABORTED ||
      cause.code === AxiosError.ETIMEDOUT
    ) {
      throw new ApiError("timeout", "The API request timed out.", { cause });
    }

    if (cause.response) {
      const { status, data: payload } = cause.response;
      const { data: error } = httpErrorSchema.safeParse(payload);
      throw new ApiError("http", error?.message || `HTTP ${status}`, {
        status,
        code: error?.code,
        fieldErrors: error?.fieldErrors,
        details: payload,
        cause,
      });
    }

    if (cause.code === AxiosError.ERR_NETWORK || cause.request) {
      throw new ApiError("network", "The API request could not be completed.", {
        cause,
      });
    }

    throw cause;
  });

  return Object.assign(client, {
    async data<T = unknown>(
      endpoint: string,
      options: Omit<AxiosRequestConfig<unknown>, "url"> = {},
    ): Promise<T | undefined> {
      const { status, data: payload } = await client.request<unknown>({
        ...options,
        url: endpoint,
      });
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
  });
}

export const http = createHttpClient({ baseUrl: env.VITE_API_BASE_URL });
