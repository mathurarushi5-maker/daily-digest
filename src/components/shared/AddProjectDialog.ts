import { LitElement, html, css } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-add.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js";
import "./DatePicker.js";
import { store } from "../../store/store.js";
import type { LinkType } from "../../types.js";

interface OverlayTriggerLike extends HTMLElement {
  open: string | undefined;
}

interface DraftLink {
  type: LinkType;
  url: string;
}

const LINK_TYPES: LinkType[] = ["Jira ticket", "PRD", "Wiki", "Other"];

/** Dialog + trigger button for creating a new design project. */
@customElement("add-project-dialog")
export class AddProjectDialog extends LitElement {
  @state()
  private name = "";

  @state()
  private description = "";

  @state()
  private designLead = "";

  @state()
  private pmName = "";

  @state()
  private engineerName = "";

  @state()
  private dueDate = "";

  @state()
  private links: DraftLink[] = [];

  @query("overlay-trigger")
  private trigger?: OverlayTriggerLike;

  /**
   * When true, visually hides the built-in trigger button (kept in normal,
   * unclipped layout so the overlay can still anchor/open correctly) for
   * cases where an external control opens the dialog via `openDialog()`.
   */
  @property({ type: Boolean, attribute: "hide-trigger", reflect: true })
  hideTrigger = false;

  static override styles = css`
    :host([hide-trigger]) {
      position: relative;
    }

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
      width: 100%;
      box-sizing: border-box;
    }

    sp-textfield {
      width: 100%;
      box-sizing: border-box;
    }

    .two-col {
      display: flex;
      gap: 12px;
    }

    .two-col > * {
      flex: 1;
      min-width: 0;
    }

    .link-row {
      display: flex;
      gap: 8px;
      align-items: center;
      width: 100%;
    }

    .link-row sp-picker {
      width: 140px;
      flex-shrink: 0;
    }

    .link-row sp-textfield {
      flex: 1;
      width: auto;
    }

    .add-link-button {
      align-self: flex-start;
    }
  `;

  private get valid(): boolean {
    return this.name.trim().length > 0 && this.designLead.trim().length > 0;
  }

  private close(): void {
    if (this.trigger) this.trigger.open = undefined;
  }

  /** Opens the dialog programmatically (e.g. from an empty-state call-to-action elsewhere). */
  openDialog(): void {
    if (this.trigger) this.trigger.open = "click";
  }

  private reset(): void {
    this.name = "";
    this.description = "";
    this.designLead = "";
    this.pmName = "";
    this.engineerName = "";
    this.dueDate = "";
    this.links = [];
  }

  private addLinkRow(): void {
    this.links = [...this.links, { type: "Jira ticket", url: "" }];
  }

  private updateLinkType(index: number, type: LinkType): void {
    this.links = this.links.map((link, i) => (i === index ? { ...link, type } : link));
  }

  private updateLinkUrl(index: number, url: string): void {
    this.links = this.links.map((link, i) => (i === index ? { ...link, url } : link));
  }

  private removeLinkRow(index: number): void {
    this.links = this.links.filter((_, i) => i !== index);
  }

  private handleSubmit(event: Event): void {
    event.preventDefault();
    if (!this.valid) return;
    store.addProject({
      name: this.name.trim(),
      description: this.description.trim() || "No description yet.",
      designLead: this.designLead.trim(),
      pmName: this.pmName.trim(),
      engineerName: this.engineerName.trim(),
      dueDate: this.dueDate || new Date().toISOString().slice(0, 10),
      links: this.links.filter((link) => link.url.trim()),
    });
    this.reset();
    this.close();
  }

  override render() {
    return html`
      <overlay-trigger type="modal" receives-focus="auto">
        <sp-button slot="trigger" variant="accent">
          <sp-icon-add slot="icon"></sp-icon-add>
          New project
        </sp-button>
        <sp-dialog-base slot="click-content" underlay dismissable>
        <sp-dialog dismissable size="m">
          <h2 slot="heading">Create new project</h2>
          <form @submit=${this.handleSubmit}>
            <sp-field-label for="proj-name" required>Project name</sp-field-label>
            <sp-textfield
              id="proj-name"
              placeholder="e.g. Beacon settings redesign"
              .value=${this.name}
              @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="proj-desc">Description</sp-field-label>
            <sp-textfield
              id="proj-desc"
              multiline
              grows
              placeholder="What is this project about?"
              .value=${this.description}
              @input=${(e: Event) =>
                (this.description = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <sp-field-label for="proj-lead" required>Design lead</sp-field-label>
            <sp-textfield
              id="proj-lead"
              placeholder="e.g. Priya Nair"
              .value=${this.designLead}
              @input=${(e: Event) =>
                (this.designLead = (e.target as HTMLInputElement).value)}
            ></sp-textfield>

            <div class="two-col">
              <div>
                <sp-field-label for="proj-pm">PM</sp-field-label>
                <sp-textfield
                  id="proj-pm"
                  placeholder="e.g. Renee Ashford"
                  .value=${this.pmName}
                  @input=${(e: Event) => (this.pmName = (e.target as HTMLInputElement).value)}
                ></sp-textfield>
              </div>
              <div>
                <sp-field-label for="proj-engineer">Engineer</sp-field-label>
                <sp-textfield
                  id="proj-engineer"
                  placeholder="e.g. Tom Falkner"
                  .value=${this.engineerName}
                  @input=${(e: Event) =>
                    (this.engineerName = (e.target as HTMLInputElement).value)}
                ></sp-textfield>
              </div>
            </div>

            <sp-field-label for="proj-due">Due date</sp-field-label>
            <date-picker
              field-id="proj-due"
              label="Due date"
              .value=${this.dueDate}
              @change=${(e: CustomEvent<{ value: string }>) => (this.dueDate = e.detail.value)}
            ></date-picker>

            <sp-field-label>Jira ticket / PRD / Wiki links</sp-field-label>
            ${this.links.map(
              (link, index) => html`
                <div class="link-row">
                  <sp-picker
                    size="m"
                    value=${link.type}
                    @change=${(e: Event) =>
                      this.updateLinkType(index, (e.target as HTMLElement & { value: LinkType }).value)}
                  >
                    ${LINK_TYPES.map((t) => html`<sp-menu-item value=${t}>${t}</sp-menu-item>`)}
                  </sp-picker>
                  <sp-textfield
                    placeholder="https://…"
                    aria-label=${`${link.type} link URL`}
                    .value=${link.url}
                    @input=${(e: Event) =>
                      this.updateLinkUrl(index, (e.target as HTMLInputElement).value)}
                  ></sp-textfield>
                  <sp-action-button
                    quiet
                    size="m"
                    label="Remove link"
                    @click=${() => this.removeLinkRow(index)}
                  >
                    <sp-icon-delete slot="icon"></sp-icon-delete>
                  </sp-action-button>
                </div>
              `
            )}
            <sp-button
              class="add-link-button"
              size="s"
              variant="secondary"
              treatment="outline"
              @click=${this.addLinkRow}
            >
              <sp-icon-add slot="icon"></sp-icon-add>
              Add link
            </sp-button>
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
            Create project
          </sp-button>
        </sp-dialog>
        </sp-dialog-base>
      </overlay-trigger>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "add-project-dialog": AddProjectDialog;
  }
}

