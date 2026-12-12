export const ISSUE_CATEGORIES = [
  { value: "quiz", label: "Quiz" },
  { value: "account", label: "Account" },
  { value: "ai_response", label: "AI response" },
  { value: "technical", label: "Technical" },
  { value: "other", label: "Other" },
];

export const ISSUE_PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export const ISSUE_STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "assigned", label: "Assigned" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export function formatIssueStatus(status) {
  const matched = ISSUE_STATUS_FILTERS.find((item) => item.value === status);
  if (matched) return matched.label;

  const clean = String(status ?? "")
    .trim()
    .replace(/_/g, " ");
  if (!clean) return "Unknown";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
