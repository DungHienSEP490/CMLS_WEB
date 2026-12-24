import {
  apiRequest,
  buildQueryString,
  USE_MOCK_API,
  type PageResponse,
} from "@/services/http";
import {
  mockCreateUser,
  mockGetUser,
  mockListUsers,
  mockLockUser,
  mockUnlockUser,
  mockUpdateUser,
} from "./mock-data";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserDetail,
  UserFilter,
  UserSummary,
} from "./types";

async function withMockFallback<T>(
  realCall: () => Promise<T>,
  mockCall: () => T,
): Promise<{ data: T; isMock: boolean }> {
  if (USE_MOCK_API) {
    return { data: mockCall(), isMock: true };
  }
  try {
    const data = await realCall();
    return { data, isMock: false };
  } catch (err) {
    // When backend/auth isn't running locally yet, fall back to mock data for TypeError (network error) or 401
    const isNetworkOrUnauth =
      err instanceof TypeError ||
      (typeof err === "object" &&
        err !== null &&
        "status" in err &&
        (err as { status: number }).status === 401);
    if (isNetworkOrUnauth) {
      return { data: mockCall(), isMock: true };
    }
    throw err;
  }
}

export const userApi = {
  list(filter: UserFilter) {
    const qs = buildQueryString({
      keyword: filter.keyword,
      role: filter.role,
      status: filter.status,
      page: filter.page ?? 0,
      size: filter.size ?? 10,
    });
    return withMockFallback(
      () => apiRequest<PageResponse<UserSummary>>(`/api/users${qs}`),
      () => mockListUsers(filter),
    );
  },

  getById(id: number) {
    return withMockFallback(
      () => apiRequest<UserDetail>(`/api/users/${id}`),
      () => mockGetUser(id),
    );
  },

  create(payload: CreateUserPayload) {
    return withMockFallback(
      () =>
        apiRequest<UserDetail>("/api/users", {
          method: "POST",
          body: JSON.stringify(payload),
        }),
      () => mockCreateUser(payload),
    );
  },

  update(id: number, payload: UpdateUserPayload) {
    return withMockFallback(
      () =>
        apiRequest<UserDetail>(`/api/users/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        }),
      () => mockUpdateUser(id, payload),
    );
  },

  lock(id: number, reason: string) {
    return withMockFallback(
      () =>
        apiRequest<UserDetail>(`/api/users/${id}/lock`, {
          method: "PATCH",
          body: JSON.stringify({ reason }),
        }),
      () => mockLockUser(id, reason),
    );
  },

  unlock(id: number, reason?: string) {
    return withMockFallback(
      () =>
        apiRequest<UserDetail>(`/api/users/${id}/unlock`, {
          method: "PATCH",
          body: JSON.stringify({ reason: reason || null }),
        }),
      () => mockUnlockUser(id, reason),
    );
  },
};
