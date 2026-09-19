import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import { store } from "../../store/store.js";
import type { ProjectStatus, RoadmapItem } from "../../types.js";
import "./DatePicker.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

const STATUSES: ProjectStatus[] = ["On track", "Delayed", "Overdue", "Completed"];

/** Dialog + trigger button for manually adding or editing a roadmap milestone/phase. */
@customElement("add-roadmap-item-dialog")
export class AddRoadmapItemDialog extends LitElement {
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  @state()
  private editingId: string | null = null;

  @state()
  private itemTitle = "";

  @state()
  private startDate = "";

  @state()
  private endDate = "";

  @state()
  private status: ProjectStatus = "On track";

  @state()
  private projectId = "";

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  static override styles = css`
    :host([hide-trigger]) sp-button[slot="trigger"] {
      position: absolute;
      left: -9999px;
      top: -9999px;
      visibility: hidden;
      opacity: 0;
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
    sp-picker,
    date-picker {
      width: 100%;
      box-sizing: border-box;
    }
  `;

  private get valid(): boolean {
    return (
      this.itemTitle.trim().length > 0 &&
      this.startDate.trim().length > 0 &&
      this.endDate.trim().length > 0
    );
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  private reset(): void {
    this.editingId = null;
    this.itemTitle = "";
    this.startDate = new Date().toISOString().slice(0, 10);
    this.endDate = "";
    this.status = "On track";
    this.projectId = "";
  }

  /** Opens the dialog to create a new roadmap item. */
  openDialog(): void {
    this.reset();
    if (this.trigger) this.trigger.open = "click";
  }

  /** Opens the dialog pre-filled to edit an existing roadmap item. */
  openForEdit(item: RoadmapItem): void {
    this.editingId = item.id;
    this.itemTitle = item.title;
    this.startDate = item.startDate;
    this.endDate = item.endDate;
    this.status = item.status;
    this.projectId = item.projectId ?? "";
    if (this.trigger) this.trigger.open = "click";
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    if (this.editingId) {
      store.updateRoadmapItem(this.editingId, {
        title: this.itemTitle.trim(),
        startDate: this.startDate,
        endDate: this.endDate,
        status: this.status,
        projectId: this.projectId || null,
      });
    } else {
      store.addRoadmapItem({
        title: this.itemTitle.trim(),
        startDate: this.startDate,
        endDate: this.endDate,
        status: this.status,
        projectId: this.projectId || null,
      });
    }
    this.reset();
    this.close();
  }

  override render() {
    const projects = store.data.projects;
    const isEditing = !!this.editingId;
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="secondary" treatment="outline">
          <sp-icon-add slot="icon"></sp-icon-add>
          Add roadmap item
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
          <sp-dialog dismissable size="m">
            <h2 slot="heading">${isEditing ? "Edit roadmap item" : "Add a roadmap item"}</h2>
            <form @submit=${this.handleSubmit}>
              <sp-field-label for="road-title" required>Title</sp-field-label>
              <sp-textfield
                id="road-title"
                placeholder="e.g. Design system v2 rollout"
                .value=${this.itemTitle}
                @input=${(e: Event) => (this.itemTitle = (e.target as HTMLInputElement).value)}
              ></sp-textfield>

              <div class="row">
                <div>
                  <sp-field-label for="road-start" required>Start date</sp-field-label>
                  <date-picker
                    field-id="road-start"
                    label="Start date"
                    .value=${this.startDate}
                    @change=${(e: CustomEvent<{ value: string }>) => (this.startDate = e.detail.value)}
                  ></date-picker>
                </div>
                <div>
                  <sp-field-label for="road-end" required>End date</sp-field-label>
                  <date-picker
                    field-id="road-end"
                    label="End date"
                    .value=${this.endDate}
                    @change=${(e: CustomEvent<{ value: string }>) => (this.endDate = e.detail.value)}
                  ></date-picker>
                </div>
              </div>

              <div class="row">
                <div>
                  <sp-field-label for="road-status">Status</sp-field-label>
                  <sp-picker
                    id="road-status"
                    label="Status"
                    value=${this.status}
                    @change=${(e: Event) => (this.status = (e.target as HTMLSelectElement).value as ProjectStatus)}
                  >
                    ${STATUSES.map((s) => html`<sp-menu-item value=${s}>${s}</sp-menu-item>`)}
                  </sp-picker>
                </div>
                <div>
                  <sp-field-label for="road-project">Project (optional)</sp-field-label>
                  <sp-picker
                    id="road-project"
                    label="Project"
                    placeholder="None"
                    value=${this.projectId}
                    @change=${(e: Event) => (this.projectId = (e.target as HTMLSelectElement).value)}
                  >
                    ${repeat(
                      projects,
                      (p) => p.id,
                      (p) => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`
                    )}
                  </sp-picker>
                </div>
              </div>
            </form>
            <sp-button slot="button" variant="secondary" treatment="outline" @click=${this.close}>
              Cancel
            </sp-button>
            <sp-button slot="button" variant="accent" ?disabled=${!this.valid} @click=${this.handleSubmit}>
              ${isEditing ? "Save changes" : "Add to roadmap"}
            </sp-button>
          </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-roadmap-item-dialog": AddRoadmapItemDialog;
  }
}
