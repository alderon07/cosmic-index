import type { UseQueryResult } from "@tanstack/react-query";

export function catalogState(
  query: Pick<UseQueryResult, "isPending" | "fetchStatus" | "error">,
  initialError: string | null,
) {
  const waitingForRetry = query.isPending && query.fetchStatus === "idle" && !!initialError;
  return {
    isLoading: query.isPending && !waitingForRetry,
    error: waitingForRetry ? initialError : query.error?.message ?? null,
  };
}
