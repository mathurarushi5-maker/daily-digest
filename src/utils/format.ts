import type {
  BacklogCategory,
  MeetingColor,
  Priority,
  ProjectStatus,
  ReviewStatus,
  TicketStatus,
} from "../types.js";

export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatCurrency(value: number): string {
  if (!value) return "$0";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatHours(value: number): string {
  return `${value % 1 === 0 ? value : value.toFixed(1)}h`;
}

const PRIORITY_SUBTLE_COLORS: Record<Priority, { bg: string; text: string }> = {
  Low: { bg: "#e0f3e6", text: "#1f7a4c" },
  Medium: { bg: "#fdf0d5", text: "#9a6400" },
  High: { bg: "#fbe1de", text: "#b8341a" },
  Urgent: { bg: "#f5e0f0", text: "#8a2a72" },
};

/**
 * Inline style string for a subtle, tinted-background priority badge.
 * Use with `variant="neutral"` on `sp-badge` so the badge's default
 * background token can be overridden per priority.
 */
export function prioritySubtleStyle(priority: Priority): string {
  const { bg, text } = PRIORITY_SUBTLE_COLORS[priority];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const STATUS_SUBTLE_COLORS: Record<ProjectStatus, { bg: string; text: string }> = {
  "On track": { bg: "#e0f3e6", text: "#1f7a4c" },
  "At risk": { bg: "#fdf0d5", text: "#9a6400" },
  Delayed: { bg: "#fbe1de", text: "#b8341a" },
  Completed: { bg: "#e2e8f5", text: "#37497d" },
};

/**
 * Inline style string for a subtle, tinted-background status badge.
 * Use with `variant="neutral"` on `sp-badge` so the badge's default
 * background token can be overridden per status.
 */
export function statusSubtleStyle(status: ProjectStatus): string {
  const { bg, text } = STATUS_SUBTLE_COLORS[status];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const STATUS_RING_COLORS: Record<ProjectStatus, string> = {
  "On track": "var(--dd-chart-completed)",
  Completed: "var(--dd-chart-completed)",
  "At risk": "var(--dd-chart-ongoing)",
  Delayed: "var(--dd-chart-at-risk)",
};

/** Ring/arc stroke color for a project's progress indicator, based on its status. */
export function statusRingColor(status: ProjectStatus): string {
  return STATUS_RING_COLORS[status];
}

const REVIEW_SUBTLE_COLORS: Record<ReviewStatus, { bg: string; text: string }> = {
  "Not needed": { bg: "#e7e9ee", text: "#4a4f5c" },
  "Pending review": { bg: "#fdf0d5", text: "#9a6400" },
  Approved: { bg: "#e0f3e6", text: "#1f7a4c" },
  "Changes requested": { bg: "#fbe1de", text: "#b8341a" },
};

/**
 * Inline style string for a subtle, tinted-background review-status badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function reviewSubtleStyle(status: ReviewStatus): string {
  const { bg, text } = REVIEW_SUBTLE_COLORS[status];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const TICKET_STATUS_SUBTLE_COLORS: Record<TicketStatus, { bg: string; text: string }> = {
  "To do": { bg: "#e7e9ee", text: "#4a4f5c" },
  "In progress": { bg: "#dde7fb", text: "#2d539e" },
  "In review": { bg: "#fdf0d5", text: "#9a6400" },
  Done: { bg: "#e0f3e6", text: "#1f7a4c" },
};

/**
 * Inline style string for a subtle, tinted-background ticket-status badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function ticketStatusSubtleStyle(status: TicketStatus): string {
  const { bg, text } = TICKET_STATUS_SUBTLE_COLORS[status];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const CATEGORY_SUBTLE_COLORS: Record<BacklogCategory, { bg: string; text: string }> = {
  "Design debt": { bg: "#fbe1de", text: "#b8341a" },
  Research: { bg: "#dde7fb", text: "#2d539e" },
  Idea: { bg: "#f5e0f0", text: "#8a2a72" },
  "Future work": { bg: "#e7e9ee", text: "#4a4f5c" },
};

/**
 * Inline style string for a subtle, tinted-background backlog-category badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function categorySubtleStyle(category: BacklogCategory): string {
  const { bg, text } = CATEGORY_SUBTLE_COLORS[category];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

export const TICKET_COLUMNS: TicketStatus[] = [
  "To do",
  "In progress",
  "In review",
  "Done",
];

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const MEETING_COLORS: Record<MeetingColor, { bg: string; border: string; text: string }> = {
  green: { bg: "#e0f3e6", border: "var(--dd-chart-completed)", text: "#1f7a4c" },
  gold: { bg: "#fdf0d5", border: "var(--dd-chart-ongoing)", text: "#9a6400" },
  coral: { bg: "#fbe1de", border: "var(--dd-chart-at-risk)", text: "#b8341a" },
  purple: { bg: "#f5e0f0", border: "#8a3f9e", text: "#8a2a72" },
};

export function meetingColorTokens(color: MeetingColor): { bg: string; border: string; text: string } {
  return MEETING_COLORS[color];
}

/** Formats a 24-hour "HH:mm" time string as a 12-hour clock label, e.g. "9:00 AM". */
export function formatTime12h(time: string): string {
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time;
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}
