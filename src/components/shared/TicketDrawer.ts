import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-history.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import { formatDateTime, prioritySubtleStyle, roleSubtleStyle, ticketStatusSubtleStyle, TICKET_COLUMNS } from "../../utils/format.js";
import type { ContributorRole, Priority, TicketStatus } from "../../types.js";
import "./Avatar.js";
import "./DatePicker.js";

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
const ROLES: ContributorRole[] = ["Design", "PM", "Engineering"];

/** Slide-in detail panel for a single Jira ticket: fields, custom fields, and activity. */
@customElement("ticket-drawer")
export class TicketDrawer extends StoreConnectedElement {
  @property({ type: String })
  ticketId: string | null = null;

  @property({ type: Boolean, reflect: true })
  open = false;

  @state()
  private commentDraft = "";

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

    .panel-title {
      flex: 1;
      min-width: 0;
    }

    .panel-title .key {
      font-size: 12px;
      font-weight: 700;
      color: var(--dd-accent);
      margin: 0 0 6px;
    }

    .panel-title sp-textfield {
      width: 100%;
      box-sizing: border-box;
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

    .meta-item .label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 4px;
    }

    .meta-item .value {
      font-size: 15px;
      font-weight: 600;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .meta-item sp-picker,
    .meta-item sp-textfield,
    .meta-item date-picker {
      width: 100%;
      margin-top: 2px;
      box-sizing: border-box;
    }

    section h3 {
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 12px;
    }

    .field-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .activity-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .activity-row:last-child {
      border-bottom: none;
    }

    .activity-row.system {
      color: var(--dd-text-muted);
    }

    .activity-icon {
      flex-shrink: 0;
      margin-top: 2px;
      opacity: 0.7;
    }

    .activity-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .activity-text {
      font-size: 13.5px;
    }

    .activity-row.system .activity-text {
      font-style: italic;
    }

    .activity-date {
      font-size: 11.5px;
      color: var(--dd-text-muted);
    }

    .comment-add {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .comment-add sp-textfield {
      flex: 1;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      padding: 8px 0;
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

  private handleTitleChange(event: Event): void {
    if (!this.ticketId) return;
    const value = (event.target as HTMLInputElement).value.trim();
    if (value) store.updateTicket(this.ticketId, { title: value });
  }

  private handleProjectChange(event: Event): void {
    if (!this.ticketId) return;
    store.updateTicket(this.ticketId, { projectId: (event.target as HTMLSelectElement).value });
  }

  private handleTypeChange(event: Event): void {
    if (!this.ticketId) return;
    store.updateTicket(this.ticketId, { type: (event.target as HTMLSelectElement).value });
  }

  private handleStatusChange(event: Event): void {
    if (!this.ticketId) return;
    store.moveTicket(this.ticketId, (event.target as HTMLSelectElement).value as TicketStatus);
  }

  private handlePriorityChange(event: Event): void {
    if (!this.ticketId) return;
    store.updateTicket(this.ticketId, { priority: (event.target as HTMLSelectElement).value as Priority });
  }

  private handleRoleChange(event: Event): void {
    if (!this.ticketId) return;
    store.updateTicket(this.ticketId, { role: (event.target as HTMLSelectElement).value as ContributorRole });
  }

  private handleAssigneeChange(event: Event): void {
    if (!this.ticketId) return;
    const value = (event.target as HTMLInputElement).value.trim();
    if (value) store.updateTicket(this.ticketId, { assignee: value });
  }

  private handleDueDateChange(event: CustomEvent<{ value: string }>): void {
    if (!this.ticketId || !event.detail.value) return;
    store.updateTicket(this.ticketId, { dueDate: event.detail.value });
  }

  private handleCustomFieldInput(fieldId: string, event: Event): void {
    if (!this.ticketId) return;
    const target = event.target as HTMLInputElement;
    const raw = target.value;
    store.updateTicketCustomField(this.ticketId, fieldId, raw);
  }

  private handleAddComment(): void {
    if (!this.ticketId || !this.commentDraft.trim()) return;
    store.addNote("ticket", this.ticketId, this.commentDraft.trim());
    this.commentDraft = "";
  }

  override render() {
    const ticket = this.ticketId ? store.data.tickets.find((t) => t.id === this.ticketId) : undefined;
    if (!ticket) return html``;
    const project = store.getProject(ticket.projectId);
    const fieldDefs = store.data.ticketFieldDefs[ticket.type] ?? [];
    const entries = store.notesFor("ticket", ticket.id);

    return html`
      <div class="backdrop" @click=${this.close}></div>
      <div class="panel" role="dialog" aria-modal="true" aria-label=${`${ticket.key} details`}>
        <div class="panel-header">
          <div class="panel-title">
            <p class="key">${ticket.key}</p>
            <sp-textfield
              size="m"
              aria-label="Ticket title"
              .value=${ticket.title}
              @change=${this.handleTitleChange}
            ></sp-textfield>
          </div>
          <sp-action-button quiet label="Close" @click=${this.close}>
            <sp-icon-close slot="icon"></sp-icon-close>
          </sp-action-button>
        </div>
        <div class="panel-body">
          <div class="meta-grid">
            <div class="meta-item">
              <p class="label">Project</p>
              <sp-picker size="s" label="Project" value=${ticket.projectId} @change=${this.handleProjectChange}>
                ${store.data.projects.map((p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`)}
              </sp-picker>
            </div>
            <div class="meta-item">
              <p class="label">Type</p>
              <sp-picker size="s" label="Type" value=${ticket.type} @change=${this.handleTypeChange}>
                ${store.data.ticketTypes.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
              </sp-picker>
            </div>
            <div class="meta-item">
              <p class="label">Status</p>
              <sp-picker size="s" label="Status" value=${ticket.status} @change=${this.handleStatusChange}>
                ${TICKET_COLUMNS.map((s) => html`<sp-menu-item value=${s}>${s}</sp-menu-item>`)}
              </sp-picker>
              <p class="value" style="margin-top:6px;">
                <sp-badge size="s" variant="neutral" style=${ticketStatusSubtleStyle(ticket.status)}>${ticket.status}</sp-badge>
              </p>
            </div>
            <div class="meta-item">
              <p class="label">Priority</p>
              <sp-picker size="s" label="Priority" value=${ticket.priority} @change=${this.handlePriorityChange}>
                ${PRIORITIES.map((p) => html`<sp-menu-item value=${p}>${p}</sp-menu-item>`)}
              </sp-picker>
              <p class="value" style="margin-top:6px;">
                <sp-badge size="s" variant="neutral" style=${prioritySubtleStyle(ticket.priority)}>${ticket.priority}</sp-badge>
              </p>
            </div>
            <div class="meta-item">
              <p class="label">Role</p>
              <sp-picker size="s" label="Role" value=${ticket.role} @change=${this.handleRoleChange}>
                ${ROLES.map((r) => html`<sp-menu-item value=${r}>${r}</sp-menu-item>`)}
              </sp-picker>
              <p class="value" style="margin-top:6px;">
                <sp-badge size="s" variant="neutral" style=${roleSubtleStyle(ticket.role)}>${ticket.role}</sp-badge>
              </p>
            </div>
            <div class="meta-item">
              <p class="label">Assignee</p>
              <sp-textfield
                size="s"
                aria-label="Assignee"
                .value=${ticket.assignee}
                @change=${this.handleAssigneeChange}
              ></sp-textfield>
            </div>
            <div class="meta-item">
              <p class="label">Due date</p>
              <date-picker
                label="Due date"
                .value=${ticket.dueDate}
                @change=${this.handleDueDateChange}
              ></date-picker>
            </div>
          </div>

          ${project
            ? html`
                <section>
                  <h3>Project</h3>
                  <p class="value"><dd-avatar name=${project.designLead}></dd-avatar> ${project.name}</p>
                </section>
              `
            : ""}

          ${fieldDefs.length > 0
            ? html`
                <section>
                  <h3>${ticket.type} fields</h3>
                  <div class="field-grid">
                    ${fieldDefs.map((f) => {
                      const raw = ticket.customFields[f.id];
                      if (f.fieldType === "select") {
                        return html`
                          <div class="meta-item">
                            <p class="label">${f.label}</p>
                            <sp-picker
                              size="s"
                              label=${f.label}
                              value=${typeof raw === "string" ? raw : ""}
                              @change=${(e: Event) => this.handleCustomFieldInput(f.id, e)}
                            >
                              ${f.options.map((o) => html`<sp-menu-item value=${o}>${o}</sp-menu-item>`)}
                            </sp-picker>
                          </div>
                        `;
                      }
                      return html`
                        <div class="meta-item">
                          <p class="label">${f.label}</p>
                          <sp-textfield
                            size="s"
                            type=${f.fieldType === "number" ? "number" : "text"}
                            aria-label=${f.label}
                            .value=${raw !== undefined ? String(raw) : ""}
                            @change=${(e: Event) => this.handleCustomFieldInput(f.id, e)}
                          ></sp-textfield>
                        </div>
                      `;
                    })}
                  </div>
                </section>
              `
            : ""}

          <section>
            <h3>Comments &amp; activity (${entries.length})</h3>
            <div class="comment-add">
              <sp-textfield
                multiline
                grows
                placeholder="Add a comment on this ticket…"
                aria-label="Add a comment on this ticket"
                .value=${this.commentDraft}
                @input=${(e: Event) => (this.commentDraft = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
              <sp-button
                size="s"
                variant="secondary"
                ?disabled=${!this.commentDraft.trim()}
                @click=${this.handleAddComment}
                >Add</sp-button
              >
            </div>
            ${entries.length === 0
              ? html`<p class="empty">No comments or activity yet.</p>`
              : repeat(
                  entries,
                  (n) => n.id,
                  (n) => html`
                    <div class="activity-row ${n.kind === "activity" ? "system" : ""}">
                      ${n.kind === "activity"
                        ? html`<sp-icon-history class="activity-icon" size="s"></sp-icon-history>`
                        : ""}
                      <div class="activity-body">
                        <span class="activity-text">${n.text}</span>
                        <span class="activity-date">${formatDateTime(n.createdAt)}</span>
                      </div>
                      ${n.kind !== "activity"
                        ? html`
                            <sp-action-button
                              quiet
                              size="s"
                              label="Delete comment"
                              @click=${() => store.removeNote(n.id)}
                            >
                              <sp-icon-delete slot="icon"></sp-icon-delete>
                            </sp-action-button>
                          `
                        : ""}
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
    "ticket-drawer": TicketDrawer;
  }
}
