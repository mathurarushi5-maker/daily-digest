import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-chevron-left.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-chevron-right.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import { formatTime12h, meetingColorTokens } from "../../utils/format.js";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toISODate(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function todayISO(): string {
  const now = new Date();
  return toISODate(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Slide-in panel showing a mini month calendar and the agenda of meetings for the selected day. */
@customElement("meetings-panel")
export class MeetingsPanel extends StoreConnectedElement {
  @property({ type: Boolean, reflect: true })
  open = false;

  @state()
  private selectedDate = todayISO();

  @state()
  private viewYear = new Date().getFullYear();

  @state()
  private viewMonth = new Date().getMonth();

  static override styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 200;
      pointer-events: none;
    }

    :host([open]) {
      pointer-events: auto;
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(11, 33, 24, 0.35);
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    :host([open]) .backdrop {
      opacity: 1;
    }

    .panel {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      width: min(380px, 100vw);
      background: var(--dd-card-solid);
      box-shadow: -12px 0 32px rgba(15, 43, 30, 0.18);
      transform: translateX(100%);
      transition: transform 0.25s ease;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }

    :host([open]) .panel {
      transform: translateX(0);
    }

    .panel-header {
      padding: 20px 24px;
      border-bottom: 1px solid var(--dd-border);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      position: sticky;
      top: 0;
      background: var(--dd-card-solid);
      z-index: 1;
    }

    .panel-header h2 {
      margin: 0 0 2px;
      font-size: 18px;
    }

    .panel-header p {
      margin: 0;
      color: var(--dd-text-muted);
      font-size: 13px;
    }

    .panel-body {
      padding: 20px 24px 32px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .month-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .month-nav .month-label {
      font-weight: 700;
      font-size: 15px;
    }

    .weekdays,
    .days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
    }

    .weekdays span {
      font-size: 11px;
      text-align: center;
      color: var(--dd-text-muted);
      padding: 4px 0;
    }

    .day-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      width: 100%;
      aspect-ratio: 1;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--dd-text);
      font-size: 13px;
      font-family: inherit;
      cursor: pointer;
    }

    .day-cell:hover {
      background: var(--spectrum-accent-color-200, #dcefe4);
    }

    .day-cell.today {
      font-weight: 700;
      border: 1px solid var(--dd-accent);
    }

    .day-cell.selected {
      background: var(--dd-accent, #2f6f52);
      color: #fff;
    }

    .day-cell.empty {
      visibility: hidden;
      cursor: default;
    }

    .day-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--dd-accent);
    }

    .day-cell.selected .day-dot {
      background: #fff;
    }

    .agenda-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .agenda-header h3 {
      margin: 0;
      font-size: 15px;
    }

    .agenda-header span {
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .agenda-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .meeting-card {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 10px;
    }

    .meeting-time {
      font-size: 12px;
      color: var(--dd-text-muted);
      white-space: nowrap;
    }

    .meeting-body {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .meeting-title {
      font-size: 13.5px;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .meeting-project {
      font-size: 11.5px;
      color: var(--dd-text-muted);
    }

    .empty-state {
      text-align: center;
      color: var(--dd-text-muted);
      font-size: 13px;
      padding: 24px 0;
    }
  `;

  private close(): void {
    this.dispatchEvent(new CustomEvent("close-panel"));
  }

  private goToPreviousMonth(): void {
    if (this.viewMonth === 0) {
      this.viewMonth = 11;
      this.viewYear -= 1;
    } else {
      this.viewMonth -= 1;
    }
  }

  private goToNextMonth(): void {
    if (this.viewMonth === 11) {
      this.viewMonth = 0;
      this.viewYear += 1;
    } else {
      this.viewMonth += 1;
    }
  }

  private selectDay(day: number): void {
    this.selectedDate = toISODate(this.viewYear, this.viewMonth, day);
  }

  private meetingDatesInView(): Set<string> {
    return new Set(store.data.meetings.map((m) => m.date));
  }

  private renderDays() {
    const firstOfMonth = new Date(this.viewYear, this.viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const meetingDates = this.meetingDatesInView();
    const today = todayISO();
    const cells: unknown[] = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push(html`<span class="day-cell empty"></span>`);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toISODate(this.viewYear, this.viewMonth, day);
      const isSelected = iso === this.selectedDate;
      const isToday = iso === today;
      const hasMeetings = meetingDates.has(iso);
      cells.push(html`
        <button
          type="button"
          class="day-cell ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}"
          aria-label=${`${MONTH_LABELS[this.viewMonth]} ${day}, ${this.viewYear}`}
          aria-pressed=${isSelected}
          @click=${() => this.selectDay(day)}
        >
          <span>${day}</span>
          ${hasMeetings ? html`<span class="day-dot"></span>` : html`<span class="day-dot" style="visibility:hidden;"></span>`}
        </button>
      `);
    }
    return cells;
  }

  private renderAgendaHeading(): string {
    const parsed = new Date(`${this.selectedDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return this.selectedDate;
    const weekday = WEEKDAY_LONG[parsed.getDay()];
    const label = parsed.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return `${weekday}, ${label}`;
  }

  override render() {
    const meetingsForDay = store.data.meetings
      .filter((m) => m.date === this.selectedDate)
      .slice()
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    const isToday = this.selectedDate === todayISO();

    return html`
      <div class="backdrop" @click=${this.close}></div>
      <div class="panel" role="dialog" aria-label="Meetings calendar">
        <div class="panel-header">
          <div>
            <h2>My meetings</h2>
            <p>Everything lined up for the day.</p>
          </div>
          <sp-action-button quiet size="m" label="Close meetings panel" @click=${this.close}>
            <sp-icon-close slot="icon"></sp-icon-close>
          </sp-action-button>
        </div>
        <div class="panel-body">
          <div>
            <div class="month-nav">
              <sp-action-button quiet size="s" label="Previous month" @click=${this.goToPreviousMonth}>
                <sp-icon-chevron-left slot="icon"></sp-icon-chevron-left>
              </sp-action-button>
              <span class="month-label">${MONTH_LABELS[this.viewMonth]} ${this.viewYear}</span>
              <sp-action-button quiet size="s" label="Next month" @click=${this.goToNextMonth}>
                <sp-icon-chevron-right slot="icon"></sp-icon-chevron-right>
              </sp-action-button>
            </div>
            <div class="weekdays">
              ${WEEKDAY_LABELS.map((w) => html`<span aria-hidden="true">${w}</span>`)}
            </div>
            <div class="days">${this.renderDays()}</div>
          </div>

          <div>
            <div class="agenda-header">
              <div>
                <h3>${isToday ? "Today" : this.renderAgendaHeading()}</h3>
                ${isToday ? html`<p class="meeting-project">${this.renderAgendaHeading()}</p>` : ""}
              </div>
              <span>${meetingsForDay.length} meeting${meetingsForDay.length === 1 ? "" : "s"}</span>
            </div>
            <div class="agenda-list" style="margin-top:12px;">
              ${meetingsForDay.length === 0
                ? html`<p class="empty-state">No meetings scheduled.</p>`
                : meetingsForDay.map((meeting) => {
                    const tokens = meetingColorTokens(meeting.color);
                    const project = meeting.projectId
                      ? store.data.projects.find((p) => p.id === meeting.projectId)
                      : null;
                    return html`
                      <div class="meeting-card" style="background:${tokens.bg};">
                        <span class="meeting-time"
                          >${formatTime12h(meeting.startTime)}<br />${formatTime12h(meeting.endTime)}</span
                        >
                        <div class="meeting-body">
                          <span class="meeting-title" style="color:${tokens.text};"
                            >${meeting.title}</span
                          >
                          ${project ? html`<span class="meeting-project">${project.name}</span>` : ""}
                        </div>
                      </div>
                    `;
                  })}
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "meetings-panel": MeetingsPanel;
  }
}
