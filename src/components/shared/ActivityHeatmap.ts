import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { ActivityLogEntry } from "../../types.js";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

interface DayCell {
  date: string;
  count: number;
  inRange: boolean;
}

/** GitHub-style contribution heatmap: one tinted cell per day, colored by how
 *  many tasks were completed, tickets moved, or reviews logged that day. */
@customElement("activity-heatmap")
export class ActivityHeatmap extends LitElement {
  @property({ attribute: false })
  entries: ActivityLogEntry[] = [];

  /** How many trailing weeks (columns) to render. */
  @property({ type: Number })
  weeks = 26;

  static override styles = css`
    :host {
      display: block;
    }

    .wrap {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .scroller {
      overflow-x: auto;
      padding-bottom: 2px;
    }

    .months {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 13px;
      gap: 3px;
      margin-left: 26px;
      font-size: 10px;
      color: var(--dd-text-muted);
      height: 14px;
    }

    .grid-row {
      display: flex;
      gap: 3px;
    }

    .day-labels {
      display: grid;
      grid-template-rows: repeat(7, 13px);
      gap: 3px;
      font-size: 10px;
      color: var(--dd-text-muted);
      width: 26px;
      flex: none;
      text-align: right;
      padding-right: 4px;
      box-sizing: border-box;
    }

    .day-labels span {
      line-height: 13px;
    }

    .columns {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 13px;
      gap: 3px;
    }

    .col {
      display: grid;
      grid-template-rows: repeat(7, 13px);
      gap: 3px;
    }

    .cell {
      width: 13px;
      height: 13px;
      border-radius: 3px;
      background: var(--dd-heat-0, #e7ede9);
    }

    .cell.out-of-range {
      background: transparent;
    }

    .cell.today {
      outline: 1.5px solid var(--dd-accent);
      outline-offset: 0.5px;
    }

    .cell[data-level="1"] {
      background: var(--dd-heat-1, #bfe3cd);
    }
    .cell[data-level="2"] {
      background: var(--dd-heat-2, #83c69e);
    }
    .cell[data-level="3"] {
      background: var(--dd-heat-3, #45a06b);
    }
    .cell[data-level="4"] {
      background: var(--dd-heat-4, #1f7a4c);
    }

    .footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
      font-size: 11px;
      color: var(--dd-text-muted);
    }

    .legend-swatches {
      display: flex;
      gap: 3px;
    }
  `;

  private countsByDate(): Map<string, number> {
    const counts = new Map<string, number>();
    for (const entry of this.entries) {
      counts.set(entry.date, (counts.get(entry.date) ?? 0) + 1);
    }
    return counts;
  }

  private level(count: number): number {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 5) return 3;
    return 4;
  }

  /** Builds a Sun-first grid of weeks × 7 days ending on today, plus month labels. */
  private buildGrid(): { columns: DayCell[][]; monthLabels: (string | null)[] } {
    const counts = this.countsByDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalDays = this.weeks * 7;
    // Align the last column so it ends on today; pad the first column back to the
    // previous Sunday so every column has a full Sun-Sat week.
    const end = new Date(today);
    const start = new Date(end);
    start.setDate(start.getDate() - (totalDays - 1));
    start.setDate(start.getDate() - start.getDay());

    const columns: DayCell[][] = [];
    const monthLabels: (string | null)[] = [];
    let lastMonth = -1;
    const cursor = new Date(start);

    while (columns.length < this.weeks + 1) {
      const column: DayCell[] = [];
      let columnMonth: number | null = null;
      for (let day = 0; day < 7; day++) {
        const iso = cursor.toISOString().slice(0, 10);
        const inRange = cursor >= start && cursor <= today;
        column.push({ date: iso, count: counts.get(iso) ?? 0, inRange });
        if (day === 0) columnMonth = cursor.getMonth();
        cursor.setDate(cursor.getDate() + 1);
      }
      const label = columnMonth !== null && columnMonth !== lastMonth ? MONTH_LABELS[columnMonth] : null;
      if (label) lastMonth = columnMonth as number;
      monthLabels.push(label);
      columns.push(column);
      if (cursor > end && cursor.getDay() === 0) break;
    }

    return { columns, monthLabels };
  }

  override render() {
    const { columns, monthLabels } = this.buildGrid();
    const todayIso = new Date().toISOString().slice(0, 10);

    return html`
      <div class="wrap">
        <div class="scroller">
          <div class="months" style=${`grid-template-columns: repeat(${columns.length}, 13px);`}>
            ${columns.map((_, i) => html`<span>${monthLabels[i] ?? ""}</span>`)}
          </div>
          <div class="grid-row">
            <div class="day-labels">
              ${DAY_LABELS.map((d, i) => html`<span>${i % 2 === 1 ? d.slice(0, 1) : ""}</span>`)}
            </div>
            <div class="columns" style=${`grid-template-columns: repeat(${columns.length}, 13px);`}>
              ${columns.map(
                (col) => html`
                  <div class="col">
                    ${col.map(
                      (cell) => html`
                        <div
                          class="cell ${cell.inRange ? "" : "out-of-range"} ${cell.date === todayIso ? "today" : ""}"
                          data-level=${cell.inRange ? this.level(cell.count) : 0}
                          title=${cell.inRange
                            ? `${cell.count} ${cell.count === 1 ? "activity" : "activities"} on ${cell.date}`
                            : ""}
                        ></div>
                      `
                    )}
                  </div>
                `
              )}
            </div>
          </div>
        </div>
        <div class="footer">
          <span>Less</span>
          <span class="legend-swatches">
            <span class="cell" data-level="0"></span>
            <span class="cell" data-level="1"></span>
            <span class="cell" data-level="2"></span>
            <span class="cell" data-level="3"></span>
            <span class="cell" data-level="4"></span>
          </span>
          <span>More</span>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "activity-heatmap": ActivityHeatmap;
  }
}
