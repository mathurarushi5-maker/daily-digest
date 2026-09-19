import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

/** A single overview metric card used on the dashboard. */
@customElement("stat-card")
export class StatCard extends LitElement {
  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String }) hint = "";
  @property({ type: String }) accent = "var(--dd-accent)";

  static override styles = css`
    :host {
      display: block;
    }

    .card {
      background: var(--dd-card);
      backdrop-filter: blur(6px);
      border: 1px solid var(--dd-border);
      border-radius: 20px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      height: 100%;
      box-sizing: border-box;
    }

    .icon-badge {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: color-mix(in srgb, var(--dd-icon-bg, var(--dd-accent)) 16%, white);
      color: var(--dd-icon-bg, var(--dd-accent));
    }

    .value {
      font-size: 28px;
      font-weight: 700;
      color: var(--dd-text);
      margin: 0;
      line-height: 1.1;
    }

    .label {
      font-size: 13px;
      color: var(--dd-text-muted);
      margin: 0;
    }

    .hint {
      font-size: 12px;
      color: var(--dd-accent);
      margin: 0;
    }
  `;

  override render() {
    return html`
      <div class="card" style=${`--dd-icon-bg:${this.accent}`}>
        <span class="icon-badge">
          <slot name="icon"></slot>
        </span>
        <p class="value">${this.value}</p>
        <p class="label">${this.label}</p>
        ${this.hint ? html`<p class="hint">${this.hint}</p>` : ""}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "stat-card": StatCard;
  }
}
