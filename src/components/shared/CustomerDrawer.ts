import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-history.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import type {
  CustomerAskStatus,
  CustomerChallengeSeverity,
  CustomerChallengeStatus,
  CustomerType,
  OnboardingStage,
} from "../../types.js";
import {
  customerTypeSubtleStyle,
  onboardingStageSubtleStyle,
  challengeSeveritySubtleStyle,
  formatDate,
} from "../../utils/format.js";
import "./DatePicker.js";

const CUSTOMER_TYPES: CustomerType[] = ["Client", "Stakeholder", "Beta user"];
const ONBOARDING_STAGES: OnboardingStage[] = ["Kickoff", "Onboarding", "Live", "Adopted"];
const CHALLENGE_SEVERITIES: CustomerChallengeSeverity[] = ["Low", "Medium", "High"];

/** Slide-in detail panel for a single customer/account: onboarding progress,
 *  asks, challenges, and a freeform history timeline. */
@customElement("customer-drawer")
export class CustomerDrawer extends StoreConnectedElement {
  @property({ type: String })
  customerId: string | null = null;

  @property({ type: Boolean, reflect: true })
  open = false;

  @state()
  private askDraft = "";

  @state()
  private challengeDraft = "";

  @state()
  private challengeSeverityDraft: CustomerChallengeSeverity = "Medium";

  @state()
  private historyDraft = "";

  @state()
  private historyDateDraft = new Date().toISOString().slice(0, 10);

  static override styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 200;
      pointer-events: none;
    }

    :host([open]) {
      pointer-events: auto;
    }

    .backdrop {
      position: absolute;
      inset: 0;
      background: rgba(11, 33, 24, 0.35);
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    :host([open]) .backdrop {
      opacity: 1;
    }

    .panel {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      width: min(480px, 100vw);
      background: var(--dd-card-solid);
      box-shadow: -12px 0 32px rgba(15, 43, 30, 0.18);
      transform: translateX(100%);
      transition: transform 0.25s ease;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }

    :host([open]) .panel {
      transform: translateX(0);
    }

    .panel-header {
      padding: 24px;
      border-bottom: 1px solid var(--dd-border);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      position: sticky;
      top: 0;
      background: var(--dd-card-solid);
      z-index: 1;
    }

    .panel-title h2 {
      margin: 0 0 6px;
      font-size: 20px;
    }

    .panel-title .badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .panel-body {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .meta-item {
      background: var(--dd-bg);
      border-radius: 12px;
      padding: 12px 14px;
    }

    .meta-item.full {
      grid-column: 1 / -1;
    }

    .meta-item .label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 4px;
    }

    .meta-item sp-picker,
    .meta-item sp-textfield,
    .meta-item date-picker {
      width: 100%;
      margin-top: 2px;
      box-sizing: border-box;
      display: block;
    }

    .meta-item sp-slider {
      width: 100%;
      margin-top: 2px;
    }

    .progress-hint {
      font-size: 12px;
      color: var(--dd-text-muted);
      margin: 8px 0 0;
    }

    section h3 {
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 12px;
    }

    .add-row {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .add-row sp-textfield {
      flex: 1;
    }

    .add-row sp-picker {
      width: 120px;
      flex-shrink: 0;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      padding: 8px 0;
    }

    .ask-row,
    .challenge-row,
    .history-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .ask-row:last-child,
    .challenge-row:last-child,
    .history-row:last-child {
      border-bottom: none;
    }

    .ask-row sp-action-button,
    .challenge-row sp-action-button {
      flex-shrink: 0;
    }

    .row-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .row-text {
      font-size: 13.5px;
    }

    .row-text.done {
      color: var(--dd-text-muted);
      text-decoration: line-through;
    }

    .row-meta {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .history-icon {
      flex-shrink: 0;
      margin-top: 2px;
      opacity: 0.7;
      color: var(--dd-accent);
    }

    .history-date {
      font-size: 11.5px;
      color: var(--dd-text-muted);
    }

    .row-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
  `;

  private close(): void {
    this.dispatchEvent(new CustomEvent("close-drawer"));
  }

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") this.close();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("keydown", this.handleKeydown);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.handleKeydown);
  }

  private handleTypeChange(event: Event): void {
    if (!this.customerId) return;
    const value = (event.target as HTMLElement & { value: CustomerType }).value;
    store.updateCustomer(this.customerId, { type: value });
  }

  private handleStageChange(event: Event): void {
    if (!this.customerId) return;
    const value = (event.target as HTMLElement & { value: OnboardingStage }).value;
    store.updateCustomer(this.customerId, { stage: value });
  }

  private handleProgressChange(event: Event): void {
    if (!this.customerId) return;
    const value = Number((event.target as HTMLElement & { value: number }).value);
    store.updateCustomer(this.customerId, { progress: value });
  }

  private handleOwnerChange(event: Event): void {
    if (!this.customerId) return;
    store.updateCustomer(this.customerId, { owner: (event.target as HTMLInputElement).value });
  }

  private handleEmailChange(event: Event): void {
    if (!this.customerId) return;
    store.updateCustomer(this.customerId, { contactEmail: (event.target as HTMLInputElement).value });
  }

  private handleRenewalChange(event: CustomEvent<{ value: string }>): void {
    if (!this.customerId) return;
    store.updateCustomer(this.customerId, { renewalDate: event.detail.value });
  }

  private handleProjectChange(event: Event): void {
    if (!this.customerId) return;
    const value = (event.target as HTMLElement & { value: string }).value;
    store.updateCustomer(this.customerId, { projectId: value || null });
  }

  private handleAddAsk(): void {
    if (!this.customerId || !this.askDraft.trim()) return;
    store.addCustomerAsk(this.customerId, this.askDraft.trim());
    this.askDraft = "";
  }

  private handleAddChallenge(): void {
    if (!this.customerId || !this.challengeDraft.trim()) return;
    store.addCustomerChallenge(this.customerId, this.challengeDraft.trim(), this.challengeSeverityDraft);
    this.challengeDraft = "";
    this.challengeSeverityDraft = "Medium";
  }

  private handleAddHistory(): void {
    if (!this.customerId || !this.historyDraft.trim()) return;
    store.addCustomerHistoryEntry(this.customerId, this.historyDraft.trim(), this.historyDateDraft);
    this.historyDraft = "";
    this.historyDateDraft = new Date().toISOString().slice(0, 10);
  }

  override render() {
    const customer = this.customerId ? store.data.customers.find((c) => c.id === this.customerId) : undefined;
    if (!customer) return html``;
    const project = customer.projectId ? store.getProject(customer.projectId) : undefined;
    const projects = store.data.projects;

    return html`
      <div class="backdrop" @click=${this.close}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${`${customer.name} details`}>
        <div class="panel-header">
          <div class="panel-title">
            <h2>${customer.name}</h2>
            <div class="badges">
              <sp-badge size="s" variant="neutral" style=${customerTypeSubtleStyle(customer.type)}
                >${customer.type}</sp-badge
              >
              <sp-badge size="s" variant="neutral" style=${onboardingStageSubtleStyle(customer.stage)}
                >${customer.stage}</sp-badge
              >
            </div>
          </div>
          <sp-action-button quiet label="Close" @click=${this.close}>
            <sp-icon-close slot="icon"></sp-icon-close>
          </sp-action-button>
        </div>
        <div class="panel-body">
          <div class="meta-grid">
            <div class="meta-item">
              <p class="label">Type</p>
              <sp-picker size="s" label="Type" value=${customer.type} @change=${this.handleTypeChange}>
                ${CUSTOMER_TYPES.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
              </sp-picker>
            </div>
            <div class="meta-item">
              <p class="label">Owner</p>
              <sp-textfield
                size="s"
                quiet
                placeholder="Add an owner"
                aria-label="Owner"
                .value=${customer.owner}
                @change=${this.handleOwnerChange}
              ></sp-textfield>
            </div>
            <div class="meta-item">
              <p class="label">Contact email</p>
              <sp-textfield
                size="s"
                quiet
                type="email"
                placeholder="name@example.com"
                aria-label="Contact email"
                .value=${customer.contactEmail}
                @change=${this.handleEmailChange}
              ></sp-textfield>
            </div>
            <div class="meta-item">
              <p class="label">Onboarding stage</p>
              <sp-picker size="s" label="Onboarding stage" value=${customer.stage} @change=${this.handleStageChange}>
                ${ONBOARDING_STAGES.map((s) => html`<sp-menu-item value=${s}>${s}</sp-menu-item>`)}
              </sp-picker>
            </div>
            <div class="meta-item">
              <p class="label">Renewal / next check-in</p>
              <date-picker
                label="Renewal / next check-in"
                .value=${customer.renewalDate}
                @change=${this.handleRenewalChange}
              ></date-picker>
            </div>
            <div class="meta-item">
              <p class="label">Linked project</p>
              <sp-picker
                size="s"
                label="Linked project"
                value=${customer.projectId ?? ""}
                @change=${this.handleProjectChange}
              >
                <sp-menu-item value="">None</sp-menu-item>
                ${projects.map((p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`)}
              </sp-picker>
              ${project ? html`<p class="progress-hint">Linked to <strong>${project.name}</strong>.</p>` : ""}
            </div>
          </div>

          <section>
            <h3>Onboarding progress</h3>
            <sp-slider
              label="Onboarding progress"
              variant="filled"
              editable
              min="0"
              max="100"
              value=${customer.progress}
              @change=${this.handleProgressChange}
            ></sp-slider>
          </section>

          <section>
            <h3>Asks (${customer.asks.length})</h3>
            <div class="add-row">
              <sp-textfield
                placeholder="What have they asked for?"
                aria-label="Add an ask"
                .value=${this.askDraft}
                @input=${(e: Event) => (this.askDraft = (e.target as HTMLInputElement).value)}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === "Enter") this.handleAddAsk();
                }}
              ></sp-textfield>
              <sp-button size="s" variant="secondary" ?disabled=${!this.askDraft.trim()} @click=${this.handleAddAsk}
                >Add</sp-button
              >
            </div>
            ${customer.asks.length === 0
              ? html`<p class="empty">No asks logged yet.</p>`
              : repeat(
                  customer.asks,
                  (a) => a.id,
                  (a) => html`
                    <div class="ask-row">
                      <sp-action-button
                        quiet
                        size="s"
                        label=${a.status === "Done" ? "Mark as open" : "Mark as done"}
                        @click=${() =>
                          store.updateCustomerAskStatus(
                            customer.id,
                            a.id,
                            (a.status === "Done" ? "Open" : "Done") as CustomerAskStatus
                          )}
                      >
                        ${a.status === "Done"
                          ? html`<sp-icon-checkmark-circle slot="icon"></sp-icon-checkmark-circle>`
                          : html`<sp-icon-circle slot="icon"></sp-icon-circle>`}
                      </sp-action-button>
                      <div class="row-body">
                        <span class="row-text ${a.status === "Done" ? "done" : ""}">${a.text}</span>
                      </div>
                      <div class="row-actions">
                        <sp-action-button
                          quiet
                          size="s"
                          label="Remove ask"
                          @click=${() => store.removeCustomerAsk(customer.id, a.id)}
                        >
                          <sp-icon-delete slot="icon"></sp-icon-delete>
                        </sp-action-button>
                      </div>
                    </div>
                  `
                )}
          </section>

          <section>
            <h3>Challenges (${customer.challenges.length})</h3>
            <div class="add-row">
              <sp-textfield
                placeholder="What's a pain point or blocker?"
                aria-label="Add a challenge"
                .value=${this.challengeDraft}
                @input=${(e: Event) => (this.challengeDraft = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
              <sp-picker
                size="s"
                label="Severity"
                value=${this.challengeSeverityDraft}
                @change=${(e: Event) =>
                  (this.challengeSeverityDraft = (e.target as HTMLElement & { value: CustomerChallengeSeverity })
                    .value)}
              >
                ${CHALLENGE_SEVERITIES.map((s) => html`<sp-menu-item value=${s}>${s}</sp-menu-item>`)}
              </sp-picker>
              <sp-button
                size="s"
                variant="secondary"
                ?disabled=${!this.challengeDraft.trim()}
                @click=${this.handleAddChallenge}
                >Add</sp-button
              >
            </div>
            ${customer.challenges.length === 0
              ? html`<p class="empty">No challenges logged yet.</p>`
              : repeat(
                  customer.challenges,
                  (c) => c.id,
                  (c) => html`
                    <div class="challenge-row">
                      <sp-action-button
                        quiet
                        size="s"
                        label=${c.status === "Resolved" ? "Mark as open" : "Mark as resolved"}
                        @click=${() =>
                          store.updateCustomerChallengeStatus(
                            customer.id,
                            c.id,
                            (c.status === "Resolved" ? "Open" : "Resolved") as CustomerChallengeStatus
                          )}
                      >
                        ${c.status === "Resolved"
                          ? html`<sp-icon-checkmark-circle slot="icon"></sp-icon-checkmark-circle>`
                          : html`<sp-icon-circle slot="icon"></sp-icon-circle>`}
                      </sp-action-button>
                      <div class="row-body">
                        <span class="row-text ${c.status === "Resolved" ? "done" : ""}">${c.text}</span>
                        <div class="row-meta">
                          <sp-badge size="s" variant="neutral" style=${challengeSeveritySubtleStyle(c.severity)}
                            >${c.severity}</sp-badge
                          >
                        </div>
                      </div>
                      <div class="row-actions">
                        <sp-action-button
                          quiet
                          size="s"
                          label="Remove challenge"
                          @click=${() => store.removeCustomerChallenge(customer.id, c.id)}
                        >
                          <sp-icon-delete slot="icon"></sp-icon-delete>
                        </sp-action-button>
                      </div>
                    </div>
                  `
                )}
          </section>

          <section>
            <h3>History (${customer.history.length})</h3>
            <div class="add-row">
              <sp-textfield
                multiline
                grows
                placeholder="Log a call, a milestone, or an update…"
                aria-label="Add a history entry"
                .value=${this.historyDraft}
                @input=${(e: Event) => (this.historyDraft = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
              <date-picker
                label="Entry date"
                .value=${this.historyDateDraft}
                @change=${(e: CustomEvent<{ value: string }>) => (this.historyDateDraft = e.detail.value)}
              ></date-picker>
              <sp-button
                size="s"
                variant="secondary"
                ?disabled=${!this.historyDraft.trim()}
                @click=${this.handleAddHistory}
                >Add</sp-button
              >
            </div>
            ${customer.history.length === 0
              ? html`<p class="empty">No history logged yet.</p>`
              : repeat(
                  customer.history,
                  (h) => h.id,
                  (h) => html`
                    <div class="history-row">
                      <sp-icon-history class="history-icon" size="s"></sp-icon-history>
                      <div class="row-body">
                        <span class="row-text">${h.note}</span>
                        <span class="history-date">${formatDate(h.date)}</span>
                      </div>
                      <div class="row-actions">
                        <sp-action-button
                          quiet
                          size="s"
                          label="Remove history entry"
                          @click=${() => store.removeCustomerHistoryEntry(customer.id, h.id)}
                        >
                          <sp-icon-delete slot="icon"></sp-icon-delete>
                        </sp-action-button>
                      </div>
                    </div>
                  `
                )}
          </section>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "customer-drawer": CustomerDrawer;
  }
}
