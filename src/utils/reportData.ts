import { store } from "../store/store.js";
import { isDateWithinPeriod, type ReportPeriodOption, type ReportPeriodType } from "./reportPeriods.js";
import type { DeliveryPoint, Project, ProjectStatus, Task, Ticket } from "../types.js";

export const STATUS_COLORS: Record<ProjectStatus, string> = {
  "On track": "#2f6f52",
  Completed: "#2f6f52",
  Delayed: "#d9a441",
  Overdue: "#c1503f",
};

/** Projects with a due date, a task, or a ticket falling inside the report period. */
export function projectsActiveInPeriod(period: ReportPeriodOption): Project[] {
  const { projects, tasks, tickets } = store.data;
  const activeIds = new Set<string>();

  for (const p of projects) {
    if (isDateWithinPeriod(p.dueDate, period.start, period.end)) activeIds.add(p.id);
  }
  for (const t of tasks as Task[]) {
    if (t.projectId && isDateWithinPeriod(t.createdAt, period.start, period.end)) {
      activeIds.add(t.projectId);
    }
  }
  for (const t of tickets as Ticket[]) {
    if (isDateWithinPeriod(t.dueDate, period.start, period.end)) activeIds.add(t.projectId);
  }

  return projects.filter((p) => activeIds.has(p.id));
}

export interface ReportKpis {
  activeProjects: Project[];
  tasksInPeriod: Task[];
  tasksCompletedInPeriod: Task[];
  ticketsDueInPeriod: Ticket[];
  openAsks: number;
  hoursLogged: number;
  reviewsDone: number;
  breakdown: { completed: number; ongoing: number; atRisk: number };
  deliveryBucket: DeliveryPoint[];
  deliveryLabel: string;
  chips: { label: string; value: string }[];
}

/**
 * Gathers the "at a glance" KPI figures for a given report period — shared by
 * both the PDF and PPTX exporters so the two formats never drift apart.
 */
export function computeReportKpis(period: ReportPeriodOption, periodType: ReportPeriodType): ReportKpis {
  const data = store.data;
  const activeProjects = projectsActiveInPeriod(period);
  const tasksInPeriod = data.tasks.filter((t) => isDateWithinPeriod(t.createdAt, period.start, period.end));
  const tasksCompletedInPeriod = tasksInPeriod.filter((t) => t.completed);
  const ticketsDueInPeriod = data.tickets.filter((t) => isDateWithinPeriod(t.dueDate, period.start, period.end));
  const openAsks = data.customers.reduce(
    (sum, c) => sum + c.asks.filter((a) => a.status === "Open").length,
    0
  );
  const breakdown = store.progressBreakdown;

  // The delivery buckets are rolling recent-trend snapshots (not dated per
  // project/task), so pick the granularity that best matches the report
  // cadence rather than reusing the same bucket for every cadence.
  const deliveryBucket =
    periodType === "monthly"
      ? store.deliveries.weekly
      : periodType === "yearly"
        ? store.deliveries.yearly
        : store.deliveries.monthly;
  const deliveryLabel =
    periodType === "monthly" ? "Weekly delivery trend" : periodType === "yearly" ? "Yearly delivery trend" : "Monthly delivery trend";

  return {
    activeProjects,
    tasksInPeriod,
    tasksCompletedInPeriod,
    ticketsDueInPeriod,
    openAsks,
    hoursLogged: store.hoursLoggedTotal,
    reviewsDone: store.reviewsCompletedTotal,
    breakdown,
    deliveryBucket,
    deliveryLabel,
    chips: [
      { label: "Active projects", value: String(activeProjects.length) },
      { label: "Tasks done", value: `${tasksCompletedInPeriod.length}/${tasksInPeriod.length}` },
      { label: "Hours logged", value: `${store.hoursLoggedTotal}h` },
      { label: "Reviews done", value: String(store.reviewsCompletedTotal) },
      { label: "Tickets due", value: String(ticketsDueInPeriod.length) },
      { label: "Open customer asks", value: String(openAsks) },
    ],
  };
}
