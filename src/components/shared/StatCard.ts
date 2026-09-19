import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

/** A single overview metric card used on the dashboard. */
@customElement("stat-card")
export class StatCard extends LitElement {
  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String }) hint = "";
  @property({ type: String }) accent = "var(--dd-accent)";
  /** Optional route hash (e.g. "#projects") that makes the whole card a link. */
  @property({ type: String }) href = "";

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
      color: inherit;
      text-decoration: none;
    }

    a.card {
      cursor: pointer;
      transition: box-shadow 0.15s ease, transform 0.15s ease;
    }

    a.card:hover {
      box-shadow: 0 6px 16px rgba(20, 40, 30, 0.1);
      transform: translateY(-1px);
    }

    a.card:focus-visible {
      outline: 2px solid var(--dd-accent);
      outline-offset: 2px;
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
    const content = html`
      <span class="icon-badge">
        <slot name="icon"></slot>
      </span>
      <p class="value">${this.value}</p>
      <p class="label">${this.label}</p>
      ${this.hint ? html`<p class="hint">${this.hint}</p>` : ""}
    `;

    return this.href
      ? html`<a class="card" href=${this.href} style=${`--dd-icon-bg:${this.accent}`}>${content}</a>`
      : html`<div class="card" style=${`--dd-icon-bg:${this.accent}`}>${content}</div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "stat-card": StatCard;
  }
}
