import api from "./api/axios.api.js";

export const ASSESSMENT_SUBJECTS = [
  { value: "math", label: "Maths" },
  { value: "history", label: "History" },
  { value: "geography", label: "Geography" },
  { value: "economics", label: "Economics" },
];

const VALID_SUBJECTS = new Set(ASSESSMENT_SUBJECTS.map((s) => s.value));

function normalizeCriterion(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    criterion: String(raw.criterion ?? "").trim(),
    marks_awarded: Number(raw.marks_awarded ?? 0),
    marks_available: Number(raw.marks_available ?? 0),
    evidence: String(raw.evidence ?? "").trim(),
    feedback: String(raw.feedback ?? "").trim(),
  };
}

function normalizeStringList(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

/**
 * Normalize an answer assessment response payload from the backend.
 */
export function normalizeAssessment(raw) {
  if (!raw || typeof raw !== "object") return null;

  const marksAwarded = Number(raw.marks_awarded ?? 0);
  const marksAvailable = Number(raw.marks_available ?? 0);
  const safeAwarded = Number.isFinite(marksAwarded) ? marksAwarded : 0;
  const safeAvailable = Number.isFinite(marksAvailable) ? marksAvailable : 0;
  const percentage =
    safeAvailable > 0 ? Math.round((safeAwarded / safeAvailable) * 100) : 0;

  return {
    assessment_id: String(raw.assessment_id ?? raw._id ?? ""),
    subject: String(raw.subject ?? ""),
    question_text: String(raw.question_text ?? ""),
    answer_text: String(raw.answer_text ?? ""),
    topic_tag:
      typeof raw.topic_tag === "string" && raw.topic_tag.trim()
        ? raw.topic_tag.trim()
        : null,
    rubric_id: raw.rubric_id ?? null,
    marking_criteria:
      typeof raw.marking_criteria === "string" && raw.marking_criteria.trim()
        ? raw.marking_criteria.trim()
        : null,
    marks_awarded: safeAwarded,
    marks_available: safeAvailable,
    percentage,
    criteria: Array.isArray(raw.criteria)
      ? raw.criteria.map(normalizeCriterion).filter(Boolean)
      : [],
    strengths: normalizeStringList(raw.strengths),
    improvements: normalizeStringList(raw.improvements),
    overall_feedback: String(raw.overall_feedback ?? ""),
    confidence: String(raw.confidence ?? ""),
    marking_basis: String(raw.marking_basis ?? ""),
    provisional: Boolean(raw.provisional ?? true),
    created_at: raw.created_at ?? null,
  };
}

/**
 * Submit a student's written answer for AI rubric evaluation.
 */
export const evaluateAssessment = async ({
  subject,
  question_text,
  answer_text,
  marks_available,
  marking_criteria,
  topic_tag,
} = {}) => {
  const cleanSubject =
    typeof subject === "string" ? subject.trim().toLowerCase() : "";
  if (!VALID_SUBJECTS.has(cleanSubject)) {
    throw new Error("Please select a valid subject.");
  }

  const cleanQuestion =
    typeof question_text === "string" ? question_text.trim() : "";
  if (!cleanQuestion) {
    throw new Error("Please enter the question.");
  }

  const cleanAnswer =
    typeof answer_text === "string" ? answer_text.trim() : "";
  if (!cleanAnswer) {
    throw new Error("Please enter your answer.");
  }

  const parsedMarks = Number.parseInt(String(marks_available), 10);
  if (!Number.isInteger(parsedMarks) || parsedMarks < 1 || parsedMarks > 100) {
    throw new Error("Marks available must be a whole number between 1 and 100.");
  }

  const requestBody = {
    subject: cleanSubject,
    question_text: cleanQuestion,
    answer_text: cleanAnswer,
    marks_available: parsedMarks,
  };

  const cleanCriteria =
    typeof marking_criteria === "string" ? marking_criteria.trim() : "";
  if (cleanCriteria) requestBody.marking_criteria = cleanCriteria;

  const cleanTopic = typeof topic_tag === "string" ? topic_tag.trim() : "";
  if (cleanTopic) requestBody.topic_tag = cleanTopic;

  const response = await api.post("/assessments/evaluate", requestBody, {
    timeout: 120000,
  });
  const payload = response.data?.data ?? response.data;
  return normalizeAssessment(payload);
};

function toFiniteNumber(value, fallback = null) {
  if (value === null || value === undefined || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function buildSubjectParams(subject) {
  const cleanSubject =
    typeof subject === "string" ? subject.trim().toLowerCase() : "";
  return VALID_SUBJECTS.has(cleanSubject) ? { subject: cleanSubject } : {};
}

function computeAveragePercentage(item) {
  const explicit = toFiniteNumber(
    item?.average_percentage ??
      item?.averagePercentage ??
      item?.avg_percentage ??
      item?.avgPercentage ??
      item?.percentage ??
      item?.average_score ??
      item?.averageScore ??
      item?.avg_score ??
      item?.avgScore ??
      item?.score_percentage ??
      item?.scorePercentage ??
      item?.accuracy ??
      item?.average ??
      item?.mean_percentage,
    null
  );
  if (explicit !== null) return Math.round(explicit);

  const awarded = toFiniteNumber(
    item?.marks_awarded ??
      item?.marksAwarded ??
      item?.total_awarded ??
      item?.total_marks_awarded ??
      item?.totalMarksAwarded ??
      item?.obtained_marks ??
      item?.obtainedMarks,
    null
  );
  const available = toFiniteNumber(
    item?.marks_available ??
      item?.marksAvailable ??
      item?.total_available ??
      item?.total_marks_available ??
      item?.totalMarksAvailable ??
      item?.total_marks ??
      item?.totalMarks ??
      item?.max_marks ??
      item?.maxMarks,
    null
  );
  if (awarded !== null && available !== null && available > 0) {
    return Math.round((awarded / available) * 100);
  }
  return null;
}

function normalizeSubjectSummaries(raw) {
  if (!raw) return [];
  const entries = Array.isArray(raw)
    ? raw.map((item) => [
        String(item?.subject ?? item?.name ?? "").trim(),
        item,
      ])
    : typeof raw === "object"
      ? Object.entries(raw)
      : [];

  return entries
    .map(([key, item]) => {
      if (!item || typeof item !== "object") return null;
      const subject = String(item.subject ?? key ?? "").trim();
      if (!subject) return null;
      const count = toFiniteNumber(
        item.count ??
          item.total_assessments ??
          item.total ??
          item.assessments ??
          item.assessment_count ??
          item.assessments_count ??
          item.assessmentCount ??
          item.attempts ??
          item.attempt_count ??
          item.attemptCount ??
          item.num_assessments ??
          item.evaluated_count,
        0
      );
      return {
        subject,
        count: count ?? 0,
        average_percentage: computeAveragePercentage(item),
        marks_awarded: toFiniteNumber(
          item.marks_awarded ??
            item.marksAwarded ??
            item.total_awarded ??
            item.total_marks_awarded ??
            item.totalMarksAwarded ??
            item.obtained_marks ??
            item.obtainedMarks,
          null
        ),
        marks_available: toFiniteNumber(
          item.marks_available ??
            item.marksAvailable ??
            item.total_available ??
            item.total_marks_available ??
            item.totalMarksAvailable ??
            item.total_marks ??
            item.totalMarks ??
            item.max_marks ??
            item.maxMarks,
          null
        ),
      };
    })
    .filter(Boolean);
}

function normalizePracticePriorities(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") {
        const text = item.trim();
        return text
          ? {
              title: text,
              subject: "",
              reason: "",
              priority: "",
              average_percentage: null,
            }
          : null;
      }
      if (!item || typeof item !== "object") return null;
      const title = String(
        item.title ?? item.topic ?? item.skill ?? item.area ?? item.label ?? ""
      ).trim();
      const reason = String(
        item.reason ?? item.recommendation ?? item.feedback ?? item.description ?? ""
      ).trim();
      if (!title && !reason) return null;
      return {
        title: title || "Practice area",
        subject: String(item.subject ?? "").trim(),
        reason,
        priority: String(item.priority ?? item.level ?? "").trim(),
        average_percentage: computeAveragePercentage(item),
      };
    })
    .filter(Boolean);
}

function normalizeSkillProgress(raw) {
  if (!raw) return [];
  const entries = Array.isArray(raw)
    ? raw.map((item) => [
        String(item?.skill ?? item?.criterion ?? item?.name ?? "").trim(),
        item,
      ])
    : typeof raw === "object"
      ? Object.entries(raw)
      : [];

  return entries
    .map(([key, item]) => {
      if (!item || typeof item !== "object") return null;
      const skill = String(
        item.skill ?? item.criterion ?? item.name ?? key ?? ""
      ).trim();
      if (!skill) return null;
      const count = toFiniteNumber(
        item.count ?? item.attempts ?? item.total,
        0
      );
      return {
        skill,
        count: count ?? 0,
        average_percentage: computeAveragePercentage(item),
        marks_awarded: toFiniteNumber(
          item.marks_awarded ?? item.marksAwarded,
          null
        ),
        marks_available: toFiniteNumber(
          item.marks_available ?? item.marksAvailable,
          null
        ),
        trend: String(item.trend ?? "").trim(),
      };
    })
    .filter(Boolean);
}

/**
 * Normalize an assessment progress summary payload defensively.
 */
export function normalizeProgress(raw) {
  if (!raw || typeof raw !== "object") {
    return {
      total_assessments: 0,
      average_percentage: null,
      subject_summaries: [],
      practice_priorities: [],
      skill_progress: [],
    };
  }

  const totalRaw = toFiniteNumber(
    raw.total_assessments ??
      raw.totalAssessments ??
      raw.total_count ??
      raw.total ??
      raw.assessment_count ??
      raw.assessments_count ??
      raw.count,
    0
  );

  const avgRaw = toFiniteNumber(
    raw.average_percentage ??
      raw.averagePercentage ??
      raw.overall_average ??
      raw.average_score,
    null
  );

  return {
    total_assessments: totalRaw ?? 0,
    average_percentage: avgRaw !== null ? Math.round(avgRaw) : null,
    subject_summaries: normalizeSubjectSummaries(
      raw.subject_summaries ?? raw.subjectSummaries ?? raw.subjects
    ),
    practice_priorities: normalizePracticePriorities(
      raw.practice_priorities ?? raw.practicePriorities ?? raw.priorities
    ),
    skill_progress: normalizeSkillProgress(
      raw.skill_progress ?? raw.skillProgress ?? raw.skills
    ),
  };
}

export const generateAssessmentQuestion = async ({
  subject,
  marks_available = 4,
  topic = "",
}) => {
  const requestBody = {
    subject: String(subject || "history").trim().toLowerCase(),
    marks_available: Number(marks_available) || 4,
  };
  const cleanTopic = typeof topic === "string" ? topic.trim() : "";
  if (cleanTopic) requestBody.topic = cleanTopic;

  const response = await api.post("/assessments/question", requestBody, {
    timeout: 60000,
  });
  return response.data?.data ?? response.data;
};

/**
 * Fetch the authenticated student's past assessment history.
 */
export const fetchAssessmentHistory = async (subject = "") => {
  const params = buildSubjectParams(subject);
  const response = await api.get("/assessments/history", {
    params,
    timeout: 30000,
  });
  const payload = response.data?.data ?? response.data ?? {};
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.assessments)
      ? payload.assessments
      : Array.isArray(payload.items)
        ? payload.items
        : [];

  const assessments = list.map(normalizeAssessment).filter(Boolean);
  const totalRaw = toFiniteNumber(
    payload.total ?? payload.count,
    assessments.length
  );

  return {
    assessments,
    total: totalRaw ?? assessments.length,
  };
};

/**
 * Fetch the authenticated student's assessment progress summary.
 */
export const fetchAssessmentProgress = async (subject = "") => {
  const params = buildSubjectParams(subject);
  const response = await api.get("/assessments/progress", {
    params,
    timeout: 30000,
  });
  const payload = response.data?.data ?? response.data ?? {};
  return normalizeProgress(payload);
};
