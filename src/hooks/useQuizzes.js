import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchMyQuizAttempts,
  fetchQuizAttemptById,
  fetchQuizById,
  generateAiQuiz,
  submitQuizAttempt,
} from "../quizzes.api.js";

export const QUIZZES_QUERY_KEYS = {
  all: ["quizzes"],
  detail: (quizId) => ["quizzes", "detail", quizId],
  attempts: ["quiz-attempts"],
  myAttempts: (params) => ["quiz-attempts", "my", params],
  attemptDetail: (attemptId) => ["quiz-attempts", "detail", attemptId],
};

/**
 * Fetch a single published quiz by ID.
 */
export function useQuizDetails(quizId, options = {}) {
  return useQuery({
    queryKey: QUIZZES_QUERY_KEYS.detail(quizId),
    queryFn: () => fetchQuizById(quizId),
    enabled: Boolean(quizId) && (options.enabled ?? true),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Submit a quiz attempt and refresh cached attempt lists on success.
 */
export function useSubmitQuizAttempt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitQuizAttempt,
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: QUIZZES_QUERY_KEYS.attempts });
      if (res?.data?.attemptId) {
        void queryClient.invalidateQueries({
          queryKey: QUIZZES_QUERY_KEYS.attemptDetail(res.data.attemptId),
        });
      }
    },
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
}

/**
 * Fetch paginated quiz attempts for the authenticated student.
 */
export function useMyQuizAttempts({ page = 1, limit = 20 } = {}, options = {}) {
  const params = { page, limit };

  return useQuery({
    queryKey: QUIZZES_QUERY_KEYS.myAttempts(params),
    queryFn: () => fetchMyQuizAttempts(params),
    staleTime: 20 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Fetch full details and question-wise review for a single quiz attempt.
 */
export function useQuizAttemptDetail(attemptId, options = {}) {
  return useQuery({
    queryKey: QUIZZES_QUERY_KEYS.attemptDetail(attemptId),
    queryFn: () => fetchQuizAttemptById(attemptId),
    enabled: Boolean(attemptId) && (options.enabled ?? true),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

/**
 * Generate a private AI quiz and update cached quiz queries on success.
 */
export function useGenerateAiQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateAiQuiz,
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: QUIZZES_QUERY_KEYS.all });
      if (res?.data?._id) {
        queryClient.setQueryData(
          QUIZZES_QUERY_KEYS.detail(res.data._id),
          res.data
        );
      }
    },
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
}

