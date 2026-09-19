import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-chevron-left.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-chevron-right.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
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

function parseISODate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) };
}

function formatDisplayDate(value: string): string {
  const parsed = parseISODate(value);
  if (!parsed) return "";
  const date = new Date(parsed.year, parsed.month, parsed.day);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Spectrum-styled date picker: a read-only field + calendar icon button that opens a popover calendar grid. */
@customElement("date-picker")
export class DatePicker extends LitElement {
  @property({ type: String })
  value = "";

  @property({ type: String })
  label = "Date";

  @property({ type: String, attribute: "field-id" })
  fieldId = "";

  @state()
  private viewYear = new Date().getFullYear();

  @state()
  private viewMonth = new Date().getMonth();

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    :host {
      display: block;
    }

    .field-row {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
    }

    sp-textfield {
      flex: 1;
      width: 100%;
      border: 2px solid var(--dd-border, rgba(15, 43, 30, 0.1));
      border-radius: 8px;
      background: #ffffff;
    }

    .calendar {
      padding: 12px;
      width: 260px;
      box-sizing: border-box;
    }

    .calendar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .calendar-header .month-label {
      font-weight: 700;
      font-size: 14px;
      color: var(--dd-text, #1a1a1a);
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
      color: var(--dd-text-muted, #5c6e63);
      padding: 4px 0;
    }

    .day-button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--dd-text, #1a1a1a);
      font-size: 13px;
      font-family: inherit;
      cursor: pointer;
    }

    .day-button:hover {
      background: var(--spectrum-accent-color-200, #dcefe4);
    }

    .day-button.selected {
      background: var(--dd-accent, #2f6f52);
      color: #fff;
      font-weight: 700;
    }

    .day-button.empty {
      cursor: default;
      visibility: hidden;
    }

    .calendar-footer {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }
  `;

  private open(): void {
    const parsed = parseISODate(this.value);
    if (parsed) {
      this.viewYear = parsed.year;
      this.viewMonth = parsed.month;
    }
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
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
    const isoValue = toISODate(this.viewYear, this.viewMonth, day);
    this.value = isoValue;
    this.dispatchEvent(new CustomEvent("change", { detail: { value: isoValue } }));
    this.close();
  }

  private clear(): void {
    this.value = "";
    this.dispatchEvent(new CustomEvent("change", { detail: { value: "" } }));
    this.close();
  }

  private renderDays() {
    const firstOfMonth = new Date(this.viewYear, this.viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const selected = parseISODate(this.value);
    const cells: unknown[] = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push(html`<span class="day-button empty"></span>`);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected =
        !!selected &&
        selected.year === this.viewYear &&
        selected.month === this.viewMonth &&
        selected.day === day;
      cells.push(html`
        <button
          type="button"
          class="day-button ${isSelected ? "selected" : ""}"
          aria-label=${`${MONTH_LABELS[this.viewMonth]} ${day}, ${this.viewYear}`}
          aria-pressed=${isSelected}
          @click=${() => this.selectDay(day)}
        >
          ${day}
        </button>
      `);
    }
    return cells;
  }

  override render() {
    return html`
      <div class="field-row">
        <sp-textfield
          id=${this.fieldId || undefined}
          readonly
          placeholder="Select a date"
          aria-label=${this.label}
          .value=${formatDisplayDate(this.value)}
        ></sp-textfield>
        <overlay-trigger type="click" placement="bottom-start" @sp-opened=${this.open}>
          <sp-action-button slot="trigger" label="Open ${this.label} calendar" size="m">
            <sp-icon-calendar slot="icon"></sp-icon-calendar>
          </sp-action-button>
          <sp-popover slot="click-content" dialog>
            <div class="calendar">
              <div class="calendar-header">
                <sp-action-button
                  quiet
                  size="s"
                  label="Previous month"
                  @click=${this.goToPreviousMonth}
                >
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
              <div class="calendar-footer">
                <sp-button size="s" variant="secondary" treatment="outline" @click=${this.clear}>
                  Clear
                </sp-button>
              </div>
            </div>
          </sp-popover>
        </overlay-trigger>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "date-picker": DatePicker;
  }
}
