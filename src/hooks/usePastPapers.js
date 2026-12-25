import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchPastPapers } from "../pastPapers.api.js";

export const PAST_PAPERS_QUERY_KEYS = {
  all: ["past-papers"],
  list: (params) => ["past-papers", "list", params],
};

/**
 * Fetch paginated uploaded past papers for the authenticated student.
 */
export function usePastPapers(
  { subject = "", year = "", session = "", page = 1, limit = 20 } = {},
  options = {}
) {
  const params = {
    subject: typeof subject === "string" ? subject.trim() : "",
    year: year !== undefined && year !== null ? String(year).trim() : "",
    session: typeof session === "string" ? session.trim() : "",
    page: Number(page) >= 1 ? Number(page) : 1,
    limit: Number(limit) >= 1 ? Math.min(100, Number(limit)) : 20,
  };

  return useQuery({
    queryKey: PAST_PAPERS_QUERY_KEYS.list(params),
    queryFn: () => fetchPastPapers(params),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}
