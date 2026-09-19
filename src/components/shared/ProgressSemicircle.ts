import { LitElement, html, css, svg } from "lit";
import { customElement, property } from "lit/decorators.js";

/**
 * A semicircular gauge showing completed / ongoing / at-risk project totals.
 * Pure SVG so it scales responsively without a charting dependency.
 */
@customElement("progress-semicircle")
export class ProgressSemicircle extends LitElement {
  @property({ type: Number }) completed = 0;
  @property({ type: Number }) ongoing = 0;
  @property({ type: Number }) atRisk = 0;

  static override styles = css`
    :host {
      display: block;
    }

    .wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    svg {
      width: 100%;
      max-width: 240px;
      height: auto;
    }

    .total {
      font-size: 28px;
      font-weight: 700;
      fill: var(--dd-text);
    }

    .total-label {
      font-size: 12px;
      fill: var(--dd-text-muted);
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 20px;
      justify-content: center;
      width: 100%;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: var(--dd-text);
    }

    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
  `;

  private arcPath(startAngle: number, endAngle: number, radius: number): string {
    const cx = 100;
    const cy = 100;
    const start = this.polarToCartesian(cx, cy, radius, endAngle);
    const end = this.polarToCartesian(cx, cy, radius, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  }

  private polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
    const angleRad = ((angleDeg - 180) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(angleRad),
      y: cy + radius * Math.sin(angleRad),
    };
  }

  override render() {
    const total = this.completed + this.ongoing + this.atRisk || 1;
    const segments = [
      {
        value: this.completed,
        color: "var(--dd-chart-completed)",
        label: "Completed",
      },
      {
        value: this.ongoing,
        color: "var(--dd-chart-ongoing)",
        label: "Ongoing",
      },
      {
        value: this.atRisk,
        color: "var(--dd-chart-at-risk)",
        label: "Overdue",
      },
    ];

    let angle = 0;
    const radius = 78;
    const arcs = segments.map((segment) => {
      const sweep = (segment.value / total) * 180;
      const path = this.arcPath(angle, angle + sweep, radius);
      angle += sweep;
      return { path, color: segment.color };
    });
    const totalCount = this.completed + this.ongoing + this.atRisk;

    return html`
      <div class="wrap">
        <svg viewBox="0 0 200 120" role="img" aria-label="Overall project progress breakdown">
          ${svg`
            <path d=${this.arcPath(0, 180, radius)} fill="none" stroke="var(--dd-border)" stroke-width="20" />
            ${arcs.map(
              (a) =>
                svg`<path d=${a.path} fill="none" stroke=${a.color} stroke-width="20" stroke-linecap="round" />`
            )}
            <text x="100" y="92" text-anchor="middle" class="total">${totalCount}</text>
            <text x="100" y="110" text-anchor="middle" class="total-label">projects</text>
          `}
        </svg>
        <div class="legend">
          ${segments.map(
            (s) => html`
              <span class="legend-item">
                <span class="dot" style=${`background: ${s.color}`}></span>
                ${s.label} · ${s.value}
              </span>
            `
          )}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "progress-semicircle": ProgressSemicircle;
  }
}
