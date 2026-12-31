import {
  mockCreateUser,
  mockGetUser,
  mockListUsers,
  mockLockUser,
  mockUnlockUser,
  mockUpdateUser,
} from "@/pages/main/users/mock-data";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserDetail,
  UserFilter,
  UserSummary,
} from "@/pages/main/users/types";
import {
  ApiError,
  apiGet,
  apiPatch,
  apiPost,
  apiPut,
  USE_MOCK_API,
} from "@/services/api-client";
import type { PageResponse } from "@/types/api";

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
    const isNetworkOrUnauth =
      err instanceof TypeError ||
      (err instanceof ApiError &&
        (err.code === "NETWORK_ERROR" || err.status === 401));
    if (isNetworkOrUnauth) {
      return { data: mockCall(), isMock: true };
    }
    throw err;
  }
}

export const userApi = {
  list(filter: UserFilter) {
    return withMockFallback(
      async () => {
        const res = await apiGet<PageResponse<UserSummary>>("/api/users", {
          params: {
            keyword: filter.keyword?.trim() || undefined,
            role: filter.role || undefined,
            status: filter.status || undefined,
            page: filter.page ?? 0,
            size: filter.size ?? 10,
            sortBy: "createdAt",
            sortDir: "desc",
          },
        });
        return res.data;
      },
      () => mockListUsers(filter),
    );
  },

  getById(id: number) {
    return withMockFallback(
      async () => (await apiGet<UserDetail>(`/api/users/${id}`)).data,
      () => mockGetUser(id),
    );
  },

  create(payload: CreateUserPayload) {
    return withMockFallback(
      async () => (await apiPost<UserDetail>("/api/users", payload)).data,
      () => mockCreateUser(payload),
    );
  },

  update(id: number, payload: UpdateUserPayload) {
    return withMockFallback(
      async () => (await apiPut<UserDetail>(`/api/users/${id}`, payload)).data,
      () => mockUpdateUser(id, payload),
    );
  },

  lock(id: number, reason: string) {
    return withMockFallback(
      async () =>
        (await apiPatch<UserDetail>(`/api/users/${id}/lock`, { reason })).data,
      () => mockLockUser(id, reason),
    );
  },

  unlock(id: number, reason?: string) {
    return withMockFallback(
      async () =>
        (
          await apiPatch<UserDetail>(`/api/users/${id}/unlock`, {
            reason: reason || null,
          })
        ).data,
      () => mockUnlockUser(id, reason),
    );
  },
};
