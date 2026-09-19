import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import type { DeliveryPoint } from "../../types.js";

type Range = "weekly" | "monthly" | "yearly";

/** Bar chart of designs delivered, switchable between weekly/monthly/yearly. */
@customElement("delivery-chart")
export class DeliveryChart extends LitElement {
  @property({ attribute: false })
  data: Record<Range, DeliveryPoint[]> = { weekly: [], monthly: [], yearly: [] };

  @state()
  private range: Range = "weekly";

  static override styles = css`
    :host {
      display: block;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .header h3 {
      margin: 0;
      font-size: 16px;
    }

    sp-action-group {
      flex-wrap: wrap;
    }

    .chart {
      display: flex;
      align-items: flex-end;
      gap: 12px;
      min-height: 150px;
      padding-top: 8px;
    }

    .bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 0;
    }

    .dot-stack {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .dot {
      box-sizing: border-box;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .dot.filled {
      background: var(--dd-text);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
    }

    .dot.filled.highlight {
      background: var(--dd-accent);
    }

    .dot.hollow {
      border: 2px solid var(--dd-text);
      background: transparent;
    }

    .bar-label {
      margin-top: 8px;
      font-size: 12px;
      color: var(--dd-text-muted);
      white-space: nowrap;
    }
  `;

  private setRange(range: Range): void {
    this.range = range;
  }

  private handleRangeChange(event: Event): void {
    const group = event.target as HTMLElement & { selected: string[] };
    const value = group.selected?.[0] as Range | undefined;
    if (value) this.setRange(value);
  }

  override render() {
    const points = this.data[this.range] ?? [];
    const lastIndex = points.length - 1;
    const totals = points.map((p) => p.design + p.pm + p.engineering);
    const max = Math.max(1, ...totals);
    const maxCircles = 5;
    const unit = this.range === "weekly" ? 2 : Math.max(1, Math.ceil(max / maxCircles));

    return html`
      <div class="header">
        <h3>Work delivered</h3>
        <sp-action-group label="Delivery range" compact selects="single" size="s" @change=${this.handleRangeChange}>
          ${(["weekly", "monthly", "yearly"] as Range[]).map(
            (r) => html`
              <sp-action-button size="s" value=${r} ?selected=${this.range === r}>
                ${r.charAt(0).toUpperCase() + r.slice(1)}
              </sp-action-button>
            `
          )}
        </sp-action-group>
      </div>
      <div class="chart">
        ${points.map((p, i) => {
          const total = totals[i];
          const totalCircles = Math.max(1, Math.round(total / unit));
          const hollowCount = totalCircles - 1;
          const highlight = i === lastIndex;
          return html`
            <div class="bar-col">
              <div class="dot-stack">
                <div class="dot filled ${highlight ? "highlight" : ""}">${total}</div>
                ${Array.from({ length: hollowCount }).map(() => html`<div class="dot hollow"></div>`)}
              </div>
              <span class="bar-label">${p.label}</span>
            </div>
          `;
        })}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "delivery-chart": DeliveryChart;
  }
}

