import { html, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import { StoreConnectedElement } from "./StoreConnectedElement.js";
import { store } from "../../store/store.js";
import {
  formatCurrency,
  formatDate,
  formatHours,
  prioritySubtleStyle,
  statusSubtleStyle,
  ticketStatusSubtleStyle,
} from "../../utils/format.js";
import type { LinkType } from "../../types.js";
import "./Avatar.js";

const LINK_TYPES: LinkType[] = ["Jira ticket", "PRD", "Wiki", "Other"];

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

    section h3 {
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--dd-text-muted);
      margin: 0 0 12px;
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

  private handleSliderChange(event: Event): void {
    if (!this.projectId) return;
    const value = Number((event.target as HTMLInputElement).value);
    store.updateProjectProgress(this.projectId, value);
  }

  private handleAddNote(): void {
    if (!this.projectId || !this.noteDraft.trim()) return;
    store.addNote("project", this.projectId, this.noteDraft.trim());
    this.noteDraft = "";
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
              <p class="value"><dd-avatar name=${project.designLead}></dd-avatar> ${project.designLead}</p>
            </div>
            <div class="meta-item">
              <p class="label">Status</p>
              <p class="value">
                <sp-badge size="s" variant="neutral" style=${statusSubtleStyle(project.status)}
                  >${project.status}</sp-badge
                >
              </p>
            </div>
            <div class="meta-item">
              <p class="label">Phase</p>
              <p class="value">${project.phase}</p>
            </div>
            <div class="meta-item">
              <p class="label">Due date</p>
              <p class="value">${formatDate(project.dueDate)}</p>
            </div>
            <div class="meta-item">
              <p class="label">Hours logged</p>
              <p class="value">${formatHours(project.hoursLoggedThisWeek)}</p>
            </div>
            <div class="meta-item">
              <p class="label">Revenue</p>
              <p class="value">${formatCurrency(project.revenue)}</p>
            </div>
          </div>

          <section>
            <h3>Progress</h3>
            <sp-slider
              label="Progress"
              variant="filled"
              min="0"
              max="100"
              step="1"
              editable
              value=${project.progress}
              @change=${this.handleSliderChange}
            ></sp-slider>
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
            <h3>Jira tickets (${tickets.length})</h3>
            ${tickets.length === 0
              ? html`<p class="empty">No Jira tickets linked to this project yet.</p>`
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
            <h3>Notes (${notes.length})</h3>
            <div class="note-add">
              <sp-textfield
                multiline
                grows
                placeholder="Add a note for this project…"
                aria-label="Add a note for this project"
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
              ? html`<p class="empty">No notes yet.</p>`
              : repeat(
                  notes,
                  (n) => n.id,
                  (n) => html`
                    <div class="note-row">
                      <div class="note-body">
                        <span class="note-text">${n.text}</span>
                        <span class="note-date">${formatDate(n.createdAt)}</span>
                      </div>
                      <sp-action-button
                        quiet
                        size="s"
                        label="Delete note"
                        @click=${() => store.removeNote(n.id)}
                      >
                        <sp-icon-delete slot="icon"></sp-icon-delete>
                      </sp-action-button>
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
