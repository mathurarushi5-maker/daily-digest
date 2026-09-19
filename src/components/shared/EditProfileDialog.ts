import { html, css } from "lit";
import { customElement, property, state, query } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-image-add.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import { fileToSquareDataUrl } from "../../utils/imageUtils.js";

/**
 * Centered modal for editing the current user's profile after onboarding.
 * Controlled from outside via the `open` boolean property (same pattern as
 * MeetingsPanel), so it can be triggered from the sidebar profile card.
 */
@customElement("edit-profile-dialog")
export class EditProfileDialog extends StoreConnectedElement {
  @property({ type: Boolean, reflect: true })
  open = false;

  @state()
  private name = "";

  @state()
  private designation = "";

  @state()
  private avatarInitials = "";

  @state()
  private avatarPhoto = "";

  @state()
  private photoError = "";

  @query("#ep-photo-input")
  private photoInput?: HTMLInputElement;

  @state()
  private linkedin = "";

  @state()
  private dribbble = "";

  @state()
  private portfolio = "";

  static override styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 400;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      box-sizing: border-box;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.15s ease;
    }

    :host([open]) {
      pointer-events: auto;
      opacity: 1;
    }

    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 42, 28, 0.4);
    }

    .card {
      position: relative;
      width: 100%;
      max-width: 420px;
      max-height: 85vh;
      overflow-y: auto;
      background: var(--dd-card, #fff);
      border-radius: 20px;
      padding: 28px 24px 20px;
      box-sizing: border-box;
      box-shadow: 0 30px 60px rgba(0, 0, 0, 0.3);
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    h2 {
      margin: 0;
      font-size: 18px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }

    sp-textfield {
      width: 100%;
      box-sizing: border-box;
    }

    .photo-row {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 18px;
    }

    .photo-preview {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--dd-accent-light, #a3e6c2);
      color: var(--dd-sidebar-bg, #0f2a1c);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: 700;
      flex-shrink: 0;
      overflow: hidden;
    }

    .photo-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .photo-buttons {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .photo-error {
      color: #c1503f;
      font-size: 12px;
      margin: -10px 0 14px;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 8px;
    }
  `;

  override updated(changed: Map<string, unknown>): void {
    if (changed.has("open") && this.open) {
      const p = store.data.profile;
      this.name = p.name;
      this.designation = p.designation;
      this.avatarInitials = p.avatarInitials;
      this.avatarPhoto = p.avatarPhoto ?? "";
      this.photoError = "";
      this.linkedin = p.links.linkedin;
      this.dribbble = p.links.dribbble;
      this.portfolio = p.links.portfolio;
    }
  }

  private close(): void {
    this.dispatchEvent(new CustomEvent("close-panel", { bubbles: true, composed: true }));
  }

  private handleBackdropClick(): void {
    this.close();
  }

  private pickPhoto(): void {
    this.photoInput?.click();
  }

  private async handlePhotoChange(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      this.avatarPhoto = await fileToSquareDataUrl(file);
      this.photoError = "";
    } catch {
      this.photoError = "Couldn't load that image. Try a different file.";
    } finally {
      input.value = "";
    }
  }

  private removePhoto(): void {
    this.avatarPhoto = "";
    this.photoError = "";
  }

  private save(): void {
    if (!this.name.trim()) return;
    store.updateProfile({
      name: this.name.trim(),
      designation: this.designation.trim(),
      avatarInitials: (this.avatarInitials || this.name.trim().slice(0, 2)).toUpperCase().slice(0, 2),
      avatarPhoto: this.avatarPhoto || undefined,
      links: {
        linkedin: this.linkedin.trim(),
        dribbble: this.dribbble.trim(),
        portfolio: this.portfolio.trim(),
      },
    });
    this.close();
  }

  override render() {
    return html`
      <div class="backdrop" @click=${this.handleBackdropClick}></div>
      <div class="card" role="dialog" aria-modal="true" aria-label="Edit profile">
        <div class="card-header">
          <h2>Edit profile</h2>
          <sp-action-button quiet size="s" label="Close" @click=${this.close}>
            <sp-icon-close slot="icon"></sp-icon-close>
          </sp-action-button>
        </div>

        <div class="photo-row">
          <span class="photo-preview">
            ${this.avatarPhoto
              ? html`<img src=${this.avatarPhoto} alt="" />`
              : this.avatarInitials || "?"}
          </span>
          <div class="photo-buttons">
            <sp-button variant="secondary" treatment="outline" size="s" @click=${this.pickPhoto}>
              <sp-icon-image-add slot="icon"></sp-icon-image-add>
              ${this.avatarPhoto ? "Change photo" : "Upload photo"}
            </sp-button>
            ${this.avatarPhoto
              ? html`
                  <sp-button variant="secondary" quiet size="s" @click=${this.removePhoto}>
                    <sp-icon-delete slot="icon"></sp-icon-delete>
                    Remove photo
                  </sp-button>
                `
              : null}
            <input
              id="ep-photo-input"
              type="file"
              accept="image/*"
              hidden
              @change=${this.handlePhotoChange}
            />
          </div>
        </div>
        ${this.photoError ? html`<p class="photo-error">${this.photoError}</p>` : null}

        <div class="field">
          <sp-field-label for="ep-avatar">Initials</sp-field-label>
          <sp-textfield
            id="ep-avatar"
            .value=${this.avatarInitials}
            maxlength="2"
            @input=${(e: Event) => (this.avatarInitials = (e.target as HTMLInputElement).value.toUpperCase().slice(0, 2))}
          ></sp-textfield>
        </div>

        <div class="field">
          <sp-field-label for="ep-name" required>Name</sp-field-label>
          <sp-textfield
            id="ep-name"
            .value=${this.name}
            @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
          ></sp-textfield>
        </div>

        <div class="field">
          <sp-field-label for="ep-designation">Designation</sp-field-label>
          <sp-textfield
            id="ep-designation"
            .value=${this.designation}
            @input=${(e: Event) => (this.designation = (e.target as HTMLInputElement).value)}
          ></sp-textfield>
        </div>

        <div class="field">
          <sp-field-label for="ep-linkedin">LinkedIn</sp-field-label>
          <sp-textfield
            id="ep-linkedin"
            type="url"
            .value=${this.linkedin}
            @input=${(e: Event) => (this.linkedin = (e.target as HTMLInputElement).value)}
          ></sp-textfield>
        </div>

        <div class="field">
          <sp-field-label for="ep-dribbble">Dribbble</sp-field-label>
          <sp-textfield
            id="ep-dribbble"
            type="url"
            .value=${this.dribbble}
            @input=${(e: Event) => (this.dribbble = (e.target as HTMLInputElement).value)}
          ></sp-textfield>
        </div>

        <div class="field">
          <sp-field-label for="ep-portfolio">Portfolio</sp-field-label>
          <sp-textfield
            id="ep-portfolio"
            type="url"
            .value=${this.portfolio}
            @input=${(e: Event) => (this.portfolio = (e.target as HTMLInputElement).value)}
          ></sp-textfield>
        </div>

        <div class="actions">
          <sp-button variant="secondary" quiet @click=${this.close}>Cancel</sp-button>
          <sp-button variant="accent" ?disabled=${!this.name.trim()} @click=${this.save}>Save</sp-button>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "edit-profile-dialog": EditProfileDialog;
  }
}
