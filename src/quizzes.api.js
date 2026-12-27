import api from "./api/axios.api.js";
import { formatMathText } from "../lib/formatMathText.js";

function normalizeQuizQuestion(raw) {
  if (!raw) return null;
  return {
    _id: String(raw._id ?? ""),
    prompt: formatMathText(raw.prompt ?? ""),
    options: Array.isArray(raw.options)
      ? raw.options.map((option) => ({
          key: String(option?.key ?? ""),
          text: formatMathText(option?.text ?? ""),
        }))
      : [],
    marks: Number(raw.marks ?? 0),
  };
}

function formatQuizLabel(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

/**
 * Normalize a published quiz payload from the backend.
 */
export function normalizeQuiz(raw) {
  if (!raw) return null;
  const questions = Array.isArray(raw.questions)
    ? raw.questions.map(normalizeQuizQuestion).filter(Boolean)
    : [];

  return {
    _id: String(raw._id ?? ""),
    title: formatQuizLabel(raw.title ?? ""),
    description: raw.description ?? "",
    subject: formatQuizLabel(raw.subject ?? ""),
    topic: formatQuizLabel(raw.topic ?? ""),
    instructions: raw.instructions ?? "",
    durationMinutes:
      typeof raw.durationMinutes === "number" ? raw.durationMinutes : Number(raw.durationMinutes ?? 0),
    passingPercentage:
      typeof raw.passingPercentage === "number"
        ? raw.passingPercentage
        : Number(raw.passingPercentage ?? 0),
    totalMarks: Number(raw.totalMarks ?? 0),
    questions,
  };
}

function normalizeAttemptQuestion(raw) {
  if (!raw) return null;
  const marks = Number(raw.marks ?? 0);
  const isCorrect = Boolean(raw.isCorrect);

  return {
    questionId: String(raw.questionId ?? raw._id ?? ""),
    prompt: formatMathText(raw.prompt ?? ""),
    options: Array.isArray(raw.options)
      ? raw.options.map((option) => ({
          ...option,
          text: formatMathText(option?.text ?? ""),
        }))
      : [],
    selectedOption: raw.selectedOption ?? null,
    marks,
    correctOption: raw.correctOption ?? null,
    isCorrect,
    awardedMarks:
      typeof raw.awardedMarks === "number" ? raw.awardedMarks : isCorrect ? marks : 0,
  };
}

/**
 * Normalize a quiz attempt summary or detailed attempt response.
 */
export function normalizeAttempt(raw) {
  if (!raw) return null;
  const id = String(raw.attemptId ?? raw._id ?? "");
  const rawQuestions = Array.isArray(raw.questions)
    ? raw.questions
    : Array.isArray(raw.answers)
      ? raw.answers
      : [];
  const questions = rawQuestions.map(normalizeAttemptQuestion).filter(Boolean);

  return {
    _id: id,
    attemptId: id,
    quizId: String(raw.quizId ?? ""),
    quizTitle: formatQuizLabel(raw.quizTitle ?? ""),
    subject: formatQuizLabel(raw.subject ?? ""),
    topic: formatQuizLabel(raw.topic ?? ""),
    passingPercentage:
      typeof raw.passingPercentage === "number"
        ? raw.passingPercentage
        : Number(raw.passingPercentage ?? 0),
    totalMarks: Number(raw.totalMarks ?? 0),
    obtainedMarks: Number(raw.obtainedMarks ?? 0),
    percentage: Number(raw.percentage ?? 0),
    passed: Boolean(raw.passed),
    correctCount: Number(raw.correctCount ?? 0),
    incorrectCount: Number(raw.incorrectCount ?? 0),
    unansweredCount: Number(raw.unansweredCount ?? 0),
    status: raw.status ?? "",
    submittedAt: raw.submittedAt ?? null,
    gradedAt: raw.gradedAt ?? null,
    questions,
    answers: questions,
  };
}

/**
 * Convert an answers array or questionId->option map into strict backend submission format.
 */
export function formatAttemptAnswers(answers) {
  if (!answers) return [];

  const entries = Array.isArray(answers)
    ? answers.map((item) => [item?.questionId, item?.selectedOption])
    : Object.entries(answers);

  return entries
    .map(([questionId, selectedOption]) => {
      const cleanId = String(questionId ?? "").trim();
      const cleanOption = String(selectedOption ?? "")
        .trim()
        .toUpperCase();
      if (!cleanId || !cleanOption) return null;
      return {
        questionId: cleanId,
        selectedOption: cleanOption,
      };
    })
    .filter(Boolean);
}

/**
 * Fetch a single published quiz by ID without correct answers.
 */
export const fetchQuizById = async (quizId) => {
  const response = await api.get(`/quizzes/${encodeURIComponent(String(quizId))}`);
  return normalizeQuiz(response.data?.data);
};

/**
 * Submit a student's selected quiz answers for backend grading.
 */
export const submitQuizAttempt = async ({ quizId, answers }) => {
  const response = await api.post("/quiz-attempts", {
    quizId: String(quizId),
    answers: formatAttemptAnswers(answers),
  });
  const payload = response.data ?? {};
  return {
    success: Boolean(payload.success ?? true),
    message: payload.message ?? "Quiz attempt submitted successfully.",
    data: normalizeAttempt(payload.data),
  };
};

/**
 * Fetch paginated quiz attempts for the authenticated student.
 */
export const fetchMyQuizAttempts = async ({ page = 1, limit = 20 } = {}) => {
  const response = await api.get("/quiz-attempts/my", {
    params: { page, limit },
  });
  const payload = response.data ?? {};
  const list = Array.isArray(payload.data)
    ? payload.data.map(normalizeAttempt).filter(Boolean)
    : [];

  return {
    success: Boolean(payload.success ?? true),
    total: Number(payload.total ?? list.length),
    page: Number(payload.page ?? page),
    limit: Number(payload.limit ?? limit),
    data: list,
  };
};

/**
 * Fetch full details and question-by-question review for a single student attempt.
 */
export const fetchQuizAttemptById = async (attemptId) => {
  const response = await api.get(
    `/quiz-attempts/${encodeURIComponent(String(attemptId))}`
  );
  return normalizeAttempt(response.data?.data);
};

const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);

/**
 * Generate a private AI quiz for the authenticated student.
 */
export const generateAiQuiz = async ({
  subject,
  topic,
  questionCount = 5,
  difficulty = "medium",
} = {}) => {
  const cleanSubject = typeof subject === "string" ? subject.trim() : "";
  const cleanTopic = typeof topic === "string" ? topic.trim() : "";

  if (!cleanSubject && !cleanTopic) {
    throw new Error("Please enter a subject or a topic.");
  }

  const parsedCount = Number.parseInt(String(questionCount), 10);
  const clampedCount = Number.isNaN(parsedCount)
    ? 5
    : Math.min(20, Math.max(1, parsedCount));

  const normalizedDifficulty =
    typeof difficulty === "string" ? difficulty.trim().toLowerCase() : "medium";
  const safeDifficulty = VALID_DIFFICULTIES.has(normalizedDifficulty)
    ? normalizedDifficulty
    : "medium";

  const requestBody = {
    questionCount: clampedCount,
    difficulty: safeDifficulty,
  };
  if (cleanSubject) requestBody.subject = cleanSubject;
  if (cleanTopic) requestBody.topic = cleanTopic;

  const response = await api.post("/quizzes/generate", requestBody, {
    timeout: 120000,
  });
  const payload = response.data ?? {};

  return {
    success: Boolean(payload.success ?? true),
    message: payload.message ?? "AI quiz generated successfully.",
    data: normalizeQuiz(payload.data),
  };
};

