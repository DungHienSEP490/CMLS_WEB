import { QueryClient } from "@tanstack/react-query";

import { HttpStatusCode } from "@/enums/http-status-code";

import { ApiError } from "./api-error";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry(failureCount, error) {
        if (failureCount >= 1 || !(error instanceof ApiError)) return false;

        return (
          error.kind === "network" ||
          error.kind === "timeout" ||
          (error.kind === "http" &&
            (error.status ?? 0) >= HttpStatusCode.InternalServerError)
        );
      },
    },
    mutations: { retry: false },
  },
});
