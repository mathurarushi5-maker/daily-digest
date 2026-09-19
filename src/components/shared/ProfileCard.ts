import { LitElement, html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-user.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-images.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-link.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-link-out.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-edit.js";

export interface ProfileSocialLinks {
  linkedin: string;
  dribbble: string;
  portfolio: string;
}

/**
 * Sidebar profile pill that expands into a glassmorphic card with designation
 * and social links. The card is positioned in-flow (not a portalled overlay)
 * so it stays clipped to the sidebar's width and reads as a seamless
 * extension of the pill rather than a separate floating panel.
 */
@customElement("profile-card")
export class ProfileCard extends LitElement {
  @property({ type: String })
  name = "";

  @property({ type: String })
  designation = "";

  @property({ type: String })
  avatarInitials = "";

  @property({ type: String })
  avatarPhoto = "";

  @property({ attribute: false })
  links: ProfileSocialLinks = { linkedin: "", dribbble: "", portfolio: "" };

  @state()
  private isOpen = false;

  private readonly handleOutsideClick = (event: MouseEvent): void => {
    if (!this.isOpen) return;
    const path = event.composedPath();
    if (!path.includes(this)) this.isOpen = false;
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && this.isOpen) {
      this.isOpen = false;
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("click", this.handleOutsideClick);
    document.addEventListener("keydown", this.handleKeydown);
  }

  override disconnectedCallback(): void {
    document.removeEventListener("click", this.handleOutsideClick);
    document.removeEventListener("keydown", this.handleKeydown);
    super.disconnectedCallback();
  }

  static override styles = css`
    :host {
      display: block;
      width: 100%;
      position: relative;
    }

    .profile-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      box-sizing: border-box;
      background: var(--dd-sidebar-pill-bg, rgba(255, 255, 255, 0.08));
      border: 1px solid var(--dd-sidebar-border, rgba(255, 255, 255, 0.14));
      border-radius: 999px;
      padding: 6px 14px 6px 6px;
      color: inherit;
      font-family: inherit;
      cursor: pointer;
      text-align: start;
      position: relative;
      z-index: 2;
      transition:
        border-radius 0.18s ease,
        background 0.18s ease;
    }

    .profile-pill.open {
      border-radius: 4px 4px 16px 16px;
      background: linear-gradient(
        160deg,
        rgba(255, 255, 255, 0.16),
        rgba(163, 230, 194, 0.14)
      );
      border-color: rgba(255, 255, 255, 0.22);
    }

    .profile-pill:hover {
      background: var(--dd-sidebar-pill-bg-hover, rgba(255, 255, 255, 0.14));
    }

    .profile-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--dd-accent-light, #7fc9a4);
      color: var(--dd-sidebar-bg, #0f2a1c);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
      overflow: hidden;
    }

    .profile-avatar img,
    .card-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .profile-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }

    .profile-name {
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .profile-designation {
      font-size: 11px;
      opacity: 0.7;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card {
      position: absolute;
      inset-inline: 0;
      bottom: 100%;
      z-index: 1;
      box-sizing: border-box;
      width: 100%;
      padding: 20px 16px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      text-align: center;
      border-radius: 20px 20px 4px 4px;
      background: linear-gradient(
        160deg,
        rgba(255, 255, 255, 0.16) 0%,
        rgba(163, 230, 194, 0.1) 55%,
        rgba(47, 111, 82, 0.16) 100%
      );
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-bottom: none;
      box-shadow:
        0 -12px 28px rgba(0, 0, 0, 0.28),
        inset 0 1px 0 rgba(255, 255, 255, 0.25);
      color: #fff;
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
      transition:
        opacity 0.16s ease,
        transform 0.16s ease;
    }

    .card.open {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .card-avatar {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--dd-accent-light, #a3e6c2);
      color: var(--dd-sidebar-bg, #0f2a1c);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 17px;
      font-weight: 700;
      margin-bottom: 8px;
      flex-shrink: 0;
      overflow: hidden;
    }

    .card-name {
      font-size: 14.5px;
      font-weight: 700;
      color: #fff;
    }

    .card-designation {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.72);
      margin-bottom: 12px;
    }

    .card-links {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;
    }

    .social-link {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      border-radius: 10px;
      color: #fff;
      text-decoration: none;
      font-size: 12.5px;
      font-weight: 600;
    }

    .social-link:hover,
    .social-link:focus-visible {
      background: rgba(255, 255, 255, 0.14);
      outline: none;
    }

    .social-link sp-icon-link-out {
      margin-inline-start: auto;
      width: 12px;
      height: 12px;
      opacity: 0.65;
    }

    .edit-profile-button {
      position: absolute;
      top: 12px;
      inset-inline-end: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      padding: 0;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      cursor: pointer;
    }

    .edit-profile-button sp-icon-edit {
      width: 14px;
      height: 14px;
    }

    .edit-profile-button:hover,
    .edit-profile-button:focus-visible {
      background: rgba(255, 255, 255, 0.22);
      outline: none;
    }
  `;

  private toggle(): void {
    this.isOpen = !this.isOpen;
  }

  private openEditProfile(event: Event): void {
    event.stopPropagation();
    this.isOpen = false;
    this.dispatchEvent(new CustomEvent("edit-profile", { bubbles: true, composed: true }));
  }

  override render() {
    return html`
      <button
        type="button"
        class="profile-pill ${this.isOpen ? "open" : ""}"
        aria-expanded=${this.isOpen}
        aria-label="View profile for ${this.name}"
        @click=${this.toggle}
      >
        <span class="profile-avatar">${this.avatarPhoto ? html`<img src=${this.avatarPhoto} alt="" />` : this.avatarInitials}</span>
        <span class="profile-text">
          <span class="profile-name">${this.name}</span>
          <span class="profile-designation">${this.designation}</span>
        </span>
      </button>
      <div class="card ${this.isOpen ? "open" : ""}" role="dialog" aria-hidden=${!this.isOpen}>
        <span class="card-avatar">${this.avatarPhoto ? html`<img src=${this.avatarPhoto} alt="" />` : this.avatarInitials}</span>
        <span class="card-name">${this.name}</span>
        <span class="card-designation">${this.designation}</span>
        <div class="card-links">
          <a
            class="social-link"
            href=${this.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            tabindex=${this.isOpen ? "0" : "-1"}
          >
            <sp-icon-user></sp-icon-user>
            LinkedIn
            <sp-icon-link-out></sp-icon-link-out>
          </a>
          <a
            class="social-link"
            href=${this.links.dribbble}
            target="_blank"
            rel="noopener noreferrer"
            tabindex=${this.isOpen ? "0" : "-1"}
          >
            <sp-icon-images></sp-icon-images>
            Dribbble
            <sp-icon-link-out></sp-icon-link-out>
          </a>
          <a
            class="social-link"
            href=${this.links.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            tabindex=${this.isOpen ? "0" : "-1"}
          >
            <sp-icon-link></sp-icon-link>
            Portfolio
            <sp-icon-link-out></sp-icon-link-out>
          </a>
        </div>
        <button
          type="button"
          class="edit-profile-button"
          aria-label="Edit profile"
          tabindex=${this.isOpen ? "0" : "-1"}
          @click=${this.openEditProfile}
        >
          <sp-icon-edit></sp-icon-edit>
        </button>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "profile-card": ProfileCard;
  }
}
