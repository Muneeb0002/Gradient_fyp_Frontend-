import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createIssueReport,
  fetchIssueById,
  fetchMyIssues,
} from "../issues.api.js";

export const ISSUES_QUERY_KEYS = {
  all: ["issues"],
  myList: (params) => ["issues", "my", params],
  detail: (issueId) => ["issues", "detail", issueId],
};

/**
 * Fetch paginated issue reports for the authenticated student.
 */
export function useMyIssues(
  { page = 1, limit = 20, status = "all" } = {},
  options = {}
) {
  const params = {
    page,
    limit,
    status: typeof status === "string" && status.trim() ? status.trim() : "all",
  };

  return useQuery({
    queryKey: ISSUES_QUERY_KEYS.myList(params),
    queryFn: () => fetchMyIssues(params),
    staleTime: 20 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Fetch a single student issue report and resolution note by ID.
 */
export function useIssueDetail(issueId, options = {}) {
  return useQuery({
    queryKey: ISSUES_QUERY_KEYS.detail(issueId),
    queryFn: () => fetchIssueById(issueId),
    enabled: Boolean(issueId) && (options.enabled ?? true),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Submit a new student issue report and sync the issues cache.
 */
export function useCreateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createIssueReport,
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ISSUES_QUERY_KEYS.all });
      if (res?.data?.issueId) {
        queryClient.setQueryData(
          ISSUES_QUERY_KEYS.detail(res.data.issueId),
          res.data
        );
      }
    },
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
}

