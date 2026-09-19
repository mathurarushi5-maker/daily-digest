import { LitElement, html, css, svg } from "lit";
import { customElement, property } from "lit/decorators.js";

/**
 * A compact circular progress ring with the percentage centered inside.
 * Pure SVG, colored via the `color` property to reflect project health.
 */
@customElement("progress-ring")
export class ProgressRing extends LitElement {
  @property({ type: Number }) progress = 0;
  @property({ type: String }) color = "var(--dd-accent)";
  @property({ type: Number }) size = 56;

  static override styles = css`
    :host {
      display: inline-flex;
    }

    svg {
      display: block;
    }

    .track {
      fill: none;
      stroke: var(--dd-border);
    }

    .fill {
      fill: none;
      stroke-linecap: round;
      transition: stroke-dashoffset 0.4s ease;
    }

    .label {
      font-size: 13px;
      font-weight: 700;
      fill: var(--dd-text);
      text-anchor: middle;
      dominant-baseline: central;
    }
  `;

  override render() {
    const size = this.size;
    const stroke = Math.round(size * 0.11);
    const radius = size / 2 - stroke / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.min(100, Math.max(0, this.progress));
    const offset = circumference * (1 - clamped / 100);
    const center = size / 2;

    return html`
      <svg width=${size} height=${size} viewBox="0 0 ${size} ${size}" role="img" aria-label=${`${clamped}% complete`}>
        ${svg`
          <circle class="track" cx=${center} cy=${center} r=${radius} stroke-width=${stroke}></circle>
          <circle
            class="fill"
            cx=${center}
            cy=${center}
            r=${radius}
            stroke-width=${stroke}
            stroke=${this.color}
            stroke-dasharray=${circumference}
            stroke-dashoffset=${offset}
            transform="rotate(-90 ${center} ${center})"
          ></circle>
          <text class="label" x=${center} y=${center}>${clamped}%</text>
        `}
      </svg>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "progress-ring": ProgressRing;
  }
}
