import api from "./api/axios.api.js";

export const ISSUE_STATUSES = [
  "open",
  "assigned",
  "in_progress",
  "resolved",
  "closed",
];

/**
 * Normalize an issue record from the backend.
 */
export function normalizeIssue(raw) {
  if (!raw) return null;
  const id = String(raw._id ?? raw.issueId ?? "");

  return {
    _id: id,
    issueId: id,
    title: raw.title ?? "",
    description: raw.description ?? "",
    category: raw.category ?? "other",
    priority: raw.priority ?? "medium",
    status: raw.status ?? "open",
    resolutionNote: raw.resolutionNote ?? "",
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
    assignedAt: raw.assignedAt ?? null,
    resolvedAt: raw.resolvedAt ?? null,
    closedAt: raw.closedAt ?? null,
  };
}

/**
 * Submit a new student issue report.
 */
export const createIssueReport = async ({
  title,
  description,
  category,
  priority = "medium",
}) => {
  const payload = {
    title: String(title ?? "").trim(),
    description: String(description ?? "").trim(),
    category,
    priority,
  };

  const response = await api.post("/issues", payload);
  const body = response.data ?? {};
  return {
    success: Boolean(body.success ?? true),
    message: body.message ?? "Issue submitted successfully.",
    data: normalizeIssue(body.data),
  };
};

/**
 * Fetch paginated issue reports for the authenticated student.
 */
export const fetchMyIssues = async ({ page = 1, limit = 20, status } = {}) => {
  const params = { page, limit };
  const cleanStatus = typeof status === "string" ? status.trim() : "";

  if (cleanStatus && cleanStatus !== "all") {
    params.status = cleanStatus;
  }

  const response = await api.get("/issues/my", { params });
  const body = response.data ?? {};
  const list = Array.isArray(body.data)
    ? body.data.map(normalizeIssue).filter(Boolean)
    : [];

  return {
    success: Boolean(body.success ?? true),
    total: Number(body.total ?? list.length),
    page: Number(body.page ?? page),
    limit: Number(body.limit ?? limit),
    data: list,
  };
};

/**
 * Fetch details and resolution status for a single student issue.
 */
export const fetchIssueById = async (issueId) => {
  const response = await api.get(`/issues/${encodeURIComponent(String(issueId))}`);
  return normalizeIssue(response.data?.data);
};

