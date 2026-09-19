import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { initials } from "../../utils/format.js";

const PALETTE = ["#2f6f52", "#1f6f6f", "#7a5c2e", "#4a5a8a", "#8a4a6a", "#3f6f2f"];

function colorFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % PALETTE.length;
  }
  return PALETTE[hash];
}

/** A small colored initials avatar used across project, task, and ticket cards. */
@customElement("dd-avatar")
export class DdAvatar extends LitElement {
  @property({ type: String })
  name = "";

  @property({ type: String })
  size = "28px";

  /** Optional user photo (data URL or remote URL). Falls back to initials when unset. */
  @property({ type: String })
  photo = "";

  static override styles = css`
    :host {
      display: inline-flex;
    }

    .avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      color: white;
      font-weight: 600;
      font-size: 11px;
      letter-spacing: 0.02em;
      flex-shrink: 0;
      overflow: hidden;
    }

    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
  `;

  override render() {
    const size = this.size;
    return html`
      <span
        class="avatar"
        style=${`width:${size}; height:${size}; background:${colorFor(this.name || "?")};`}
        title=${this.name}
        aria-label=${this.name}
      >
        ${this.photo
          ? html`<img src=${this.photo} alt="" />`
          : initials(this.name || "?")}
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "dd-avatar": DdAvatar;
  }
}
