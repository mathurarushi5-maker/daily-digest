import type {
  BacklogCategory,
  ContributorRole,
  CustomerChallengeSeverity,
  CustomerType,
  MarketSignalCategory,
  MeetingColor,
  OnboardingStage,
  Priority,
  Project,
  ProjectStatus,
  ResourceType,
  ReviewStatus,
  TicketStatus,
  ToastVariant,
} from "../types.js";

export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/** Formats a full ISO timestamp (or a date-only string) as "Sep 19, 2:45 PM", for activity feeds. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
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

const TOAST_SUBTLE_COLORS: Record<ToastVariant, { bg: string; text: string }> = {
  positive: { bg: "#e0f3e6", text: "#1f7a4c" },
  negative: { bg: "#fbe1de", text: "#b8341a" },
  info: { bg: "#e2e8f5", text: "#37497d" },
  notice: { bg: "#fdf0d5", text: "#9a6400" },
};

/**
 * Inline style string for a subtle, tinted-background toast, matching the
 * app's badge palette instead of Spectrum's bold default toast colors.
 */
export function toastSubtleStyle(variant: ToastVariant): string {
  const { bg, text } = TOAST_SUBTLE_COLORS[variant];
  const backgroundVar =
    variant === "positive"
      ? "--mod-toast-positive-background-color-default"
      : variant === "negative"
        ? "--mod-toast-negative-background-color-default"
        : variant === "info"
          ? "--mod-toast-informative-background-color-default"
          : "--mod-toast-background-color-default";
  return `${backgroundVar}:${bg}; --mod-toast-text-and-icon-color:${text}; --mod-toast-divider-color:${text}33;`;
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

const ROLE_SUBTLE_COLORS: Record<ContributorRole, { bg: string; text: string }> = {
  Design: { bg: "#e0f3e6", text: "#1f7a4c" },
  PM: { bg: "#e2e8f5", text: "#37497d" },
  Engineering: { bg: "#fdf0d5", text: "#9a6400" },
};

/**
 * Inline style string for a subtle, tinted-background role badge.
 * Use with `variant="neutral"` on `sp-badge` so the badge's default
 * background token can be overridden per role.
 */
export function roleSubtleStyle(role: ContributorRole): string {
  const { bg, text } = ROLE_SUBTLE_COLORS[role];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

/** Solid brand color for a role, used for chart bars/legend dots (not badges). */
export const ROLE_SOLID_COLORS: Record<ContributorRole, string> = {
  Design: "#2f6f52",
  PM: "#37497d",
  Engineering: "#9a6400",
};

const STATUS_SUBTLE_COLORS: Record<ProjectStatus, { bg: string; text: string }> = {
  "On track": { bg: "#e0f3e6", text: "#1f7a4c" },
  Overdue: { bg: "#fbe1de", text: "#b8341a" },
  Delayed: { bg: "#fdf0d5", text: "#9a6400" },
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
  Overdue: "var(--dd-chart-at-risk)",
  Delayed: "var(--dd-chart-ongoing)",
};

/** Ring/arc stroke color for a project's progress indicator, based on its status. */
export function statusRingColor(status: ProjectStatus): string {
  return STATUS_RING_COLORS[status];
}

/**
 * Resolves the status that should actually be displayed for a project: once a
 * project's due date has passed, it's automatically shown as "Overdue" unless
 * it's already marked "Completed". The manually chosen status ("On track" /
 * "Delayed" / "Completed") is otherwise used as-is.
 */
export function getEffectiveStatus(project: Pick<Project, "status" | "dueDate">): ProjectStatus {
  if (project.status === "Completed") return "Completed";
  const due = new Date(`${project.dueDate}T23:59:59`);
  if (!Number.isNaN(due.getTime()) && due.getTime() < Date.now()) return "Overdue";
  return project.status;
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

const RESOURCE_TYPE_SUBTLE_COLORS: Record<ResourceType, { bg: string; text: string }> = {
  PRD: { bg: "#dde7fb", text: "#2d539e" },
  Document: { bg: "#e7e9ee", text: "#4a4f5c" },
  Link: { bg: "#e0f3e6", text: "#1f7a4c" },
  File: { bg: "#fdf0d5", text: "#9a6400" },
  Other: { bg: "#f5e0f0", text: "#8a2a72" },
};

/**
 * Inline style string for a subtle, tinted-background resource-type badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function resourceTypeSubtleStyle(type: ResourceType): string {
  const { bg, text } = RESOURCE_TYPE_SUBTLE_COLORS[type];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const MARKET_SIGNAL_CATEGORY_SUBTLE_COLORS: Record<MarketSignalCategory, { bg: string; text: string }> = {
  Competitor: { bg: "#fbe1de", text: "#b8341a" },
  Market: { bg: "#dde7fb", text: "#2d539e" },
  "Product Gap": { bg: "#fdf0d5", text: "#9a6400" },
  Industry: { bg: "#e7e9ee", text: "#4a4f5c" },
};

/**
 * Inline style string for a subtle, tinted-background market-signal-category badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function marketSignalCategorySubtleStyle(category: MarketSignalCategory): string {
  const { bg, text } = MARKET_SIGNAL_CATEGORY_SUBTLE_COLORS[category];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const CUSTOMER_TYPE_SUBTLE_COLORS: Record<CustomerType, { bg: string; text: string }> = {
  Client: { bg: "#dde7fb", text: "#2d539e" },
  Stakeholder: { bg: "#f5e0f0", text: "#8a2a72" },
  "Beta user": { bg: "#e7e9ee", text: "#4a4f5c" },
};

/**
 * Inline style string for a subtle, tinted-background customer-type badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function customerTypeSubtleStyle(type: CustomerType): string {
  const { bg, text } = CUSTOMER_TYPE_SUBTLE_COLORS[type];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const ONBOARDING_STAGE_SUBTLE_COLORS: Record<OnboardingStage, { bg: string; text: string }> = {
  Kickoff: { bg: "#e7e9ee", text: "#4a4f5c" },
  Onboarding: { bg: "#fdf0d5", text: "#9a6400" },
  Live: { bg: "#dde7fb", text: "#2d539e" },
  Adopted: { bg: "#e0f3e6", text: "#1f7a4c" },
};

/**
 * Inline style string for a subtle, tinted-background onboarding-stage badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function onboardingStageSubtleStyle(stage: OnboardingStage): string {
  const { bg, text } = ONBOARDING_STAGE_SUBTLE_COLORS[stage];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const CHALLENGE_SEVERITY_SUBTLE_COLORS: Record<CustomerChallengeSeverity, { bg: string; text: string }> = {
  Low: { bg: "#e0f3e6", text: "#1f7a4c" },
  Medium: { bg: "#fdf0d5", text: "#9a6400" },
  High: { bg: "#fbe1de", text: "#b8341a" },
};

/**
 * Inline style string for a subtle, tinted-background challenge-severity badge.
 * Use with `variant="neutral"` on `sp-badge`.
 */
export function challengeSeveritySubtleStyle(severity: CustomerChallengeSeverity): string {
  const { bg, text } = CHALLENGE_SEVERITY_SUBTLE_COLORS[severity];
  return `--mod-badge-background-color-default:${bg}; --mod-badge-label-icon-color:${text};`;
}

const SUBTLE_PALETTE: { bg: string; text: string }[] = [
  { bg: "#dde7fb", text: "#2d539e" },
  { bg: "#e0f3e6", text: "#1f7a4c" },
  { bg: "#fdf0d5", text: "#9a6400" },
  { bg: "#fbe1de", text: "#b8341a" },
  { bg: "#f5e0f0", text: "#8a2a72" },
  { bg: "#e7e9ee", text: "#4a4f5c" },
];

/**
 * Inline style string for a subtle, tinted-background badge for an arbitrary,
 * user-defined label (e.g. a custom snippet category) — picks a stable color
 * from a fixed palette based on a hash of the label so the same label always
 * gets the same color. Use with `variant="neutral"` on `sp-badge`.
 */
export function labelSubtleStyle(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) | 0;
  }
  const { bg, text } = SUBTLE_PALETTE[Math.abs(hash) % SUBTLE_PALETTE.length];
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
