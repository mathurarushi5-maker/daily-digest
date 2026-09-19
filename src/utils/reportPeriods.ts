/** The four report cadence options a user can generate a review report for. */
export type ReportPeriodType = "monthly" | "quarterly" | "halfYearly" | "yearly";

export const REPORT_PERIOD_TYPE_LABELS: Record<ReportPeriodType, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  halfYearly: "Half-yearly",
  yearly: "Yearly",
};

export interface ReportPeriodOption {
  /** Stable identifier for this specific period instance, e.g. "2026-Q3". */
  value: string;
  /** Human-readable label, e.g. "Q3 2026 (Jul – Sep)". */
  label: string;
  start: Date;
  end: Date;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function getMonthlyPeriods(count: number, now: Date): ReportPeriodOption[] {
  const options: ReportPeriodOption[] = [];
  for (let i = 0; i < count; i++) {
    const year = now.getFullYear();
    const month = now.getMonth() - i;
    const start = new Date(year, month, 1);
    const end = endOfDay(new Date(start.getFullYear(), start.getMonth() + 1, 0));
    const label = start.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    options.push({ value: `${start.getFullYear()}-${start.getMonth()}`, label, start, end });
  }
  return options;
}

function getQuarterlyPeriods(count: number, now: Date): ReportPeriodOption[] {
  const options: ReportPeriodOption[] = [];
  const currentQuarter = Math.floor(now.getMonth() / 3);
  for (let i = 0; i < count; i++) {
    const absoluteQuarter = now.getFullYear() * 4 + currentQuarter - i;
    const year = Math.floor(absoluteQuarter / 4);
    const quarter = ((absoluteQuarter % 4) + 4) % 4;
    const startMonth = quarter * 3;
    const start = new Date(year, startMonth, 1);
    const end = endOfDay(new Date(year, startMonth + 3, 0));
    const label = `Q${quarter + 1} ${year} (${MONTH_SHORT[startMonth]} – ${MONTH_SHORT[startMonth + 2]})`;
    options.push({ value: `${year}-Q${quarter + 1}`, label, start, end });
  }
  return options;
}

function getHalfYearlyPeriods(count: number, now: Date): ReportPeriodOption[] {
  const options: ReportPeriodOption[] = [];
  const currentHalf = now.getMonth() < 6 ? 0 : 1;
  for (let i = 0; i < count; i++) {
    const absoluteHalf = now.getFullYear() * 2 + currentHalf - i;
    const year = Math.floor(absoluteHalf / 2);
    const half = ((absoluteHalf % 2) + 2) % 2;
    const startMonth = half * 6;
    const start = new Date(year, startMonth, 1);
    const end = endOfDay(new Date(year, startMonth + 6, 0));
    const label = `H${half + 1} ${year} (${MONTH_SHORT[startMonth]} – ${MONTH_SHORT[startMonth + 5]})`;
    options.push({ value: `${year}-H${half + 1}`, label, start, end });
  }
  return options;
}

function getYearlyPeriods(count: number, now: Date): ReportPeriodOption[] {
  const options: ReportPeriodOption[] = [];
  for (let i = 0; i < count; i++) {
    const year = now.getFullYear() - i;
    const start = new Date(year, 0, 1);
    const end = endOfDay(new Date(year, 11, 31));
    options.push({ value: `${year}`, label: `${year}`, start, end });
  }
  return options;
}

/** Returns the selectable specific-period instances for a given cadence, most recent first. */
export function getReportPeriodOptions(type: ReportPeriodType, now: Date = new Date()): ReportPeriodOption[] {
  switch (type) {
    case "monthly":
      return getMonthlyPeriods(12, now);
    case "quarterly":
      return getQuarterlyPeriods(8, now);
    case "halfYearly":
      return getHalfYearlyPeriods(4, now);
    case "yearly":
      return getYearlyPeriods(5, now);
  }
}

/** True if the given yyyy-mm-dd (or ISO) date string falls within [start, end]. */
export function isDateWithinPeriod(dateStr: string | null | undefined, start: Date, end: Date): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr.length <= 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(d.getTime())) return false;
  return d >= start && d <= end;
}
