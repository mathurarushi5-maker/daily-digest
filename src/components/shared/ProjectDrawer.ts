import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-history.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-email.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-user.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import {
  formatHours,
  prioritySubtleStyle,
  statusSubtleStyle,
  ticketStatusSubtleStyle,
} from "../../utils/format.js";
import type { DesignPhase, ProjectStatus, LinkType } from "../../types.js";
import { getEffectiveStatus, formatDateTime, formatDate } from "../../utils/format.js";
import "./Avatar.js";
import "./DatePicker.js";
import "./AddStakeholderDialog.js";

const LINK_TYPES: LinkType[] = ["Jira ticket", "PRD", "Wiki", "Other"];

/** Statuses a user can manually choose; "Overdue" is applied automatically
 *  once a project's due date passes, so it isn't offered here. */
const MANUAL_STATUSES: ProjectStatus[] = ["On track", "Delayed", "Completed"];

/** Slide-in detail panel for a single project: tasks, Jira tickets, and progress. */
@customElement("project-drawer")
export class ProjectDrawer extends StoreConnectedElement {
  @property({ type: String })
  projectId: string | null = null;

  @property({ type: Boolean, reflect: true })
  open = false;

  @state()
  private noteDraft = "";

  @state()
  private linkTypeDraft: LinkType = "Jira ticket";

  @state()
  private linkUrlDraft = "";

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
      margin: 0 0 4px;
      font-size: 20px;
    }

    .panel-title p {
      margin: 0;
      color: var(--dd-text-muted);
      font-size: 14px;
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

    .meta-item sp-picker {
      width: 100%;
      margin-top: 2px;
    }

    .meta-item sp-textfield {
      width: 100%;
      margin-top: 2px;
      box-sizing: border-box;
    }

    .meta-item date-picker {
      width: 100%;
      margin-top: 2px;
      display: block;
      box-sizing: border-box;
    }

    section h3 {
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 12px;
    }

    .progress-hint {
      font-size: 12px;
      color: var(--dd-text-muted);
      margin: 8px 0 0;
    }

    .status-hint {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--dd-text-muted);
      margin: 8px 0 0;
    }

    .task-row,
    .ticket-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .task-row:last-child,
    .ticket-row:last-child {
      border-bottom: none;
    }

    .task-title {
      flex: 1;
      font-size: 14px;
    }

    .ticket-key {
      font-size: 12px;
      font-weight: 700;
      color: var(--dd-accent);
      min-width: 56px;
    }

    .ticket-title {
      flex: 1;
      font-size: 14px;
    }

    .note-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .note-row:last-child {
      border-bottom: none;
    }

    .note-row.system {
      color: var(--dd-text-muted);
    }

    .note-row.system .note-text {
      font-style: italic;
    }

    .note-icon {
      flex-shrink: 0;
      margin-top: 2px;
      opacity: 0.7;
    }

    .note-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .note-text {
      font-size: 13.5px;
    }

    .note-date {
      font-size: 11.5px;
      color: var(--dd-text-muted);
    }

    .link-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .link-row:last-child {
      border-bottom: none;
    }

    .link-body {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .link-url {
      font-size: 13.5px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .link-add {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 12px;
    }

    .link-add sp-picker {
      width: 130px;
      flex-shrink: 0;
    }

    .link-add sp-textfield {
      flex: 1;
      min-width: 0;
    }

    .note-add {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      margin-bottom: 12px;
    }

    .note-add sp-textfield {
      flex: 1;
    }

    .empty {
      font-size: 13px;
      color: var(--dd-text-muted);
      padding: 8px 0;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .section-header h3 {
      margin: 0;
    }

    .stakeholder-row {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 12px 0;
      border-bottom: 1px solid var(--dd-border);
    }

    .stakeholder-row:last-child {
      border-bottom: none;
    }

    .stakeholder-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .stakeholder-identity {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .stakeholder-name {
      font-size: 14px;
      font-weight: 600;
    }

    .stakeholder-role {
      font-size: 12.5px;
      color: var(--dd-text-muted);
    }

    .stakeholder-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      font-size: 12.5px;
      color: var(--dd-text-muted);
    }

    .stakeholder-meta span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .stakeholder-notes {
      font-size: 13px;
      color: var(--dd-text);
      background: var(--dd-bg);
      border-radius: 10px;
      padding: 8px 10px;
      margin: 0;
    }

    .stakeholder-actions {
      display: flex;
      align-items: center;
      gap: 4px;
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

  private handlePhaseChange(event: Event): void {
    if (!this.projectId) return;
    const value = (event.target as HTMLElement & { value: DesignPhase }).value;
    store.updateProjectPhase(this.projectId, value);
  }

  private handleStatusChange(event: Event): void {
    if (!this.projectId) return;
    const value = (event.target as HTMLElement & { value: ProjectStatus }).value;
    store.updateProjectStatus(this.projectId, value);
  }

  private handleAddNote(): void {
    if (!this.projectId || !this.noteDraft.trim()) return;
    store.addNote("project", this.projectId, this.noteDraft.trim());
    this.noteDraft = "";
  }

  private handleStartDateChange(event: CustomEvent<{ value: string }>): void {
    if (!this.projectId || !event.detail.value) return;
    store.updateProjectDates(this.projectId, { startDate: event.detail.value });
  }

  private handleDueDateChange(event: CustomEvent<{ value: string }>): void {
    if (!this.projectId || !event.detail.value) return;
    store.updateProjectDates(this.projectId, { dueDate: event.detail.value });
  }

  private handleAddLink(): void {
    if (!this.projectId || !this.linkUrlDraft.trim()) return;
    store.addProjectLink(this.projectId, this.linkTypeDraft, this.linkUrlDraft.trim());
    this.linkUrlDraft = "";
  }

  override render() {
    const project = this.projectId ? store.getProject(this.projectId) : undefined;
    if (!project) {
      return html``;
    }
    const tasks = store.tasksForProject(project.id);
    const tickets = store.ticketsForProject(project.id);
    const notes = store.notesFor("project", project.id);

    return html`
      <div class="backdrop" @click=${this.close}></div>
      <div
        class="panel"
        role="dialog"
        aria-modal="true"
        aria-label=${`${project.name} details`}
      >
        <div class="panel-header">
          <div class="panel-title">
            <h2>${project.name}</h2>
            <p>${project.description}</p>
          </div>
          <sp-action-button quiet label="Close" @click=${this.close}>
            <sp-icon-close slot="icon"></sp-icon-close>
          </sp-action-button>
        </div>
        <div class="panel-body">
          <div class="meta-grid">
            <div class="meta-item">
              <p class="label">Design lead</p>
              <sp-textfield
                size="s"
                quiet
                placeholder="Add a design lead"
                aria-label="Design lead"
                .value=${project.designLead}
                @change=${(e: Event) =>
                  store.updateProjectPeople(project.id, {
                    designLead: (e.target as HTMLInputElement).value,
                  })}
              ></sp-textfield>
            </div>
            <div class="meta-item">
              <p class="label">PM</p>
              <sp-textfield
                size="s"
                quiet
                placeholder="Add a PM"
                aria-label="PM"
                .value=${project.pmName}
                @change=${(e: Event) =>
                  store.updateProjectPeople(project.id, {
                    pmName: (e.target as HTMLInputElement).value,
                  })}
              ></sp-textfield>
            </div>
            <div class="meta-item">
              <p class="label">Engineer</p>
              <sp-textfield
                size="s"
                quiet
                placeholder="Add an engineer"
                aria-label="Engineer"
                .value=${project.engineerName}
                @change=${(e: Event) =>
                  store.updateProjectPeople(project.id, {
                    engineerName: (e.target as HTMLInputElement).value,
                  })}
              ></sp-textfield>
            </div>
            <div class="meta-item">
              <p class="label">Status</p>
              <sp-picker
                size="s"
                label="Status"
                value=${project.status}
                @change=${this.handleStatusChange}
              >
                ${MANUAL_STATUSES.map((s) => html`<sp-menu-item value=${s}>${s}</sp-menu-item>`)}
              </sp-picker>
              ${getEffectiveStatus(project) === "Overdue" && project.status !== "Overdue"
                ? html`
                    <p class="status-hint">
                      <sp-badge size="s" variant="neutral" style=${statusSubtleStyle("Overdue")}>Overdue</sp-badge>
                      Shown as overdue automatically since the due date passed.
                    </p>
                  `
                : ""}
            </div>
            <div class="meta-item">
              <p class="label">Phase</p>
              <sp-picker
                size="s"
                label="Phase"
                value=${project.phase}
                @change=${this.handlePhaseChange}
              >
                ${store.data.phases.map((p) => html`<sp-menu-item value=${p.name}>${p.name}</sp-menu-item>`)}
              </sp-picker>
            </div>
            <div class="meta-item">
              <p class="label">Start date</p>
              <date-picker
                label="Start date"
                .value=${project.startDate}
                @change=${this.handleStartDateChange}
              ></date-picker>
            </div>
            <div class="meta-item">
              <p class="label">Due date</p>
              <date-picker
                label="Due date"
                .value=${project.dueDate}
                @change=${this.handleDueDateChange}
              ></date-picker>
            </div>
            <div class="meta-item">
              <p class="label">Hours logged</p>
              <p class="value">${formatHours(project.hoursLoggedThisWeek)}</p>
            </div>
          </div>

          <section>
            <h3>Progress</h3>
            <sp-progress-bar
              label="Progress"
              side-label
              progress=${project.progress}
            ></sp-progress-bar>
            <p class="progress-hint">Progress follows the phase selected above.</p>
          </section>

          <section>
            <h3>Links (${project.links.length})</h3>
            <div class="link-add">
              <sp-picker
                size="s"
                value=${this.linkTypeDraft}
                @change=${(e: Event) =>
                  (this.linkTypeDraft = (e.target as HTMLElement & { value: LinkType }).value)}
              >
                ${LINK_TYPES.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
              </sp-picker>
              <sp-textfield
                placeholder="https://…"
                aria-label="Add a link URL"
                .value=${this.linkUrlDraft}
                @input=${(e: Event) => (this.linkUrlDraft = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
              <sp-button
                size="s"
                variant="secondary"
                ?disabled=${!this.linkUrlDraft.trim()}
                @click=${this.handleAddLink}
                >Add</sp-button
              >
            </div>
            ${project.links.length === 0
              ? html`<p class="empty">No links yet.</p>`
              : repeat(
                  project.links,
                  (l) => l.id,
                  (l) => html`
                    <div class="link-row">
                      <div class="link-body">
                        <sp-badge size="s" variant="neutral">${l.type}</sp-badge>
                        <sp-link
                          class="link-url"
                          href=${l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          >${l.url}</sp-link
                        >
                      </div>
                      <sp-action-button
                        quiet
                        size="s"
                        label="Remove link"
                        @click=${() => store.removeProjectLink(project.id, l.id)}
                      >
                        <sp-icon-delete slot="icon"></sp-icon-delete>
                      </sp-action-button>
                    </div>
                  `
                )}
          </section>

          <section>
            <div class="section-header">
              <h3>Stakeholders (${project.stakeholders.length})</h3>
              <add-stakeholder-dialog .projectId=${project.id}></add-stakeholder-dialog>
            </div>
            ${project.stakeholders.length === 0
              ? html`<p class="empty">No stakeholders tracked yet — add the people invested in this project's outcome.</p>`
              : repeat(
                  project.stakeholders,
                  (s) => s.id,
                  (s) => html`
                    <div class="stakeholder-row">
                      <div class="stakeholder-top">
                        <div class="stakeholder-identity">
                          <dd-avatar name=${s.name}></dd-avatar>
                          <div>
                            <div class="stakeholder-name">${s.name}</div>
                            ${s.role ? html`<div class="stakeholder-role">${s.role}</div>` : ""}
                          </div>
                        </div>
                        <div class="stakeholder-actions">
                          <sp-action-button
                            quiet
                            size="s"
                            label="Log contact today"
                            @click=${() => store.logStakeholderContact(project.id, s.id)}
                          >
                            <sp-icon-calendar slot="icon"></sp-icon-calendar>
                          </sp-action-button>
                          <sp-action-button
                            quiet
                            size="s"
                            label="Remove stakeholder"
                            @click=${() => store.removeStakeholder(project.id, s.id)}
                          >
                            <sp-icon-delete slot="icon"></sp-icon-delete>
                          </sp-action-button>
                        </div>
                      </div>
                      <div class="stakeholder-meta">
                        ${s.email
                          ? html`<span><sp-icon-email size="s"></sp-icon-email>${s.email}</span>`
                          : ""}
                        <sp-badge size="s" variant="neutral">${s.cadence}</sp-badge>
                        <span>
                          <sp-icon-calendar size="s"></sp-icon-calendar>
                          Last contact: ${s.lastContactDate ? formatDate(s.lastContactDate) : "Never"}
                        </span>
                      </div>
                      ${s.notes ? html`<p class="stakeholder-notes">${s.notes}</p>` : ""}
                    </div>
                  `
                )}
          </section>

          <section>
            <h3>Tasks (${tasks.length})</h3>
            ${tasks.length === 0
              ? html`<p class="empty">No tasks linked to this project yet.</p>`
              : repeat(
                  tasks,
                  (t) => t.id,
                  (t) => html`
                    <div class="task-row">
                      <sp-action-button
                        quiet
                        size="s"
                        label=${t.completed ? "Mark incomplete" : "Mark complete"}
                        @click=${() => store.toggleTaskComplete(t.id)}
                      >
                        ${t.completed
                          ? html`<sp-icon-checkmark-circle slot="icon"></sp-icon-checkmark-circle>`
                          : html`<sp-icon-circle slot="icon"></sp-icon-circle>`}
                      </sp-action-button>
                      <span
                        class="task-title"
                        style=${t.completed ? "text-decoration: line-through; opacity: 0.6;" : ""}
                        >${t.title}</span
                      >
                      <sp-badge size="s" variant="neutral" style=${prioritySubtleStyle(t.priority)}>${t.priority}</sp-badge>
                    </div>
                  `
                )}
          </section>

          <section>
            <h3>Kanban board (${tickets.length})</h3>
            ${tickets.length === 0
              ? html`<p class="empty">No tickets linked to this project yet.</p>`
              : repeat(
                  tickets,
                  (t) => t.id,
                  (t) => html`
                    <div class="ticket-row">
                      <span class="ticket-key">${t.key}</span>
                      <span class="ticket-title">${t.title}</span>
                      <sp-badge size="s" variant="neutral" style=${ticketStatusSubtleStyle(t.status)}>${t.status}</sp-badge>
                    </div>
                  `
                )}
          </section>

          <section>
            <h3>Comments &amp; activity (${notes.length})</h3>
            <div class="note-add">
              <sp-textfield
                multiline
                grows
                placeholder="Add a comment for this project…"
                aria-label="Add a comment for this project"
                .value=${this.noteDraft}
                @input=${(e: Event) => (this.noteDraft = (e.target as HTMLInputElement).value)}
              ></sp-textfield>
              <sp-button
                size="s"
                variant="secondary"
                ?disabled=${!this.noteDraft.trim()}
                @click=${this.handleAddNote}
                >Add</sp-button
              >
            </div>
            ${notes.length === 0
              ? html`<p class="empty">No comments or activity yet.</p>`
              : repeat(
                  notes,
                  (n) => n.id,
                  (n) => html`
                    <div class="note-row ${n.kind === "activity" ? "system" : ""}">
                      ${n.kind === "activity"
                        ? html`<sp-icon-history class="note-icon" size="s"></sp-icon-history>`
                        : ""}
                      <div class="note-body">
                        <span class="note-text">${n.text}</span>
                        <span class="note-date">${formatDateTime(n.createdAt)}</span>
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
    "project-drawer": ProjectDrawer;
  }
}
