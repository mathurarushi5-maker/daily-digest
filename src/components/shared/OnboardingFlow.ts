import { LitElement, html, css } from "lit";
import { customElement, state, query } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import { store, TRACKER_LABELS } from "../../store/store.js";
import { initials } from "../../utils/format.js";
import { fileToSquareDataUrl } from "../../utils/imageUtils.js";
import type { TrackerId } from "../../types.js";
import { brandIcon } from "./BrandIcons.js";

const ALL_TRACKERS: TrackerId[] = [
  "figma",
  "jira",
  "slack",
  "notion",
  "github",
  "trello",
  "miro",
  "googleDrive",
];

type Step = 1 | 2 | 3;

/**
 * Full-screen first-run setup flow: welcome, then profile details, then
 * trackers to connect. Shown once, before the main app shell, when
 * `store.data.onboardingComplete` is false.
 */
@customElement("onboarding-flow")
export class OnboardingFlow extends LitElement {
  @state()
  private step: Step = 1;

  @state()
  private name = "";

  @state()
  private designation = "";

  @state()
  private avatarInitials = "";

  @state()
  private avatarTouched = false;

  @state()
  private avatarPhoto = "";

  @query("#ob-photo-input")
  private photoInput?: HTMLInputElement;

  @state()
  private linkedin = "";

  @state()
  private dribbble = "";

  @state()
  private portfolio = "";

  @state()
  private selectedTrackers: TrackerId[] = ["figma", "jira", "slack"];

  static override styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      box-sizing: border-box;
      background: radial-gradient(circle at 20% 15%, #143724 0%, #0f2a1c 55%, #0b2116 100%);
    }

    .card {
      width: 100%;
      max-width: 480px;
      background: var(--dd-card, #fff);
      border-radius: 24px;
      padding: 40px 36px 32px;
      box-sizing: border-box;
      box-shadow: 0 30px 60px rgba(0, 0, 0, 0.35);
    }

    .steps {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 24px;
    }

    .step-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--dd-border, #d8e6dd);
      transition: background 0.15s ease, transform 0.15s ease;
    }

    .step-dot.active {
      background: var(--dd-accent, #2f6f52);
      transform: scale(1.25);
    }

    .step-dot.complete {
      background: var(--dd-accent-light, #7fc9a4);
    }

    .brand-mark {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: var(--dd-accent, #2f6f52);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 16px;
      margin: 0 auto 20px;
    }

    h1 {
      margin: 0 0 8px;
      font-size: 22px;
      text-align: center;
    }

    .subtitle {
      margin: 0 0 28px;
      font-size: 14px;
      color: var(--dd-text-muted);
      text-align: center;
      line-height: 1.5;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }

    sp-textfield,
    sp-field-label {
      width: 100%;
      box-sizing: border-box;
    }

    .avatar-row {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }

    .avatar-preview {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--dd-accent-light, #a3e6c2);
      color: var(--dd-sidebar-bg, #0f2a1c);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      flex-shrink: 0;
      overflow: hidden;
    }

    .avatar-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .avatar-row sp-textfield {
      max-width: 90px;
    }

    .photo-link-button {
      border: none;
      background: transparent;
      color: var(--dd-accent, #2f6f52);
      font: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      padding: 0;
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .tracker-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 8px;
      max-height: 280px;
      overflow-y: auto;
    }

    .tracker-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 6px;
      border-radius: 10px;
      cursor: pointer;
    }

    .tracker-row:hover {
      background: var(--dd-bg);
    }

    .tracker-icon {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: #fff;
      border: 1px solid var(--dd-border);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      box-sizing: border-box;
      flex-shrink: 0;
    }

    .tracker-name {
      flex: 1;
      font-size: 14px;
    }

    .actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 24px;
    }

    .actions sp-button {
      flex: 1;
    }

    .actions .back-button {
      flex: 0 0 auto;
    }

    .center-actions {
      display: flex;
      justify-content: center;
      margin-top: 8px;
    }
  `;

  private handleNameInput(e: Event): void {
    this.name = (e.target as HTMLInputElement).value;
    if (!this.avatarTouched) this.avatarInitials = initials(this.name.trim());
  }

  private handleAvatarInput(e: Event): void {
    this.avatarTouched = true;
    this.avatarInitials = (e.target as HTMLInputElement).value.toUpperCase().slice(0, 2);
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
    } catch {
      // Ignore unreadable files; the initials avatar remains the fallback.
    } finally {
      input.value = "";
    }
  }

  private removePhoto(): void {
    this.avatarPhoto = "";
  }

  private goToProfile(): void {
    this.step = 2;
  }

  private goToTrackers(): void {
    if (!this.name.trim()) return;
    this.step = 3;
  }

  private backToWelcome(): void {
    this.step = 1;
  }

  private backToProfile(): void {
    this.step = 2;
  }

  private toggleTracker(id: TrackerId): void {
    this.selectedTrackers = this.selectedTrackers.includes(id)
      ? this.selectedTrackers.filter((t) => t !== id)
      : [...this.selectedTrackers, id];
  }

  private finish(): void {
    store.completeOnboarding(
      {
        name: this.name.trim(),
        designation: this.designation.trim(),
        avatarInitials: this.avatarInitials || initials(this.name.trim()) || "?",
        avatarPhoto: this.avatarPhoto || undefined,
        links: {
          linkedin: this.linkedin.trim(),
          dribbble: this.dribbble.trim(),
          portfolio: this.portfolio.trim(),
        },
      },
      this.selectedTrackers
    );
  }

  private renderSteps() {
    return html`
      <div class="steps">
        ${[1, 2, 3].map(
          (n) => html`
            <span
              class="step-dot ${n === this.step ? "active" : ""} ${n < this.step ? "complete" : ""}"
            ></span>
          `
        )}
      </div>
    `;
  }

  private renderWelcome() {
    return html`
      <div class="brand-mark">DD</div>
      <h1>Welcome to Daily Digest</h1>
      <p class="subtitle">
        One place to track your design projects, Jira tickets, daily tasks, backlog,
        time spent, and reviews. Let's get your workspace set up — it only takes a minute.
      </p>
      <div class="actions">
        <sp-button variant="accent" style="width:100%" @click=${this.goToProfile}>
          Get started
        </sp-button>
      </div>
    `;
  }

  private renderProfile() {
    return html`
      <h1>Set up your profile</h1>
      <p class="subtitle">This appears on your dashboard and in the sidebar.</p>

      <div class="avatar-row">
        <span class="avatar-preview">
          ${this.avatarPhoto ? html`<img src=${this.avatarPhoto} alt="" />` : this.avatarInitials || "?"}
        </span>
        <sp-field-label for="ob-avatar" size="s">Initials</sp-field-label>
        <sp-textfield
          id="ob-avatar"
          .value=${this.avatarInitials}
          maxlength="2"
          @input=${this.handleAvatarInput}
        ></sp-textfield>
        <button type="button" class="photo-link-button" @click=${this.pickPhoto}>
          ${this.avatarPhoto ? "Change photo" : "Add photo"}
        </button>
        ${this.avatarPhoto
          ? html`<button type="button" class="photo-link-button" @click=${this.removePhoto}>Remove</button>`
          : null}
        <input id="ob-photo-input" type="file" accept="image/*" hidden @change=${this.handlePhotoChange} />
      </div>

      <div class="field">
        <sp-field-label for="ob-name" required>Name</sp-field-label>
        <sp-textfield
          id="ob-name"
          placeholder="e.g. Jordan Reyes"
          .value=${this.name}
          @input=${this.handleNameInput}
        ></sp-textfield>
      </div>

      <div class="field">
        <sp-field-label for="ob-designation">Designation</sp-field-label>
        <sp-textfield
          id="ob-designation"
          placeholder="e.g. Senior Product Designer"
          .value=${this.designation}
          @input=${(e: Event) => (this.designation = (e.target as HTMLInputElement).value)}
        ></sp-textfield>
      </div>

      <div class="field">
        <sp-field-label for="ob-linkedin">LinkedIn (optional)</sp-field-label>
        <sp-textfield
          id="ob-linkedin"
          type="url"
          placeholder="https://linkedin.com/in/…"
          .value=${this.linkedin}
          @input=${(e: Event) => (this.linkedin = (e.target as HTMLInputElement).value)}
        ></sp-textfield>
      </div>

      <div class="field">
        <sp-field-label for="ob-dribbble">Dribbble (optional)</sp-field-label>
        <sp-textfield
          id="ob-dribbble"
          type="url"
          placeholder="https://dribbble.com/…"
          .value=${this.dribbble}
          @input=${(e: Event) => (this.dribbble = (e.target as HTMLInputElement).value)}
        ></sp-textfield>
      </div>

      <div class="field">
        <sp-field-label for="ob-portfolio">Portfolio (optional)</sp-field-label>
        <sp-textfield
          id="ob-portfolio"
          type="url"
          placeholder="https://…"
          .value=${this.portfolio}
          @input=${(e: Event) => (this.portfolio = (e.target as HTMLInputElement).value)}
        ></sp-textfield>
      </div>

      <div class="actions">
        <sp-button class="back-button" variant="secondary" quiet @click=${this.backToWelcome}>
          Back
        </sp-button>
        <sp-button variant="accent" ?disabled=${!this.name.trim()} @click=${this.goToTrackers}>
          Continue
        </sp-button>
      </div>
    `;
  }

  private renderTrackers() {
    return html`
      <h1>Connect your trackers</h1>
      <p class="subtitle">
        Choose the tools you use so Daily Digest can show them as connected. You can
        change this anytime from the dashboard.
      </p>

      <div class="tracker-list">
        ${repeat(
          ALL_TRACKERS,
          (id) => id,
          (id) => html`
            <div class="tracker-row" @click=${() => this.toggleTracker(id)}>
              <sp-checkbox
                ?checked=${this.selectedTrackers.includes(id)}
                @click=${(e: Event) => e.stopPropagation()}
                @change=${() => this.toggleTracker(id)}
                aria-label=${`Connect ${TRACKER_LABELS[id]}`}
              ></sp-checkbox>
              <span class="tracker-icon">${brandIcon(id)}</span>
              <span class="tracker-name">${TRACKER_LABELS[id]}</span>
            </div>
          `
        )}
      </div>

      <div class="actions">
        <sp-button class="back-button" variant="secondary" quiet @click=${this.backToProfile}>
          Back
        </sp-button>
        <sp-button variant="accent" @click=${this.finish}>
          <sp-icon-checkmark-circle slot="icon"></sp-icon-checkmark-circle>
          Finish setup
        </sp-button>
      </div>
    `;
  }

  override render() {
    return html`
      <div class="card">
        ${this.renderSteps()}
        ${this.step === 1 ? this.renderWelcome() : this.step === 2 ? this.renderProfile() : this.renderTrackers()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "onboarding-flow": OnboardingFlow;
  }
}
