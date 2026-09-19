import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { ContributorRole, Priority, ReviewStatus } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
const ROLES: ContributorRole[] = ["Design", "PM", "Engineering"];
const REVIEW_STATUSES: ReviewStatus[] = [
  "Not needed",
  "Pending review",
  "Approved",
  "Changes requested",
];

/** Dialog + trigger button for adding a task to today's list. */
@customElement("add-task-dialog")
export class AddTaskDialog extends LitElement {
  @property({ type: String })
  buttonLabel = "Add task";

  /** Hides the built-in trigger button while keeping it functional, so an external
   *  element (e.g. an empty-state CTA) can call `openDialog()` instead. */
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private title = "";

  @state()
  private projectId = "";

  @state()
  private priority: Priority = "Medium";

  @state()
  private role: ContributorRole = "Design";

  @state()
  private reviewStatus: ReviewStatus = "Not needed";

  @state()
  private link = "";

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 300px;
      padding: 2px 3px;
      box-sizing: border-box;
    }

    @media (min-width: 560px) {
      form {
        min-width: 400px;
      }
    }

    .row {
      display: flex;
      gap: 12px;
    }

    .row > * {
      flex: 1;
    }

    sp-textfield {
      width: 100%;
    }

    :host([hide-trigger]) sp-button[slot="trigger"] {
      position: absolute;
      visibility: hidden;
      pointer-events: none;
    }
  `;

  private get valid(): boolean {
    return this.title.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an empty-state call-to-action elsewhere). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private reset(): void {
    this.title = "";
    this.projectId = "";
    this.priority = "Medium";
    this.role = "Design";
    this.reviewStatus = "Not needed";
    this.link = "";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addTask({
      title: this.title.trim(),
      projectId: this.projectId || null,
      priority: this.priority,
      role: this.role,
      reviewStatus: this.reviewStatus,
      link: this.link,
    });
    this.reset();
    this.close();
  }

  override render() {
    const projects = store.data.projects;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="accent">
          <sp-icon-add slot="icon"></sp-icon-add>
          ${this.buttonLabel}
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
        <sp-dialog dismissable size="m">
          <h2 slot="heading">Add a task</h2>
          <form @submit=${this.handleSubmit}>
            <sp-field-label for="task-title" required>Task</sp-field-label>
            <sp-textfield
              id="task-title"
              placeholder="What needs to get done?"
              .value=${this.title}
              @input=${(e: Event) => (this.title = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="task-project">Project</sp-field-label>
            <sp-picker
              id="task-project"
              label="Project"
              placeholder="No project"
              value=${this.projectId}
              @change=${(e: Event) => (this.projectId = (e.target as HTMLSelectElement).value)}
            >
              <sp-menu-item value="">No project</sp-menu-item>
              ${repeat(
                projects,
                (p) => p.id,
                (p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`
              )}
            </sp-picker>

            <div class="row">
              <div>
                <sp-field-label for="task-priority">Priority</sp-field-label>
                <sp-picker
                  id="task-priority"
                  label="Priority"
                  value=${this.priority}
                  @change=${(e: Event) =>
                    (this.priority = (e.target as HTMLSelectElement).value as Priority)}
                >
                  ${repeat(
                    PRIORITIES,
                    (p) => p,
                    (p) => html`<sp-menu-item value=${p}>${p}</sp-menu-item>`
                  )}
                </sp-picker>
              </div>
              <div>
                <sp-field-label for="task-role">Role</sp-field-label>
                <sp-picker
                  id="task-role"
                  label="Role"
                  value=${this.role}
                  @change=${(e: Event) =>
                    (this.role = (e.target as HTMLSelectElement).value as ContributorRole)}
                >
                  ${repeat(
                    ROLES,
                    (r) => r,
                    (r) => html`<sp-menu-item value=${r}>${r}</sp-menu-item>`
                  )}
                </sp-picker>
              </div>
              <div>
                <sp-field-label for="task-review">Review status</sp-field-label>
                <sp-picker
                  id="task-review"
                  label="Review status"
                  value=${this.reviewStatus}
                  @change=${(e: Event) =>
                    (this.reviewStatus = (e.target as HTMLSelectElement)
                      .value as ReviewStatus)}
                >
                  ${repeat(
                    REVIEW_STATUSES,
                    (r) => r,
                    (r) => html`<sp-menu-item value=${r}>${r}</sp-menu-item>`
                  )}
                </sp-picker>
              </div>
            </div>

            <sp-field-label for="task-link">Link (optional)</sp-field-label>
            <sp-textfield
              id="task-link"
              type="url"
              placeholder="https://figma.com/…"
              .value=${this.link}
              @input=${(e: Event) => (this.link = (e.target as HTMLInputElement).value)}
            ></sp-textfield>
          </form>
          <sp-button
            slot="button"
            variant="secondary"
            treatment="outline"
            @click=${this.close}
          >
            Cancel
          </sp-button>
          <sp-button
            slot="button"
            variant="accent"
            ?disabled=${!this.valid}
            @click=${this.handleSubmit}
          >
            Add task
          </sp-button>
        </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-task-dialog": AddTaskDialog;
  }
}
