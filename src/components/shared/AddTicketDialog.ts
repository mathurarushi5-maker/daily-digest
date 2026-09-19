import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import "./DatePicker.js";
import { store } from "../../store/store.js";
import type { ContributorRole, Priority } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
const ROLES: ContributorRole[] = ["Design", "PM", "Engineering"];

/** Dialog + trigger button for creating a new Jira ticket. */
@customElement("add-ticket-dialog")
export class AddTicketDialog extends LitElement {
  /** Hides the built-in trigger button while keeping it functional, so an external
   *  element (e.g. an empty-state CTA) can call `openDialog()` instead. */
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private ticketTitle = "";

  @state()
  private projectId = "";

  @state()
  private type = "";

  @state()
  private priority: Priority = "Medium";

  @state()
  private ticketRole: ContributorRole = "Design";

  @state()
  private assignee = "";

  @state()
  private dueDate = "";

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    :host([hide-trigger]) sp-button[slot="trigger"] {
      position: absolute;
      visibility: hidden;
      pointer-events: none;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 300px;
      max-width: 100%;
      box-sizing: border-box;
    }

    @media (min-width: 560px) {
      form {
        width: 400px;
      }
    }

    .row {
      display: flex;
      gap: 12px;
    }

    .row > * {
      flex: 1;
    }

    sp-textfield,
    sp-picker {
      width: 100%;
      box-sizing: border-box;
    }
  `;

  private get valid(): boolean {
    return this.ticketTitle.trim().length > 0 && !!this.projectId && !!this.type;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an empty-state call-to-action elsewhere). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private reset(): void {
    this.ticketTitle = "";
    this.projectId = "";
    this.type = store.data.ticketTypes[0] ?? "";
    this.priority = "Medium";
    this.ticketRole = "Design";
    this.assignee = "";
    this.dueDate = "";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.type) this.type = store.data.ticketTypes[0] ?? "";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addTicket({
      title: this.ticketTitle.trim(),
      projectId: this.projectId,
      type: this.type,
      priority: this.priority,
      role: this.ticketRole,
      assignee: this.assignee.trim() || "Unassigned",
      dueDate: this.dueDate || new Date().toISOString().slice(0, 10),
    });
    this.reset();
    this.close();
  }

  override render() {
    const projects = store.data.projects;
    const types = store.data.ticketTypes;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="accent">
          <sp-icon-add slot="icon"></sp-icon-add>
          Add ticket
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
        <sp-dialog dismissable size="m">
          <h2 slot="heading">Add a ticket</h2>
          <form @submit=${this.handleSubmit}>
            <sp-field-label for="ticket-title" required>Title</sp-field-label>
            <sp-textfield
              id="ticket-title"
              placeholder="What's the ticket about?"
              .value=${this.ticketTitle}
              @input=${(e: Event) => (this.ticketTitle = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="ticket-project" required>Project</sp-field-label>
            <sp-picker
              id="ticket-project"
              label="Project"
              placeholder="Choose a project"
              value=${this.projectId}
              @change=${(e: Event) => (this.projectId = (e.target as HTMLSelectElement).value)}
            >
              ${repeat(
                projects,
                (p) => p.id,
                (p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`
              )}
            </sp-picker>

            <div class="row">
              <div>
                <sp-field-label for="ticket-type" required>Type</sp-field-label>
                <sp-picker
                  id="ticket-type"
                  label="Type"
                  value=${this.type}
                  @change=${(e: Event) => (this.type = (e.target as HTMLSelectElement).value)}
                >
                  ${types.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
                </sp-picker>
              </div>
              <div>
                <sp-field-label for="ticket-priority">Priority</sp-field-label>
                <sp-picker
                  id="ticket-priority"
                  label="Priority"
                  value=${this.priority}
                  @change=${(e: Event) =>
                    (this.priority = (e.target as HTMLSelectElement).value as Priority)}
                >
                  ${PRIORITIES.map((p) => html`<sp-menu-item value=${p}>${p}</sp-menu-item>`)}
                </sp-picker>
              </div>
            </div>

            <sp-field-label for="ticket-role">Role</sp-field-label>
            <sp-picker
              id="ticket-role"
              label="Role"
              value=${this.ticketRole}
              @change=${(e: Event) => (this.ticketRole = (e.target as HTMLSelectElement).value as ContributorRole)}
            >
              ${ROLES.map((r) => html`<sp-menu-item value=${r}>${r}</sp-menu-item>`)}
            </sp-picker>

            <sp-field-label for="ticket-assignee">Assignee</sp-field-label>
            <sp-textfield
              id="ticket-assignee"
              placeholder="e.g. Priya Nair"
              .value=${this.assignee}
              @input=${(e: Event) => (this.assignee = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="ticket-due">Due date</sp-field-label>
            <date-picker
              field-id="ticket-due"
              label="Due date"
              .value=${this.dueDate}
              @change=${(e: CustomEvent<{ value: string }>) => (this.dueDate = e.detail.value)}
            ></date-picker>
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
            Add ticket
          </sp-button>
        </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-ticket-dialog": AddTicketDialog;
  }
}
