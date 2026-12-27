import { z } from "zod";

import { ApiError } from "@/lib/api-error";
import http from "@/lib/http";

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = LoginRequest & {
  firstName: string;
  lastName: string;
};

const authTokensSchema = z.object({
  accessToken: z.string().trim().min(1),
  refreshToken: z.string().trim().min(1),
});

export type AuthTokens = z.infer<typeof authTokensSchema>;

// Example paths and payloads; confirm against the backend before wiring the forms.
const AUTH_ENDPOINTS = {
  login: "auth/login",
  register: "auth/register",
  refresh: "auth/refresh",
} as const;

function readTokens(payload: unknown): AuthTokens {
  const parsed = authTokensSchema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(
      "invalid-response",
      "Expected access and refresh tokens.",
    );
  }
  return parsed.data;
}

export function createAuthApi(client: Pick<typeof http, "data"> = http) {
  return {
    async login(
      payload: LoginRequest,
      signal?: AbortSignal,
    ): Promise<AuthTokens> {
      return readTokens(
        await client.data(AUTH_ENDPOINTS.login, {
          method: "POST",
          headers: { Authorization: false },
          data: payload,
          signal,
        }),
      );
    },

    async register(
      payload: RegisterRequest,
      signal?: AbortSignal,
    ): Promise<void> {
      await client.data<void>(AUTH_ENDPOINTS.register, {
        method: "POST",
        headers: { Authorization: false },
        data: payload,
        signal,
      });
    },

    async refreshToken(
      refreshToken: string,
      signal?: AbortSignal,
    ): Promise<AuthTokens> {
      return readTokens(
        await client.data(AUTH_ENDPOINTS.refresh, {
          method: "POST",
          headers: { Authorization: `Bearer ${refreshToken}` },
          signal,
        }),
      );
    },
  };
}

export const authApi = createAuthApi();
