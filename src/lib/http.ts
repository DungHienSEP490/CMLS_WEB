import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import i18n from "i18next";
import { z } from "zod";

import { apiBaseUrlSchema, env } from "@/config/env";
import { HttpStatusCode, isSuccessStatus } from "@/enums/http-status-code";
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

type HttpAuth = {
  getAccessToken: () => string | null;
  isTokenExpired: (error: ApiError) => boolean;
  // Update the active session only if it still belongs to this expired token.
  refreshAccessToken: (expiredToken: string) => Promise<string>;
  onSessionExpired?: (error: unknown) => void;
};

type HttpClientOptions = {
  baseUrl?: string;
  timeoutMs?: number;
  getLocale?: () => string;
  auth?: HttpAuth;
  onForbidden?: (error: ApiError) => void;
};

type SessionRequest = InternalAxiosRequestConfig<unknown> & {
  sessionToken?: string;
  retried?: boolean;
};

type HttpInstance = AxiosInstance & {
  data<T = unknown>(
    endpoint: string,
    options?: Omit<AxiosRequestConfig<unknown>, "url">,
  ): Promise<T | undefined>;
};

function bearer(token: string) {
  return /^Bearer /i.test(token) ? token : `Bearer ${token}`;
}

class HttpClient {
  readonly instance: HttpInstance;
  private refreshTokenRequest?: { token: string; promise: Promise<string> };

  constructor({
    baseUrl,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    getLocale = () =>
      i18n.resolvedLanguage || globalThis.navigator?.language || "en-US",
    auth,
    onForbidden,
  }: HttpClientOptions) {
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
          if (status !== undefined && isSuccessStatus(status)) {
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

    client.interceptors.request.use((config: SessionRequest) => {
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
      // The Axios Fetch adapter omits cookies even for same-origin requests.
      config.adapter = "fetch";
      config.withCredentials = false;
      config.withXSRFToken = false;
      config.headers.delete("Cookie");
      if (!config.headers.has("Accept-Language")) {
        config.headers.set("Accept-Language", getLocale());
      }
      const token = auth?.getAccessToken();
      if (token && !config.headers.has("Authorization")) {
        config.headers.set("Authorization", bearer(token));
        config.sessionToken = token;
      }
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
        const apiError = new ApiError(
          "http",
          error?.message || `HTTP ${status}`,
          {
            status,
            code: error?.code,
            fieldErrors: error?.fieldErrors,
            details: payload,
            cause,
          },
        );
        if (status === HttpStatusCode.Forbidden) onForbidden?.(apiError);
        if (status === HttpStatusCode.Unauthorized && auth && cause.config) {
          return this.handleUnauthorized(cause.config, apiError, auth);
        }
        throw apiError;
      }

      if (cause.code === AxiosError.ERR_NETWORK || cause.request) {
        throw new ApiError(
          "network",
          "The API request could not be completed.",
          {
            cause,
          },
        );
      }

      throw cause;
    });

    this.instance = Object.assign(client, {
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

  private async handleUnauthorized(
    request: SessionRequest,
    error: ApiError,
    auth: HttpAuth,
  ) {
    const token = request.sessionToken;
    if (!token || token !== auth.getAccessToken()) throw error;
    if (request.retried || !auth.isTokenExpired(error)) {
      auth.onSessionExpired?.(error);
      throw error;
    }

    if (this.refreshTokenRequest?.token !== token) {
      const refresh = Promise.resolve().then(() =>
        auth.refreshAccessToken(token),
      );
      const promise = refresh
        .catch((cause: unknown) => {
          if (auth.getAccessToken() === token) auth.onSessionExpired?.(cause);
          throw cause;
        })
        .finally(() => {
          if (this.refreshTokenRequest?.promise === promise) {
            this.refreshTokenRequest = undefined;
          }
        });
      this.refreshTokenRequest = { token, promise };
    }

    const refreshedToken = await this.refreshTokenRequest.promise;
    if (!refreshedToken || auth.getAccessToken() !== refreshedToken)
      throw error;
    const retry: SessionRequest = {
      ...request,
      retried: true,
      sessionToken: refreshedToken,
    };
    retry.headers.set("Authorization", bearer(refreshedToken));
    return this.instance.request(retry);
  }
}

export function createHttpClient(options: HttpClientOptions = {}) {
  return new HttpClient(options).instance;
}

export const http = createHttpClient({ baseUrl: env.VITE_API_BASE_URL });
export default http;
