import { html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-play.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-pause.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-comment.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-link-out.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add-circle.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import { store } from "../store/store.js";
import { formatDate, formatHours, prioritySubtleStyle, reviewSubtleStyle, roleSubtleStyle } from "../utils/format.js";
import "./shared/AddTaskDialog.js";
import type { AddTaskDialog } from "./shared/AddTaskDialog.js";
import type { Task } from "../types.js";
import "./BacklogView.js";

@customElement("tasks-view")
export class TasksView extends StoreConnectedElement {
  @property({ type: String })
  searchQuery = "";

  @query("add-task-dialog")
  private addTaskDialogEl?: AddTaskDialog;

  static override styles = css`
    :host {
      display: block;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 12px;
      flex-wrap: wrap;
    }

    .header h1 {
      margin: 0;
      font-size: 22px;
    }

    .header p {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--dd-text-muted);
    }

    .list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .task {
      background: var(--dd-card);
      border: 1px solid var(--dd-border);
      border-radius: 16px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }

    .task.completed {
      opacity: 0.6;
    }

    .add-task-card {
      background: var(--dd-card);
      border: 1px dashed var(--dd-border);
      border-radius: 16px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      color: var(--dd-text-muted);
      font-size: 14.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .add-task-card:hover,
    .add-task-card:focus-visible {
      border-color: var(--dd-accent);
      color: var(--dd-accent);
    }

    .add-task-card sp-icon-add-circle {
      width: 20px;
      height: 20px;
      color: var(--dd-accent);
    }

    .task-main {
      flex: 1;
      min-width: 180px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .task-title {
      font-size: 14.5px;
    }

    .completed .task-title {
      text-decoration: line-through;
    }

    .task-project {
      font-size: 12px;
      color: var(--dd-text-muted);
    }

    .badges {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .empty {
      color: var(--dd-text-muted);
      font-size: 14px;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 10px;
      padding: 48px 24px;
      border: 1px dashed var(--dd-border);
      border-radius: 20px;
      background: var(--dd-card);
    }

    .empty-state sp-icon-checkmark-circle {
      width: 32px;
      height: 32px;
      color: var(--dd-accent);
      margin-bottom: 4px;
    }

    .empty-state h2 {
      margin: 0;
      font-size: 17px;
    }

    .empty-state p {
      margin: 0 0 6px;
      font-size: 13.5px;
      color: var(--dd-text-muted);
      max-width: 360px;
    }

    .section-divider {
      margin: 32px 0 24px;
    }

    .timer {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .timer-time {
      font-size: 12.5px;
      color: var(--dd-text-muted);
      min-width: 44px;
    }

    .timer.running .timer-time {
      color: var(--dd-accent);
      font-weight: 600;
    }

    .task-wrap {
      display: flex;
      flex-direction: column;
    }

    .notes-panel {
      background: var(--dd-bg);
      border: 1px solid var(--dd-border);
      border-top: none;
      border-radius: 0 0 16px 16px;
      margin-top: -1px;
      padding: 12px 18px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .note-add {
      display: flex;
      gap: 8px;
    }

    .note-add sp-textfield {
      flex: 1;
    }

    .note-row {
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }

    .note-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .note-text {
      font-size: 13px;
    }

    .note-date {
      font-size: 11px;
      color: var(--dd-text-muted);
    }

    .notes-empty {
      font-size: 13px;
      color: var(--dd-text-muted);
    }
  `;

  @state()
  private expandedTaskId: string | null = null;

  @state()
  private noteDraft = "";

  private tickInterval: ReturnType<typeof setInterval> | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    // Re-render periodically so a running timer's elapsed time stays fresh.
    this.tickInterval = setInterval(() => {
      if (store.data.tasks.some((t) => t.timerStartedAt)) this.requestUpdate();
    }, 30000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.tickInterval) clearInterval(this.tickInterval);
  }

  private matches(task: Task): boolean {
    if (!this.searchQuery.trim()) return true;
    return task.title.toLowerCase().includes(this.searchQuery.trim().toLowerCase());
  }

  private liveHours(task: Task): number {
    if (!task.timerStartedAt) return task.timeSpentHours;
    const elapsed = (Date.now() - new Date(task.timerStartedAt).getTime()) / (1000 * 60 * 60);
    return task.timeSpentHours + Math.max(0, elapsed);
  }

  private toggleTimer(task: Task): void {
    if (task.timerStartedAt) store.stopTimer(task.id);
    else store.startTimer(task.id);
  }

  private toggleNotes(taskId: string): void {
    this.expandedTaskId = this.expandedTaskId === taskId ? null : taskId;
    this.noteDraft = "";
  }

  private handleAddNote(taskId: string): void {
    if (!this.noteDraft.trim()) return;
    store.addNote("task", taskId, this.noteDraft.trim());
    this.noteDraft = "";
  }

  override render() {
    const tasks = store.data.tasks.filter((t) => this.matches(t));
    const hasAnyTasks = store.data.tasks.length > 0;

    return html`
      <div class="header">
        <div>
          <h1>Tasks</h1>
          <p>Add, assign, and complete your tasks for today.</p>
        </div>
        <add-task-dialog hide-trigger></add-task-dialog>
      </div>
      ${tasks.length === 0
        ? hasAnyTasks
          ? html`<p class="empty">No tasks match your search.</p>`
          : html`
              <div class="empty-state">
                <sp-icon-checkmark-circle></sp-icon-checkmark-circle>
                <h2>No tasks yet</h2>
                <p>Add your first task to start tracking what you're working on today.</p>
                <sp-button variant="accent" @click=${() => this.addTaskDialogEl?.openDialog()}>
                  Add a task
                </sp-button>
              </div>
            `
        : html`
            <div class="list">
              <button
                class="add-task-card"
                @click=${() => this.addTaskDialogEl?.openDialog()}
              >
                <sp-icon-add-circle></sp-icon-add-circle>
                <span>Add task</span>
              </button>
              ${repeat(
                tasks,
                (t) => t.id,
                (t) => {
                  const project = store.getProject(t.projectId);
                  const notes = store.notesFor("task", t.id);
                  const expanded = this.expandedTaskId === t.id;
                  return html`
                    <div class="task-wrap">
                      <div class="task ${t.completed ? "completed" : ""}">
                        <sp-checkbox
                          ?checked=${t.completed}
                          @change=${() => store.toggleTaskComplete(t.id)}
                          aria-label=${`Mark "${t.title}" complete`}
                        ></sp-checkbox>
                        <div class="task-main">
                          <span class="task-title">${t.title}</span>
                          ${project
                            ? html`<span class="task-project">${project.name}</span>`
                            : html`<span class="task-project">No project</span>`}
                        </div>
                        <div class="badges">
                          <sp-badge size="s" variant="neutral" style=${roleSubtleStyle(t.role)}>${t.role}</sp-badge>
                          <sp-badge size="s" variant="neutral" style=${prioritySubtleStyle(t.priority)}>${t.priority}</sp-badge>
                          <sp-badge size="s" variant="neutral" style=${reviewSubtleStyle(t.reviewStatus)}>${t.reviewStatus}</sp-badge>
                        </div>
                        ${t.link
                          ? html`
                              <sp-action-button
                                quiet
                                size="s"
                                label="Open linked reference"
                                @click=${() => window.open(t.link!, "_blank", "noopener,noreferrer")}
                              >
                                <sp-icon-link-out slot="icon"></sp-icon-link-out>
                              </sp-action-button>
                            `
                          : ""}
                        <div class="timer ${t.timerStartedAt ? "running" : ""}">
                          <sp-action-button
                            quiet
                            size="s"
                            ?disabled=${t.completed}
                            label=${t.timerStartedAt ? "Pause timer" : "Start timer"}
                            @click=${() => this.toggleTimer(t)}
                          >
                            ${t.timerStartedAt
                              ? html`<sp-icon-pause slot="icon"></sp-icon-pause>`
                              : html`<sp-icon-play slot="icon"></sp-icon-play>`}
                          </sp-action-button>
                          <span class="timer-time">${formatHours(this.liveHours(t))}</span>
                        </div>
                        <sp-action-button
                          quiet
                          size="s"
                          toggles
                          ?selected=${expanded}
                          label=${`Notes (${notes.length})`}
                          @click=${() => this.toggleNotes(t.id)}
                        >
                          <sp-icon-comment slot="icon"></sp-icon-comment>
                        </sp-action-button>
                      </div>
                      ${expanded
                        ? html`
                            <div class="notes-panel">
                              <div class="note-add">
                                <sp-textfield
                                  placeholder="Add a note…"
                                  aria-label="Add a note for this task"
                                  .value=${this.noteDraft}
                                  @input=${(e: Event) =>
                                    (this.noteDraft = (e.target as HTMLInputElement).value)}
                                  @keydown=${(e: KeyboardEvent) => {
                                    if (e.key === "Enter") this.handleAddNote(t.id);
                                  }}
                                ></sp-textfield>
                                <sp-button
                                  size="s"
                                  variant="secondary"
                                  ?disabled=${!this.noteDraft.trim()}
                                  @click=${() => this.handleAddNote(t.id)}
                                  >Add</sp-button
                                >
                              </div>
                              ${notes.length === 0
                                ? html`<p class="notes-empty">No notes yet.</p>`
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
                            </div>
                          `
                        : ""}
                    </div>
                  `;
                }
              )}
            </div>
          `}
      <sp-divider size="s" class="section-divider"></sp-divider>
      <backlog-view .searchQuery=${this.searchQuery}></backlog-view>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "tasks-view": TasksView;
  }
}
