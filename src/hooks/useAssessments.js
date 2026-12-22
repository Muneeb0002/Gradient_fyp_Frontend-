import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  evaluateAssessment,
  fetchAssessmentHistory,
  fetchAssessmentProgress,
} from "../assessments.api.js";

export const ASSESSMENTS_QUERY_KEYS = {
  all: ["assessments"],
  history: (subject = "") => ["assessments", "history", subject || "all"],
  progress: (subject = "") => ["assessments", "progress", subject || "all"],
};

/**
 * Evaluate a submitted written answer and invalidate cached assessment queries.
 */
export function useEvaluateAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: evaluateAssessment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ASSESSMENTS_QUERY_KEYS.all });
    },
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
}

/**
 * Fetch past evaluated assessments with optional subject filter.
 */
export function useAssessmentHistory(subject = "", options = {}) {
  const cleanSubject =
    typeof subject === "string" ? subject.trim().toLowerCase() : "";

  return useQuery({
    queryKey: ASSESSMENTS_QUERY_KEYS.history(cleanSubject),
    queryFn: () => fetchAssessmentHistory(cleanSubject),
    staleTime: 20 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Fetch assessment progress summary with optional subject filter.
 */
export function useAssessmentProgress(subject = "", options = {}) {
  const cleanSubject =
    typeof subject === "string" ? subject.trim().toLowerCase() : "";

  return useQuery({
    queryKey: ASSESSMENTS_QUERY_KEYS.progress(cleanSubject),
    queryFn: () => fetchAssessmentProgress(cleanSubject),
    staleTime: 20 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}
